import "server-only";
import { toActionError } from "@/lib/errors";
import type { ActionResult } from "@/lib/errors";

export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    return { ok: false, error: toActionError(err) };
  }
}
