import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE || '../.env' });
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 5000;

connectDatabase()
  .then(() => app.listen(port, () => console.log(`LostLink API listening on ${port}`)))
  .catch((error) => {
    console.error('Unable to start LostLink API:', error.message);
    process.exitCode = 1;
  });
