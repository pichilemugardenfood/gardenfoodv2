"use client"

import * as React from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type OpcionesConfirmar = {
  titulo: string
  descripcion?: React.ReactNode
  /** Texto del botón que confirma. Nombra la acción: "Eliminar", no "Aceptar". */
  confirmar?: string
  cancelar?: string
  /** Acción que borra o no se puede deshacer: el botón va en rojo. */
  destructiva?: boolean
}

/**
 * Reemplazo de `window.confirm` con el diseño de la app.
 *
 * El cuadro del navegador ("localhost dice…") es lo que más delata que esto
 * es una página web. Este hook mantiene la misma ergonomía (una promesa que
 * resuelve true/false) para que el cambio en cada llamada sea de una línea:
 *
 *   const [confirmar, dialogoConfirmar] = useConfirmar()
 *   if (!(await confirmar({ titulo: "¿Eliminar?", destructiva: true }))) return
 *   ...
 *   return <>{...}{dialogoConfirmar}</>
 */
export function useConfirmar(): [
  (opciones: OpcionesConfirmar) => Promise<boolean>,
  React.ReactNode,
] {
  const [opciones, setOpciones] = React.useState<OpcionesConfirmar | null>(null)
  const [abierto, setAbierto] = React.useState(false)
  const resolver = React.useRef<((v: boolean) => void) | null>(null)

  const confirmar = React.useCallback((o: OpcionesConfirmar) => {
    // Una confirmación pendiente que se pisa cuenta como cancelada.
    resolver.current?.(false)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
      setOpciones(o)
      setAbierto(true)
    })
  }, [])

  const cerrar = React.useCallback((valor: boolean) => {
    resolver.current?.(valor)
    resolver.current = null
    // `opciones` se conserva para que el texto no desaparezca durante la
    // animación de salida.
    setAbierto(false)
  }, [])

  const dialogo = (
    <AlertDialog.Root
      open={abierto}
      onOpenChange={(o) => {
        if (!o) cerrar(false)
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 isolate z-50 bg-black/25 duration-150 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <AlertDialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex w-[min(calc(100%-2rem),24rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-2 rounded-2xl bg-popover p-5 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:p-6",
            "duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          )}
        >
          <AlertDialog.Title className="font-heading text-lg leading-tight font-semibold tracking-tight text-balance">
            {opciones?.titulo}
          </AlertDialog.Title>
          {opciones?.descripcion ? (
            <AlertDialog.Description className="text-sm text-pretty text-muted-foreground">
              {opciones.descripcion}
            </AlertDialog.Description>
          ) : null}
          <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" className="min-h-11 sm:min-h-10" onClick={() => cerrar(false)}>
              {opciones?.cancelar ?? "Cancelar"}
            </Button>
            <Button
              autoFocus
              variant={opciones?.destructiva ? "destructive" : "default"}
              className={cn(
                "min-h-11 sm:min-h-10",
                // En una confirmación destructiva el rojo tiene que leerse como
                // acción, no como aviso: relleno sólido, no el tinte suave.
                opciones?.destructiva &&
                  "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90"
              )}
              onClick={() => cerrar(true)}
            >
              {opciones?.confirmar ?? "Confirmar"}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )

  return [confirmar, dialogo]
}
