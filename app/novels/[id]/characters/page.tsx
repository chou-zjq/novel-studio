import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import CharacterListView from "@/components/CharacterListView";
import CharacterGraphSection from "@/components/CharacterGraphSection";

export const dynamic = "force-dynamic";

export default async function CharactersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const novelId = parseInt(id);

  const [novel, relations] = await Promise.all([
    db.novel.findUnique({
      where: { id: novelId },
      include: {
        characters: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            name: true,
            personalityTags: true,
            alignment: true,
            backstory: true,
          },
        },
      },
    }),
    db.characterRelation.findMany({
      where: { novelId },
      select: {
        characterAId: true,
        characterBId: true,
        relationType: true,
      },
    }),
  ]);

  if (!novel) notFound();

  const graphRelations = relations.map((r) => ({
    source: r.characterAId,
    target: r.characterBId,
    relationType: r.relationType,
  }));

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <h1 className="page-title">角色</h1>

      <CharacterGraphSection
        characters={novel.characters}
        relations={graphRelations}
        novelId={novelId}
      />

      <CharacterListView characters={novel.characters} novelId={novelId} />
    </div>
  );
}
