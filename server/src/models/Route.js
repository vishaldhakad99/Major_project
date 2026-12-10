import mongoose from 'mongoose';
import { pointSchema } from './Ward.js';

const routeStopSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'PickupRequest' },
    location: { type: pointSchema, required: true },
    address: { type: String, required: true, trim: true, maxlength: 260 },
    order: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['pending', 'reached', 'completed', 'skipped'],
      default: 'pending',
    },
    reachedAt: { type: Date },
    completedAt: { type: Date },
  },
  { _id: true }
);

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    stops: { type: [routeStopSchema], default: [] },
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    scheduledFor: { type: Date, default: Date.now },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

routeSchema.index({ ward: 1, status: 1 });
routeSchema.index({ worker: 1, status: 1 });

export const Route = mongoose.model('Route', routeSchema);
