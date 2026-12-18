"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { gestionarSolicitud, registrarSolicitudPorCorreo, type Gestion, type Resultado } from "@/lib/admin/solicitudes";
import { NOMBRE_TIPO, TIPOS_SOLICITUD, estaAbierta, type TipoSolicitud } from "@/lib/privacy/solicitudes";

function useGuardar() {
  const router = useRouter();
  const [guardando, startTransition] = useTransition();
  const guardar = (accion: () => Promise<Resultado>, listo: string, alTerminar?: () => void) =>
    startTransition(async () => {
      try {
        const r = await accion();
        if (!r.ok) {
          toast.error(r.error);
          return;
        }
        toast.success(listo);
        alTerminar?.();
        router.refresh();
      } catch {
        toast.error("No se pudo guardar. Revisa tu conexión.");
      }
    });
  return { guardando, guardar };
}

export function GestionSolicitud({
  id,
  estado,
  sinCuenta,
  puedeProrrogar,
  puedeLevantar,
}: {
  id: string;
  estado: string;
  sinCuenta: boolean;
  puedeProrrogar: boolean;
  puedeLevantar: boolean;
}) {
  const [respuesta, setRespuesta] = useState("");
  const { guardando, guardar } = useGuardar();
  const enviar = (g: Gestion, listo: string) => guardar(() => gestionarSolicitud(g), listo);

  if (puedeLevantar) {
    return (
      <Button variant="outline" className="min-h-11 self-start" disabled={guardando} onClick={() => enviar({ accion: "levantar", id }, "Bloqueo levantado.")}>
        Levantar bloqueo
      </Button>
    );
  }
  if (!estaAbierta(estado)) return null;

  const vacia = respuesta.trim() === "";
  return (
    <div className="flex max-w-[70ch] flex-col gap-2">
      <Label htmlFor={`respuesta-${id}`}>{sinCuenta ? "Respuesta (envíasela tú por correo; aquí queda el registro)" : "Respuesta (la persona la ve en su perfil)"}</Label>
      <Textarea id={`respuesta-${id}`} rows={3} maxLength={4000} value={respuesta} onChange={(e) => setRespuesta(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button className="min-h-11" disabled={guardando || vacia} onClick={() => enviar({ accion: "aceptada", id, respuesta }, "Solicitud aceptada.")}>
          Aceptar
        </Button>
        <Button variant="outline" className="min-h-11" disabled={guardando || vacia} onClick={() => enviar({ accion: "rechazada", id, respuesta }, "Solicitud rechazada.")}>
          Rechazar
        </Button>
        {estado === "recibida" ? (
          <Button variant="ghost" className="min-h-11" disabled={guardando} onClick={() => enviar({ accion: "revisar", id }, "Marcada en revisión.")}>
            Marcar en revisión
          </Button>
        ) : null}
        {puedeProrrogar ? (
          <Button variant="ghost" className="min-h-11" disabled={guardando} onClick={() => enviar({ accion: "prorrogar", id }, "Plazo prorrogado 30 días.")}>
            Prorrogar 30 días
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function RegistrarSolicitud({ hoy }: { hoy: string }) {
  const [correo, setCorreo] = useState("");
  const [tipo, setTipo] = useState<TipoSolicitud>("acceso");
  const [detalle, setDetalle] = useState("");
  const [recibida, setRecibida] = useState(hoy);
  const { guardando, guardar } = useGuardar();

  return (
    <details className="rounded-2xl border px-4 py-3">
      <summary className="min-h-11 cursor-pointer content-center text-sm font-medium">Registrar una que llegó por correo</summary>
      <form
        className="flex max-w-[70ch] flex-col gap-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          guardar(() => registrarSolicitudPorCorreo({ correo, tipo, detalle, recibida }), "Solicitud registrada.", () => {
            setCorreo("");
            setDetalle("");
          });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="manual-correo">Correo de la persona</Label>
            <Input id="manual-correo" type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="manual-fecha">Fecha en que llegó</Label>
            <Input id="manual-fecha" type="date" required max={hoy} value={recibida} onChange={(e) => setRecibida(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="manual-tipo">Qué pide</Label>
          <Select items={NOMBRE_TIPO} value={tipo} onValueChange={(v) => setTipo(v as TipoSolicitud)}>
            <SelectTrigger id="manual-tipo" className="min-h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIPOS_SOLICITUD.map((t) => (
                <SelectItem key={t} value={t}>
                  {NOMBRE_TIPO[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="manual-detalle">Detalle</Label>
          <Textarea id="manual-detalle" rows={3} maxLength={2000} value={detalle} onChange={(e) => setDetalle(e.target.value)} />
        </div>
        <Button type="submit" className="min-h-11 self-start" disabled={guardando}>
          Registrar solicitud
        </Button>
      </form>
    </details>
  );
}
