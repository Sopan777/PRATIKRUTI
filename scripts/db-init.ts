import { initDb } from '../api/_lib/db.js';

async function main() {
  try {
    console.log('Initializing database...');
    await initDb();
    console.log('Database initialized successfully!');
    console.log('Tables created: events, rate_limits, settings');
    process.exit(0);
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

main();
