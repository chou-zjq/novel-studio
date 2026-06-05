"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Users, Globe, Calendar, Loader2, Plus, ExternalLink } from "lucide-react";

interface EntityItem {
  id: number;
  name: string;
  title?: string | null;
  type?: string | null;
  alignment?: string | null;
  year?: number | null;
  month?: number | null;
  timeline?: { name: string } | null;
}

interface InfoPanelProps {
  novelId: number;
  chapterId?: number;
}

type Tab = "characters" | "locations" | "events";

const tabs: { key: Tab; label: string; icon: React.ElementType; addHref: string }[] = [
  { key: "characters", label: "角色", icon: Users, addHref: "/characters/new" },
  { key: "locations", label: "地点", icon: Globe, addHref: "/locations/new" },
  { key: "events", label: "事件", icon: Calendar, addHref: "/timeline-events/new" },
];

export default function InfoPanel({ novelId, chapterId }: InfoPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("characters");
  const [characters, setCharacters] = useState<EntityItem[]>([]);
  const [locations, setLocations] = useState<EntityItem[]>([]);
  const [events, setEvents] = useState<EntityItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!chapterId) return;
    setLoading(true);
    // 并行加载所有数据
    Promise.all([
      fetch(`/api/novels/${novelId}/characters`).then((r) => r.json()),
      fetch(`/api/novels/${novelId}/locations`).then((r) => r.json()),
      fetch(`/api/novels/${novelId}/timeline-events`).then((r) => r.json()),
    ])
      .then(([chars, locs, evts]) => {
        setCharacters(Array.isArray(chars) ? chars : []);
        setLocations(Array.isArray(locs) ? locs : []);
        setEvents(Array.isArray(evts) ? evts : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [novelId, chapterId]);

  if (!chapterId) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <p className="text-sm text-center" style={{ color: "var(--color-text-muted)" }}>
          选择左侧章节
          <br />
          开始写作
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* 标题栏 */}
      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--color-border)" }}>
        <span className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>信息</span>
      </div>

      {/* Tab 切换 */}
      <div className="flex border-b" style={{ borderColor: "var(--color-border)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium transition-colors"
            style={{
              color: activeTab === tab.key ? "var(--color-accent)" : "var(--color-text-muted)",
              borderBottom: activeTab === tab.key ? "2px solid var(--color-accent)" : "2px solid transparent",
            }}
          >
            <tab.icon size={13} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={18} className="animate-spin" style={{ color: "var(--color-text-muted)" }} />
          </div>
        ) : (
          <>
            {activeTab === "characters" && <EntityList items={characters} novelId={novelId} type="characters" />}
            {activeTab === "locations" && <EntityList items={locations} novelId={novelId} type="locations" />}
            {activeTab === "events" && (
              <EventList items={events} novelId={novelId} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function EntityList({ items, novelId, type }: { items: EntityItem[]; novelId: number; type: string }) {
  const tab = tabs.find((t) => t.key === type);
  if (!tab) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          {items.length} 个
        </span>
        <Link
          href={`/novels/${novelId}${tab.addHref}`}
          className="inline-flex items-center gap-0.5 text-xs hover:underline"
          style={{ color: "var(--color-accent)" }}
        >
          <Plus size={11} />添加
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>暂无</p>
      ) : (
        <ul className="space-y-1">
          {items.slice(0, 15).map((item) => (
            <li key={item.id}>
              <Link
                href={`/novels/${novelId}/${type}/${item.id}`}
                className="flex items-center gap-1.5 py-1 px-1.5 rounded text-sm hover:bg-[var(--color-bg-secondary)] transition-colors group"
                style={{ color: "var(--color-text-secondary)" }}
              >
                <span className="truncate flex-1 group-hover:underline">{item.name}</span>
                {item.alignment && (
                  <span className="text-xs shrink-0 px-1 py-0.5 rounded" style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}>
                    {item.alignment}
                  </span>
                )}
                {item.type && (
                  <span className="text-xs shrink-0" style={{ color: "var(--color-text-muted)" }}>
                    {item.type}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EventList({ items, novelId }: { items: EntityItem[]; novelId: number }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          {items.length} 个
        </span>
        <Link
          href={`/novels/${novelId}/timeline-events/new`}
          className="inline-flex items-center gap-0.5 text-xs hover:underline"
          style={{ color: "var(--color-accent)" }}
        >
          <Plus size={11} />添加
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>暂无</p>
      ) : (
        <ul className="space-y-1">
          {items.slice(0, 15).map((item) => (
            <li key={item.id}>
              <Link
                href={`/novels/${novelId}/timeline-events/${item.id}`}
                className="flex items-center gap-1.5 py-1 px-1.5 rounded text-sm hover:bg-[var(--color-bg-secondary)] transition-colors group"
                style={{ color: "var(--color-text-secondary)" }}
              >
                <span className="truncate flex-1 group-hover:underline">{item.title || item.name}</span>
                {item.year != null && (
                  <span className="text-xs shrink-0" style={{ color: "var(--color-text-muted)" }}>
                    {item.timeline?.name ?? ""} {item.year}年{item.month != null ? `${item.month}月` : ""}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
