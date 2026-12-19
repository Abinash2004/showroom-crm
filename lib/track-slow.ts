import "server-only";
import { headers } from "next/headers";
import { after } from "next/server";

const SLOW_MS = 5000;

export async function trackSlow(): Promise<void> {
  const h = await headers();
  const id = h.get("x-track-id");
  const intent = h.get("x-track-intent");
  const start = Number(h.get("x-track-start"));
  if (!id || !intent || !Number.isFinite(start)) return;
  after(() => {
    const delay = Date.now() - start;
    if (delay > SLOW_MS) console.log(`[BAKCHOD LOG] - ${id} - ${intent} - ${delay}ms`);
  });
}
