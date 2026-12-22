"use client"

import * as React from "react"
import { Eye, EyeOff, Lock } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

/**
 * Campo de contraseña con el botón para verla escrita. El botón no envía el
 * formulario ni quita lo escrito; al volver a tocarlo se oculta.
 */
export function PasswordInput(props: Omit<React.ComponentProps<"input">, "type">) {
  const [visible, setVisible] = React.useState(false)
  const Icono = visible ? EyeOff : Eye
  return (
    <InputGroup>
      <InputGroupAddon align="inline-start">
        <Lock aria-hidden />
      </InputGroupAddon>
      <InputGroupInput {...props} type={visible ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <InputGroupAddon align="inline-end" className="py-0 pr-0 has-[>button]:mr-0">
        <InputGroupButton
          size="icon-sm"
          className="relative size-10 rounded-lg text-muted-foreground after:absolute after:-inset-1 hover:text-foreground"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-controls={props.id}
          onClick={() => setVisible((v) => !v)}
        >
          <Icono className="size-[18px]" aria-hidden />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
