import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: {
      characters: {
        select: {
          id: true,
          name: true,
          personalityTags: true,
          alignment: true,
          backstory: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      worldSettings: {
        select: {
          id: true,
          name: true,
          description: true,
          parentId: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      volumes: {
        orderBy: { order: "asc" },
        select: { id: true, title: true, order: true },
      },
      chapters: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          content: true,
          order: true,
          volumeId: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      timelines: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          order: true,
          events: {
            orderBy: [{ year: "asc" }, { month: "asc" }, { order: "asc" }],
            select: {
              id: true,
              title: true,
              description: true,
              year: true,
              month: true,
              order: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      },
      characterRelations: {
        select: {
          id: true,
          characterAId: true,
          characterBId: true,
          relationType: true,
          description: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      locations: {
        select: {
          id: true,
          name: true,
          description: true,
          type: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      organizations: {
        select: {
          id: true,
          name: true,
          description: true,
          type: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const exportData = {
    exportedAt: new Date().toISOString(),
    novel: {
      id: novel.id,
      title: novel.title,
      description: novel.description,
      createdAt: novel.createdAt.toISOString(),
      updatedAt: novel.updatedAt.toISOString(),
    },
    characters: novel.characters,
    characterRelations: novel.characterRelations,
    worldSettings: novel.worldSettings,
    volumes: novel.volumes,
    chapters: novel.chapters,
    timelines: novel.timelines,
    locations: novel.locations,
    organizations: novel.organizations,
  };

  const filename = `${novel.title.replace(/[\\/:*?"<>|]/g, "_")}.json`;

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
    },
  });
}
