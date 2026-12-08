import { cn } from "@/lib/utils";
import { INICIALES_MES, MESES_CORTOS, type MarcaMes } from "@/lib/landing/tira";

/**
 * La tira de 12 meses: el reverso del sobre de semillas. Es la banda
 * estructural del sistema y se usa siempre con la misma medida (12 columnas
 * iguales). El mes en curso toma el verde; los meses ya pasados del año
 * retroceden.
 */

const FILAS: { clave: keyof MarcaMes; etiqueta: string; relleno: string }[] = [
  { clave: "poda", etiqueta: "Poda", relleno: "bg-ink" },
  { clave: "flor", etiqueta: "Flor", relleno: "bg-ink/35" },
  { clave: "cosecha", etiqueta: "Cosecha", relleno: "bg-primary" },
];

export function TiraMeses({
  meses,
  mesActual,
  className,
  conEtiquetas = true,
}: {
  meses: MarcaMes[];
  mesActual: number;
  className?: string;
  conEtiquetas?: boolean;
}) {
  const filas = FILAS.filter((f) => meses.some((m) => m[f.clave]));
  return (
    <div className={cn("relative w-full", className)}>
      <table className="w-full table-fixed border-collapse text-[11px]">
        <caption className="sr-only">
          Calendario anual: {filas.map((f) => f.etiqueta.toLowerCase()).join(", ")} por mes
        </caption>
        <thead>
          <tr>
            {conEtiquetas ? <th scope="col" className="w-16 sm:w-[4.5rem]"><span className="sr-only">Labor</span></th> : null}
            {INICIALES_MES.map((inicial, i) => (
              <th
                key={i}
                scope="col"
                abbr={MESES_CORTOS[i]}
                className={cn(
                  "pb-1.5 text-center font-semibold tabular-nums",
                  i === mesActual
                    ? "text-primary"
                    : i < mesActual
                      ? "text-muted-foreground"
                      : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full",
                    i === mesActual && "bg-primary text-primary-foreground",
                  )}
                >
                  {inicial}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.clave}>
              {conEtiquetas ? (
                <th scope="row" className="pr-2 text-left font-medium text-muted-foreground">
                  {fila.etiqueta}
                </th>
              ) : null}
              {meses.map((m, i) => (
                <td key={i} className="px-px py-[3px]">
                  <span
                    className={cn(
                      "block h-2 rounded-full",
                      m[fila.clave] ? fila.relleno : "bg-muted",
                      m[fila.clave] && i < mesActual && "opacity-45",
                    )}
                    aria-hidden
                  />
                  <span className="sr-only">{m[fila.clave] ? "sí" : "no"}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
