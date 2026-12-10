import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { body } from 'express-validator';
import { User } from '../models/User.js';
import { Ward } from '../models/Ward.js';
import {
  protect,
  signToken,
  setAuthCookie,
  clearAuthCookie,
} from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { pickFields } from '../middleware/security.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6, max: 100 })
      .withMessage('Password must be at least 6 characters'),
    body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 8, max: 20 }),
    body('ward').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid ward selection'),
    body('address').optional({ values: 'falsy' }).trim().isLength({ max: 250 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { name, email, password, phone, ward, address } = req.body;

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }

      let wardId = ward;
      if (!wardId) {
        const defaultWard = await Ward.findOne().sort({ code: 1 });
        wardId = defaultWard?._id;
      } else {
        const foundWard = await Ward.findById(wardId);
        if (!foundWard) {
          return res.status(400).json({ message: 'Selected Bhopal ward was not found' });
        }
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        phone,
        passwordHash,
        role: 'citizen', // Enforce citizen role on public signup
        ward: wardId,
        address,
      });

      const populated = await User.findById(user._id).populate(
        'ward',
        'name code city center'
      );

      const token = signToken(populated);
      setAuthCookie(res, token);

      res.status(201).json({
        token,
        user: populated.toSafeJSON(),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() })
        .select('+passwordHash')
        .populate('ward', 'name code city center');

      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: 'This account has been deactivated' });
      }

      const token = signToken(user);
      setAuthCookie(res, token);

      res.json({
        token,
        user: user.toSafeJSON(),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

router.patch(
  '/me',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional().trim().isLength({ min: 8, max: 20 }),
    body('address').optional().trim().isLength({ max: 250 }),
    body('ward').optional().isMongoId(),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const updates = pickFields(req.body, ['name', 'phone', 'address', 'ward']);
      const updated = await User.findByIdAndUpdate(
        req.user._id,
        { $set: updates },
        { new: true }
      ).populate('ward', 'name code city center');

      res.json({ user: updated.toSafeJSON() });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
