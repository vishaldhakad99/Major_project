import mongoose from 'mongoose';

const redemptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reward',
      required: true,
    },
    pointsSpent: { type: Number, required: true, min: 1 },
    couponCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['issued', 'fulfilled', 'cancelled'],
      default: 'issued',
    },
    fulfilledAt: { type: Date },
  },
  { timestamps: true }
);

redemptionSchema.index({ user: 1, createdAt: -1 });
redemptionSchema.index({ status: 1 });

export const Redemption = mongoose.model('Redemption', redemptionSchema);
