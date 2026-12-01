import type { Metadata } from "next";
import { AppBar } from "@/components/layout/app-bar";
import { PageBody } from "@/components/layout/page";
import { ActiveViewToggle } from "@/components/admin/active-view-toggle";
import { ToggleActive } from "@/components/admin/toggle-active";
import { EditableUserCard, NewUserSheet } from "@/components/admin/user-sheets";
import { EmptyState } from "@/components/ui/card";
import { PhoneIcon, StoreIcon } from "@/components/icons";
import { requireAdminPage } from "@/lib/auth/session";
import { listBranches } from "@/lib/db/repositories/branches";
import { listActiveSessions, listUsers } from "@/lib/db/repositories/users";
import { cn } from "@/lib/cn";
import type { ActiveView } from "@/lib/constants";
import { formatDateTime, formatPhone } from "@/lib/format";
import { activeFilterSchema } from "@/lib/validators/entities";

export const metadata: Metadata = { title: "Users" };
export const runtime = "nodejs";

const PATH = "/admin/users";

type Tone = "success" | "info" | "danger" | "warn";

/** Same capsule style as the lead status tags: the tone's colour as text on a 12% tint of it. */
const TONES: Record<Tone, string> = {
  success: "bg-status-purchased/12 text-status-purchased",
  info: "bg-status-booked/12 text-status-booked",
  danger: "bg-status-rejected/12 text-status-rejected",
  warn: "bg-status-opened/12 text-status-opened",
};

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requireAdminPage();
  const { status } = activeFilterSchema.parse(await searchParams);
  // Active users are who works in the app day to day, so they are the default view.
  const view: ActiveView = status ?? "active";
  const [users, branches, sessions] = await Promise.all([listUsers(actor), listBranches(actor), listActiveSessions(actor)]);
  // O(1) lookups per branch id and signed-in user while rendering the cards.
  const branchById = new Map(branches.map((b) => [b.id, b]));
  const online = new Set(sessions.map((s) => s.userId));
  const activeCount = users.filter((u) => u.isActive).length;
  const counts: Record<ActiveView, number> = { active: activeCount, inactive: users.length - activeCount };
  const shown = users.filter((u) => u.isActive === (view === "active"));

  return (
    <>
      <AppBar title="Users" backHref="/admin" parent="Admin" />
      <PageBody wide>
        {/* Filter capsule just left of New user; on phones the button takes half the row. */}
        <div className="flex items-center gap-2 md:justify-end md:gap-3">
          <ActiveViewToggle view={view} counts={counts} path={PATH} label="Filter users by status" />
          <div className="w-1/2 shrink-0 md:w-auto">
            <NewUserSheet branches={branches} />
          </div>
        </div>

        {users.length === 0 ? (
          <EmptyState title="No users">Create a user and share the employee code with them.</EmptyState>
        ) : shown.length === 0 ? (
          <EmptyState title={`No ${view} users`}>{view === "active" ? "Activate a user or create a new one." : "Every user is active."}</EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shown.map((u) => {
              const tags: { label: string; tone: Tone }[] = [];
              if (online.has(u.id)) tags.push({ label: "Signed in", tone: "success" });
              if (u.isAdmin) tags.push({ label: "Admin", tone: "info" });
              if (!u.isActive) tags.push({ label: "Inactive", tone: "danger" });
              if (u.isLocked) tags.push({ label: "Locked", tone: "danger" });
              if (!u.hasPassword) tags.push({ label: "Sign-up pending", tone: "warn" });
              // Assigned branches as "Name · Location"; admins see every branch.
              const assigned = u.branchIds.map((id) => ({ id, branch: branchById.get(id) }));

              return (
                <li key={u.id} className="min-w-0">
                  {/*
                    Name + code and tags, phone, branch access, then last login (left) and Deactivate/Activate
                    (right). Tapping anywhere else edits the user.
                  */}
                  <EditableUserCard user={u} branches={branches}>
                    {/* 1. Name + code on one line, tags on the right */}
                    <div className="flex items-start justify-between gap-3">
                      {/* Name and code share a wrapping row: the code sits beside the name when both fit, otherwise it drops to the next line (the name is never cut off). */}
                      <h2 className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="min-w-0 text-[1.0625rem] font-semibold leading-snug [overflow-wrap:anywhere]">{u.name}</span>
                        <span className="shrink-0 text-xs font-semibold text-muted">{u.code}</span>
                      </h2>
                      {/* Tags keep their natural width (one row when they fit, up to 60% of the card), so the name gets all the rest. */}
                      {tags.length > 0 ? (
                        <div className="flex max-w-[60%] shrink-0 flex-wrap justify-end gap-1.5">
                          {tags.map((t) => (
                            <span key={t.label} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold leading-4", TONES[t.tone])}>
                              {t.label}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* 2. Phone, branch access and last login stacked, Deactivate/Activate (or "You") beside them */}
                    <div className="mt-2 flex flex-1 items-end justify-between gap-3">
                      <div className="min-w-0 space-y-2">
                        <p className="flex items-center gap-1.5 text-[0.9375rem] font-semibold tabular-nums tracking-wide">
                          <PhoneIcon aria-hidden="true" width={15} height={15} className="shrink-0 text-muted" />
                          {formatPhone(u.phone)}
                        </p>
                        <p className="flex min-w-0 items-center gap-1.5 text-sm text-fg/80">
                          <StoreIcon aria-hidden="true" width={14} height={14} className="shrink-0 text-muted" />
                          <span className="truncate">
                            {u.isAdmin ? (
                              "All branches"
                            ) : assigned.length === 0 ? (
                              "No branch"
                            ) : (
                              assigned.map(({ id, branch }, i) => (
                                <span key={id}>
                                  {i > 0 ? ", " : null}
                                  {branch?.name ?? "Unknown"}
                                  {branch?.location ? <span className="text-muted"> · {branch.location}</span> : null}
                                </span>
                              ))
                            )}
                          </span>
                        </p>
                        <p className="truncate text-xs tabular-nums text-muted">
                          Last login <span className="font-semibold text-fg">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "never"}</span>
                        </p>
                      </div>
                      {u.id !== actor.id ? (
                        <div className="pointer-events-auto shrink-0">
                          <ToggleActive kind="user" id={u.id} name={u.name} isActive={u.isActive} />
                        </div>
                      ) : (
                        <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-ink px-3.5 text-xs font-semibold text-white">You</span>
                      )}
                    </div>
                  </EditableUserCard>
                </li>
              );
            })}
          </ul>
        )}
      </PageBody>
    </>
  );
}
