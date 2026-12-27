// Puts the starter words (scripts/words.json) into the database for the word of the day.
// Run once from the web/ folder:  npm run seed:words
// Safe to run again: it only adds words that aren't there yet and never changes the others.
// After this, the admin adds new words in the dashboard, under "Word of the day".

import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";

const { MONGODB_URI, MONGODB_DB = "ielts_shikhi_ai" } = process.env;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env or .env.local");
  process.exit(1);
}

// Words the admin adds get the time as their order, so they come before these.
const AFTER_ADMIN = 10_000_000_000_000;

const starter = JSON.parse(await readFile(new URL("./words.json", import.meta.url), "utf8"));
const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  const words = client.db(MONGODB_DB).collection("dailyWords");
  await words.createIndex({ word: 1 }, { unique: true });
  await words.createIndex({ day: 1 }, { unique: true, partialFilterExpression: { day: { $type: "string" } } });
  const now = new Date();
  const result = await words.bulkWrite(
    starter.map(({ word, meaningBn, example }, index) => ({
      updateOne: { filter: { word }, update: { $setOnInsert: { word, meaningBn, example, order: AFTER_ADMIN + index, createdAt: now } }, upsert: true },
    })),
  );
  // Words from the earlier AI version have no order. They go to the end.
  const old = await words.updateMany({ order: { $exists: false } }, { $set: { order: AFTER_ADMIN * 2 } });
  console.log(`Added ${result.upsertedCount} words. ${old.modifiedCount} older words moved to the end. The database has ${await words.countDocuments()} words.`);
} catch (error) {
  console.error("Could not add the words:", error);
  process.exitCode = 1;
} finally {
  await client.close();
}
