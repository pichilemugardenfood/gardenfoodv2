"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { ConsentPreferences } from "@/components/cmp/ConsentPreferences";
import { UbicacionForm } from "@/components/perfil/UbicacionForm";
import { DescargarDatos } from "@/components/perfil/DescargarDatos";
import { SolicitudesDatos } from "@/components/perfil/SolicitudesDatos";
import { ThemeSelector } from "@/components/perfil/ThemeSelector";
import { MiPlan } from "@/components/planes/MiPlan";
import { eliminarMiCuenta } from "@/lib/privacy/actions";
import { clearLocalConsent } from "@/lib/consent/token";
import { getDeviceId } from "@/lib/telemetry/device";
import { createClient } from "@/lib/supabase/client";

export default function PerfilPage() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [borrarOpen, setBorrarOpen] = useState(false);
  const [confirmacion, setConfirmacion] = useState("");
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState<string | null>(null);

  function revocarEleccion() {
    clearLocalConsent();
    setOpen(false);
  }

  async function confirmarSupresion() {
    setBorrando(true);
    setErrorBorrado(null);
    const resultado = await eliminarMiCuenta(confirmacion.trim());
    setBorrando(false);
    if (!resultado.ok) {
      setErrorBorrado(resultado.error);
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    clearLocalConsent();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader titulo="Perfil" descripcion="Tu plan, tu ubicación y tus preferencias de privacidad." />
      <Card>
        <CardContent className="flex flex-col gap-4">
          <MiPlan />
          {/* El tipo de suelo se movió a la ficha de cada especie
              (Riego › Tipo de suelo), donde se ve el efecto en litros y
              frecuencia al cambiarlo. Sigue siendo un dato del perfil. */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Tu comuna</p>
            <p className="text-xs text-muted-foreground">
              Usamos tu comuna para calcular alertas agroclimáticas y
              recomendaciones de cultivo.
            </p>
            <UbicacionForm />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div>
              <p className="text-sm font-medium">Guía de bienvenida</p>
              <p className="text-xs text-muted-foreground">
                El recorrido corto que explica dónde está cada cosa en la app.
              </p>
            </div>
            <Button variant="outline" className="min-h-11" render={<Link href="/huerto?bienvenida=1" />}>
              Ver la guía
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div>
              <p className="text-sm font-medium">Modo claro u oscuro</p>
              <p className="text-xs text-muted-foreground">
                El oscuro está pensado para revisar la ficha de noche. Se
                guarda en este dispositivo y no cambia nada de tus datos.
              </p>
            </div>
            <ThemeSelector />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div>
              <p className="text-sm font-medium">Ajustes de privacidad</p>
              <p className="text-xs text-muted-foreground">
                Revisa o cambia tus consentimientos de datos. Los cambios se
                aplican de inmediato.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="min-h-11" onClick={() => setOpen(true)}>
                Gestionar
              </Button>
              <Button variant="ghost" className="min-h-11 text-muted-foreground" onClick={revocarEleccion}>
                Restablecer elección
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <div>
              <p className="text-sm font-medium">Tus derechos sobre tus datos</p>
              <p className="text-xs text-muted-foreground">
                Descarga una copia de todo lo que guardamos de ti o elimina tu
                cuenta definitivamente.
              </p>
            </div>
            <div className="flex gap-2">
              <DescargarDatos />
              <Button variant="ghost" className="min-h-11 text-destructive" onClick={() => setBorrarOpen(true)}>
                Eliminar mi cuenta
              </Button>
            </div>
          </div>
          <SolicitudesDatos />
        </CardContent>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <ConsentPreferences
          title="Ajustes de privacidad"
          deviceId={getDeviceId()}
          onConfirm={() => setOpen(false)}
        />
      </Dialog>
      <Dialog open={borrarOpen} onOpenChange={setBorrarOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Eliminar mi cuenta</DialogTitle>
            <DialogDescription>
              Se borrarán tu huerto, árboles, tareas, cosechas, historial de
              telemetría y tu cuenta, de forma definitiva. Si tienes una
              suscripción, la cancelamos en Mercado Pago y pierdes lo que quede
              del período pagado. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            {errorBorrado ? (
              <Alert variant="destructive" className="rounded-xl">
                <AlertTitle>No se pudo eliminar</AlertTitle>
                <AlertDescription>{errorBorrado}</AlertDescription>
              </Alert>
            ) : null}
            <Input
              placeholder="Escribe ELIMINAR para confirmar"
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              aria-label="Confirmación de eliminación"
            />
            <div className="flex gap-2">
              <Button variant="ghost" className="min-h-11 flex-1" onClick={() => setBorrarOpen(false)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                className="min-h-11 flex-1"
                disabled={borrando || confirmacion.trim() !== "ELIMINAR"}
                onClick={() => void confirmarSupresion()}
              >
                {borrando ? "Eliminando…" : "Eliminar definitivamente"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
