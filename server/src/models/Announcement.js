import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', default: null },
    priority: {
      type: String,
      enum: ['info', 'warning', 'urgent'],
      default: 'info',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

announcementSchema.index({ ward: 1, isActive: 1, createdAt: -1 });

export const Announcement = mongoose.model('Announcement', announcementSchema);
