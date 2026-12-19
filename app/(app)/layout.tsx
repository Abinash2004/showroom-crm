import { BottomNav } from "@/components/layout/bottom-nav";
import { NavigationBusyWatcher } from "@/components/layout/busy";
import { ViewerProvider } from "@/components/layout/viewer";
import { requireActor } from "@/lib/auth/session";
import { trackSlow } from "@/lib/track-slow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await trackSlow();
  const actor = await requireActor();
  return (
    <ViewerProvider viewer={{ name: actor.name, isAdmin: actor.isAdmin, branchCount: actor.branchIds.length }}>
      <NavigationBusyWatcher />
      <BottomNav isAdmin={actor.isAdmin} />
      <div className="overflow-x-clip lg:pl-[284px]">
        <div id="main" tabIndex={-1} className="pb-[calc(7rem+env(safe-area-inset-bottom))] outline-none lg:pb-10">
          {children}
        </div>
      </div>
    </ViewerProvider>
  );
}
