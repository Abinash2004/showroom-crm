"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";

const MIN_VISIBLE_MS = 600;
const NAV_TIMEOUT_MS = 15_000;

let sources = 0;
let navigating = false;
let navTimer: ReturnType<typeof setTimeout> | undefined;
let visible = false;
let shownAt = 0;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function update() {
  if (sources > 0 || navigating) {
    clearTimeout(hideTimer);
    hideTimer = undefined;
    if (!visible) {
      visible = true;
      shownAt = Date.now();
      emit();
    }
    return;
  }
  if (!visible || hideTimer) return;
  hideTimer = setTimeout(() => {
    hideTimer = undefined;
    visible = false;
    emit();
  }, Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt)));
}

function setNavigating(next: boolean) {
  clearTimeout(navTimer);
  navTimer = next ? setTimeout(() => setNavigating(false), NAV_TIMEOUT_MS) : undefined;
  if (navigating === next) return;
  navigating = next;
  update();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBusySignal(active: boolean) {
  useEffect(() => {
    if (!active) return;
    sources += 1;
    update();
    return () => {
      sources -= 1;
      update();
    };
  }, [active]);
}

export function useBusyVisible(): boolean {
  return useSyncExternalStore(subscribe, () => visible, () => false);
}

function isInAppNavigation(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  return url.pathname + url.search !== window.location.pathname + window.location.search;
}

function RouteWatcher() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    setNavigating(false);
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (isInAppNavigation(event)) setNavigating(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

export function NavigationBusyWatcher() {
  return (
    <Suspense fallback={null}>
      <RouteWatcher />
    </Suspense>
  );
}

export function WheelLoader({ className }: { className?: string }) {
  return <WheelMark spinning className={`busy-capsule size-11 ${className ?? ""}`} />;
}

export function WheelMark({ spinning = false, className, wheelClassName = "size-[73%]" }: { spinning?: boolean; className?: string; wheelClassName?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-ink ${className ?? ""}`}>
      <svg viewBox="0 0 32 32" className={`${wheelClassName} ${spinning ? "busy-wheel" : ""}`}>
        <g className={spinning ? "busy-wheel-spin" : undefined}>
          <circle cx="16" cy="16" r="12.5" fill="none" stroke="#f5f5f0" strokeWidth="3.5" />
          <circle cx="16" cy="16" r="12.5" fill="none" stroke="#1b1c1e" strokeWidth="3.5" strokeDasharray="1.4 3.5" opacity="0.55" />
          <circle cx="16" cy="16" r="8.6" fill="none" stroke="var(--accent-on-ink)" strokeWidth="1.4" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <line
              key={deg}
              x1="16"
              y1="16"
              x2="16"
              y2="8"
              stroke="var(--accent-on-ink)"
              strokeWidth="1.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
          <circle cx="16" cy="16" r="2.6" fill="var(--accent-on-ink)" />
          <circle cx="16" cy="16" r="1" fill="#1b1c1e" />
        </g>
      </svg>
    </span>
  );
}

export function BusyIndicator({ className }: { className?: string }) {
  const busy = useBusyVisible();
  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">
        {busy ? "Working on it" : ""}
      </span>
      {busy ? <WheelLoader className={className} /> : null}
    </>
  );
}

export function LiveWheelMark({ className, wheelClassName }: { className?: string; wheelClassName?: string }) {
  return <WheelMark spinning={useBusyVisible()} className={className} wheelClassName={wheelClassName} />;
}

export function FormBusySignal() {
  const { pending } = useFormStatus();
  useBusySignal(pending);
  return null;
}
