import type { Connection } from "mongoose";

export const LOG_ON = process.env.LOG_SWITCH === "1";

const two = (n: number) => String(n).padStart(2, "0");

function clock(): string {
  const d = new Date();
  return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

export function logLine(label: string, tookMs?: number): void {
  if (!LOG_ON) return;
  console.log(tookMs === undefined ? `${label} ${clock()}` : `${label} ${clock()} (took ${Math.round(tookMs)}ms)`);
}

export function logDbCommands(connection: Connection): void {
  const client = connection.getClient();
  client.on("commandStarted", () => logLine("REQUEST SENT TO MONGODB"));
  client.on("commandSucceeded", (e) => {
    logLine("RESPONSE FROM MONGODB", e.duration);
  });
  client.on("commandFailed", (e) => {
    logLine("RESPONSE FROM MONGODB", e.duration);
  });
}
