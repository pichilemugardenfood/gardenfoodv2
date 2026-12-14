import { deResultado, resumir, type Actividad, type Resultado } from "@/lib/bitacora/logica";
import { MESES } from "@/lib/fechas";
import { ETIQUETA_TIPO } from "@/lib/huerto/etiquetas";

const TITULOS: [Resultado, string][] = [
  ["no_hecha", "Agendó y no hizo"],
  ["no_agendada", "Vio y no agendó"],
  ["hecha", "Agendó e hizo"],
  ["por_hacer", "Por hacer"],
];

/**
 * La bitácora de una persona en el panel de administrador, por mes: qué
 * agendó e hizo, qué agendó y no hizo, y qué vio en la agenda sin agendar.
 * Sirve para llegar a una asesoría sabiendo qué pasó en el huerto.
 */
export function BitacoraUsuario({ actividades }: { actividades: Actividad[] | null }) {
  if (actividades === null) return <p className="text-muted-foreground">Bitácora: no se pudo leer.</p>;
  if (actividades.length === 0) return <p className="text-muted-foreground">Bitácora: sin actividades en los últimos tres meses.</p>;

  const meses = [...new Set(actividades.map((a) => a.mes))].sort().reverse();
  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">Bitácora de actividades</p>
      {meses.map((mes, i) => {
        const delMes = actividades.filter((a) => a.mes === mes);
        const r = resumir(delMes);
        const [anio, m] = mes.split("-").map(Number);
        return (
          <details key={mes} open={i === 0} className="rounded-xl border px-3 py-2">
            <summary className="flex min-h-9 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
              <span className="font-medium">
                {MESES[m - 1]} {anio}
              </span>
              <span className="text-muted-foreground">
                {r.hechas} hechas · {r.noHechas} sin hacer · {r.noAgendadas} sin agendar
                {r.cumplimiento != null ? ` · cumple ${r.cumplimiento}%` : ""}
              </span>
            </summary>
            <div className="flex flex-col gap-2 pt-2">
              {TITULOS.map(([resultado, titulo]) => {
                const lista = deResultado(delMes, resultado);
                if (lista.length === 0) return null;
                return (
                  <div key={resultado}>
                    <p className="text-xs font-semibold text-muted-foreground">
                      {titulo} · {lista.length}
                    </p>
                    <ul className="flex flex-col">
                      {lista.map((a, k) => (
                        <li key={k} className="py-0.5 text-[13px] leading-snug">
                          <span className="font-medium">
                            {[a.fecha ? a.fecha.slice(8) + "/" + a.fecha.slice(5, 7) : null, a.sugerida ? ETIQUETA_TIPO[a.tipo] : "Propia", a.especie].filter(Boolean).join(" · ")}:
                          </span>{" "}
                          {a.texto}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}
