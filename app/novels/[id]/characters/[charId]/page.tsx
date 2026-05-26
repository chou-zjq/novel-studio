import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Pencil } from "lucide-react";
import BackButton from "@/components/BackButton";
import RelationList from "@/components/RelationList";

export const dynamic = "force-dynamic";

export default async function CharacterDetailPage({
  params,
}: {
  params: Promise<{ id: string; charId: string }>;
}) {
  const { id, charId } = await params;
  const novelId = parseInt(id);

  const character = await db.character.findUnique({
    where: { id: parseInt(charId) },
    include: {
      relationsFrom: {
        include: {
          characterB: { select: { id: true, name: true } },
        },
      },
      relationsTo: {
        include: {
          characterA: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!character || character.novelId !== novelId) notFound();

  // 合并两个方向的关系
  const allRelations = [
    ...character.relationsFrom.map((r) => ({
      id: r.id,
      otherName: r.characterB.name,
      otherId: r.characterB.id,
      relationType: r.relationType,
      description: r.description,
    })),
    ...character.relationsTo.map((r) => ({
      id: r.id,
      otherName: r.characterA.name,
      otherId: r.characterA.id,
      relationType: r.relationType,
      description: r.description,
    })),
  ];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/characters`} label="角色列表" />

      {/* 角色档案 */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold">{character.name}</h1>
              {character.alignment && (
                <span
                  className="text-sm px-3 py-1 rounded-full font-medium"
                  style={{
                    backgroundColor: "var(--color-accent-light)",
                    color: "var(--color-accent)",
                  }}
                >
                  {character.alignment}
                </span>
              )}
            </div>
          </div>
          <Link
            href={`/novels/${novelId}/characters/${character.id}/edit`}
            className="inline-flex items-center gap-1.5 text-sm hover:underline"
            style={{ color: "var(--color-accent)" }}
          >
            <Pencil size={14} />
            编辑
          </Link>
        </div>

        {character.personalityTags && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {character.personalityTags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full border"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {tag}
                </span>
              ))}
          </div>
        )}

        {character.backstory ? (
          <div
            className="rounded-lg border p-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <p
              className="text-sm whitespace-pre-wrap leading-relaxed"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {character.backstory}
            </p>
          </div>
        ) : (
          <p style={{ color: "var(--color-text-muted)" }} className="text-sm">
            暂无背景故事。
          </p>
        )}
      </div>

      {/* 角色关系 */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">
          角色关系（{allRelations.length}）
        </h2>
        <Link
          href={`/novels/${novelId}/characters/${character.id}/relations/new`}
          className="btn-primary"
        >
          + 添加关系
        </Link>
      </div>

      {allRelations.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)" }} className="text-sm">
          暂无关系，点击右上角添加。
        </p>
      ) : (
        <RelationList
          relations={allRelations}
          novelId={novelId}
          characterId={character.id}
        />
      )}
    </div>
  );
}
