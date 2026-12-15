import "server-only";
import { MongoClient, type Db } from "mongodb";

// One MongoDB connection for the whole app.
// In development, Next.js reloads files often, so we keep the client on globalThis
// instead of opening a new connection on every reload.

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing. Add it to web/.env.local (see auth/STAGE_1_SETUP.md).");
}

const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };

export const mongoClient = globalForMongo.mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = mongoClient;
}

export const db: Db = mongoClient.db(process.env.MONGODB_DB ?? "ielts_shikhi_ai");