import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const body = await request.json();
  const { orderedIds } = body;

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return NextResponse.json({ error: "orderedIds 不能为空" }, { status: 400 });
  }

  await db.$transaction(
    orderedIds.map((volId: number, index: number) =>
      db.volume.update({ where: { id: volId, novelId }, data: { order: index } })
    )
  );

  return NextResponse.json({ success: true });
}
