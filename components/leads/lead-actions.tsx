"use client";

import { useCallback, useRef, useState } from "react";
import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { InteractionForm } from "./interaction-form";

export function LogInteractionSheet({ leadId }: { leadId: string }) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title="Log interaction"
      description="Record what happened in this follow-up."
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        body.current?.querySelector("textarea")?.focus();
      }}
      trigger={
        <button
          type="button"
          className={cn(
            buttonClass("primary"),
            "log-fab fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 h-14 px-6 shadow-sheet",
            "md:static md:h-auto md:px-5 md:shadow-none",
          )}
        >
          <PlusIcon /> Log interaction
        </button>
      }
    >
      <div ref={body}>{open ? <InteractionForm leadId={leadId} onDone={close} /> : null}</div>
    </Sheet>
  );
}
