import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/character-relations/[id] — 获取单个角色关系
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const relation = await db.characterRelation.findUnique({
    where: { id: parseInt(id) },
    include: {
      characterA: { select: { id: true, name: true } },
      characterB: { select: { id: true, name: true } },
    },
  });

  if (!relation) {
    return NextResponse.json({ error: "关系不存在" }, { status: 404 });
  }

  return NextResponse.json(relation);
}

// PUT /api/character-relations/[id] — 更新角色关系
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { relationType, description } = body;

  const existing = await db.characterRelation.findUnique({
    where: { id: parseInt(id) },
  });

  if (!existing) {
    return NextResponse.json({ error: "关系不存在" }, { status: 404 });
  }

  const relation = await db.characterRelation.update({
    where: { id: parseInt(id) },
    data: {
      ...(relationType !== undefined && { relationType }),
      ...(description !== undefined && { description }),
    },
    include: {
      characterA: { select: { id: true, name: true } },
      characterB: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(relation);
}

// DELETE /api/character-relations/[id] — 删除角色关系
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const existing = await db.characterRelation.findUnique({
    where: { id: parseInt(id) },
  });

  if (!existing) {
    return NextResponse.json({ error: "关系不存在" }, { status: 404 });
  }

  await db.characterRelation.delete({
    where: { id: parseInt(id) },
  });

  return NextResponse.json({ success: true });
}
