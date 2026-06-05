"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { forceSimulation, forceLink, forceManyBody, forceCenter } from "d3-force";
import { zoom } from "d3-zoom";
import { select } from "d3-selection";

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
  height?: number;
}

interface SimNode extends GraphNode {
  x: number;
  y: number;
}

interface SimLink {
  source: SimNode;
  target: SimNode;
  relationType: string;
}

export default function CharacterGraph({ characters, relations, novelId, height = 400 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);

  const selectedChar = selectedNodeId
    ? characters.find((c) => c.id === selectedNodeId) ?? null
    : null;

  const selectedRelations = selectedNodeId
    ? relations
        .filter((r) => r.source === selectedNodeId || r.target === selectedNodeId)
        .map((r) => {
          const otherId = r.source === selectedNodeId ? r.target : r.source;
          const other = characters.find((c) => c.id === otherId);
          return { ...r, otherName: other?.name ?? "?" };
        })
    : [];

  // 动态节点大小：节点多时缩小以减轻标签重叠
  const nodeRadius = characters.length > 30 ? 12 : characters.length > 20 ? 14 : 16;

  // 用 data key 避免相同数据触发重新模拟
  const dataKey = characters.map((c) => `${c.id}:${c.name}`).join(",") + "|" +
    relations.map((r) => `${r.source}-${r.target}-${r.relationType}`).join(",");
  const prevDataKey = useRef("");
  const simRef = useRef<ReturnType<typeof forceSimulation<SimNode>> | null>(null);

  useEffect(() => {
    if (dataKey === prevDataKey.current) return;
    prevDataKey.current = dataKey;

    if (characters.length === 0 || !containerRef.current || !svgRef.current) return;

    // 停止旧模拟
    if (simRef.current) simRef.current.stop();

    const width = containerRef.current.clientWidth;

    const nodes: SimNode[] = characters.map((c) => ({
      ...c,
      x: width / 2 + (Math.random() - 0.5) * 80,
      y: height / 2 + (Math.random() - 0.5) * 80,
    }));

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const links: SimLink[] = relations
      .map((rel) => {
        const source = nodeMap.get(rel.source);
        const target = nodeMap.get(rel.target);
        if (!source || !target) return null;
        return { source, target, relationType: rel.relationType };
      })
      .filter(Boolean) as SimLink[];

    const nodeCount = nodes.length;
    const linkDistance = nodeCount > 25 ? 180 : nodeCount > 15 ? 150 : 120;
    const chargeStrength = nodeCount > 25 ? -600 : nodeCount > 15 ? -450 : -350;

    const sim = forceSimulation<SimNode>(nodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(linkDistance)
      )
      .force("charge", forceManyBody().strength(chargeStrength))
      .force("center", forceCenter(width / 2, height / 2))
      .on("tick", () => updatePositions());

    function updatePositions() {
      const svg = svgRef.current;
      if (!svg) return;

      const lineEls = svg.querySelectorAll<SVGLineElement>(".graph-link");
      lineEls.forEach((line, i) => {
        if (i < links.length) {
          const { source, target } = links[i];
          line.setAttribute("x1", String(source.x));
          line.setAttribute("y1", String(source.y));
          line.setAttribute("x2", String(target.x));
          line.setAttribute("y2", String(target.y));
        }
      });

      const labelEls = svg.querySelectorAll<SVGGElement>(".graph-link-label");
      labelEls.forEach((g, i) => {
        if (i < links.length) {
          const { source, target } = links[i];
          const mx = (source.x + target.x) / 2;
          const my = (source.y + target.y) / 2;
          g.setAttribute("transform", `translate(${mx}, ${my})`);
        }
      });

      const circleEls = svg.querySelectorAll<SVGCircleElement>(".graph-node");
      circleEls.forEach((circle, i) => {
        if (i < nodes.length) {
          circle.setAttribute("cx", String(nodes[i].x));
          circle.setAttribute("cy", String(nodes[i].y));
        }
      });

      const textEls = svg.querySelectorAll<SVGTextElement>(".graph-label");
      textEls.forEach((text, i) => {
        if (i < nodes.length) {
          text.setAttribute("x", String(nodes[i].x));
          text.setAttribute("y", String(nodes[i].y + 28));
        }
      });
    }

    // D3 zoom
    const svgEl = select(svgRef.current);
    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event) => {
        const g = gRef.current;
        if (g) {
          g.setAttribute("transform", event.transform.toString());
        }
      });

    simRef.current = sim;
    svgEl.call(zoomBehavior);

    return () => {
      sim.stop();
      svgEl.on(".zoom", null);
    };
  }, [characters, relations, dataKey]);

  if (characters.length === 0) return null;

  return (
    <div ref={containerRef} className="flex flex-col lg:flex-row gap-4">
      <div className="flex-1 min-w-0">
        <svg
          ref={svgRef}
          width="100%"
          height={height}
          className="overflow-visible"
          style={{ cursor: "grab" }}
        >
          <g ref={gRef}>
            {/* 连线 */}
            {relations
              .filter((r) => {
                const source = characters.find((c) => c.id === r.source);
                const target = characters.find((c) => c.id === r.target);
                return source && target;
              })
              .map((rel, i) => {
                const isHl =
                  selectedNodeId &&
                  (rel.source === selectedNodeId || rel.target === selectedNodeId);
                return (
                  <g key={i}>
                    <line
                      className="graph-link"
                      stroke={isHl ? "var(--color-accent)" : "var(--color-border)"}
                      strokeWidth={isHl ? 2.5 : 1}
                      strokeOpacity={selectedNodeId && !isHl ? 0.08 : 0.5}
                    />
                    <g
                      className="graph-link-label"
                      style={{ pointerEvents: "none" }}
                    >
                      <rect
                        x={-28}
                        y={-10}
                        width={56}
                        height={18}
                        rx={4}
                        fill="var(--color-bg)"
                        stroke={isHl ? "var(--color-accent)" : "var(--color-border)"}
                        strokeWidth={0.5}
                        opacity={selectedNodeId && !isHl ? 0.15 : 0.85}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={10}
                        fill={
                          isHl
                            ? "var(--color-accent)"
                            : "var(--color-text-secondary)"
                        }
                        opacity={selectedNodeId && !isHl ? 0.2 : 1}
                      >
                        {rel.relationType}
                      </text>
                    </g>
                  </g>
                );
              })}

            {/* 节点 */}
            {characters.map((char) => {
              const isSelected = selectedNodeId === char.id;
              const isDimmed = selectedNodeId && !isSelected && !relations.some(
                (r) =>
                  (r.source === selectedNodeId && r.target === char.id) ||
                  (r.target === selectedNodeId && r.source === char.id)
              );
              return (
                <g key={char.id}>
                  <circle
                    className="graph-node"
                    r={isSelected ? nodeRadius + 8 : nodeRadius}
                    fill={isSelected ? "var(--color-accent)" : "var(--color-accent-light)"}
                    stroke="var(--color-accent)"
                    strokeWidth={isSelected ? 3 : 1.5}
                    opacity={isDimmed ? 0.15 : 1}
                    style={{ cursor: "pointer", transition: "opacity 0.2s, r 0.2s" }}
                    onClick={() =>
                      setSelectedNodeId(isSelected ? null : char.id)
                    }
                  />
                  <text
                    className="graph-label"
                    textAnchor="middle"
                    fontSize={isSelected ? 12 : characters.length > 25 ? 9 : 11}
                    fontWeight={isSelected ? 600 : 400}
                    fill="var(--color-text-primary)"
                    opacity={isDimmed ? 0.15 : 1}
                    style={{ pointerEvents: "none", transition: "opacity 0.2s" }}
                  >
                    {char.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <p
          className="text-xs text-center mt-1"
          style={{ color: "var(--color-text-muted)" }}
        >
          滚轮缩放 · 拖拽平移 · 点击节点查看详情{selectedNodeId ? " · 再次点击取消选中" : ""}
        </p>
      </div>

      {/* 侧边信息面板 */}
      {selectedChar && (
        <div
          className="lg:w-64 shrink-0 border rounded-lg p-4 space-y-3"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">{selectedChar.name}</h3>
            <button
              onClick={() => setSelectedNodeId(null)}
              className="text-xs hover:underline"
              style={{ color: "var(--color-text-muted)" }}
            >
              关闭
            </button>
          </div>

          {selectedChar.alignment && (
            <span
              className="inline-block text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              {selectedChar.alignment}
            </span>
          )}

          {selectedChar.personalityTags && (
            <div>
              <span
                className="text-xs font-medium block mb-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                性格标签
              </span>
              <div className="flex flex-wrap gap-1">
                {selectedChar.personalityTags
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
            </div>
          )}

          {selectedChar.backstory && (
            <div>
              <span
                className="text-xs font-medium block mb-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                背景故事
              </span>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {selectedChar.backstory}
              </p>
            </div>
          )}

          {selectedRelations.length > 0 && (
            <div>
              <span
                className="text-xs font-medium block mb-1"
                style={{ color: "var(--color-text-muted)" }}
              >
                相关关系
              </span>
              <ul className="space-y-1">
                {selectedRelations.map((r, i) => (
                  <li
                    key={i}
                    className="text-xs flex items-center gap-1.5"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    <span
                      className="px-1.5 py-0.5 rounded text-xs"
                      style={{
                        backgroundColor: "var(--color-accent-light)",
                        color: "var(--color-accent)",
                      }}
                    >
                      {r.relationType}
                    </span>
                    <Link
                      href={`/novels/${novelId}/characters/${r.source === selectedNodeId ? r.target : r.source}`}
                      className="font-medium hover:underline"
                      style={{ color: "var(--color-accent)" }}
                    >
                      {r.otherName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={`/novels/${novelId}/characters/${selectedChar.id}`}
            className="block text-xs text-center hover:underline pt-2 border-t"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-accent)",
            }}
          >
            查看完整档案 &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
