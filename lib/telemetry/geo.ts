import type { GeoContext, TelemetryEvent } from "@/types";
import { getLocalConsent, isConsentValid, onLocalConsentChange } from "@/lib/consent/token";

const GPS_CACHE_KEY = "gf_gps_cache";
const GPS_MAX_AGE_MS = 5 * 60 * 1000;

let consentGeneration = 0;

function preciseGeoGrant(): string | null {
  const consent = getLocalConsent();
  return consent?.preciseGeo === true && isConsentValid(consent)
    ? JSON.stringify([consent.userId, consent.deviceId, consent.grantedAt, consent.expiresAt])
    : null;
}

function clearCachedPosition(): void {
  try {
    window.sessionStorage.removeItem(GPS_CACHE_KEY);
  } catch {
    // storage unavailable
  }
}

onLocalConsentChange(() => {
  consentGeneration++;
  clearCachedPosition();
});

interface CachedPosition {
  lat: number;
  lng: number;
  accuracy: number;
  at: number;
}

export interface DeclaredLocation {
  comuna?: string | null;
  region?: string | null;
  zonaAgroclimatica?: string | null;
}

export async function getGeoContext(
  declared?: DeclaredLocation | null,
): Promise<GeoContext> {
  const context: GeoContext = {
    comuna: declared?.comuna ?? null,
    region: declared?.region ?? null,
    zonaAgroclimatica: declared?.zonaAgroclimatica ?? null,
    gpsLat: null,
    gpsLng: null,
    gpsAccuracyMeters: null,
  };

  const grant = preciseGeoGrant();
  if (!grant) {
    if (typeof window !== "undefined") clearCachedPosition();
    return context;
  }

  const generation = consentGeneration;
  const position = getCachedPosition(grant) ?? (await requestPosition());
  if (position && generation === consentGeneration && grant === preciseGeoGrant()) {
    cachePosition(position, grant);
    context.gpsLat = position.lat;
    context.gpsLng = position.lng;
    context.gpsAccuracyMeters = position.accuracy;
  }
  return context;
}

function getCachedPosition(grant: string): CachedPosition | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(GPS_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedPosition & { grant?: string };
    if (cached.grant === grant && Date.now() - cached.at < GPS_MAX_AGE_MS) return cached;
    clearCachedPosition();
  } catch {
    // corrupted cache: ignore
  }
  return null;
}

function cachePosition(position: CachedPosition, grant: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GPS_CACHE_KEY, JSON.stringify({ ...position, grant }));
  } catch {
    // storage unavailable: GPS still returned for this session
  }
}

function requestPosition(): Promise<CachedPosition | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const cached: CachedPosition = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          at: Date.now(),
        };
        resolve(cached);
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 },
    );
  });
}

export function withGeo(base: TelemetryEvent, geo: GeoContext | null | undefined): TelemetryEvent {
  if (!geo) return base;
  return {
    ...base,
    geo: {
      comuna: geo.comuna ?? null,
      region: geo.region ?? null,
      zonaAgroclimatica: geo.zonaAgroclimatica ?? null,
      gpsLat: geo.gpsLat ?? null,
      gpsLng: geo.gpsLng ?? null,
      gpsAccuracyMeters: geo.gpsAccuracyMeters ?? null,
    },
  };
}

export function withoutPreciseGeo<T extends GeoContext | null | undefined>(geo: T): T {
  if (!geo) return geo;
  return { ...geo, gpsLat: null, gpsLng: null, gpsAccuracyMeters: null };
}
