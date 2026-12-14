export function StickyHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky-header z-20 -mx-4 -mt-4 bg-bg px-4 pb-1 pt-4">
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full h-3 bg-linear-to-b from-bg to-transparent" />
    </div>
  );
}
