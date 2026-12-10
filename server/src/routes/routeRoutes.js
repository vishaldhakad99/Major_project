import { Router } from 'express';
import { body } from 'express-validator';
import { Route } from '../models/Route.js';
import { Vehicle } from '../models/Vehicle.js';
import { VehicleLocation } from '../models/VehicleLocation.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { parseGeoPoint } from '../utils/geo.js';
import { emitVehicleTelemetry } from '../sockets/index.js';

const router = Router();

router.get('/live/ward', protect, async (req, res, next) => {
  try {
    const wardQuery = req.query.ward || (req.user.ward?._id || req.user.ward);
    const filter = {};
    if (wardQuery && wardQuery !== 'all') {
      filter.ward = String(wardQuery);
    }

    const [routes, vehicles, recentLocations] = await Promise.all([
      Route.find({ ...filter, status: { $in: ['scheduled', 'in_progress'] } })
        .populate('ward', 'name code center')
        .populate('vehicle', 'regNumber type status currentLocation')
        .populate('worker', 'name phone')
        .sort({ status: 1, createdAt: -1 }),
      Vehicle.find(filter)
        .populate('ward', 'name code')
        .populate('driver', 'name phone'),
      VehicleLocation.find(filter)
        .sort({ at: -1 })
        .limit(30)
        .lean(),
    ]);

    res.json({ routes, vehicles, recentLocations });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'worker') {
      filter.worker = req.user._id;
    } else if (req.user.role === 'citizen') {
      if (req.user.ward) {
        filter.ward = req.user.ward._id || req.user.ward;
      }
    } else if (req.query.ward && req.query.ward !== 'all') {
      filter.ward = String(req.query.ward);
    }

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }

    const routes = await Route.find(filter)
      .populate('ward', 'name code center')
      .populate('vehicle', 'regNumber type status currentLocation')
      .populate('worker', 'name phone')
      .populate('stops.request', 'wasteType status citizen segregation address slot')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ routes });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 3, max: 140 }).withMessage('Route name is required'),
    body('ward').isMongoId().withMessage('Valid ward is required'),
    body('vehicle').isMongoId().withMessage('Valid vehicle is required'),
    body('worker').isMongoId().withMessage('Valid worker is required'),
    body('stops').isArray({ min: 1 }).withMessage('At least one route stop is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const normalizedStops = req.body.stops.map((s, idx) => ({
        request: s.request || undefined,
        location: parseGeoPoint(s.location),
        address: String(s.address || `Stop ${idx + 1}`).slice(0, 260),
        order: Number(s.order) || idx + 1,
        status: 'pending',
      }));

      const route = await Route.create({
        name: req.body.name,
        ward: req.body.ward,
        vehicle: req.body.vehicle,
        worker: req.body.worker,
        stops: normalizedStops,
        scheduledFor: req.body.scheduledFor || new Date(),
      });

      const requestIds = normalizedStops
        .map((s) => s.request)
        .filter(Boolean);

      if (requestIds.length > 0) {
        await PickupRequest.updateMany(
          { _id: { $in: requestIds }, status: 'pending' },
          {
            $set: {
              status: 'assigned',
              assignedWorker: req.body.worker,
              assignedVehicle: req.body.vehicle,
              route: route._id,
            },
          }
        );
      }

      const populated = await Route.findById(route._id)
        .populate('ward', 'name code')
        .populate('vehicle', 'regNumber type status')
        .populate('worker', 'name phone');

      res.status(201).json({ route: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/start',
  protect,
  authorize('worker', 'admin'),
  async (req, res, next) => {
    try {
      const route = await Route.findById(req.params.id);
      if (!route) return res.status(404).json({ message: 'Route not found' });

      if (
        req.user.role === 'worker' &&
        String(route.worker) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'Not assigned to this route' });
      }

      if (route.status === 'completed' || route.status === 'cancelled') {
        return res.status(400).json({ message: `Route is already ${route.status}` });
      }

      route.status = 'in_progress';
      route.startedAt = route.startedAt || new Date();
      await route.save();

      const vehicle = await Vehicle.findByIdAndUpdate(
        route.vehicle,
        { $set: { status: 'on_route' } },
        { new: true }
      );

      const reqIds = route.stops.map((s) => s.request).filter(Boolean);
      if (reqIds.length > 0) {
        await PickupRequest.updateMany(
          { _id: { $in: reqIds }, status: { $in: ['pending', 'assigned'] } },
          { $set: { status: 'on_the_way' } }
        );
      }

      if (vehicle?.currentLocation?.coordinates) {
        emitVehicleTelemetry(route.ward, {
          vehicleId: String(vehicle._id),
          regNumber: vehicle.regNumber,
          type: vehicle.type,
          wardId: String(route.ward),
          routeId: String(route._id),
          routeName: route.name,
          coordinates: vehicle.currentLocation.coordinates,
          speed: 22,
          at: new Date().toISOString(),
        });
      }

      const populated = await Route.findById(route._id)
        .populate('ward', 'name code center')
        .populate('vehicle', 'regNumber type status currentLocation')
        .populate('worker', 'name phone')
        .populate('stops.request', 'wasteType status citizen segregation address slot');

      res.json({ route: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/stops/:stopId',
  protect,
  authorize('worker', 'admin'),
  [
    body('status')
      .isIn(['reached', 'completed', 'skipped'])
      .withMessage('Stop status must be reached, completed, or skipped'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const route = await Route.findById(req.params.id);
      if (!route) return res.status(404).json({ message: 'Route not found' });

      if (
        req.user.role === 'worker' &&
        String(route.worker) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'Not assigned to this route' });
      }

      const stop = route.stops.id(req.params.stopId);
      if (!stop) return res.status(404).json({ message: 'Route stop not found' });

      const nextStatus = req.body.status;
      stop.status = nextStatus;
      if (nextStatus === 'reached') stop.reachedAt = new Date();
      if (nextStatus === 'completed' || nextStatus === 'skipped') {
        stop.completedAt = new Date();
      }

      // Sync linked pickup request status
      if (stop.request) {
        const pickup = await PickupRequest.findById(stop.request);
        if (pickup && pickup.status !== 'verified' && pickup.status !== 'cancelled') {
          if (nextStatus === 'reached') pickup.status = 'on_the_way';
          if (nextStatus === 'completed') pickup.status = 'collected';
          if (nextStatus === 'skipped') pickup.status = 'missed';
          await pickup.save();
        }
      }

      // Move vehicle to stop coordinates
      if (stop.location?.coordinates) {
        await Vehicle.findByIdAndUpdate(route.vehicle, {
          $set: { currentLocation: stop.location },
        });
      }

      const allDone = route.stops.every(
        (s) => s.status === 'completed' || s.status === 'skipped'
      );
      if (allDone) {
        route.status = 'completed';
        route.completedAt = new Date();
        await Vehicle.findByIdAndUpdate(route.vehicle, {
          $set: { status: 'idle' },
        });
      }

      await route.save();

      const populated = await Route.findById(route._id)
        .populate('ward', 'name code center')
        .populate('vehicle', 'regNumber type status currentLocation')
        .populate('worker', 'name phone')
        .populate('stops.request', 'wasteType status citizen segregation address slot');

      res.json({ route: populated });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
