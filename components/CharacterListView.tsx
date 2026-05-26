"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Plus, Check } from "lucide-react";
import StaggerList from "@/components/StaggerList";
import EmptyState from "@/components/EmptyState";
import BatchActionBar from "@/components/BatchActionBar";

interface Character {
  id: number;
  name: string;
  personalityTags: string | null;
  alignment: string | null;
  backstory: string | null;
}

export default function CharacterListView({
  characters,
  novelId,
}: {
  characters: Character[];
  novelId: number;
}) {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const filtered = search.trim()
    ? characters.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
      )
    : characters;

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleBatchDelete = async () => {
    setIsDeleting(true);
    const res = await fetch("/api/characters/batch", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selectedIds) }),
    });
    if (res.ok) {
      setSelectedIds(new Set());
      router.refresh();
    }
    setIsDeleting(false);
  };

  const handleClearSelection = () => setSelectedIds(new Set());

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">角色列表</h2>
        <Link
          href={`/novels/${novelId}/characters/new`}
          className="btn-primary"
        >
          <Plus size={15} />
          添加角色
        </Link>
      </div>

      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: "var(--color-text-muted)" }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索角色名称..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm transition-colors"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-surface)",
            color: "var(--color-text-primary)",
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          message={
            search.trim()
              ? "没有匹配的角色。"
              : "暂无角色，点击右上角添加。"
          }
        />
      ) : (
        <StaggerList className="space-y-2">
          {filtered.map((char) => {
            const selected = selectedIds.has(char.id);
            return (
              <div key={char.id} className="flex items-center gap-2">
                {/* 复选框 */}
                <button
                  onClick={() => toggleSelect(char.id)}
                  className="shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors"
                  style={{
                    borderColor: selected
                      ? "var(--color-accent)"
                      : "var(--color-border)",
                    backgroundColor: selected
                      ? "var(--color-accent)"
                      : "transparent",
                  }}
                >
                  {selected && (
                    <Check size={12} strokeWidth={3} color="#fff" />
                  )}
                </button>

                {/* 角色卡片 */}
                <Link
                  href={`/novels/${novelId}/characters/${char.id}`}
                  className="flex-1 block border rounded-lg p-4 transition-colors"
                  style={{
                    borderColor: selected
                      ? "var(--color-accent)"
                      : "var(--color-border)",
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{char.name}</span>
                        {char.alignment && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: "var(--color-accent-light)",
                              color: "var(--color-accent)",
                            }}
                          >
                            {char.alignment}
                          </span>
                        )}
                      </div>
                      {char.personalityTags && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {char.personalityTags
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean)
                            .map((tag) => (
                              <span
                                key={tag}
                                className="text-xs px-2 py-0.5 rounded-full border"
                                style={{
                                  borderColor: "var(--color-border)",
                                  color: "var(--color-text-secondary)",
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                        </div>
                      )}
                      {char.backstory && (
                        <p
                          className="text-sm mt-2 line-clamp-1"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {char.backstory}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </StaggerList>
      )}

      <BatchActionBar
        selectedCount={selectedIds.size}
        onDelete={handleBatchDelete}
        onClear={handleClearSelection}
        label="角色"
      />
    </section>
  );
}
