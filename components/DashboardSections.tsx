"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Pencil, Plus } from "lucide-react";
import EmptyState from "@/components/EmptyState";

interface SectionData {
  characters: {
    id: number;
    name: string;
    personalityTags: string | null;
    alignment: string | null;
    backstory: string | null;
  }[];
  worldSettings: {
    id: number;
    name: string;
    description: string | null;
    parentId: number | null;
  }[];
  chapters: {
    id: number;
    title: string;
    content: string | null;
    order: number;
  }[];
  timelineEvents: {
    id: number;
    title: string;
    description: string | null;
    year: number | null;
    month: number | null;
    timeline: { name: string } | null;
  }[];
}

export default function DashboardSections({
  novelId,
  data,
}: {
  novelId: number;
  data: SectionData;
}) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  function toggle(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div>
      {/* 角色 */}
      <CollapsibleHeader
        title="角色列表"
        count={data.characters.length}
        isOpen={!!openSections["characters"]}
        onToggle={() => toggle("characters")}
        addHref={`/novels/${novelId}/characters/new`}
      />
      {openSections["characters"] && (
        <SectionBody>
          {data.characters.length === 0 ? (
            <EmptyState message="暂无角色。" />
          ) : (
            <ItemList>
              {data.characters.map((char) => (
                <ItemRow
                  key={char.id}
                  editHref={`/novels/${novelId}/characters/${char.id}/edit`}
                >
                  <span className="font-semibold">{char.name}</span>
                  {char.personalityTags && (
                    <span className="ml-2">
                      {char.personalityTags
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .map((tag) => (
                          <TagBadge key={tag}>{tag}</TagBadge>
                        ))}
                    </span>
                  )}
                  {char.backstory && (
                    <p
                      className="text-sm mt-1 line-clamp-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {char.backstory}
                    </p>
                  )}
                </ItemRow>
              ))}
            </ItemList>
          )}
        </SectionBody>
      )}

      {/* 世界观 */}
      <CollapsibleHeader
        title="世界观设定"
        count={data.worldSettings.length}
        isOpen={!!openSections["world"]}
        onToggle={() => toggle("world")}
        addHref={`/novels/${novelId}/world-settings/new`}
      />
      {openSections["world"] && (
        <SectionBody>
          {data.worldSettings.length === 0 ? (
            <EmptyState message="暂无世界观设定。" />
          ) : (
            <ul className="space-y-2">
              {buildSettingTree(data.worldSettings).map((setting) => (
                <SettingItem
                  key={setting.id}
                  setting={setting}
                  novelId={novelId}
                />
              ))}
            </ul>
          )}
        </SectionBody>
      )}

      {/* 章节 */}
      <CollapsibleHeader
        title="剧情大纲"
        count={data.chapters.length}
        isOpen={!!openSections["chapters"]}
        onToggle={() => toggle("chapters")}
        addHref={`/novels/${novelId}/chapters/new`}
      />
      {openSections["chapters"] && (
        <SectionBody>
          {data.chapters.length === 0 ? (
            <EmptyState message="暂无章节。" />
          ) : (
            <ItemList>
              {data.chapters.map((ch) => (
                <ItemRow
                  key={ch.id}
                  editHref={`/novels/${novelId}/chapters/${ch.id}/edit`}
                >
                  <span
                    className="text-sm mr-2"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    #{ch.order}
                  </span>
                  <span className="font-semibold">{ch.title}</span>
                  {ch.content && (
                    <p
                      className="text-sm mt-1 line-clamp-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {ch.content}
                    </p>
                  )}
                </ItemRow>
              ))}
            </ItemList>
          )}
        </SectionBody>
      )}

      {/* 时间线 */}
      <CollapsibleHeader
        title="时间线"
        count={data.timelineEvents.length}
        isOpen={!!openSections["timeline"]}
        onToggle={() => toggle("timeline")}
        addHref={`/novels/${novelId}/timeline-events/new`}
      />
      {openSections["timeline"] && (
        <SectionBody>
          {data.timelineEvents.length === 0 ? (
            <EmptyState message="暂无时间线事件。" />
          ) : (
            <ItemList>
              {data.timelineEvents.map((ev) => (
                <ItemRow
                  key={ev.id}
                  editHref={`/novels/${novelId}/timeline-events/${ev.id}/edit`}
                >
                  {ev.timeline && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full border mr-2"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      {ev.timeline.name}
                    </span>
                  )}
                  <span
                    className="text-xs px-2 py-0.5 rounded mr-2"
                    style={{
                      backgroundColor: "var(--color-accent-light)",
                      color: "var(--color-accent)",
                    }}
                  >
                    {ev.year != null ? `${ev.year}年` : ""}
                    {ev.month != null ? `${ev.month}月` : ""}
                  </span>
                  <span className="font-semibold">{ev.title}</span>
                  {ev.description && (
                    <p
                      className="text-sm mt-1 line-clamp-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {ev.description}
                    </p>
                  )}
                </ItemRow>
              ))}
            </ItemList>
          )}
        </SectionBody>
      )}
    </div>
  );
}

