// Base: React Native Reusables (MIT), con la escala de AgroFrutal.
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Text as RNText, type Role } from "react-native";
import { cn } from "./cn";

const variantes = cva("text-foreground", {
  variants: {
    variant: {
      default: "text-[17px] leading-6",
      titulo: "font-fuerte text-[32px] leading-9",
      seccion: "font-titulo text-[22px] leading-7",
      tarjeta: "font-fuerte text-[28px] leading-8",
      fila: "font-titulo text-[18px] leading-6",
      apoyo: "text-muted-foreground text-[15px] leading-5",
    },
  },
  defaultVariants: { variant: "default" },
});

const ROL: Partial<Record<string, Role>> = { titulo: "heading", seccion: "heading", tarjeta: "heading" };

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({ className, variant = "default", ...props }: React.ComponentProps<typeof RNText> & VariantProps<typeof variantes>) {
  const heredada = React.use(TextClassContext);
  return <RNText className={cn(variantes({ variant }), heredada, className)} role={variant ? ROL[variant] : undefined} {...props} />;
}

export { Text, TextClassContext };
