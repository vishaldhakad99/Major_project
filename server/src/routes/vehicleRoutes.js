import { Router } from 'express';
import { body } from 'express-validator';
import { Vehicle } from '../models/Vehicle.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { pickFields } from '../middleware/security.js';
import { parseGeoPoint } from '../utils/geo.js';

const router = Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.ward && req.query.ward !== 'all') {
      filter.ward = String(req.query.ward);
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }

    const vehicles = await Vehicle.find(filter)
      .populate('ward', 'name code center')
      .populate('driver', 'name phone email')
      .sort({ regNumber: 1 });

    res.json({ vehicles });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('regNumber').trim().isLength({ min: 4, max: 30 }).withMessage('Registration number is required'),
    body('type').isIn(['tipper_truck', 'compactor', 'e_cart', 'mini_van']),
    body('ward').isMongoId().withMessage('Valid ward is required'),
    body('capacityKg').optional().isInt({ min: 100 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const currentLocation = parseGeoPoint(req.body.currentLocation);
      const vehicle = await Vehicle.create({
        regNumber: req.body.regNumber.toUpperCase(),
        type: req.body.type,
        ward: req.body.ward,
        driver: req.body.driver || undefined,
        status: req.body.status || 'idle',
        capacityKg: Number(req.body.capacityKg) || 1500,
        currentLocation,
      });

      const populated = await Vehicle.findById(vehicle._id)
        .populate('ward', 'name code')
        .populate('driver', 'name phone');

      res.status(201).json({ vehicle: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  protect,
  authorize('admin', 'worker'),
  async (req, res, next) => {
    try {
      const allowed =
        req.user.role === 'admin'
          ? ['status', 'driver', 'ward', 'capacityKg', 'type']
          : ['status'];
      const updates = pickFields(req.body, allowed);

      if (req.body.currentLocation) {
        updates.currentLocation = parseGeoPoint(req.body.currentLocation);
      }

      const vehicle = await Vehicle.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
      )
        .populate('ward', 'name code')
        .populate('driver', 'name phone');

      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
      res.json({ vehicle });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
