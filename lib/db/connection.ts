import "server-only";
import mongoose from "mongoose";
import { getEnv } from "@/lib/env";
import { DB_DEBUG, traceConnect } from "./debug"; // TEMP diagnostics: remove with lib/db/debug.ts

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __showroomMongoose: MongooseCache | undefined;
}

const cache: MongooseCache = (globalThis.__showroomMongoose ??= { conn: null, promise: null });

/** Returns the shared connection, reusing it across warm serverless invocations. */
export async function connectDb(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const env = getEnv();
    mongoose.set("strictQuery", true);
    cache.promise = traceConnect(mongoose.connect(env.MONGODB_URI, {
      dbName: env.MONGODB_DB,
      bufferCommands: false,
      // Mongoose creates the schema indexes when each model is first used. createIndex is a no-op once an index
      // exists, so warm instances pay nothing. Required: unique phone/code/token keys and the rate-limit TTL rely on them.
      autoIndex: true,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
      // Reads use the primary when there is one. While Atlas switches primary (5-10 s, at its own times on the
      // free tier), reads fall back to a secondary instead of every request waiting; writes always wait for the
      // primary and are retried once by the driver. Trade-off: only during a switch, a read can be ~1 s stale.
      readPreference: "primaryPreferred",
      monitorCommands: DB_DEBUG, // TEMP diagnostics: command timings for lib/db/debug.ts, off unless DB_DEBUG=1
    }));
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
