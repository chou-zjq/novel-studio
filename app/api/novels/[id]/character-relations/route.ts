import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/character-relations — 获取小说的所有角色关系
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const relations = await db.characterRelation.findMany({
    where: { novelId },
    include: {
      characterA: { select: { id: true, name: true } },
      characterB: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(relations);
}

// POST /api/novels/[id]/character-relations — 创建角色关系
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const body = await request.json();
  const { characterAId, characterBId, relationType, description } = body;

  if (!characterAId || !characterBId) {
    return NextResponse.json(
      { error: "请选择两个角色" },
      { status: 400 }
    );
  }

  if (characterAId === characterBId) {
    return NextResponse.json(
      { error: "不能选择同一个角色" },
      { status: 400 }
    );
  }

  // 验证两个角色都属于该小说
  const [charA, charB] = await Promise.all([
    db.character.findUnique({ where: { id: characterAId } }),
    db.character.findUnique({ where: { id: characterBId } }),
  ]);

  if (!charA || charA.novelId !== novelId) {
    return NextResponse.json(
      { error: "角色 A 不属于该小说" },
      { status: 400 }
    );
  }

  if (!charB || charB.novelId !== novelId) {
    return NextResponse.json(
      { error: "角色 B 不属于该小说" },
      { status: 400 }
    );
  }

  const relation = await db.characterRelation.create({
    data: {
      characterAId,
      characterBId,
      relationType: relationType || "其他",
      description: description || null,
      novelId,
    },
    include: {
      characterA: { select: { id: true, name: true } },
      characterB: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(relation, { status: 201 });
}
