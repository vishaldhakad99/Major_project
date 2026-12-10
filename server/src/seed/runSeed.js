import { connectDB, disconnectDB } from '../config/db.js';
import { seedIfEmpty } from './seedData.js';

async function main() {
  try {
    await connectDB();
    const result = await seedIfEmpty();
    console.log(
      result.seeded
        ? '[Seed] Bhopal pilot database seeded successfully.'
        : '[Seed] Database already populated; skipping seed.'
    );
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

main();
