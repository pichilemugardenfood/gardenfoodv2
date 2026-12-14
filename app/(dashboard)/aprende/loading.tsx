import { PageHeaderSkeleton } from "@/components/layout/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-7" aria-busy="true" aria-label="Cargando las lecciones">
      <PageHeaderSkeleton />
      <Skeleton className="h-44 w-full rounded-[1.65rem]" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-12 w-72 max-w-full rounded-full" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
