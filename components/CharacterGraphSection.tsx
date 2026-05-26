"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, GitGraph } from "lucide-react";
import CharacterGraph from "./CharacterGraph";

interface GraphNode {
  id: number;
  name: string;
  alignment: string | null;
  personalityTags: string | null;
  backstory: string | null;
}

interface GraphLink {
  source: number;
  target: number;
  relationType: string;
}

interface Props {
  characters: GraphNode[];
  relations: GraphLink[];
  novelId: number;
}

export default function CharacterGraphSection({
  characters,
  relations,
  novelId,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (characters.length === 0) return null;

  return (
    <section
      className="border rounded-lg"
      style={{ borderColor: "var(--color-border)" }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 rounded-t-lg transition-colors hover:brightness-95"
        style={{ backgroundColor: "var(--color-bg-secondary)" }}
      >
        <div className="flex items-center gap-2.5">
          <GitGraph
            size={18}
            style={{ color: "var(--color-accent)" }}
          />
          <span className="font-semibold text-sm">关系图谱</span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: "var(--color-accent-light)",
              color: "var(--color-accent)",
            }}
          >
            {characters.length}个角色 · {relations.length}个关系
          </span>
        </div>
        <div
          className="flex items-center gap-1 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          {isExpanded ? "收起" : "展开"}
          {isExpanded ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4 pt-0 border-t" style={{ borderColor: "var(--color-border)" }}>
          <CharacterGraph
            characters={characters}
            relations={relations}
            novelId={novelId}
            height={500}
          />
        </div>
      )}
    </section>
  );
}
