"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

/** Descarga la copia de los datos. Si el servidor no pudo reunirlos todos, lo dice en vez de bajar un archivo incompleto. */
export function DescargarDatos() {
  const [bajando, setBajando] = useState(false);

  async function descargar() {
    setBajando(true);
    try {
      const res = await fetch("/api/v1/privacy/export");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "No pudimos preparar tus datos. Vuelve a intentar.");
        return;
      }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = res.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "gardenfood-datos.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("No pudimos preparar tus datos. Revisa tu conexión.");
    } finally {
      setBajando(false);
    }
  }

  return (
    <Button variant="outline" className="min-h-11" disabled={bajando} onClick={() => void descargar()}>
      {bajando ? "Preparando…" : "Descargar mis datos"}
    </Button>
  );
}
