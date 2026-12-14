import Link from "next/link";
import { cn } from "@/lib/cn";
import type { ActiveView } from "@/lib/constants";
import { buildHref } from "@/lib/url";

const SEGMENTS: { view: ActiveView; label: string }[] = [
  { view: "active", label: "Active" },
  { view: "inactive", label: "Inactive" },
];

interface ActiveViewToggleProps {
  view: ActiveView;
  counts: Record<ActiveView, number>;
  path: string;
  label: string;
}

export function ActiveViewToggle({ view, counts, path, label }: ActiveViewToggleProps) {
  return (
    <nav aria-label={label} className="flex h-12 min-w-0 flex-1 overflow-hidden rounded-full md:w-80 md:flex-none">
      {SEGMENTS.map((s) => {
        const selected = view === s.view;
        return (
          <Link
            key={s.view}
            href={buildHref(path, { status: s.view === "active" ? undefined : s.view })}
            replace
            scroll={false}
            prefetch={false}
            aria-current={selected ? "true" : undefined}
            className={cn(
              "press flex min-w-0 flex-1 items-center justify-center gap-1.5 px-1 text-[0.8125rem] tabular-nums transition-colors",
              selected ? "bg-ink font-semibold text-white" : "bg-surface-2 font-medium text-fg hover:bg-surface-2-hover",
            )}
          >
            {s.label}
            <span className={selected ? "text-[var(--accent-on-ink)]" : "text-muted"}>{counts[s.view]}</span>
          </Link>
        );
      })}
    </nav>
  );
}