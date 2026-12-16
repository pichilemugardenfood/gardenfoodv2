import type { CuposFundador } from "@/lib/planes/tipos";
import { cn } from "@/lib/utils";

/**
 * «Quedan 37 de 50 cupos fundador», con una barra que se va llenando. Hereda
 * el color del texto donde va; la barra es damasco.
 */
export function ContadorFundador({ cupos, className }: { cupos: CuposFundador; className?: string }) {
  const pct = cupos.total > 0 ? Math.min(100, Math.round((cupos.ocupados / cupos.total) * 100)) : 100;
  const agotado = cupos.quedan <= 0;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <p className="flex items-baseline justify-between gap-3 text-[13px] font-semibold" aria-live="polite">
        <span>
          {agotado ? (
            "Cupos fundador agotados"
          ) : (
            <>
              Quedan <span className="text-[15px] tabular-nums">{cupos.quedan}</span> de {cupos.total} cupos fundador
            </>
          )}
        </span>
        <span className="tabular-nums opacity-75">{cupos.ocupados} tomados</span>
      </p>
      <div
        role="progressbar"
        aria-label="Cupos fundador tomados"
        aria-valuemin={0}
        aria-valuemax={cupos.total}
        aria-valuenow={cupos.ocupados}
        className="h-2.5 w-full overflow-hidden rounded-full bg-current/15"
      >
        <div className="h-full rounded-full bg-damasco transition-[width] duration-700" style={{ width: `${Math.max(pct, 3)}%` }} />
      </div>
    </div>
  );
}
