import { FRUTAS, type Fruta } from "./frutas";

/** «Níspero Japonés» → «nispero-japones», el nombre de su foto. */
export const claveDeFoto = (especie: string) =>
  especie.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, "-");

export const frutaDe = (especie: string | null): Fruta | null => (especie ? (FRUTAS[claveDeFoto(especie)] ?? null) : null);
