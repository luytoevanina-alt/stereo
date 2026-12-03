import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw, Scissors } from 'lucide-react';
import {
  buildCuboidVertices,
  buildTruncatedCuboidGeometry,
  CUBOID_EDGES,
  CUBOID_FACES,
  FaceId,
  isFaceFrontFacing,
  normalizeEdgeId,
  projectPoint,
  rotatePoint,
  VERTEX_LABELS,
  VertexId,
} from '../utils/geometry3d';
import { DiagramHighlight } from '../data/tasks';

interface ParallelepipedViewerProps {
  highlight: DiagramHighlight;
  onResetSignal?: number;
}

const FACE_COLORS: Record<FaceId, { fill: string; stroke: string }> = {
  bottom: { fill: 'rgba(16, 185, 129, 0.24)', stroke: '#059669' },
  top: { fill: 'rgba(14, 165, 233, 0.22)', stroke: '#0284C7' },
  front: { fill: 'rgba(59, 130, 246, 0.22)', stroke: '#2563EB' },
  back: { fill: 'rgba(139, 92, 246, 0.20)', stroke: '#7C3AED' },
  left: { fill: 'rgba(245, 158, 11, 0.24)', stroke: '#D97706' },
  right: { fill: 'rgba(236, 72, 153, 0.22)', stroke: '#DB2777' },
};

const DIAGONAL_COLORS: Record<'rose' | 'violet' | 'emerald', string> = {
  rose: '#E11D48',
  violet: '#7C3AED',
  emerald: '#059669',
};

const DEFAULT_YAW = -36;
const DEFAULT_PITCH = 20;

