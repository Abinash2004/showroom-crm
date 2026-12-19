import "server-only";
import { toActionError } from "@/lib/errors";
import type { ActionResult } from "@/lib/errors";
import { trackSlow } from "@/lib/track-slow";

export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  await trackSlow();
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    return { ok: false, error: toActionError(err) };
  }
}
