import { User } from '../models/User.js';
import { EcoPointTransaction } from '../models/EcoPointTransaction.js';
import { Notification } from '../models/Notification.js';

/**
 * Credit eco-points with atomic double-credit protection per (refModel, refId, type).
 * Returns { credited: boolean, transaction, user }.
 */
export async function creditEcoPoints({
  userId,
  amount,
  type = 'earn',
  reason,
  refModel,
  refId,
  incrementStreak = false,
  notification,
}) {
  if (!amount || amount <= 0) {
    return { credited: false, transaction: null, user: null };
  }

  if (refModel && refId) {
    const existing = await EcoPointTransaction.findOne({
      refModel,
      refId,
      type,
    });
    if (existing) {
      return { credited: false, transaction: existing, user: null };
    }
  }

  const incUpdate = {
    ecoBalance: amount,
    lifetimePoints: amount,
  };
  if (incrementStreak) {
    incUpdate.streakCount = 1;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $inc: incUpdate },
    { new: true }
  );

  if (!updatedUser) {
    throw Object.assign(new Error('Target user not found'), { statusCode: 404 });
  }

  let transaction;
  try {
    transaction = await EcoPointTransaction.create({
      user: userId,
      type,
      amount,
      reason,
      refModel,
      refId,
      balanceAfter: updatedUser.ecoBalance,
    });
  } catch (err) {
    // Roll back balance increment if concurrent duplicate credit raced past check
    await User.findByIdAndUpdate(userId, {
      $inc: {
        ecoBalance: -amount,
        lifetimePoints: -amount,
        ...(incrementStreak ? { streakCount: -1 } : {}),
      },
    });
    if (err.code === 11000) {
      return { credited: false, transaction: null, user: null };
    }
    throw err;
  }

  if (notification) {
    await Notification.create({
      user: userId,
      title: notification.title,
      message: notification.message,
      type: notification.type || 'points',
      meta: notification.meta,
    });
  }

  return { credited: true, transaction, user: updatedUser };
}

/**
 * Atomically debit eco-points only if user has sufficient balance.
 */
export async function debitEcoPoints({
  userId,
  amount,
  reason,
  refModel,
  refId,
}) {
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, ecoBalance: { $gte: amount } },
    { $inc: { ecoBalance: -amount } },
    { new: true }
  );

  if (!updatedUser) {
    return { debited: false, transaction: null, user: null };
  }

  const transaction = await EcoPointTransaction.create({
    user: userId,
    type: 'redeem',
    amount,
    reason,
    refModel,
    refId,
    balanceAfter: updatedUser.ecoBalance,
  });

  return { debited: true, transaction, user: updatedUser };
}
