export function SkeletonLine({ width = "100%" }: { width?: string }) {
  return (
    <div
      className="h-4 rounded animate-pulse"
      style={{
        width,
        backgroundColor: "var(--color-border)",
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div
      className="border rounded-lg p-4 space-y-3"
      style={{ borderColor: "var(--color-border)" }}
    >
      <SkeletonLine width="60%" />
      <SkeletonLine width="80%" />
      <SkeletonLine width="40%" />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
