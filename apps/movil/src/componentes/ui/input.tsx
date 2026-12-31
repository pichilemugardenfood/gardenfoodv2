// Base: React Native Reusables (MIT).
import type * as React from "react";
import { TextInput } from "react-native";
import { useTema } from "@/tema";
import { cn } from "./cn";

export function Input({ className, ...props }: React.ComponentProps<typeof TextInput> & { className?: string }) {
  const { color } = useTema();
  return (
    <TextInput
      className={cn("border-input bg-background text-foreground focus:border-primary min-h-14 w-full rounded-2xl border px-4 text-[17px]", className)}
      placeholderTextColor={color["muted-foreground"]}
      cursorColor={color.primary}
      selectionColor={color.primary}
      {...props}
    />
  );
}
