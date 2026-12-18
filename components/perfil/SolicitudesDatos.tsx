"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { NOMBRE_ESTADO, NOMBRE_TIPO, TIPOS_SOLICITUD, esTipo, estaAbierta, fechaCorta, type EstadoSolicitud, type TipoSolicitud } from "@/lib/privacy/solicitudes";
import { crearSolicitud } from "@/lib/privacy/solicitudes-acciones";
import { createClient } from "@/lib/supabase/client";

interface Solicitud {
  id: string;
  tipo: string;
  estado: string;
  recibida_at: string;
  vence_at: string;
  prorrogada_at: string | null;
  respuesta: string | null;
  levantado_at: string | null;
}

/** Perfil › Solicitudes de derechos: pedir algo sobre los propios datos y ver en qué va. */
export function SolicitudesDatos() {
  const [abierto, setAbierto] = useState(false);
  const [tipo, setTipo] = useState<TipoSolicitud>("rectificacion");
  const [detalle, setDetalle] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lista, setLista] = useState<Solicitud[]>([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      // El filtro importa para un administrador, que por RLS puede leerlas todas.
      const { data } = await supabase
        .from("gf_solicitudes_datos")
        .select("id, tipo, estado, recibida_at, vence_at, prorrogada_at, respuesta, levantado_at")
        .eq("user_id", user.id)
        .order("recibida_at", { ascending: false });
      if (vivo && data) setLista(data);
    })();
    return () => {
      vivo = false;
    };
  }, [version]);

  async function enviar() {
    setEnviando(true);
    setError(null);
    try {
      const r = await crearSolicitud({ tipo, detalle });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      toast.success(`Solicitud recibida. Te respondemos a más tardar el ${fechaCorta(r.venceAt)}.`);
      setDetalle("");
      setAbierto(false);
      setVersion((v) => v + 1);
    } catch {
      setError("No pudimos enviar tu solicitud. Revisa tu conexión.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">Solicitudes sobre tus datos</p>
          <p className="text-xs text-muted-foreground">
            Pide corregir, borrar o bloquear un dato, u oponerte a un uso. Respondemos en 30 días; un bloqueo, en 2 días hábiles.
          </p>
        </div>
        <Button variant="outline" className="min-h-11" onClick={() => setAbierto(true)}>
          Hacer una solicitud
        </Button>
      </div>

      {lista.length > 0 ? (
        <ul className="divide-y divide-border border-y border-border">
          {lista.map((s) => (
            <li key={s.id} className="flex flex-col gap-1 py-3">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                <span className="font-medium">{esTipo(s.tipo) ? NOMBRE_TIPO[s.tipo] : s.tipo}</span>
                <span>{s.levantado_at ? "Bloqueo levantado" : (NOMBRE_ESTADO[s.estado as EstadoSolicitud] ?? s.estado)}</span>
              </span>
              <span className="text-xs text-muted-foreground">
                Enviada el {fechaCorta(s.recibida_at)}
                {estaAbierta(s.estado) ? `. Respondemos a más tardar el ${fechaCorta(s.vence_at)}${s.prorrogada_at ? " (plazo prorrogado)" : ""}` : ""}.
              </span>
              {s.respuesta ? <p className="text-sm whitespace-pre-line">{s.respuesta}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Solicitud sobre tus datos</DialogTitle>
            <DialogDescription>Es gratis. Verás la respuesta aquí, en tu perfil.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="solicitud-tipo">Qué necesitas</Label>
              <Select items={NOMBRE_TIPO} value={tipo} onValueChange={(v) => setTipo(v as TipoSolicitud)}>
                <SelectTrigger id="solicitud-tipo" className="min-h-11 w-full">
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
              {tipo === "bloqueo" ? (
                <p className="text-xs text-muted-foreground">
                  Desde que la envías dejamos de usar tus datos para analítica, segmentos y publicidad. Tu huerto sigue funcionando.
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="solicitud-detalle">Detalle</Label>
              <Textarea
                id="solicitud-detalle"
                rows={4}
                maxLength={2000}
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                placeholder="Qué dato o uso quieres que revisemos y por qué"
              />
            </div>
            {error ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {error}
              </p>
            ) : null}
            <Button className="min-h-11" disabled={enviando} onClick={() => void enviar()}>
              {enviando ? "Enviando…" : "Enviar solicitud"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
