import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const org = await db.organization.findUnique({ where: { id: parseInt(id) } });
  if (!org) return NextResponse.json({ error: "组织不存在" }, { status: 404 });
  return NextResponse.json(org);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const oid = parseInt(id);
  const existing = await db.organization.findUnique({ where: { id: oid } });
  if (!existing) return NextResponse.json({ error: "组织不存在" }, { status: 404 });

  const body = await request.json();
  const { name, description, type } = body;
  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return NextResponse.json({ error: "组织名称不能为空" }, { status: 400 });
  }
  const org = await db.organization.update({
    where: { id: oid },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(type !== undefined && { type }),
    },
  });
  return NextResponse.json(org);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const oid = parseInt(id);
  const existing = await db.organization.findUnique({ where: { id: oid } });
  if (!existing) return NextResponse.json({ error: "组织不存在" }, { status: 404 });
  await db.organization.delete({ where: { id: oid } });
  return NextResponse.json({ success: true });
}
