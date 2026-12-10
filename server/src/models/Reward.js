import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['utilities', 'goods', 'vouchers', 'groceries'],
      required: true,
    },
    pointsCost: { type: Number, required: true, min: 1 },
    stock: { type: Number, required: true, min: 0 },
    partnerName: { type: String, required: true, trim: true, maxlength: 120 },
    image: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

rewardSchema.index({ category: 1, isActive: 1 });

export const Reward = mongoose.model('Reward', rewardSchema);
