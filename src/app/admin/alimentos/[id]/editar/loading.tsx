export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-7 w-40 bg-muted animate-pulse rounded" />
      <div className="space-y-3 max-w-md">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1">
            <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            <div className="h-8 w-full bg-muted animate-pulse rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
