import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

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

  const timelines = await db.timeline.findMany({
    where: { novelId },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(timelines);
}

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
  const { name, description, order } = body;

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "年号名称不能为空" }, { status: 400 });
  }

  const timeline = await db.timeline.create({
    data: {
      name,
      description: description || null,
      order: typeof order === "number" ? order : 0,
      novelId,
    },
  });

  return NextResponse.json(timeline, { status: 201 });
}
