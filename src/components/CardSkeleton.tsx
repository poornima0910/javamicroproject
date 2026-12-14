export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-slate-100 animate-pulse" />
          <div className="flex-1">
            <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
            <div className="h-6 w-16 bg-slate-200 rounded mt-2 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
