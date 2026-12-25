import mongoose from "mongoose";
import { beforeEach, describe, expect, it } from "vitest";
import { up as authIndexes } from "../migrations/001-auth-indexes.js";
import { up as affirmationIndexes } from "../migrations/002-affirmation-indexes.js";
import { up as syncIndexes } from "../migrations/003-sync-model-indexes.js";

const keys = async (name) =>
  (await mongoose.connection.db.collection(name).indexes()).map((i) => ({
    key: JSON.stringify(i.key),
    unique: Boolean(i.unique),
    ttl: i.expireAfterSeconds,
  }));

describe("003-sync-model-indexes", () => {
  // Start from what production has: the collections, and only 001 and 002.
  beforeEach(async () => {
    const { db } = mongoose.connection;
    await syncIndexes();
    for (const { name } of await db.listCollections().toArray()) {
      if (!name.startsWith("system.")) await db.collection(name).dropIndexes();
    }
    await authIndexes(db);
    await affirmationIndexes(db);
  });

  it("builds the unique and expiry indexes 001 and 002 never listed", async () => {
    await syncIndexes();

    expect(await keys("saveds")).toContainEqual({
      key: '{"user":1,"affirmation":1}',
      unique: true,
      ttl: undefined,
    });
    expect(await keys("voiceclips")).toContainEqual({
      key: '{"key":1}',
      unique: true,
      ttl: undefined,
    });
    for (const name of ["passwordresettokens", "emailverificationtokens"]) {
      expect(await keys(name)).toContainEqual({
        key: '{"expiresAt":1}',
        unique: false,
        ttl: 0,
      });
    }
  });

  it("drops nothing 001 and 002 built, and is safe to run twice", async () => {
    const before = {};
    const names = ["users", "refreshtokens", "categories", "affirmations", "feedentries"];
    for (const name of names) before[name] = await keys(name);

    await syncIndexes();
    await syncIndexes();

    for (const name of names) {
      const after = (await keys(name)).map((i) => i.key);
      for (const { key } of before[name]) expect(after).toContain(key);
    }
  });
});
