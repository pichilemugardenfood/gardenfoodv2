"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent, setTrackedGeo } from "@/lib/telemetry/tracker";
import { getGeoContext } from "@/lib/telemetry/geo";
import { onLocalConsentChange, telemetriaPermitida } from "@/lib/consent/token";

/* La sesión de Supabase vive en una cookie que el navegador puede leer. Sin
   ella no hay perfil que consultar, así que el visitante anónimo no descarga
   el cliente de Supabase ni la tabla de comunas (unos 70 KB que no usaría). */
const haySesion = () => typeof document !== "undefined" && document.cookie.includes("-auth-token");

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    let generation = 0;
    async function loadDeclaredLocation() {
      if (!haySesion()) return null;
      let declared: { comuna?: string | null; region?: string | null; zona_agroclimatica?: string | null } | null = null;
      try {
        const [{ createClient }, { ubicacionDeComuna }] = await Promise.all([
          import("@/lib/supabase/client"),
          import("@/lib/agronomy/comunas"),
        ]);
        const supabase = createClient();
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