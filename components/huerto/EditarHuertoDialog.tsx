"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { comunaMasCercana, comunasCercanas } from "@/lib/agronomy/centroides";
import { actualizarHuerto, fijarComunaHuerto } from "@/lib/huerto/huertos";

const AUTOMATICA = "";

/**
 * Editar huerto: el nombre y la comuna.
 *
 * La comuna de un huerto sale del punto del mapa donde está dibujado, y de ella
 * salen el clima, las fechas de la agenda y qué especies son aptas. Cerca de un
 * límite comunal el mapa puede elegir la vecina; aquí se corrige. El servidor
 * solo acepta comunas cercanas al huerto.
 */
export function EditarHuertoDialog({
  huerto,
  alCerrar,
  alGuardar,
}: {
  /** null = cerrado. `comuna` es la que el usuario fijó, o null si rige la del mapa. */
  huerto: { id: string; nombre: string; centro: { lat: number; lng: number }; comuna: string | null } | null;
  alCerrar: () => void;
  alGuardar: (id: string, cambios: { nombre?: string; comuna?: string | null }) => void;
}) {
  return (
    <Dialog open={huerto !== null} onOpenChange={(abrir) => (abrir ? null : alCerrar())}>
      <DialogContent className="sm:max-w-md">
        {huerto ? <Formulario key={huerto.id} huerto={huerto} alCerrar={alCerrar} alGuardar={alGuardar} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function Formulario({
  huerto,
  alCerrar,
  alGuardar,
}: {
  huerto: { id: string; nombre: string; centro: { lat: number; lng: number }; comuna: string | null };
  alCerrar: () => void;
  alGuardar: (id: string, cambios: { nombre?: string; comuna?: string | null }) => void;
}) {
  const router = useRouter();
  const [guardando, startTransition] = useTransition();
  const automatica = useMemo(() => comunaMasCercana(huerto.centro), [huerto.centro]);
  const vecinas = useMemo(() => comunasCercanas(huerto.centro, 6).filter((c) => c !== automatica), [huerto.centro, automatica]);
  const fijadaInicial = huerto.comuna && huerto.comuna !== automatica ? huerto.comuna : AUTOMATICA;
  const [nombre, setNombre] = useState(huerto.nombre);
  const [comuna, setComuna] = useState(fijadaInicial);
  const [aviso, setAviso] = useState<string | null>(null);

  function guardar() {
    const nombreNuevo = nombre.trim();
    const cambiaNombre = nombreNuevo.length > 0 && nombreNuevo !== huerto.nombre;
    const cambiaComuna = comuna !== fijadaInicial;
    if (!cambiaNombre && !cambiaComuna) {
      alCerrar();
      return;
    }
    startTransition(async () => {
      const cambios: { nombre?: string; comuna?: string | null } = {};
      if (cambiaNombre) {
        const r = await actualizarHuerto(huerto.id, { nombre: nombreNuevo });
        if (!r.ok) {
          toast.error(r.error);
          return;
        }
        cambios.nombre = nombreNuevo;
      }
      let noAptas: string[] = [];
      if (cambiaComuna) {
        const destino = comuna === AUTOMATICA ? null : comuna;
        const r = await fijarComunaHuerto(huerto.id, destino);
        if (!r.ok) {
          toast.error(r.error);
          if (cambios.nombre) alGuardar(huerto.id, cambios);
          return;
        }
        cambios.comuna = destino;
        noAptas = r.especiesNoAptas.map((e) => getEspeciePorDbKey(e)?.nombre ?? e);
      }
      alGuardar(huerto.id, cambios);
      router.refresh();
      if (noAptas.length > 0) {
        // Se queda abierto: es una consecuencia que la persona tiene que leer.
        setAviso(`En ${comuna || automatica} no son aptas: ${noAptas.join(", ")}. Siguen en el huerto, pero no podrás agregar más de esas.`);
        return;
      }
      toast.success("Huerto actualizado.");
      alCerrar();
    });
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <DialogHeader>
        <DialogTitle className="text-lg leading-tight">Editar huerto</DialogTitle>
        <DialogDescription className="text-[15px] text-foreground/80">El nombre con que lo ves y la comuna con que se calcula.</DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="huerto-nombre">Nombre</Label>
        <Input id="huerto-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} className="min-h-11" />
      </div>

      {automatica ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="huerto-comuna">Comuna del huerto</Label>
          <select
            id="huerto-comuna"
            value={comuna}
            disabled={guardando}
            onChange={(e) => {
              setComuna(e.target.value);
              setAviso(null);
            }}
            className="min-h-11 rounded-[1.05rem] border border-input bg-background px-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            <option value={AUTOMATICA}>{automatica} (la que indica el mapa)</option>
            {vecinas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            De la comuna salen el clima, las fechas de tu agenda y qué especies son aptas en este huerto. La tomamos del lugar donde lo dibujaste en el mapa.
            Cámbiala solo si tu huerto está cerca del límite y quedó en la comuna vecina.
          </p>
          {aviso ? (
            <p role="status" className="text-[13px] leading-relaxed text-destructive">
              {aviso}
            </p>
          ) : null}
        </div>
      ) : null}

      <DialogFooter>
        <Button type="button" variant="outline" className="min-h-11" onClick={alCerrar}>
          {aviso ? "Cerrar" : "Cancelar"}
        </Button>
        {aviso ? null : (
          <Button type="submit" className="min-h-11" disabled={guardando || nombre.trim().length === 0}>
            Guardar
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}
