"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent, setTrackedGeo } from "@/lib/telemetry/tracker";
import { getGeoContext } from "@/lib/telemetry/geo";
import { onLocalConsentChange, telemetriaPermitida } from "@/lib/consent/token";
import { createClient } from "@/lib/supabase/client";
import { ubicacionDeComuna } from "@/lib/agronomy/comunas";

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    let generation = 0;
    async function loadDeclaredLocation() {
      const supabase = createClient();
      let declared: { comuna?: string | null; region?: string | null; zona_agroclimatica?: string | null } | null = null;
      try {
        const { data: profile } = await supabase.from("perfiles").select("comuna").maybeSingle();
        // Región y zona se deducen de la comuna; el perfil ya no las copia.
        const u = ubicacionDeComuna(profile?.comuna);
        declared = profile
          ? { comuna: u?.comuna ?? profile.comuna, region: u?.region ?? null, zona_agroclimatica: u ? String(u.zonaId) : null }
          : null;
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