"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { agregarCultivo } from "@/lib/huerto/actions";
import type { Especie } from "@/lib/agronomy";
import { AvisoRiesgoEspecie, EtiquetaEspecieAptitud } from "@/components/huerto/AptitudEspecie";
import { useAptitudZona } from "@/hooks/useAptitudZona";

type Uso = { actual: number; limite: number | null };

export function AgregarCultivo({ especies, uso }: { especies: Especie[]; uso?: Uso }) {
  const [especie, setEspecie] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { aptitud } = useAptitudZona();

  const enLimite = !!uso && uso.limite !== null && uso.actual >= uso.limite;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!especie) {
      toast.error("Selecciona una especie.");
      return;
    }
    startTransition(async () => {
      const result = await agregarCultivo({ especie });
      if (result.error) {
        if ("limite" in result && result.limite) {
          toast.error(result.error, {
            action: { label: "Ver planes", onClick: () => router.push("/pricing") },
          });
        } else {
          toast.error(result.error);
        }
        return;
      }
      toast.success("Cultivo agregado a tu huerto.");
      setEspecie(null);
    });
  }

  if (enLimite) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 px-4 py-6 text-center">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Lock className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">
            Límite gratuito alcanzado ({uso?.limite}/{uso?.limite} cultivos)
          </p>
          <p className="text-xs text-muted-foreground">
            Pásate a Huertero para cultivos ilimitados, sin anuncios y logros de cosecha.
          </p>
        </div>
        <Button render={<Link href="/pricing" />}>Ver planes</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="especie">Especie</Label>
          {uso && uso.limite !== null ? (
            <span className="rounded-full bg-muted px-2 py-0.5 tabular-nums text-[11px] text-muted-foreground">
              {uso.actual}/{uso.limite} en plan gratuito
            </span>
          ) : null}
        </div>
        <Select value={especie ?? undefined} onValueChange={setEspecie}>
          <SelectTrigger id="especie" className="w-full min-h-12">
            <SelectValue placeholder="Elige una especie…" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {especies.map((e) => {
              const a = aptitud(e.dbKey);
              return (
                <SelectItem key={e.dbKey} value={e.dbKey} disabled={a.bloqueada}>
                  <EtiquetaEspecieAptitud nombre={e.nombre} sufijo={`— ${e.clima}`} aptitud={a} />
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        <AvisoRiesgoEspecie dbKey={especie} aptitud={especie ? aptitud(especie) : null} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          Se agrega con 1 planta; puedes ajustar la cantidad después desde tu
          lista de cultivos.
        </p>
      </div>
      <Button type="submit" className="min-h-12 w-full" disabled={pending}>
        {pending ? "Agregando…" : "Agregar al huerto"}
      </Button>
    </form>
  );
}
