import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import WorldTreeView from "@/components/WorldTreeView";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WorldSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: {
      worldSettings: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          parentId: true,
        },
      },
    },
  });

  if (!novel) notFound();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">世界观设定</h1>
        <Link
          href={`/novels/${novelId}/world-settings/new`}
          className="btn-primary"
        >
          <Plus size={15} />
          添加设定
        </Link>
      </div>

      <WorldTreeView settings={novel.worldSettings} novelId={novelId} />
    </div>
  );
}
