import { Route } from '../models/Route.js';
import { Vehicle } from '../models/Vehicle.js';
import { VehicleLocation } from '../models/VehicleLocation.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { Notification } from '../models/Notification.js';
import { distanceMeters } from '../utils/geo.js';
import { emitProximityAlert, emitVehicleTelemetry } from '../sockets/index.js';

let intervalHandle = null;
const alertedPickups = new Set();

export function startVehicleSimulator() {
  if (intervalHandle) return;

  intervalHandle = setInterval(async () => {
    try {
      const activeRoutes = await Route.find({ status: 'in_progress' })
        .populate('vehicle')
        .populate('ward', 'name code');

      for (const route of activeRoutes) {
        const vehicle = route.vehicle;
        if (!vehicle || !vehicle.currentLocation?.coordinates) continue;

        const targetStop = route.stops.find(
          (s) => s.status === 'pending' || s.status === 'reached'
        );
        if (!targetStop || !targetStop.location?.coordinates) continue;

        const [curLng, curLat] = vehicle.currentLocation.coordinates;
        const [dstLng, dstLat] = targetStop.location.coordinates;

        const dist = distanceMeters([curLng, curLat], [dstLng, dstLat]);
        let nextLng = curLng;
        let nextLat = curLat;

        if (dist > 35) {
          // Move ~18% closer each tick with slight natural road jitter
          const step = Math.min(0.22, Math.max(0.08, 120 / dist));
          nextLng = Number((curLng + (dstLng - curLng) * step).toFixed(6));
          nextLat = Number((curLat + (dstLat - curLat) * step).toFixed(6));
        } else {
          // Loop gently around stop coordinates to show active telemetry
          const jitter = (Math.random() - 0.5) * 0.0003;
          nextLng = Number((dstLng + jitter).toFixed(6));
          nextLat = Number((dstLat + jitter).toFixed(6));
        }

        const nextPoint = { type: 'Point', coordinates: [nextLng, nextLat] };
        const speedKmh = dist > 40 ? Number((18 + Math.random() * 14).toFixed(1)) : 4.2;

        await Vehicle.updateOne(
          { _id: vehicle._id },
          { $set: { currentLocation: nextPoint, status: 'on_route' } }
        );

        await VehicleLocation.create({
          vehicle: vehicle._id,
          ward: route.ward?._id || route.ward,
          location: nextPoint,
          speed: speedKmh,
        });

        const wardId = String(route.ward?._id || route.ward);

        emitVehicleTelemetry(wardId, {
          vehicleId: String(vehicle._id),
          regNumber: vehicle.regNumber,
          type: vehicle.type,
          wardId,
          routeId: String(route._id),
          routeName: route.name,
          coordinates: [nextLng, nextLat],
          speed: speedKmh,
          at: new Date().toISOString(),
        });

        // Check 500m proximity to active pickups in this ward
        const nearbyPickups = await PickupRequest.find({
          ward: wardId,
          status: { $in: ['assigned', 'on_the_way'] },
        }).select('_id citizen location address');

        for (const pickup of nearbyPickups) {
          const key = `${route._id}:${pickup._id}`;
          if (alertedPickups.has(key)) continue;

          const pDist = distanceMeters(
            [nextLng, nextLat],
            pickup.location?.coordinates
          );
          if (pDist <= 500) {
            alertedPickups.add(key);
            const msg = `${vehicle.regNumber} is within ${Math.round(pDist)}m of your pickup at ${pickup.address}.`;
            await Notification.create({
              user: pickup.citizen,
              title: 'Collection Truck Nearby (<500m)',
              message: msg,
              type: 'vehicle_nearby',
              meta: { pickupId: pickup._id, vehicleId: vehicle._id },
            });
            emitProximityAlert(wardId, pickup.citizen, {
              pickupId: String(pickup._id),
              regNumber: vehicle.regNumber,
              distanceMeters: Math.round(pDist),
              message: msg,
            });
          }
        }
      }
    } catch {
      // Keep simulator resilient across transient DB/restart states
    }
  }, 6000);
}

export function stopVehicleSimulator() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}
