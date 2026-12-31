/** Las etapas del árbol, dichas para cualquiera. Una prueba de la web exige que estén todas. */
const EN_SIMPLE: Record<string, string> = {
  "Receso invernal": "Está durmiendo",
  "Reposo relativo": "Está descansando",
  "Yema hinchada": "Está despertando",
  "Brotación": "Le salen hojas nuevas",
  "Botón floral": "Está por florecer",
  "Floración": "Está en flor",
  "Cuaja": "La flor se hace fruta",
  "Crecimiento del fruto": "La fruta está creciendo",
  "Maduración y cosecha": "La fruta está madurando",
  "Postcosecha": "Ya dio su fruta",
  "Postcosecha y caída de hojas": "Ya dio su fruta y bota las hojas",
};

export const etapaEnSimple = (etapa: string | null): string | null => (etapa ? (EN_SIMPLE[etapa] ?? etapa) : null);
