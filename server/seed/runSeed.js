const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const connectDB = require('../config/db');
const { seedDatabase } = require('./seedData');

async function run() {
  await connectDB();
  const wipeUsers = process.argv.includes('--wipe-users');
  const result = await seedDatabase({ force: true, wipeUsers });
  console.log('Database seeded cleanly:', result);
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
