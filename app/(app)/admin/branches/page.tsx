import type { Metadata } from "next";
import { AppBar } from "@/components/layout/app-bar";
import { PageBody } from "@/components/layout/page";
import { EditableBranchCard, NewBranchSheet } from "@/components/admin/branch-sheets";
import { ActiveViewToggle } from "@/components/admin/active-view-toggle";
import { ToggleActive } from "@/components/admin/toggle-active";
import { EmptyState } from "@/components/ui/card";
import { PhoneIcon, PinIcon } from "@/components/icons";
import { requireAdminPage } from "@/lib/auth/session";
import { listBranches } from "@/lib/db/repositories/branches";
import { cn } from "@/lib/cn";
import type { ActiveView } from "@/lib/constants";
import { formatPhone } from "@/lib/format";
import { activeFilterSchema } from "@/lib/validators/entities";

export const metadata: Metadata = { title: "Branches" };
export const runtime = "nodejs";

const PATH = "/admin/branches";

export default async function BranchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await requireAdminPage();
  const { status } = activeFilterSchema.parse(await searchParams);
  // Active branches are what is used day to day, so they are the default view.
  const view: ActiveView = status ?? "active";
  const branches = await listBranches(actor);
  const activeCount = branches.filter((b) => b.isActive).length;
  const counts: Record<ActiveView, number> = { active: activeCount, inactive: branches.length - activeCount };
  const shown = branches.filter((b) => b.isActive === (view === "active"));

  return (
    <>
      <AppBar title="Branches" backHref="/admin" parent="Admin" />
      <PageBody wide>
        {/* Filter capsule just left of New branch; on phones the button takes half the row. */}
        <div className="flex items-center gap-2 md:justify-end md:gap-3">
          <ActiveViewToggle view={view} counts={counts} path={PATH} label="Filter branches by status" />
          <div className="w-1/2 shrink-0 md:w-auto">
            <NewBranchSheet />
          </div>
        </div>

        {branches.length === 0 ? (
          <EmptyState title="No branches yet">Create the first branch to start adding leads.</EmptyState>
        ) : shown.length === 0 ? (
          <EmptyState title={`No ${view} branches`}>
            {view === "active" ? "Activate a branch or create a new one." : "Every branch is active."}
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shown.map((b) => (
              <li key={b.id} className="min-w-0">
                {/*
                  Name + location and status, phone underneath, then code (left) and Deactivate/Activate (right).
                  Tapping anywhere else on the card edits it.
                */}
                <EditableBranchCard branch={b}>
                  {/* 1. Name + location on one line, status tag on the right */}
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex min-w-0 items-baseline gap-2">
                      <span className="line-clamp-1 shrink-0 text-[1.0625rem] font-semibold leading-snug [overflow-wrap:anywhere]">{b.name}</span>
                      <span className="flex min-w-0 items-center gap-1 text-sm font-normal text-muted">
                        <PinIcon aria-hidden="true" width={14} height={14} className="shrink-0 self-center" />
                        <span className="truncate">{b.location}</span>
                      </span>
                    </h2>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-4",
                        b.isActive ? "bg-status-purchased/12 text-status-purchased" : "bg-status-rejected/12 text-status-rejected",
                      )}
                    >
                      {b.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* 2. Phone and code stacked, Deactivate/Activate beside them (no empty row under the phone) */}
                  <div className="mt-2 flex flex-1 items-end justify-between gap-3">
                    <div className="min-w-0 space-y-2">
                      <p className="flex items-center gap-1.5 text-[0.9375rem] font-semibold tabular-nums tracking-wide">
                        <PhoneIcon aria-hidden="true" width={15} height={15} className="shrink-0 text-muted" />
                        {formatPhone(b.phone)}
                      </p>
                      <p className="truncate text-xs text-muted">
                        Code <span className="font-semibold text-fg">{b.code}</span>
                      </p>
                    </div>
                    <div className="pointer-events-auto shrink-0">
                      <ToggleActive kind="branch" id={b.id} name={b.name} isActive={b.isActive} />
                    </div>
                  </div>
                </EditableBranchCard>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}
