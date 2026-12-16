"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Crosshair,
  GitFork,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import type { DagEdge, DagNodeId, DagNodeSpec, ProblemItem } from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";

export interface DagNodeStat {
  solved: number;
  total: number;
  completed: boolean;
  inProgress: boolean;
  prereqsMet: boolean;
  problems: ProblemItem[];
}

export interface DagCanvasProps {
  nodes: DagNodeSpec[];
  edges: DagEdge[];
  nodeStats: Record<DagNodeId, DagNodeStat>;
  selectedNodeId: DagNodeId | null;
  recommendedNodeId: DagNodeId;
  onSelectNode: (id: DagNodeId) => void;
}

interface TransformState {
  x: number;
  y: number;
  scale: number;
}

interface ViewportSize {
  width: number;
  height: number;
}

const DESKTOP_STAGE_W = 960;
const DESKTOP_STAGE_H = 800;
const DESKTOP_TOP_OFFSET = 26;
const DESKTOP_NODE_H = 74;

const MOBILE_STAGE_W = 350;
const MOBILE_STAGE_H = 664;
const MOBILE_TOP_OFFSET = 22;
const MOBILE_NODE_H = 58;

const MIN_SCALE = 0.5;
const MAX_SCALE = 1.8;
const ZOOM_STEP = 0.15;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function buildCubicPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): string {
  const dy = Math.max(26, (y2 - y1) * 0.55);
  return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
}

function computeFitTransform(
  viewport: ViewportSize,
  stageW: number,
  stageH: number,
  isCompact: boolean
): TransformState {
  if (viewport.width <= 0 || viewport.height <= 0) {
    return { x: 0, y: 0, scale: 1 };
  }
  const padX = isCompact ? 16 : 48;
  const padTop = isCompact ? 14 : 68;
  const padBottom = isCompact ? 64 : 68;

  const availW = Math.max(120, viewport.width - padX * 2);
  const availH = Math.max(120, viewport.height - padTop - padBottom);
  const fitScale = clamp(Math.min(availW / stageW, availH / stageH, 1), MIN_SCALE, 1);

  const scaledW = stageW * fitScale;
  const scaledH = stageH * fitScale;
  const x = (viewport.width - scaledW) / 2;
  const y = padTop + Math.max(0, (availH - scaledH) / 2);

  return { x, y, scale: fitScale };
}

function computeCenteredTransform(
  viewport: ViewportSize,
  stageW: number,
  stageH: number,
  scale: number,
  isCompact: boolean
): TransformState {
  if (viewport.width <= 0 || viewport.height <= 0) {
    return { x: 0, y: 0, scale };
  }
  const padTop = isCompact ? 12 : 54;
  const padBottom = isCompact ? 60 : 60;
  const availH = Math.max(120, viewport.height - padTop - padBottom);
  const scaledW = stageW * scale;
  const scaledH = stageH * scale;
  return {
    x: (viewport.width - scaledW) / 2,
    y: padTop + (availH - scaledH) / 2,
    scale,
  };
}

