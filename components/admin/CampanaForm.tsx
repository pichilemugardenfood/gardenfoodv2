"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useConfirmar } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { guardarCampana } from "@/lib/admin/campana";
import { PAGOS_HABILITADOS } from "@/lib/payments/plans";
import { AVISO_ESTANDAR, AVISO_ESTANDAR_FUNDADOR, VARIABLES_DEL_AVISO, avisoDeCampana } from "@/lib/planes/logica";

export interface CampanaAdmin {
  id: string;
  nombre: string;
  activa: boolean;
  desde: string | null;
  hasta: string | null;
  arbolesGratis: number;
  especiesTodas: boolean;
  yemaCompleto: boolean;
  descuentoPct: number;
  /** null = para siempre. */
  descuentoMeses: number | null;
  cuposFundador: number;
  /** Texto del aviso en Planes; null = el estándar. */
  aviso: string | null;
}

const enUnAnio = (hoy: string) => `${Number(hoy.slice(0, 4)) + 1}${hoy.slice(4)}`;

/** Prende, apaga y ajusta la campaña. Cada cambio pide confirmación: afecta a todos los usuarios del plan Gratis. */
export function CampanaForm({ campana, hoy }: { campana: CampanaAdmin; hoy: string }) {
  const router = useRouter();
  const [confirmar, dialogo] = useConfirmar();
  const [guardando, startTransition] = useTransition();
  const [activa, setActiva] = useState(campana.activa);
  const [abierta, setAbierta] = useState(campana.activa && campana.hasta === null);
  const [hasta, setHasta] = useState(campana.hasta ?? enUnAnio(hoy));
  const [arboles, setArboles] = useState(String(campana.arbolesGratis));
  const [especiesTodas, setEspeciesTodas] = useState(campana.especiesTodas);
  const [yemaCompleto, setYemaCompleto] = useState(campana.yemaCompleto);
  const [pct, setPct] = useState(String(campana.descuentoPct));
  const [permanente, setPermanente] = useState(campana.descuentoMeses === null);
  const [meses, setMeses] = useState(String(campana.descuentoMeses ?? 12));
  const [cupos, setCupos] = useState(String(campana.cuposFundador));
  const [nombre, setNombre] = useState(campana.nombre);
  const estandar = AVISO_ESTANDAR + (PAGOS_HABILITADOS ? "" : AVISO_ESTANDAR_FUNDADOR);
  // Se edita siempre un texto visible: el propio o, si no hay, el estándar.
  const [aviso, setAviso] = useState(campana.aviso ?? estandar);
  const esEstandar = aviso.trim() === estandar.trim() || aviso.trim() === "";
  const vistaPrevia = avisoDeCampana(
    {
      hasta: abierta ? null : hasta,
      arbolesGratis: Number(arboles) || 0,
      descuentoPct: Number(pct) || 0,
      descuentoMeses: permanente ? null : Number(meses) || 1,
      cuposFundador: Number(cupos) || 1,
      aviso: esEstandar ? null : aviso,
    },
    !PAGOS_HABILITADOS,
  );

  async function guardar() {
    const prende = activa && !campana.activa;
    const apaga = !activa && campana.activa;
    const ok = await confirmar({
      titulo: prende ? "¿Prender la campaña?" : apaga ? "¿Apagar la campaña?" : "¿Guardar los cambios?",
      descripcion: prende
        ? `Desde hoy el plan Gratis tendrá ${arboles} árboles y se abrirá la lista fundador del plan Full para ${cupos} personas, con ${pct}% de descuento ${permanente ? "para siempre" : `por ${meses} meses`}.`
        : apaga
          ? "El plan Gratis vuelve a su cupo normal y la lista fundador se cierra. Nadie pierde los árboles que ya agregó ni el descuento con que se anotó."
          : "Los cambios rigen de inmediato. Quienes ya están en la lista fundador conservan el descuento con que se anotaron.",
      confirmar: prende ? "Prender" : apaga ? "Apagar" : "Guardar",
      destructiva: apaga,
    });
    if (!ok) return;
    startTransition(async () => {
      const r = await guardarCampana({
        campanaId: campana.id,
        nombre,
        // Si quedó igual al estándar no se guarda copia: así sigue los cambios futuros del estándar.
        aviso: esEstandar ? null : aviso,
        activa,
        hasta: abierta ? null : hasta,
        arbolesGratis: Number(arboles),
        especiesTodas,
        yemaCompleto,
        descuentoPct: Number(pct),
        descuentoMeses: permanente ? null : Number(meses),
        cuposFundador: Number(cupos),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success(activa ? "Campaña guardada y vigente." : "Campaña apagada.");
      router.refresh();
    });
  }

  const opcion = "flex min-h-11 items-start gap-3 text-sm";
  return (
    <form
      className="flex max-w-xl flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        void guardar();
      }}
    >
      {dialogo}
      <div role="group" aria-label="Estado de la campaña" className="inline-flex gap-1 self-start rounded-full bg-muted p-1">
        {[
          { valor: true, texto: "Prendida" },
          { valor: false, texto: "Apagada" },
        ].map((o) => (
          <button
            key={o.texto}
            type="button"
            aria-pressed={activa === o.valor}
            onClick={() => setActiva(o.valor)}
            className={`press h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${activa === o.valor ? "bg-ink text-ink-foreground" : "text-foreground/70 hover:text-foreground"}`}
          >
            {o.texto}
          </button>
        ))}
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-[15px] font-semibold">Cuándo termina</legend>
        <label className={opcion}>
          <input type="radio" name="termino" checked={!abierta} onChange={() => setAbierta(false)} className="mt-0.5 size-4 shrink-0" />
          <span className="flex flex-1 flex-col gap-2">
            En una fecha (ese día incluido)
            <Input type="date" value={hasta} min={hoy} disabled={abierta} onChange={(e) => setHasta(e.target.value)} className="min-h-11 max-w-56" aria-label="Último día de la campaña" />
          </span>
        </label>
        <label className={opcion}>
          <input type="radio" name="termino" checked={abierta} onChange={() => setAbierta(true)} className="mt-0.5 size-4 shrink-0" />
          <span>Cuando la apague a mano</span>
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-[15px] font-semibold">Qué recibe el plan Gratis mientras dura</legend>
        <div className="flex flex-col gap-1">
          <Label htmlFor="c-arboles">Árboles</Label>
          <Input id="c-arboles" type="number" inputMode="numeric" min={1} max={1000} value={arboles} onChange={(e) => setArboles(e.target.value)} className="min-h-11 max-w-32" />
        </div>
        <label className={opcion}>
          <input type="checkbox" checked={especiesTodas} onChange={(e) => setEspeciesTodas(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>Las 30 especies (sin esto, solo las 16 fáciles)</span>
        </label>
        <label className={opcion}>
          <input type="checkbox" checked={yemaCompleto} onChange={(e) => setYemaCompleto(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>Yema completo (sin esto, solo la semana 1 de Raíz)</span>
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-[15px] font-semibold">Lista fundador (plan Full)</legend>
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="c-cupos">Cupos</Label>
            <Input id="c-cupos" type="number" inputMode="numeric" min={1} max={10000} value={cupos} onChange={(e) => setCupos(e.target.value)} className="min-h-11 w-28" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="c-pct">Descuento (%)</Label>
            <Input id="c-pct" type="number" inputMode="numeric" min={0} max={90} value={pct} onChange={(e) => setPct(e.target.value)} className="min-h-11 w-28" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="c-meses">Meses que dura</Label>
            <Input id="c-meses" type="number" inputMode="numeric" min={1} max={60} value={meses} disabled={permanente} onChange={(e) => setMeses(e.target.value)} className="min-h-11 w-28" />
          </div>
        </div>
        <label className={opcion}>
          <input type="checkbox" checked={permanente} onChange={(e) => setPermanente(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>Descuento para siempre (mientras mantenga la suscripción)</span>
        </label>
        <p className="max-w-[60ch] text-[13px] text-muted-foreground">
          Los cupos se cuentan sobre toda la lista: al llenarse no se anota nadie más, y quien sale libera su cupo. El descuento vale para quien se anote desde
          ahora; quienes ya están conservan el suyo.
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-[15px] font-semibold">Aviso que se ve en Planes</legend>
        <div className="flex flex-col gap-1">
          <Label htmlFor="c-nombre">Título</Label>
          <Input id="c-nombre" value={nombre} maxLength={60} required onChange={(e) => setNombre(e.target.value)} className="min-h-11" />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="c-aviso">Texto</Label>
          <Textarea id="c-aviso" value={aviso} maxLength={600} rows={6} onChange={(e) => setAviso(e.target.value)} aria-describedby="c-aviso-ayuda" className="text-[15px] leading-relaxed" />
          <div id="c-aviso-ayuda" className="flex flex-col gap-1 text-[13px] leading-relaxed text-muted-foreground">
            <p>Puedes escribir estas claves y se reemplazan solas por los datos de arriba, para que el texto no quede desfasado si cambias la campaña:</p>
            <ul className="flex flex-col gap-0.5">
              {VARIABLES_DEL_AVISO.map((v) => (
                <li key={v.clave}>
                  <code className="font-mono text-foreground">{v.clave}</code>: {v.que}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 rounded-2xl bg-muted p-4">
          <p className="text-[13px] font-semibold">Así se verá</p>
          <p className="text-[17px] leading-snug font-semibold">{nombre.trim() || "Sin título"}</p>
          <p className="text-[15px] leading-relaxed text-foreground/80">{vistaPrevia}</p>
        </div>
        {esEstandar ? (
          <p className="text-[13px] text-muted-foreground">Es el texto estándar.</p>
        ) : (
          <Button type="button" variant="outline" className="min-h-11 self-start" onClick={() => setAviso(estandar)}>
            Volver al texto estándar
          </Button>
        )}
      </fieldset>

      <Button type="submit" className="min-h-11 self-start" disabled={guardando}>
        Guardar
      </Button>
    </form>
  );
}
