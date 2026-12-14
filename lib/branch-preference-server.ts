import "server-only";

import { cookies } from "next/headers";
import { BRANCH_COOKIE } from "./branch-preference";

export async function rememberedBranchId(): Promise<string | undefined> {
  return (await cookies()).get(BRANCH_COOKIE)?.value || undefined;
}
