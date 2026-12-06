import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedData.js';

const run = async () => {
  try {
    await connectDatabase();
    const result = await seedDatabaseIfEmpty({ force: true });
    console.log('Seed completed:', result);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

run();
