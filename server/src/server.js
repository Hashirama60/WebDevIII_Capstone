import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';

const PORT = Number(process.env.PORT) || 5000;
const useMemory = process.argv.includes('--memory');

const startServer = async () => {
  await connectDatabase({ useMemory });
  const seedResult = await seedDatabaseIfEmpty();
  if (seedResult.seeded) {
    console.log(`Seeded ${seedResult.productCount} products and demo accounts.`);
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`UniMerch API running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
