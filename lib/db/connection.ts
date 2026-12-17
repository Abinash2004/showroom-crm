import "server-only";
import mongoose from "mongoose";
import { getEnv } from "@/lib/env";
import { LOG_ON, logDbCommands } from "@/lib/request-log";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __showroomMongoose: MongooseCache | undefined;
}

const cache: MongooseCache = (globalThis.__showroomMongoose ??= { conn: null, promise: null });

export async function connectDb(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const env = getEnv();
    mongoose.set("strictQuery", true);
    cache.promise = mongoose.connect(env.MONGODB_URI, {
      dbName: env.MONGODB_DB,
      bufferCommands: false,
      autoIndex: true,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
      readPreference: "primaryPreferred",
      monitorCommands: LOG_ON,
    });
  }
  try {
    cache.conn = await cache.promise;
    if (LOG_ON) logDbCommands(cache.conn.connection);
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
