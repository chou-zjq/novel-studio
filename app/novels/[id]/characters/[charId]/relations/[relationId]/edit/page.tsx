import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import EditRelationForm from "./EditRelationForm";

export const dynamic = "force-dynamic";

export default async function EditRelationPage({
  params,
}: {
  params: Promise<{
    id: string;
    charId: string;
    relationId: string;
  }>;
}) {
  const { id, charId, relationId: relId } = await params;
  const novelId = parseInt(id);
  const characterAId = parseInt(charId);
  const relationId = parseInt(relId);

  const relation = await db.characterRelation.findUnique({
    where: { id: relationId },
    include: {
      characterA: { select: { id: true, name: true } },
      characterB: { select: { id: true, name: true } },
    },
  });

  if (!relation || relation.novelId !== novelId) notFound();

  return (
    <EditRelationForm
      relationId={relation.id}
      novelId={novelId}
      characterAId={relation.characterA.id}
      characterAName={relation.characterA.name}
      characterBId={relation.characterB.id}
      characterBName={relation.characterB.name}
      currentType={relation.relationType}
      currentDescription={relation.description}
    />
  );
}
