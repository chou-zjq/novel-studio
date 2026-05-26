export default function LoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto p-6 animate-pulse">
      <div className="h-8 w-48 rounded mb-4" style={{ backgroundColor: "var(--color-bg-secondary)" }} />
      <div className="h-4 w-72 rounded mb-6" style={{ backgroundColor: "var(--color-bg-secondary)" }} />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 rounded-lg"
            style={{ backgroundColor: "var(--color-bg-secondary)" }}
          />
        ))}
      </div>
    </div>
  );
}
