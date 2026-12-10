import mongoose from 'mongoose';
import { pointSchema } from './Ward.js';

const dumpReportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    location: { type: pointSchema, required: true },
    address: { type: String, required: true, trim: true, maxlength: 260 },
    photoBefore: { type: String, trim: true },
    photoAfter: { type: String, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'assigned', 'cleared'],
      default: 'open',
    },
    assignedWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clearedAt: { type: Date },
    clearanceNotes: { type: String, trim: true, maxlength: 500 },
    bonusPointsCredited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

dumpReportSchema.index({ location: '2dsphere' });
dumpReportSchema.index({ ward: 1, status: 1 });
dumpReportSchema.index({ reporter: 1, createdAt: -1 });

export const DumpReport = mongoose.model('DumpReport', dumpReportSchema);
