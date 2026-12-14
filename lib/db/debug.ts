import "server-only";
import { randomBytes } from "node:crypto";
import type { Mongoose } from "mongoose";

/**
 * TEMPORARY diagnostics for the "all requests stall, then finish together" issue on Vercel.
 * Off unless the environment variable DB_DEBUG=1 is set; when off, nothing below runs.
 *
 * Writes one "[db]" line per notable driver event, tagged with this function instance's id and uptime so
 * lines from the same instance can be matched in Vercel's logs. Never logs query contents (no customer data).
 *
 * To remove: delete this file and the two lines marked "TEMP diagnostics" in connection.ts.
 */
export const DB_DEBUG = process.env.DB_DEBUG === "1";

/** Only events slower than these are logged, so normal traffic stays quiet. */
const SLOW_COMMAND_MS = 500;
const SLOW_CHECKOUT_MS = 200;
const SLOW_HEARTBEAT_MS = 1000;

/** Random id per function instance (per Node process). */
const instance = randomBytes(3).toString("hex");

function log(event: string, detail: Record<string, unknown> = {}): void {
  console.log(`[db] i=${instance} up=${Math.round(process.uptime())}s ${event} ${JSON.stringify(detail)}`);
}

type Client = ReturnType<Mongoose["connection"]["getClient"]>;

function watch(client: Client): void {
  // Collection per in-flight command, so the completion line can say which collection was slow.
  const collections = new Map<number, string>();
  const take = (requestId: number) => {
    const coll = collections.get(requestId) ?? "";
    collections.delete(requestId);
    return coll;
  };

  client.on("commandStarted", (e) => {
    const target: unknown = e.command[e.commandName];
    collections.set(e.requestId, typeof target === "string" ? target : "");
  });
  client.on("commandSucceeded", (e) => {
    const coll = take(e.requestId);
    if (e.duration >= SLOW_COMMAND_MS) log("slow-command", { cmd: e.commandName, coll, ms: Math.round(e.duration) });
  });
  client.on("commandFailed", (e) => {
    log("command-failed", { cmd: e.commandName, coll: take(e.requestId), ms: Math.round(e.duration), error: e.failure.message });
  });

  // Waiting for a free connection from the pool (pool exhaustion).
  client.on("connectionCheckedOut", (e) => {
    if (e.durationMS >= SLOW_CHECKOUT_MS) log("slow-checkout", { ms: Math.round(e.durationMS) });
  });
  client.on("connectionCheckOutFailed", (e) => log("checkout-failed", { reason: e.reason, ms: Math.round(e.durationMS) }));

  // New sockets (reconnects) and sockets dropped for any reason other than idling.
  client.on("connectionReady", (e) => log("connection-ready", { id: e.connectionId, ms: Math.round(e.durationMS) }));
  client.on("connectionClosed", (e) => {
    if (e.reason !== "idle") log("connection-closed", { id: e.connectionId, reason: e.reason });
  });
  client.on("connectionPoolCleared", () => log("pool-cleared"));

  // Server monitoring: failures, and slow non-awaited heartbeats (awaited ones are long by design).
  client.on("serverHeartbeatFailed", (e) => log("heartbeat-failed", { ms: Math.round(e.duration), error: e.failure.message }));
  client.on("serverHeartbeatSucceeded", (e) => {
    if (!e.awaited && e.duration >= SLOW_HEARTBEAT_MS) log("slow-heartbeat", { ms: Math.round(e.duration) });
  });
  client.on("serverDescriptionChanged", (e) => {
    if (e.previousDescription.type !== e.newDescription.type) {
      log("server-state", { address: e.address, from: e.previousDescription.type, to: e.newDescription.type });
    }
  });
}

/** Wraps the connect promise: logs how long connecting took, then watches the client. A pass-through when off. */
export function traceConnect(connecting: Promise<Mongoose>): Promise<Mongoose> {
  if (!DB_DEBUG) return connecting;
  const start = Date.now();
  log("connect-start", { region: process.env.VERCEL_REGION ?? "local" });
  return connecting.then(
    (m) => {
      log("connect-done", { ms: Date.now() - start });
      watch(m.connection.getClient());
      return m;
    },
    (err: unknown) => {
      log("connect-failed", { ms: Date.now() - start, error: err instanceof Error ? err.message : String(err) });
      throw err;
    },
  );
}
