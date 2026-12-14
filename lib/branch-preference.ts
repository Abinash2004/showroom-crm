export const BRANCH_COOKIE = "showroom_branch";

export function rememberBranch(branchId: string): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${BRANCH_COOKIE}=${encodeURIComponent(branchId)}; Path=/; SameSite=Lax${secure}`;
}
