// Creates (or updates) the one admin account from .env.local.
// Run from the web/ folder:  npm run seed:admin
// Safe to run again: it updates the admin's name and password to match .env.local.

import { MongoClient, ObjectId } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const { MONGODB_URI, MONGODB_DB = "ielts_shikhi_ai", ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "Admin" } =
  process.env;

if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Missing MONGODB_URI, ADMIN_EMAIL or ADMIN_PASSWORD in .env.local");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

const email = ADMIN_EMAIL.trim().toLowerCase();
const client = new MongoClient(MONGODB_URI);

try {
  await client.connect();
  const db = client.db(MONGODB_DB);
  const users = db.collection("user");
  const accounts = db.collection("account");

  // Indexes that keep lookups fast and emails unique.
  // The website may have made the same index already, under another name (error 85). That's fine.
  const index = (collection, keys, options) =>
    collection.createIndex(keys, options).catch((error) => {
      if (error.code !== 85) throw error;
    });
  await index(users, { email: 1 }, { unique: true });
  await index(users, { status: 1, createdAt: -1 });
  await index(db.collection("session"), { token: 1 }, { unique: true });
  await index(db.collection("session"), { userId: 1 });
  await index(accounts, { userId: 1 });

  const now = new Date();
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  const existing = await users.findOne({ email });

  let userId;
  if (existing) {
    userId = existing._id;
    await users.updateOne(
      { _id: userId },
      { $set: { name: ADMIN_NAME, role: "admin", status: "approved", emailVerified: true, updatedAt: now } },
    );
  } else {
    userId = new ObjectId();
    await users.insertOne({
      _id: userId,
      name: ADMIN_NAME,
      email,
      emailVerified: true,
      image: null,
      role: "admin",
      status: "approved",
      phone: null,
      institution: null,
      approvedAt: now,
      createdAt: now,
      updatedAt: now,
    });
  }

  await accounts.updateOne(
    { userId, providerId: "credential" },
    {
      $set: { password: passwordHash, updatedAt: now },
      $setOnInsert: { accountId: userId.toHexString(), userId, providerId: "credential", createdAt: now },
    },
    { upsert: true },
  );

  // Sign the admin out everywhere, so a changed password takes effect.
  await db.collection("session").deleteMany({ userId });

  console.log(`Admin ready: ${email} (${existing ? "updated" : "created"})`);
} catch (error) {
  console.error("Could not seed the admin account:", error);
  process.exitCode = 1;
} finally {
  await client.close();
}