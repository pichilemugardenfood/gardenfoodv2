/** «$24.990». */
export const pesos = (n: number) => `$${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".")}`;

/** Lo que trae un plan, en frases. Los cupos salen de sus números; el resto lo escribe el equipo en la base. */
export function loQueTrae(p: { tipos: number | null; soloFaciles: boolean; huertos: number | null; incluye: string[] }): string[] {
  const faciles = p.soloFaciles ? (p.tipos === 1 ? " fácil de cuidar" : " fáciles de cuidar") : "";
  return [
    p.tipos === null ? "Todos los tipos de árbol" : `${p.tipos} ${p.tipos === 1 ? "tipo" : "tipos"} de árbol${faciles}, y de cada uno los que quieras`,
    p.huertos === null ? "Todos los huertos que quieras" : p.huertos === 1 ? "1 huerto" : `Hasta ${p.huertos} huertos`,
    ...p.incluye,
  ];
}
