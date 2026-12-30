import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { ALLOWED_KEYS, getDb } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    res.json({ ok: true, db: db.databaseName });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'MongoDB connection failed' });
  }
});

app.post('/api/hit', async (req, res) => {
  const key = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
  if (!ALLOWED_KEYS.has(key)) {
    return res.status(400).json({ ok: false, error: 'Invalid counter key' });
  }
  try {
    const db = await getDb();
    const now = new Date();
    const result = await db.collection('counters').findOneAndUpdate(
      { _id: key },
      { $inc: { value: 1 }, $set: { updatedAt: now } },
      { upsert: true, returnDocument: 'after' }
    );
    await db.collection('events').insertOne({
      key,
      createdAt: now
    });
    res.json({ ok: true, key, value: result?.value ?? 1 });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Failed to record hit' });
  }
});

app.get('/api/stats', async (_req, res) => {
  try {
    const db = await getDb();
    const docs = await db.collection('counters').find({}).toArray();
    const map = Object.fromEntries(docs.map((d) => [d._id, d.value || 0]));
    res.json({
      ok: true,
      unique_players: map.unique_players || 0,
      plays: map.plays || 0,
      levels: {
        day4: map.level_day4 || 0,
        day5: map.level_day5 || 0,
        day3: map.level_day3 || 0,
        day2: map.level_day2 || 0,
        castle1: map.level_castle1 || 0,
        castle2: map.level_castle2 || 0,
        day1: map.level_day1 || 0
      }
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Failed to load stats' });
  }
});

app.use(express.static(distDir));
app.get('/live', (_req, res) => {
  res.sendFile(path.join(distDir, 'live', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Postmark: South Pole server running at http://127.0.0.1:${PORT}`);
  console.log(`Live stats dashboard: http://127.0.0.1:${PORT}/live`);
});
