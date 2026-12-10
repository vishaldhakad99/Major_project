import mongoose from 'mongoose';
import { pointSchema } from './Ward.js';

const pickupRequestSchema = new mongoose.Schema(
  {
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    wasteType: {
      type: String,
      enum: ['wet', 'dry', 'recyclable', 'e-waste', 'hazardous'],
      required: true,
    },
    address: { type: String, required: true, trim: true, maxlength: 260 },
    location: { type: pointSchema, required: true },
    photo: { type: String, trim: true },
    slot: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'assigned',
        'on_the_way',
        'collected',
        'verified',
        'missed',
        'cancelled',
      ],
      default: 'pending',
    },
    assignedWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedVehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    verificationPhoto: { type: String, trim: true },
    segregation: {
      type: String,
      enum: ['correct', 'partial', 'none'],
    },
    pointsAwarded: { type: Number, default: 0, min: 0 },
    estimatedWeightKg: { type: Number, default: 3.5, min: 0.1, max: 500 },
    rating: { type: Number, min: 1, max: 5 },
    feedback: { type: String, trim: true, maxlength: 500 },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

pickupRequestSchema.index({ location: '2dsphere' });
pickupRequestSchema.index({ citizen: 1, createdAt: -1 });
pickupRequestSchema.index({ ward: 1, status: 1 });
pickupRequestSchema.index({ assignedWorker: 1, status: 1 });

export const PickupRequest = mongoose.model(
  'PickupRequest',
  pickupRequestSchema
);
