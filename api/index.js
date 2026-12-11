import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';
import { seedIfEmpty } from '../server/src/seed/seedData.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await seedIfEmpty();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Error]', err.message);
    return res.status(500).json({
      message: 'Database initialization failed. Check MONGODB_URI configuration.',
    });
  }
}
