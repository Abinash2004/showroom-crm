"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useBusySignal } from "@/components/layout/busy";
import { StoreIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { rememberBranch } from "@/lib/branch-preference";
import { buildHref } from "@/lib/url";
import { BranchListSheet, CompactBranchLabel } from "./branch-list-sheet";
import type { BranchOption } from "./branch-list-sheet";

export type { BranchOption } from "./branch-list-sheet";

interface BranchSwitcherProps {
  branches: BranchOption[];
  selectedId: string | undefined;
  base: Record<string, string | undefined>;
  path?: string;
  className?: string;
}

export function BranchSwitcher({ branches, selectedId, base, path = "/leads", className }: BranchSwitcherProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useBusySignal(pending);
  const selected = branches.find((b) => b.id === selectedId) ?? branches[0];

  if (!selected || branches.length < 2) return null;

  return (
    <BranchListSheet
      branches={branches}
      selectedId={selected.id}
      title="Choose branch"
      description="Leads and follow-ups are shown one branch at a time."
      onSelect={(id) => {
        if (!id || id === selected.id) return;
        rememberBranch(id);
        startTransition(() => {
          router.replace(buildHref(path, { ...base, branchId: id }), { scroll: false });
        });
      }}
      trigger={
        <button
          type="button"
          aria-label={`Branch: ${selected.name}, ${selected.location}. Change branch`}
          aria-haspopup="dialog"
          className={cn(
            "press flex min-h-12 max-w-full items-center gap-2.5 rounded-full bg-ink py-1.5 pl-1.5 pr-3.5 text-left text-white transition-colors hover:bg-ink/90",
            className,
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15"
          >
            <StoreIcon width={18} height={18} />
          </span>
          <CompactBranchLabel name={selected.name} location={selected.location} className="min-w-0" nameClassName="text-[var(--accent-on-ink)]" />
        </button>
      }
    />
  );
}
