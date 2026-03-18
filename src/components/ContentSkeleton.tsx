import { Skeleton } from "@/components/ui/skeleton";

export function ChartSkeleton() {
  return (
    <div className="rounded-lg border bg-card shadow-sm p-4 animate-fade-in">
      <Skeleton className="h-4 w-48 mb-3" />
      <div className="h-[200px] flex items-end gap-2 px-4">
        {[65, 80, 45, 30, 55, 70, 35, 50, 25, 90].map((h, i) => (
          <Skeleton key={i} className="flex-1 rounded-t" style={{ height: `${h}%` }} />
        ))}
      </div>
      <Skeleton className="h-3 w-32 mx-auto mt-2" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="rounded-lg border bg-card shadow-sm overflow-hidden animate-fade-in">
      <div className="border-b bg-muted/80 px-4 h-10 flex items-center gap-8">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-14" />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-8 px-4 py-3 border-b last:border-0">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 flex-1 max-w-xs" />
          <Skeleton className="h-5 w-10 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function FiltersSkeleton() {
  return (
    <div className="flex flex-wrap gap-2 animate-fade-in">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-7 w-16 rounded-full" />
      ))}
    </div>
  );
}
