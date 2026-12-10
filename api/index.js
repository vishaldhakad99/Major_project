import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';
import { seedIfEmpty } from '../server/src/seed/seedData.js';

export default async function handler(req, res) {
  await connectDB();
  await seedIfEmpty();
  return app(req, res);
}
