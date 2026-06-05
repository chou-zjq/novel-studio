import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Pencil, MapPin } from "lucide-react";
import BackButton from "@/components/BackButton";

export const dynamic = "force-dynamic";

export default async function LocationDetailPage({ params }: { params: Promise<{ id: string; locId: string }> }) {
  const { id, locId } = await params;
  const novelId = parseInt(id);
  const location = await db.location.findUnique({ where: { id: parseInt(locId) } });
  if (!location || location.novelId !== novelId) notFound();

  return (
    <div className="max-w-2xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/locations`} label="地点" />
      <div className="flex items-start justify-between mt-4 mb-6">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <MapPin size={24} style={{ color: "var(--color-accent)" }} />
            {location.name}
          </h1>
          {location.type && (
            <span className="text-xs mt-1 inline-block px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}>
              {location.type}
            </span>
          )}
        </div>
        <Link href={`/novels/${novelId}/locations/${location.id}/edit`} className="btn-ghost">
          <Pencil size={14} />编辑
        </Link>
      </div>
      {location.description ? (
        <p className="leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>{location.description}</p>
      ) : (
        <p style={{ color: "var(--color-text-muted)" }}>暂无描述。</p>
      )}
    </div>
  );
}
