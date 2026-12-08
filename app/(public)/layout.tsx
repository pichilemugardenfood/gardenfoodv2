import { TelemetryProvider } from "@/components/analytics/TelemetryProvider";
import { BottomNav } from "@/components/layout/BottomNav";
import { SeccionTabs } from "@/components/layout/SeccionTabs";
import { TopBar } from "@/components/layout/top-bar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <TelemetryProvider>
      <div className="flex min-h-full flex-col">
        <TopBar />
        <main
          className={cn(
            "mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-10",
            user && "pb-24 lg:pb-12",
          )}
        >
          {/* Con sesión, Biblioteca y la ficha pública son parte de «Aprende»:
              se muestran sus sub-pestañas igual que en el dashboard. */}
          {user ? <SeccionTabs className="-mt-2 mb-8 sm:-mt-4" /> : null}
          {children}
        </main>
        <SiteFooter className={user ? "pb-20 lg:pb-0" : undefined} />
        {user && <BottomNav />}
      </div>
    </TelemetryProvider>
  );
}
