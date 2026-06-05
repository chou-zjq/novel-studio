import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// PUT /api/novels/[id]/chapters/reorder — 批量更新章节排序
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const body = await request.json();
  const { orderedIds } = body; // [3, 1, 2, 5, 4] — 新的顺序

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return NextResponse.json({ error: "orderedIds 不能为空" }, { status: 400 });
  }

  // 批量更新：每个章节的 order = 在数组中的索引
  await db.$transaction(
    orderedIds.map((chId: number, index: number) =>
      db.chapter.update({
        where: { id: chId, novelId },
        data: { order: index },
      })
    )
  );

  return NextResponse.json({ success: true });
}
