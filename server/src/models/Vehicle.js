import mongoose from 'mongoose';
import { pointSchema } from './Ward.js';

const vehicleSchema = new mongoose.Schema(
  {
    regNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 30,
    },
    type: {
      type: String,
      enum: ['tipper_truck', 'compactor', 'e_cart', 'mini_van'],
      required: true,
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['idle', 'on_route', 'maintenance'],
      default: 'idle',
    },
    capacityKg: { type: Number, default: 1500, min: 100 },
    currentLocation: { type: pointSchema, required: true },
  },
  { timestamps: true }
);

vehicleSchema.index({ currentLocation: '2dsphere' });
vehicleSchema.index({ ward: 1, status: 1 });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
