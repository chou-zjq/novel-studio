import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Plus, MapPin, Pencil } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function LocationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const novelId = parseInt(id);
  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: { locations: { orderBy: { createdAt: "desc" } } },
  });
  if (!novel) notFound();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">地点</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {novel.locations.length} 个地点
          </p>
        </div>
        <Link href={`/novels/${novelId}/locations/new`} className="btn-primary">
          <Plus size={15} />添加地点
        </Link>
      </div>
      {novel.locations.length === 0 ? (
        <EmptyState message="暂无地点，开始添加小说中的场景吧。" />
      ) : (
        <ul className="space-y-2">
          {novel.locations.map((loc) => (
            <li key={loc.id}>
              <Link
                href={`/novels/${novelId}/locations/${loc.id}`}
                className="flex items-center gap-3 p-4 border rounded-lg transition-colors hover:border-[var(--color-accent)]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <MapPin size={18} style={{ color: "var(--color-accent)" }} />
                <div className="flex-1 min-w-0">
                  <span className="font-medium">{loc.name}</span>
                  {loc.type && (
                    <span className="text-xs ml-2 px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}>
                      {loc.type}
                    </span>
                  )}
                  {loc.description && (
                    <p className="text-sm mt-0.5 truncate" style={{ color: "var(--color-text-muted)" }}>{loc.description}</p>
                  )}
                </div>
                <Pencil size={14} style={{ color: "var(--color-text-muted)" }} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
