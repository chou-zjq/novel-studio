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
          name: true,
          personalityTags: true,
          alignment: true,
          backstory: true,
        },
      },
      worldSettings: {
        select: {
          id: true,
          name: true,
          description: true,
          parentId: true,
        },
      },
      chapters: {
        orderBy: { order: "asc" },
        select: {
          title: true,
          content: true,
          order: true,
        },
      },
      timelines: {
        orderBy: { order: "asc" },
        select: {
          name: true,
          description: true,
          events: {
            orderBy: [{ year: "asc" }, { month: "asc" }, { order: "asc" }],
            select: {
              title: true,
              description: true,
              year: true,
              month: true,
            },
          },
        },
      },
      characterRelations: {
        select: {
          relationType: true,
          description: true,
          characterA: { select: { name: true } },
          characterB: { select: { name: true } },
        },
      },
    },
  });

  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  // Build world setting tree
  type SettingNode = { id: number; name: string; description: string | null; children: SettingNode[] };
  const settingMap = new Map<number, SettingNode>();
  const roots: SettingNode[] = [];
  for (const s of novel.worldSettings) {
    settingMap.set(s.id, { id: s.id, name: s.name, description: s.description, children: [] });
  }
  for (const s of novel.worldSettings) {
    const node = settingMap.get(s.id)!;
    if (s.parentId && settingMap.has(s.parentId)) {
      settingMap.get(s.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const lines: string[] = [];

  // Title
  lines.push(`# ${novel.title}`);
  if (novel.description) {
    lines.push("");
    lines.push(`> ${novel.description}`);
  }
  lines.push("");

  // Characters
  lines.push("## 角色");
  lines.push("");
  for (const c of novel.characters) {
    lines.push(`### ${c.name}`);
    if (c.alignment) lines.push(`- **阵营**: ${c.alignment}`);
    if (c.personalityTags) lines.push(`- **性格标签**: ${c.personalityTags}`);
    if (c.backstory) {
      lines.push("");
      lines.push(c.backstory);
    }
    lines.push("");
  }

  // Character Relations
  if (novel.characterRelations.length > 0) {
    lines.push("## 角色关系");
    lines.push("");
    for (const r of novel.characterRelations) {
      const desc = r.description ? ` — ${r.description}` : "";
      lines.push(`- **${r.characterA.name}** ← ${r.relationType} → **${r.characterB.name}**${desc}`);
    }
    lines.push("");
  }

  // World Settings
  lines.push("## 世界观设定");
  lines.push("");

  function renderSettings(settings: SettingNode[], depth: number) {
    for (const s of settings) {
      const prefix = "  ".repeat(depth);
      lines.push(`${prefix}- **${s.name}**`);
      if (s.description) lines.push(`${prefix}  ${s.description}`);
      if (s.children.length > 0) {
        renderSettings(s.children, depth + 1);
      }
    }
  }
  renderSettings(roots, 0);
  lines.push("");

  // Chapters
  lines.push("## 剧情大纲");
  lines.push("");
  for (const ch of novel.chapters) {
    lines.push(`### 第 ${ch.order} 章 — ${ch.title}`);
    if (ch.content) {
      lines.push("");
      lines.push(ch.content);
    }
    lines.push("");
  }

  // Timelines
  for (const tl of novel.timelines) {
    lines.push(`## ${tl.name}`);
    if (tl.description) {
      lines.push("");
      lines.push(`> ${tl.description}`);
    }
    lines.push("");
    if (tl.events.length === 0) {
      lines.push("暂无事件。");
      lines.push("");
    } else {
      for (const ev of tl.events) {
        const date = ev.year != null
          ? `${ev.year}年${ev.month != null ? `${ev.month}月` : ""}`
          : "";
        lines.push(`- **${date}** — ${ev.title}`);
        if (ev.description) {
          lines.push(`  ${ev.description}`);
        }
      }
      lines.push("");
    }
  }

  const filename = `${novel.title.replace(/[\\/:*?"<>|]/g, "_")}.md`;

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
    },
  });
}
