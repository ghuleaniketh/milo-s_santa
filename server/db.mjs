import 'dotenv/config';
import { MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'postmark_south_pole';

let clientPromise = null;

export async function getDb() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not set in .env');
  }
  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  const client = await clientPromise;
  return client.db(DB_NAME);
}

export const ALLOWED_KEYS = new Set([
  'plays',
  'unique_players',
  'level_day4',
  'level_day5',
  'level_day3',
  'level_day2',
  'level_castle1',
  'level_castle2',
  'level_day1'
]);