export const ParallelepipedViewer: React.FC<ParallelepipedViewerProps> = ({ highlight }) => {
  const [yaw, setYaw] = useState<number>(DEFAULT_YAW);
  const [pitch, setPitch] = useState<number>(DEFAULT_PITCH);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [showMainDiagonal, setShowMainDiagonal] = useState<boolean>(true);
  const [manualTruncated, setManualTruncated] = useState<boolean | null>(null);

  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Reset manual override whenever task explicitly enters or exits truncated mode
  useEffect(() => {
    setManualTruncated(null);
  }, [highlight.truncatedMode]);

  useEffect(() => {
    if (!autoRotate) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setYaw((prev) => ((prev + dt * 28 + 180) % 360) - 180);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoRotate]);

  const isTruncated = manualTruncated !== null ? manualTruncated : Boolean(highlight.truncatedMode);

  const boxA = highlight.boxScale?.a ?? 1.45;
  const boxB = highlight.boxScale?.b ?? 0.95;
  const boxC = highlight.boxScale?.c ?? 1.05;

  const width = 560;
  const height = 430;
  const cx = width / 2;
  const cy = height / 2 + 6;
  const scale = 175;

  const cuboidData = useMemo(() => {
    const rawVertices = buildCuboidVertices(boxA, boxB, boxC);
    const projected: Record<VertexId, { x: number; y: number; z: number }> = {
      A: projectPoint(rawVertices.A, yaw, pitch, cx, cy, scale),
      B: projectPoint(rawVertices.B, yaw, pitch, cx, cy, scale),
      C: projectPoint(rawVertices.C, yaw, pitch, cx, cy, scale),
      D: projectPoint(rawVertices.D, yaw, pitch, cx, cy, scale),
      A1: projectPoint(rawVertices.A1, yaw, pitch, cx, cy, scale),
      B1: projectPoint(rawVertices.B1, yaw, pitch, cx, cy, scale),
      C1: projectPoint(rawVertices.C1, yaw, pitch, cx, cy, scale),
      D1: projectPoint(rawVertices.D1, yaw, pitch, cx, cy, scale),
    };

    const faceVisibility = new Map<FaceId, boolean>();
    const faceDepths: Array<{ id: FaceId; z: number }> = [];

    CUBOID_FACES.forEach((face) => {
      faceVisibility.set(face.id, isFaceFrontFacing(face.normal, yaw, pitch));
      const avgZ =
        face.vertices.reduce((sum, vid) => sum + projected[vid].z, 0) / face.vertices.length;
      faceDepths.push({ id: face.id, z: avgZ });
    });

    faceDepths.sort((f1, f2) => f1.z - f2.z);

    return { rawVertices, projected, faceVisibility, faceDepths };
  }, [boxA, boxB, boxC, yaw, pitch, cx, cy]);

  const truncatedData = useMemo(() => {
    const geom = buildTruncatedCuboidGeometry(boxA, boxB, boxC, 0.27);
    const projectedVerts = geom.vertices.map((v) => projectPoint(v, yaw, pitch, cx, cy, scale));

    const sortedFaces = geom.faces
      .map((f, idx) => {
        const rotatedCenter = rotatePoint(f.center, yaw, pitch);
        const front = isFaceFrontFacing(f.normal, yaw, pitch);
        return { face: f, idx, depth: rotatedCenter.z, front };
      })
      .sort((a, b) => a.depth - b.depth);

    return { geom, projectedVerts, sortedFaces };
  }, [boxA, boxB, boxC, yaw, pitch, cx, cy]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    setAutoRotate(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    const dy = e.clientY - draggingRef.current.lastY;
    draggingRef.current.lastX = e.clientX;
    draggingRef.current.lastY = e.clientY;

    setYaw((prev) => prev + dx * 0.48);
    setPitch((prev) => Math.max(-75, Math.min(75, prev + dy * 0.42)));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingRef.current.active) {
      draggingRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    }
  };

  const highlightedFaces = new Set(highlight.faces ?? []);
  const highlightedEdges = new Set(
    (highlight.edges ?? []).map((edge) => {
      const found = CUBOID_EDGES.find((e) => e.id === edge);
      if (found) return found.id;
      if (edge.length === 2) {
        return normalizeEdgeId(edge[0] as VertexId, edge[1] as VertexId);
      }
      return edge;
    })
  );
  const highlightedVertices = new Set(highlight.vertices ?? []);

  const activeDiagonals = useMemo(() => {
    const list = [...(highlight.diagonals ?? [])];
    if (showMainDiagonal && !highlight.hideDefaultDiagonal && list.length === 0 && !isTruncated) {
      list.push({ from: 'A', to: 'C1', color: 'rose' });
    }
    return list;
  }, [highlight.diagonals, highlight.hideDefaultDiagonal, showMainDiagonal, isTruncated]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Diagram header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 truncate">
            {isTruncated
              ? 'Усечённый параллелепипед (8 спиленных вершин)'
              : 'Прямоугольный параллелепипед ABCDA₁B₁C₁D₁'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Потяните мышкой для вращения · пунктир — скрытые рёбра
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualTruncated((prev) => (prev === null ? !isTruncated : !prev))}
          aria-pressed={isTruncated}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isTruncated
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
          {isTruncated ? 'Обычный чертёж' : 'Спилить вершины'}
        </button>
      </div>

      {/* Interactive 3D SVG Canvas */}
      <div className="relative geometry-grid select-none">
        <svg
          data-testid="parallelepiped-svg"
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[430px] touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label={
            isTruncated
              ? 'Интерактивная 3D-модель прямоугольного параллелепипеда со спиленными вершинами'
              : 'Интерактивный 3D-чертеж прямоугольного параллелепипеда ABCDA1B1C1D1'
          }
        >
          <defs>
            <filter id="glow-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {!isTruncated ? (
            <>
              {/* 1. Highlighted faces sorted by depth */}
              {cuboidData.faceDepths.map(({ id }) => {
                const face = CUBOID_FACES.find((f) => f.id === id)!;
                const isHighlighted = highlightedFaces.has(id);
                const pointsAttr = face.vertices
                  .map((v) => {
                    const p = cuboidData.projected[v];
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(' ');

                const baseFill = cuboidData.faceVisibility.get(id)
                  ? 'rgba(241, 245, 249, 0.28)'
                  : 'rgba(226, 232, 240, 0.14)';

                return (
                  <polygon
                    key={id}
                    points={pointsAttr}
                    fill={isHighlighted ? FACE_COLORS[id].fill : baseFill}
                    stroke={isHighlighted ? FACE_COLORS[id].stroke : 'none'}
                    strokeWidth={isHighlighted ? 1.5 : 0}
                  />
                );
              })}

              {/* 2. Edges: hidden dashed first, then visible solid */}
              {CUBOID_EDGES.map((edge) => {
                const f0Visible = cuboidData.faceVisibility.get(edge.faces[0]) ?? false;
                const f1Visible = cuboidData.faceVisibility.get(edge.faces[1]) ?? false;
                const isVisible = f0Visible || f1Visible;
                const isHighlighted = highlightedEdges.has(edge.id);

                if (isVisible && !isHighlighted) return null;
                if (isVisible && isHighlighted) return null;

                const p1 = cuboidData.projected[edge.from];
                const p2 = cuboidData.projected[edge.to];

                return (
                  <line
                    key={`hidden-${edge.id}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={isHighlighted ? '#F59E0B' : '#94A3B8'}
                    strokeWidth={isHighlighted ? 3.2 : 1.75}
                    strokeDasharray="6 5"
                    strokeLinecap="round"
                  />
                );
              })}

              {CUBOID_EDGES.map((edge) => {
                const f0Visible = cuboidData.faceVisibility.get(edge.faces[0]) ?? false;
                const f1Visible = cuboidData.faceVisibility.get(edge.faces[1]) ?? false;
                const isVisible = f0Visible || f1Visible;
                if (!isVisible) return null;

                const isHighlighted = highlightedEdges.has(edge.id);
                const p1 = cuboidData.projected[edge.from];
                const p2 = cuboidData.projected[edge.to];

                return (
                  <line
                    key={`solid-${edge.id}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={isHighlighted ? '#F59E0B' : '#1E293B'}
                    strokeWidth={isHighlighted ? 4 : 2.3}
                    strokeLinecap="round"
                    filter={isHighlighted ? 'url(#glow-soft)' : undefined}
                  />
                );
              })}

              {/* 3. Diagonals */}
              {activeDiagonals.map((diag, idx) => {
                const p1 = cuboidData.projected[diag.from];
                const p2 = cuboidData.projected[diag.to];
                const strokeColor = DIAGONAL_COLORS[diag.color ?? 'rose'];
                const midX = (p1.x + p2.x) / 2;
                const midY = (p1.y + p2.y) / 2;

                return (
                  <g key={`diag-${diag.from}-${diag.to}-${idx}`}>
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={strokeColor}
                      strokeWidth={3}
                      strokeDasharray="7 4"
                      strokeLinecap="round"
                    />
                    <circle cx={p1.x} cy={p1.y} r={4.5} fill={strokeColor} />
                    <circle cx={p2.x} cy={p2.y} r={4.5} fill={strokeColor} />
                    <g transform={`translate(${midX}, ${midY - 12})`}>
                      <rect
                        x={-22}
                        y={-11}
                        width={44}
                        height={20}
                        rx={6}
                        fill="#FFFFFF"
                        stroke={strokeColor}
                        strokeWidth={1.4}
                      />
                      <text
                        x={0}
                        y={3}
                        textAnchor="middle"
                        className="text-[11px] font-bold font-mono"
                        fill={strokeColor}
                      >
                        {VERTEX_LABELS[diag.from]}
                        {VERTEX_LABELS[diag.to]}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 4. Dimension Labels (a, b, c) */}
              {highlight.dimensions && (
                <>
                  {(
                    [
                      { edge: ['A', 'D'] as [VertexId, VertexId], text: highlight.dimensions.a, color: '#2563EB', push: 24 },
                      { edge: ['D', 'C'] as [VertexId, VertexId], text: highlight.dimensions.b, color: '#059669', push: 26 },
                      { edge: ['C', 'C1'] as [VertexId, VertexId], text: highlight.dimensions.c, color: '#7C3AED', push: 34 },
                    ] as const
                  ).map((dim, idx) => {
                    const p1 = cuboidData.projected[dim.edge[0]];
                    const p2 = cuboidData.projected[dim.edge[1]];
                    const mx = (p1.x + p2.x) / 2;
                    const my = (p1.y + p2.y) / 2;
                    // Push perpendicular to edge away from cuboid center
                    const ex = p2.x - p1.x;
                    const ey = p2.y - p1.y;
                    let nx = -ey;
                    let ny = ex;
                    const nLen = Math.hypot(nx, ny) || 1;
                    nx /= nLen;
                    ny /= nLen;
                    if (nx * (mx - cx) + ny * (my - cy) < 0) {
                      nx = -nx;
                      ny = -ny;
                    }
                    const ox = mx + nx * dim.push;
                    const oy = my + ny * dim.push;

                    return (
                      <g key={`dim-${idx}`} transform={`translate(${ox}, ${oy})`}>
                        <rect
                          x={-26}
                          y={-11}
                          width={52}
                          height={22}
                          rx={6}
                          fill="#FFFFFF"
                          stroke={dim.color}
                          strokeWidth={1.5}
                        />
                        <text
                          x={0}
                          y={4}
                          textAnchor="middle"
                          className="text-[12px] font-bold font-mono tabular-nums"
                          fill={dim.color}
                        >
                          {dim.text}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* 5. Vertex dots & crisp labels */}
              {(Object.keys(cuboidData.projected) as VertexId[]).map((vid) => {
                const p = cuboidData.projected[vid];
                const isHl = highlightedVertices.has(vid);
                const dx = p.x - cx;
                const dy = p.y - cy;
                const dist = Math.hypot(dx, dy) || 1;
                const labelX = p.x + (dx / dist) * 20;
                const labelY = p.y + (dy / dist) * 20;

                return (
                  <g key={`v-${vid}`}>
                    {isHl && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={10}
                        fill="rgba(245, 158, 11, 0.28)"
                        stroke="#F59E0B"
                        strokeWidth={1.5}
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHl ? 5.5 : 4}
                      fill={isHl ? '#F59E0B' : '#0284C7'}
                      stroke="#FFFFFF"
                      strokeWidth={1.6}
                    />
                    <text
                      x={labelX}
                      y={labelY + 5}
                      textAnchor="middle"
                      className="text-[15px] font-bold"
                      fill={isHl ? '#B45309' : '#0F172A'}
                      style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 4 }}
                    >
                      {VERTEX_LABELS[vid]}
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            /* Truncated Cuboid Mode (8 cut vertices -> 14 faces, 24 vertices, 36 edges) */
            <>
              {truncatedData.sortedFaces.map(({ face, front }) => {
                if (!front) return null;
                const pts = face.vertexIndices
                  .map((vIdx) => {
                    const p = truncatedData.projectedVerts[vIdx];
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(' ');

                const isCut = face.kind === 'cut';
                const hlMode = highlight.truncatedHighlight ?? 'cutFaces';

                const fill = isCut
                  ? hlMode === 'cutFaces'
                    ? 'rgba(244, 63, 94, 0.55)'
                    : 'rgba(251, 146, 60, 0.35)'
                  : 'rgba(56, 189, 248, 0.22)';

                const stroke = isCut ? '#E11D48' : '#0284C7';

                return (
                  <polygon
                    key={face.id}
                    points={pts}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCut ? 2 : 1.5}
                    strokeLinejoin="round"
                  />
                );
              })}

              {/* Truncated edges (hidden dashed + front solid) */}
              {truncatedData.geom.edges.map((edge) => {
                const f0 = truncatedData.sortedFaces.find((f) => f.idx === edge.faceIndices[0]);
                const f1 = truncatedData.sortedFaces.find((f) => f.idx === edge.faceIndices[1]);
                const isFront = Boolean(f0?.front || f1?.front);
                const p1 = truncatedData.projectedVerts[edge.from];
                const p2 = truncatedData.projectedVerts[edge.to];
                const hlCutEdges = highlight.truncatedHighlight === 'cutEdges' && edge.kind === 'cut';

                return (
                  <line
                    key={edge.id}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={
                      hlCutEdges
                        ? isFront
                          ? '#7C3AED'
                          : '#C4B5FD'
                        : isFront
                        ? edge.kind === 'cut'
                          ? '#E11D48'
                          : '#1E293B'
                        : '#CBD5E1'
                    }
                    strokeWidth={hlCutEdges ? 3 : isFront ? 2 : 1.2}
                    strokeDasharray={isFront ? undefined : '4 4'}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* 24 vertices */}
              {truncatedData.projectedVerts.map((p, idx) => {
                const hlVerts = highlight.truncatedHighlight === 'vertices';
                return (
                  <circle
                    key={`tv-${idx}`}
                    cx={p.x}
                    cy={p.y}
                    r={hlVerts ? 4.4 : 2.8}
                    fill={hlVerts ? '#F59E0B' : '#0284C7'}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                );
              })}
            </>
          )}
        </svg>

        {/* Clean corner counter when in truncated mode */}
        {isTruncated && (
          <div className="px-5 py-2 bg-rose-50/90 border-t border-rose-100 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900">
            <span className="font-semibold">
              Модель со спиленными вершинами:
            </span>
            <span className="font-mono tabular-nums text-rose-700">
              6 восьмиугольников + 8 треугольных срезов
            </span>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false);
              setYaw(DEFAULT_YAW);
              setPitch(DEFAULT_PITCH);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Сброс вида
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false);
              setYaw(0);
              setPitch(8);
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Спереди
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false);
              setYaw(-18);
              setPitch(56);
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Сверху
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {!isTruncated && (
            <button
              type="button"
              onClick={() => setShowMainDiagonal((v) => !v)}
              aria-pressed={showMainDiagonal}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showMainDiagonal
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {showMainDiagonal ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Диагональ AC₁
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              autoRotate
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {autoRotate ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {autoRotate ? 'Пауза' : 'Вращать'}
          </button>
        </div>
      </div>
    </div>
  );
};
