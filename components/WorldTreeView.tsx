"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Plus, Check } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import BatchActionBar from "@/components/BatchActionBar";

interface FlatSetting {
  id: number;
  name: string;
  description: string | null;
  parentId: number | null;
}

interface TreeNode {
  id: number;
  name: string;
  description: string | null;
  children: TreeNode[];
}

function buildTree(flat: FlatSetting[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  const roots: TreeNode[] = [];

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

export default function WorldTreeView({
  settings,
  novelId,
}: {
  settings: FlatSetting[];
  novelId: number;
}) {
  const tree = useMemo(() => buildTree(settings), [settings]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const router = useRouter();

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
    const res = await fetch("/api/world-settings/batch", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selectedIds) }),
    });
    if (res.ok) {
      setSelectedIds(new Set());
      router.refresh();
    }
  };

  const handleClearSelection = () => setSelectedIds(new Set());

  if (tree.length === 0) {
    return <EmptyState message="暂无世界观设定，点击右上角添加。" />;
  }

  return (
    <>
      <ul className="space-y-0">
        {tree.map((node) => (
          <TreeNodeItem
            key={node.id}
            node={node}
            novelId={novelId}
            depth={0}
            selectedIds={selectedIds}
            onToggle={toggleSelect}
          />
        ))}
      </ul>

      <BatchActionBar
        selectedCount={selectedIds.size}
        onDelete={handleBatchDelete}
        onClear={handleClearSelection}
        label="设定"
      />
    </>
  );
}

function TreeNodeItem({
  node,
  novelId,
  depth,
  selectedIds,
  onToggle,
}: {
  node: TreeNode;
  novelId: number;
  depth: number;
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const hasChildren = node.children.length > 0;
  const selected = selectedIds.has(node.id);

  return (
    <>
      <li
        className="border-l-2 transition-colors"
        style={{
          marginLeft: depth * 20,
          borderColor: selected
            ? "var(--color-accent)"
            : showAdd
              ? "var(--color-accent)"
              : "var(--color-border)",
        }}
        onMouseEnter={() => setShowAdd(true)}
        onMouseLeave={() => setShowAdd(false)}
      >
        <div className="flex items-center gap-1 pl-3 py-2 pr-2">
          {/* 复选框 */}
          <button
            onClick={() => onToggle(node.id)}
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
            {selected && <Check size={12} strokeWidth={3} color="#fff" />}
          </button>

          {/* 展开/折叠按钮 */}
          <button
            onClick={() => setExpanded(!expanded)}
            className={`shrink-0 p-0.5 rounded transition-transform ${hasChildren ? "" : "opacity-30"}`}
            style={{
              transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
              color: "var(--color-text-muted)",
            }}
            aria-label={expanded ? "折叠" : "展开"}
          >
            <ChevronRight size={14} />
          </button>

          {/* 节点内容 */}
          <Link
            href={`/novels/${novelId}/world-settings/${node.id}`}
            className="flex-1 min-w-0 rounded px-2 py-1 -ml-1 transition-colors"
            style={{ color: "var(--color-text-primary)" }}
          >
            <span className="font-medium text-sm">{node.name}</span>
            {node.description && (
              <span
                className="text-xs ml-2 line-clamp-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                {node.description}
              </span>
            )}
          </Link>

          {/* 添加子级 */}
          {showAdd && (
            <Link
              href={`/novels/${novelId}/world-settings/new?parentId=${node.id}`}
              className="shrink-0 p-1 rounded transition-colors"
              style={{ color: "var(--color-accent)" }}
              title="添加子设定"
            >
              <Plus size={14} />
            </Link>
          )}
        </div>
      </li>

      {/* 子节点 */}
      {expanded &&
        hasChildren &&
        node.children.map((child) => (
          <TreeNodeItem
            key={child.id}
            node={child}
            novelId={novelId}
            depth={depth + 1}
            selectedIds={selectedIds}
            onToggle={onToggle}
          />
        ))}
    </>
  );
}
