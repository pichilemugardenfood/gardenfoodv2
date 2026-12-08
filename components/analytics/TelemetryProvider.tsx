"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent, setTrackedGeo } from "@/lib/telemetry/tracker";
import { getGeoContext } from "@/lib/telemetry/geo";
import { onLocalConsentChange, telemetriaPermitida } from "@/lib/consent/token";
import { createClient } from "@/lib/supabase/client";

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    let generation = 0;
    async function loadDeclaredLocation() {
      const supabase = createClient();
      let declared: { comuna?: string | null; region?: string | null; zona_agroclimatica?: string | null } | null = null;
      try {
        const { data: profile } = await supabase
          .from("perfiles")
          .select("comuna, region, zona_agroclimatica")
          .maybeSingle();
        declared = profile ?? null;
      } catch {
        declared = null;
      }
      return declared;
    }

    const declaredLocation = loadDeclaredLocation();
    async function loadGeo() {
      const request = ++generation;
      const declared = await declaredLocation;
      if (request !== generation) return;
      const context = await getGeoContext(declared);
      if (request === generation) setTrackedGeo(context);
    }
    const unsubscribe = onLocalConsentChange(() => void loadGeo());
    void loadGeo();
    return () => {
      generation++;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!telemetriaPermitida()) return;
    trackEvent({
      category: "PRODUCT_USAGE",
      name: "PAGE_VIEW",
      payload: { path: pathname },
    });
  }, [pathname]);

  return children;
}