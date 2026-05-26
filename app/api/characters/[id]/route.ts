import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/characters/[id] — 获取单个角色
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const character = await db.character.findUnique({
    where: { id: parseInt(id) },
  });

  if (!character) {
    return NextResponse.json({ error: "角色不存在" }, { status: 404 });
  }

  return NextResponse.json(character);
}

// PUT /api/characters/[id] — 更新角色
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const charId = parseInt(id);

  const existing = await db.character.findUnique({ where: { id: charId } });
  if (!existing) {
    return NextResponse.json({ error: "角色不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { name, personalityTags, alignment, backstory } = body;

  const character = await db.character.update({
    where: { id: charId },
    data: {
      ...(name !== undefined && { name }),
      ...(personalityTags !== undefined && { personalityTags }),
      ...(alignment !== undefined && { alignment }),
      ...(backstory !== undefined && { backstory }),
    },
  });

  return NextResponse.json(character);
}

// DELETE /api/characters/[id] — 删除角色
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const charId = parseInt(id);

  const existing = await db.character.findUnique({ where: { id: charId } });
  if (!existing) {
    return NextResponse.json({ error: "角色不存在" }, { status: 404 });
  }

  await db.character.delete({ where: { id: charId } });

  return NextResponse.json({ success: true });
}
