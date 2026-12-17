import path from 'node:path';
import { openDatabase } from './database.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const databasePath = process.env.DATABASE_PATH ?? path.resolve(process.cwd(), 'openingmaster.db');
const jwtSecret = process.env.JWT_SECRET ?? 'development-only-secret';
if (process.env.NODE_ENV === 'production' && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}
const database = openDatabase(databasePath);
const app = createApp({
  database,
  jwtSecret,
  production: process.env.NODE_ENV === 'production',
  staticDir: path.resolve(process.cwd(), 'dist'),
});

app.listen(port, '0.0.0.0', () => {
  console.log(`OpeningMaster listening on port ${port}`);
});
