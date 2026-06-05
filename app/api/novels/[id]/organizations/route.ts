import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) return NextResponse.json({ error: "小说不存在" }, { status: 404 });

  const organizations = await db.organization.findMany({
    where: { novelId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(organizations);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) return NextResponse.json({ error: "小说不存在" }, { status: 404 });

  const body = await request.json();
  const { name, description, type } = body;
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "组织名称不能为空" }, { status: 400 });
  }
  const org = await db.organization.create({
    data: { name, description: description || null, type: type || null, novelId },
  });
  return NextResponse.json(org, { status: 201 });
}