export function DagCanvas({
  nodes,
  edges,
  nodeStats,
  selectedNodeId,
  recommendedNodeId,
  onSelectNode,
}: DagCanvasProps) {
  const locale = useLocale();
  const t = useT();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<ViewportSize>({ width: 0, height: 0 });
  const [userTransform, setUserTransform] = useState<TransformState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setViewport((prev) =>
        Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
          ? prev
          : { width, height }
      );
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isCompact = viewport.width > 0 && viewport.width < 640;
  const stageW = isCompact ? MOBILE_STAGE_W : DESKTOP_STAGE_W;
  const stageH = isCompact ? MOBILE_STAGE_H : DESKTOP_STAGE_H;
  const topOffset = isCompact ? MOBILE_TOP_OFFSET : DESKTOP_TOP_OFFSET;
  const nodeH = isCompact ? MOBILE_NODE_H : DESKTOP_NODE_H;

  const autoTransform = useMemo(
    () => computeFitTransform(viewport, stageW, stageH, isCompact),
    [viewport, stageW, stageH, isCompact]
  );

  const transform = userTransform ?? autoTransform;

  const nodeMap = useMemo(() => {
    const map = new Map<DagNodeId, DagNodeSpec>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [nodes]);

  const zoomAtCenter = useCallback(
    (delta: number) => {
      setUserTransform((prev) => {
        const current = prev ?? autoTransform;
        const nextScale = clamp(
          Math.round((current.scale + delta) * 100) / 100,
          MIN_SCALE,
          MAX_SCALE
        );
        if (viewport.width <= 0 || viewport.height <= 0) {
          return { ...current, scale: nextScale };
        }
        const cx = viewport.width / 2;
        const cy = viewport.height / 2;
        const ratio = nextScale / current.scale;
        return {
          x: cx - (cx - current.x) * ratio,
          y: cy - (cy - current.y) * ratio,
          scale: nextScale,
        };
      });
    },
    [autoTransform, viewport.height, viewport.width]
  );

  const handleFit = useCallback(() => {
    setUserTransform(computeFitTransform(viewport, stageW, stageH, isCompact));
  }, [isCompact, stageH, stageW, viewport]);

  const handleCenter = useCallback(() => {
    setUserTransform((prev) => {
      const current = prev ?? autoTransform;
      return computeCenteredTransform(
        viewport,
        stageW,
        stageH,
        current.scale,
        isCompact
      );
    });
  }, [autoTransform, isCompact, stageH, stageW, viewport]);

  const handleReset = useCallback(() => {
    setUserTransform(
      computeCenteredTransform(viewport, stageW, stageH, 1, isCompact)
    );
  }, [isCompact, stageH, stageW, viewport]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-dag-ui='true']")) return;

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: transform.x,
      originY: transform.y,
      moved: false,
    };
    suppressClickRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointer events
      }
    }

    if (drag.moved) {
      setUserTransform({
        x: drag.originX + dx,
        y: drag.originY + dy,
        scale: transform.scale,
      });
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (drag.moved) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release error
      }
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      zoomAtCenter(delta);
      return;
    }

    setUserTransform((prev) => {
      const current = prev ?? autoTransform;
      return {
        ...current,
        x: current.x - e.deltaX * 0.7,
        y: current.y - e.deltaY * 0.7,
      };
    });
  };

  const handleNodeClick = (id: DagNodeId) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    onSelectNode(id);
  };

  const zoomPercent = Math.round(transform.scale * 100);
  const highlightedNodeId = selectedNodeId ?? recommendedNodeId;

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onWheel={handleWheel}
      className={`nc-dot-grid relative h-full w-full select-none overflow-hidden bg-[var(--nc-bg-canvas)] touch-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Top-Left Legend Pill (Desktop sm+) */}
      <div
        data-dag-ui="true"
        className="absolute left-4 top-3.5 z-20 hidden max-w-[calc(100%-2rem)] flex-wrap items-center gap-2.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)]/95 px-3.5 py-2 shadow-sm backdrop-blur-md sm:flex"
      >
        <div className="flex items-center gap-2">
          <GitFork className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <span className="text-xs font-bold text-[var(--nc-fg)]">
            {locale === "en" ? "Algorithm Roadmap" : "Peta Belajar"}
          </span>
          <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
            {t.roadmap.subtitleBadge}
          </span>
        </div>

        <span
          aria-hidden="true"
          className="h-4 w-px bg-[var(--nc-border-subtle)]"
        />

        <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--nc-fg-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--nc-emerald)]" />
            <span>{t.roadmap.legendCompleted}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--nc-brand)]" />
            <span>
              {locale === "en" ? "In Progress" : "Berjalan"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--nc-border-strong)]" />
            <span>
              {locale === "en" ? "Upcoming" : "Berikutnya"}
            </span>
          </span>
        </div>
      </div>

      {/* Transformed Interactive DAG Stage */}
      <div
        style={{
          width: `${stageW}px`,
          height: `${stageH}px`,
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transformOrigin: "0 0",
          transition: isDragging ? "none" : "transform 240ms var(--nc-ease-out)",
        }}
        className="absolute left-0 top-0 will-change-transform"
      >
        {/* Cubic Bezier Edges Layer */}
        <svg
          width={stageW}
          height={stageH}
          viewBox={`0 0 ${stageW} ${stageH}`}
          className="pointer-events-none absolute inset-0 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="dag-arrow-emerald"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke="var(--nc-emerald)"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
            <marker
              id="dag-arrow-slate"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke="var(--nc-border-strong)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
          </defs>

          {edges.map((edge) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const startX = isCompact ? fromNode.mobileX : fromNode.x;
            const startY =
              (isCompact ? fromNode.mobileY : fromNode.y) +
              topOffset +
              nodeH / 2;
            const endX = isCompact ? toNode.mobileX : toNode.x;
            const endY =
              (isCompact ? toNode.mobileY : toNode.y) +
              topOffset -
              nodeH / 2 -
              2;

            const prereqComplete = nodeStats[edge.from]?.completed ?? false;
            const touchesSelected =
              selectedNodeId !== null &&
              (edge.from === selectedNodeId || edge.to === selectedNodeId);
            const isDimmed = selectedNodeId !== null && !touchesSelected;
            const useEmerald = prereqComplete;
            const showFlowOverlay = prereqComplete || touchesSelected;
            const pathD = buildCubicPath(startX, startY, endX, endY);

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={
                    useEmerald ? "var(--nc-emerald)" : "var(--nc-border-strong)"
                  }
                  strokeWidth={useEmerald ? 2.4 : 1.8}
                  strokeOpacity={isDimmed ? 0.25 : useEmerald ? 0.92 : 0.7}
                  markerEnd={
                    useEmerald
                      ? "url(#dag-arrow-emerald)"
                      : "url(#dag-arrow-slate)"
                  }
                  className="transition-opacity duration-200"
                />
                {showFlowOverlay && !isDimmed ? (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--nc-emerald-bright)"
                    strokeWidth={useEmerald ? 2.4 : 2}
                    strokeOpacity={useEmerald ? 0.75 : 0.55}
                    className="nc-dag-flow"
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        {/* 11 Cobalt Topic Nodes */}
        {nodes.map((node) => {
          const stat = nodeStats[node.id];
          const pct =
            stat && stat.total > 0
              ? Math.round((stat.solved / stat.total) * 100)
              : 0;
          const isSelected = selectedNodeId === node.id;
          const isHighlighted = highlightedNodeId === node.id;
          const isDimmed = selectedNodeId !== null && !isSelected;

          const cx = isCompact ? node.mobileX : node.x;
          const cy = (isCompact ? node.mobileY : node.y) + topOffset;

          const nodeW = isCompact
            ? node.tier === 1 || node.tier === 6
              ? 214
              : node.tier === 5
                ? 106
                : 152
            : node.tier === 5
              ? 248
              : 266;

          const title = isCompact
            ? locale === "en"
              ? node.shortEn
              : node.shortId
            : locale === "en"
              ? node.titleEn
              : node.titleId;

          const activeBadgeText =
            locale === "en"
              ? `Active Topic · ${stat?.solved ?? 0}/${stat?.total ?? 0}`
              : `Topik Aktif · ${stat?.solved ?? 0}/${stat?.total ?? 0}`;

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleNodeClick(node.id)}
              aria-pressed={isSelected}
              aria-label={`${locale === "en" ? node.titleEn : node.titleId}: ${stat?.solved ?? 0} / ${stat?.total ?? 0} ${t.roadmap.sidebar.solvedSuffix}`}
              style={{
                left: `${cx}px`,
                top: `${cy}px`,
                width: `${nodeW}px`,
                height: `${nodeH}px`,
                "--nc-delay": `${120 + node.tier * 60}ms`,
              } as React.CSSProperties}
              className={`nc-node-in group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border bg-[#3b5bdb] text-left text-white transition-all duration-200 hover:scale-[1.02] hover:bg-[#4666e5] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-emerald)] dark:bg-[#282828] dark:hover:bg-[#3e3e3e] ${
                isCompact ? "px-2.5 py-2" : "px-4 py-3"
              } ${
                isHighlighted
                  ? "nc-emerald-pulse z-10 border-[var(--nc-emerald-bright)] ring-2 ring-[var(--nc-emerald)] shadow-[0_0_26px_rgba(34,197,94,0.42)] dark:shadow-[0_0_26px_rgba(54,173,163,0.45)]"
                  : "border-[#5c7cfa]/80 shadow-md shadow-black/15 dark:border-[#3e3e3e] dark:shadow-black/35"
              } ${isDimmed ? "opacity-35 hover:opacity-85" : "opacity-100"}`}
            >
              {/* Active Emerald Floating Badge */}
              {isHighlighted ? (
                <span className="nc-slide-down pointer-events-none absolute -top-7 left-0 inline-flex items-center rounded-full bg-[var(--nc-emerald)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#041718] shadow-sm whitespace-nowrap">
                  {activeBadgeText}
                </span>
              ) : null}

              <div className="flex items-start justify-between gap-2">
                <span
                  className={`truncate font-bold leading-snug text-white ${
                    isCompact ? "text-[11px]" : "text-[13px]"
                  }`}
                >
                  {title}
                </span>
                <span
                  className={`shrink-0 font-mono font-semibold text-blue-100/95 tabular-nums ${
                    isCompact ? "text-[10px]" : "text-[11px]"
                  }`}
                >
                  {stat?.solved ?? 0}/{stat?.total ?? 0}
                </span>
              </div>

              {/* Internal Emerald Progress Bar */}
              <div
                className={`w-full overflow-hidden rounded-full bg-[#152259]/75 dark:bg-[#1a1a1a]/85 ${
                  isCompact ? "mt-2 h-1.5" : "mt-3 h-2"
                }`}
              >
                <div
                  className="h-full rounded-full bg-[var(--nc-emerald)]"
                  data-nc-bar style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Mobile Legend Pill (bottom-left < sm) */}
      <div
        data-dag-ui="true"
        className="absolute bottom-3 left-3 z-20 flex items-center gap-2.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)]/95 px-2.5 py-1.5 text-[11px] font-medium text-[var(--nc-fg-muted)] shadow-sm backdrop-blur-md sm:hidden"
      >
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[var(--nc-emerald)]" />
          <span>{t.roadmap.legendCompleted}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[var(--nc-brand)]" />
          <span>{locale === "en" ? "Upcoming" : "Berikutnya"}</span>
        </span>
      </div>

      {/* Zoom & Viewport Toolbar (bottom-left on desktop, bottom-right on mobile) */}
      <div
        data-dag-ui="true"
        className="absolute bottom-3 right-3 z-20 flex items-center gap-0.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)]/95 p-1 shadow-sm backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-auto"
      >
        <button
          type="button"
          onClick={() => zoomAtCenter(-ZOOM_STEP)}
          aria-label={t.roadmap.controls.zoomOut}
          title={t.roadmap.controls.zoomOut}
          className="nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--nc-fg-secondary)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <span className="min-w-[42px] text-center font-mono text-[11px] font-bold text-[var(--nc-fg)] tabular-nums">
          {zoomPercent}%
        </span>

        <button
          type="button"
          onClick={() => zoomAtCenter(ZOOM_STEP)}
          aria-label={t.roadmap.controls.zoomIn}
          title={t.roadmap.controls.zoomIn}
          className="nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--nc-fg-secondary)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <span
          aria-hidden="true"
          className="mx-0.5 h-4 w-px bg-[var(--nc-border-subtle)]"
        />

        <button
          type="button"
          onClick={handleFit}
          aria-label={t.roadmap.controls.fitView}
          title={t.roadmap.controls.fitView}
          className="nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--nc-fg-secondary)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleCenter}
          aria-label={t.roadmap.controls.centerView}
          title={t.roadmap.controls.centerView}
          className="nc-press hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--nc-fg-secondary)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)] sm:flex"
        >
          <Crosshair className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label={t.roadmap.controls.resetView}
          title={t.roadmap.controls.resetView}
          className="nc-press hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--nc-fg-secondary)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)] sm:flex"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
