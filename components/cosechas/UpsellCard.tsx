import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export function UpsellCard({ titulo, descripcion }: { titulo: string; descripcion: string }) {
  return (
    <Card className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border-dashed px-6 py-8 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Lock className="size-5" aria-hidden />
      </span>
      <CardTitle className="text-base leading-tight">{titulo}</CardTitle>
      <CardDescription className="max-w-xs text-xs leading-relaxed">{descripcion}</CardDescription>
      <Button render={<Link href="/pricing" />}>Ver planes</Button>
    </Card>
  );
}
