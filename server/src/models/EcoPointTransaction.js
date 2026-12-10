import mongoose from 'mongoose';

const ecoPointTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['earn', 'redeem', 'bonus', 'penalty'],
      required: true,
    },
    amount: { type: Number, required: true, min: 1 },
    reason: { type: String, required: true, trim: true, maxlength: 240 },
    refModel: { type: String, trim: true },
    refId: { type: mongoose.Schema.Types.ObjectId },
    balanceAfter: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

ecoPointTransactionSchema.index({ user: 1, createdAt: -1 });

// Double-credit protection per source document + transaction type
ecoPointTransactionSchema.index(
  { refModel: 1, refId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      refModel: { $exists: true, $type: 'string' },
      refId: { $exists: true },
    },
  }
);

export const EcoPointTransaction = mongoose.model(
  'EcoPointTransaction',
  ecoPointTransactionSchema
);
