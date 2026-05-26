import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import RelationForm from "./RelationForm";

export const dynamic = "force-dynamic";

export default async function NewRelationPage({
  params,
}: {
  params: Promise<{ id: string; charId: string }>;
}) {
  const { id, charId } = await params;
  const novelId = parseInt(id);
  const characterId = parseInt(charId);

  const [novel, characters] = await Promise.all([
    db.novel.findUnique({ where: { id: novelId } }),
    db.character.findMany({
      where: { novelId, id: { not: characterId } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!novel) notFound();

  // 验证当前角色存在
  const currentChar = await db.character.findUnique({
    where: { id: characterId },
    select: { id: true, name: true },
  });

  if (!currentChar || currentChar.id !== characterId) notFound();

  return (
    <RelationForm
      novelId={novelId}
      characterAId={characterId}
      characterAName={currentChar.name}
      characters={characters}
    />
  );
}
