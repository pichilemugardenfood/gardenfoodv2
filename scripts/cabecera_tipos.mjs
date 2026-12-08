// Pone la cabecera a la salida de `supabase gen types` (ver `pnpm datos:tipos`).
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const tmp = "types/database.types.tmp";
const cabecera = `/**
 * GENERADO con \`pnpm datos:tipos\` (supabase gen types, esquema public). No
 * editar a mano: se cambia la base con una migración y se regenera.
 */
`;
writeFileSync("types/database.types.ts", cabecera + readFileSync(tmp, "utf8"));
rmSync(tmp);
