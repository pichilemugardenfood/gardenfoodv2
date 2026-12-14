import { Skeleton } from "@/components/ui/skeleton";

/** La silueta de una lección, a pantalla completa como la lección misma. */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background" aria-busy="true" aria-label="Cargando la lección">
      <div className="mx-auto flex w-full max-w-xl items-center gap-2 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="h-2 flex-1 rounded-full" />
      </div>
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pt-5">
        <Skeleton className="aspect-[10/7] max-h-[34dvh] w-full rounded-[1.35rem]" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-5 w-3/5" />
      </div>
      <div className="border-t border-border">
        <div className="mx-auto w-full max-w-xl px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
