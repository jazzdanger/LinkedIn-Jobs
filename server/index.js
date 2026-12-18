const app = require('./app');
const connectDB = require('./config/db');
const { ensureSeeded } = require('./seed/seedData');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  const seedInfo = await ensureSeeded();
  if (seedInfo.seeded) {
    console.log(`Initial seed complete (${seedInfo.jobsCount} jobs)`);
  }
  app.listen(PORT, () => {
    console.log(`API server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
