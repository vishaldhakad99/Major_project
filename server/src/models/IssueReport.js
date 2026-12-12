import mongoose from 'mongoose';

const issueReportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    category: {
      type: String,
      enum: ['roadblock', 'breakdown', 'overflowing_bin', 'safety', 'other'],
      required: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 800 },
    
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved'],
      default: 'open',
    },
    adminNotes: { type: String, trim: true, maxlength: 500 },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

issueReportSchema.index({ status: 1, createdAt: -1 });
issueReportSchema.index({ reporter: 1, createdAt: -1 });

export const IssueReport = mongoose.model('IssueReport', issueReportSchema);