// ---- 折叠面板头部 ----

function CollapsibleHeader({
  title,
  count,
  isOpen,
  onToggle,
  addHref,
}: {
  title: string;
  count: number;
  isOpen: boolean;
  onToggle: () => void;
  addHref: string;
}) {
  return (
    <div className="flex items-center justify-between mb-2">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 py-1 group"
      >
        <ChevronDown
          size={16}
          className="shrink-0 transition-transform"
          style={{
            transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
            color: "var(--color-text-muted)",
          }}
        />
        <span className="text-lg font-semibold">{title}</span>
        <span
          className="text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          ({count})
        </span>
      </button>
      <Link href={addHref} className="btn-primary text-xs">
        <Plus size={13} />
        添加
      </Link>
    </div>
  );
}

function SectionBody({ children }: { children: React.ReactNode }) {
  return <div className="mb-6">{children}</div>;
}

// ---- 复用组件（Dashboard 内联） ----

interface SettingWithChildren {
  id: number;
  name: string;
  description: string | null;
  children: SettingWithChildren[];
}

function buildSettingTree(
  flat: { id: number; name: string; description: string | null; parentId: number | null }[]
): SettingWithChildren[] {
  const map = new Map<number, SettingWithChildren>();
  const roots: SettingWithChildren[] = [];
  for (const s of flat) {
    map.set(s.id, { id: s.id, name: s.name, description: s.description, children: [] });
  }
  for (const s of flat) {
    const node = map.get(s.id)!;
    if (s.parentId && map.has(s.parentId)) {
      map.get(s.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

function SettingItem({
  setting,
  novelId,
  depth = 0,
}: {
  setting: SettingWithChildren;
  novelId: number;
  depth?: number;
}) {
  return (
    <>
      <li className="space-y-2">
        <div
          className="border rounded p-3 transition-colors"
          style={{ marginLeft: depth * 20, borderColor: "var(--color-border)" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="font-semibold">{setting.name}</span>
              {setting.description && (
                <p className="text-sm mt-1 line-clamp-1" style={{ color: "var(--color-text-secondary)" }}>
                  {setting.description}
                </p>
              )}
            </div>
            <EditLink href={`/novels/${novelId}/world-settings/${setting.id}/edit`} />
          </div>
        </div>
      </li>
      {setting.children.map((child) => (
        <SettingItem key={child.id} setting={child} novelId={novelId} depth={depth + 1} />
      ))}
    </>
  );
}

function ItemList({ children }: { children: React.ReactNode }) {
  return <ul className="space-y-2">{children}</ul>;
}

function ItemRow({ children, editHref }: { children: React.ReactNode; editHref: string }) {
  return (
    <li className="border rounded p-3 transition-colors" style={{ borderColor: "var(--color-border)" }}>
      <div className="flex items-start justify-between">
        <div>{children}</div>
        <EditLink href={editHref} />
      </div>
    </li>
  );
}

function EditLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm hover:underline shrink-0 ml-4"
      style={{ color: "var(--color-accent)" }}
    >
      <Pencil size={13} />
      编辑
    </Link>
  );
}

function TagBadge({ children }: { children: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs rounded-full mr-1"
      style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}
    >
      {children}
    </span>
  );
}
