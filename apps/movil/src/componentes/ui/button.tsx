// Base: React Native Reusables (MIT). Píldoras altas que se hunden al tocar.
import { cva, type VariantProps } from "class-variance-authority";
import { Pressable, type PressableProps } from "react-native";
import { cn } from "./cn";
import { TextClassContext } from "./text";

const caja = cva("flex-row items-center justify-center gap-2 rounded-full active:scale-[0.97]", {
  variants: {
    variant: {
      default: "bg-primary",
      secondary: "bg-secondary",
      outline: "border-border bg-background border-2",
      ghost: "active:bg-stage",
    },
    size: { default: "min-h-14 px-6 py-3", sm: "min-h-12 px-5 py-2", icon: "h-12 w-12" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

const texto = cva("font-titulo text-center", {
  variants: {
    variant: { default: "text-primary-foreground", secondary: "text-secondary-foreground", outline: "text-foreground", ghost: "text-foreground" },
    size: { default: "text-[19px] leading-6", sm: "text-[17px] leading-6", icon: "" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export function Button({ className, variant, size, disabled, ...props }: PressableProps & VariantProps<typeof caja> & { className?: string }) {
  return (
    <TextClassContext value={texto({ variant, size })}>
      <Pressable role="button" disabled={disabled} className={cn(caja({ variant, size }), disabled && "opacity-50", className)} {...props} />
    </TextClassContext>
  );
}
