import mongoose from 'mongoose';
import { pointSchema } from './Ward.js';

const vehicleLocationSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true,
  },
  ward: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ward',
    required: true,
  },
  location: { type: pointSchema, required: true },
  speed: { type: Number, default: 0, min: 0 },
  at: { type: Date, default: Date.now },
});

vehicleLocationSchema.index({ at: 1 }, { expireAfterSeconds: 86400 });
vehicleLocationSchema.index({ vehicle: 1, at: -1 });
vehicleLocationSchema.index({ ward: 1, at: -1 });

export const VehicleLocation = mongoose.model(
  'VehicleLocation',
  vehicleLocationSchema
);
