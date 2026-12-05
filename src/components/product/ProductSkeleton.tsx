export function ProductSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5"
        >
          <div className="skeleton-shimmer aspect-[4/3] w-full rounded-lg" />
          <div className="mt-3 flex justify-between">
            <div className="skeleton-shimmer h-3 w-16 rounded" />
            <div className="skeleton-shimmer h-4 w-14 rounded" />
          </div>
          <div className="skeleton-shimmer mt-2 h-4 w-full rounded" />
          <div className="skeleton-shimmer mt-1.5 h-4 w-3/4 rounded" />
          <div className="skeleton-shimmer mt-3 h-3 w-24 rounded" />
          <div className="skeleton-shimmer mt-4 h-8 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}
