import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/characters — 获取某小说的所有角色
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const characters = await db.character.findMany({
    where: { novelId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(characters);
}

// POST /api/novels/[id]/characters — 为小说添加角色
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { name, personalityTags, alignment, backstory } = body;

  if (!name || typeof name !== "string") {
    return NextResponse.json(
      { error: "角色名称不能为空" },
      { status: 400 }
    );
  }

  const character = await db.character.create({
    data: {
      name,
      personalityTags: personalityTags || null,
      alignment: alignment || null,
      backstory: backstory || null,
      novelId,
    },
  });

  return NextResponse.json(character, { status: 201 });
}
