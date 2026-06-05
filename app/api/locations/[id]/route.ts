import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const location = await db.location.findUnique({ where: { id: parseInt(id) } });
  if (!location) return NextResponse.json({ error: "地点不存在" }, { status: 404 });
  return NextResponse.json(location);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lid = parseInt(id);
  const existing = await db.location.findUnique({ where: { id: lid } });
  if (!existing) return NextResponse.json({ error: "地点不存在" }, { status: 404 });

  const body = await request.json();
  const { name, description, type } = body;
  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return NextResponse.json({ error: "地点名称不能为空" }, { status: 400 });
  }
  const location = await db.location.update({
    where: { id: lid },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(type !== undefined && { type }),
    },
  });
  return NextResponse.json(location);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lid = parseInt(id);
  const existing = await db.location.findUnique({ where: { id: lid } });
  if (!existing) return NextResponse.json({ error: "地点不存在" }, { status: 404 });
  await db.location.delete({ where: { id: lid } });
  return NextResponse.json({ success: true });
}
