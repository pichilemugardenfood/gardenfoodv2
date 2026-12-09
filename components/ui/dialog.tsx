"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/25 duration-200 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 sm:bg-black/10 sm:duration-100",
        className
      )}
      {...props}
    />
  )
}

/*
 * Dos formas de modal, una sola conducta en toda la app:
 *
 * - `default`: diálogo corto centrado (confirmaciones, avisos). Crece con su
 *   contenido, que es breve y no cambia de alto.
 * - `panel`: contenido largo o que carga datos (ficha, asistente, editar
 *   árbol, test de suelo). En el teléfono es una hoja que sube desde abajo,
 *   como en una app nativa; en escritorio, una ventana centrada. En ambos el
 *   encabezado queda fijo y el scroll vive en `DialogBody`, con barra delgada
 *   lejos de las esquinas redondeadas.
 *
 * `fill` fija el alto del panel. Úsalo cuando el contenido carga en etapas o
 * tiene pestañas: el popup va centrado con translate, así que cada cambio de
 * alto lo recentraba y el modal entero saltaba.
 */
const POPUP_DEFAULT =
  "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl bg-popover p-5 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-md sm:p-6 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"

const POPUP_PANEL = cn(
  "group/dialog fixed z-50 flex flex-col gap-0 overflow-hidden bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none",
  // Teléfono: hoja inferior a todo el ancho, respeta la zona segura.
  "inset-x-0 bottom-0 max-h-[92dvh] w-full rounded-t-[1.65rem] pb-[env(safe-area-inset-bottom)] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom data-closed:duration-200",
  // Desde sm: ventana centrada.
  "sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[88dvh] sm:w-[min(96vw,42rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:pb-0 sm:duration-150 sm:data-open:fade-in-0 sm:data-open:zoom-in-95 sm:data-open:slide-in-from-bottom-0 sm:data-closed:fade-out-0 sm:data-closed:zoom-out-95 sm:data-closed:slide-out-to-bottom-0",
  "motion-reduce:data-open:slide-in-from-bottom-0 motion-reduce:data-closed:slide-out-to-bottom-0 motion-reduce:data-open:fade-in-0 motion-reduce:data-closed:fade-out-0"
)

function DialogContent({
  className,
  children,
  showCloseButton = true,
  variant = "default",
  fill = false,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  variant?: "default" | "panel"
  /** Solo `panel`: alto fijo para que el contenido que carga no lo mueva. */
  fill?: boolean
}) {
  const panel = variant === "panel"
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-variant={variant}
        className={cn(
          panel ? POPUP_PANEL : POPUP_DEFAULT,
          panel && fill && "h-[92dvh] sm:h-[88dvh]",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className={panel ? "absolute top-3 right-3 sm:top-4 sm:right-4" : "absolute top-2 right-2"}
                size={panel ? "icon" : "icon-sm"}
              />
            }
          >
            <XIcon />
            <span className="sr-only">Cerrar</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-2",
        // En panel: banda fija arriba, separada del cuerpo por una hairline y
        // con espacio a la derecha para el botón de cerrar.
        "group-data-[variant=panel]/dialog:shrink-0 group-data-[variant=panel]/dialog:border-b group-data-[variant=panel]/dialog:px-5 group-data-[variant=panel]/dialog:pt-5 group-data-[variant=panel]/dialog:pr-14 group-data-[variant=panel]/dialog:pb-4 sm:group-data-[variant=panel]/dialog:px-6 sm:group-data-[variant=panel]/dialog:pt-6 sm:group-data-[variant=panel]/dialog:pr-16",
        className
      )}
      {...props}
    />
  )
}

/** Cuerpo con scroll propio del modal `panel`. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "scrollbar-fino min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 [scrollbar-gutter:stable] sm:px-6 sm:pb-6",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-5 -mb-5 flex flex-col-reverse gap-2 rounded-b-2xl border-t bg-muted/50 p-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end",
        "group-data-[variant=panel]/dialog:m-0 group-data-[variant=panel]/dialog:shrink-0 group-data-[variant=panel]/dialog:rounded-none group-data-[variant=panel]/dialog:px-5 sm:group-data-[variant=panel]/dialog:px-6",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Cerrar
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-lg leading-tight font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
