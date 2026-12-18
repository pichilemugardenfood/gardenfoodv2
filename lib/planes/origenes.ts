/** Pantallas desde las que alguien puede anotarse en la lista fundador (igual que el check de la base). */
export const ORIGENES = ["planes", "inicio", "huerto", "limite_especies", "clima", "analitica", "logros", "yema", "agenda", "perfil"] as const;
export type OrigenFundador = (typeof ORIGENES)[number];

export const NOMBRE_ORIGEN: Record<OrigenFundador, string> = {
  planes: "Planes",
  inicio: "Página de inicio",
  huerto: "Aviso en Mi huerto",
  limite_especies: "Tope de especies",
  clima: "Clima del huerto",
  analitica: "Analítica de cosechas",
  logros: "Logros",
  yema: "Lecciones de Yema",
  agenda: "Agenda",
  perfil: "Perfil",
};

export const esOrigen = (v: unknown): v is OrigenFundador => typeof v === "string" && (ORIGENES as readonly string[]).includes(v);
