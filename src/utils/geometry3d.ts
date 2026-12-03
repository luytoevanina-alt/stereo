export type VertexId = 'A' | 'B' | 'C' | 'D' | 'A1' | 'B1' | 'C1' | 'D1';

export type FaceId = 'bottom' | 'top' | 'front' | 'back' | 'left' | 'right';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number; // depth after rotation (+z is closer to camera)
}

export interface CuboidFace {
  id: FaceId;
  label: string;
  vertices: [VertexId, VertexId, VertexId, VertexId];
  normal: Vec3;
}

export interface CuboidEdge {
  id: string;
  from: VertexId;
  to: VertexId;
  axis: 'a' | 'b' | 'c';
  faces: [FaceId, FaceId];
}

export interface TruncatedFace {
  id: string;
  kind: 'original' | 'cut';
  vertexIndices: number[];
  center: Vec3;
  normal: Vec3;
}

export interface TruncatedEdge {
  id: string;
  from: number;
  to: number;
  kind: 'remaining' | 'cut';
  faceIndices: [number, number];
}

export interface TruncatedCuboidGeometry {
  vertices: Vec3[];
  edges: TruncatedEdge[];
  faces: TruncatedFace[];
}

export const VERTEX_LABELS: Record<VertexId, string> = {
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  A1: 'A₁',
  B1: 'B₁',
  C1: 'C₁',
  D1: 'D₁',
};

export const CUBOID_FACES: CuboidFace[] = [
  {
    id: 'bottom',
    label: 'ABCD',
    vertices: ['A', 'D', 'C', 'B'],
    normal: { x: 0, y: -1, z: 0 },
  },
  {
    id: 'top',
    label: 'A₁B₁C₁D₁',
    vertices: ['A1', 'B1', 'C1', 'D1'],
    normal: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'front',
    label: 'ADD₁A₁',
    vertices: ['A', 'A1', 'D1', 'D'],
    normal: { x: 0, y: 0, z: 1 },
  },
  {
    id: 'back',
    label: 'BCC₁B₁',
    vertices: ['B', 'C', 'C1', 'B1'],
    normal: { x: 0, y: 0, z: -1 },
  },
  {
    id: 'left',
    label: 'ABB₁A₁',
    vertices: ['A', 'B', 'B1', 'A1'],
    normal: { x: -1, y: 0, z: 0 },
  },
  {
    id: 'right',
    label: 'CDD₁C₁',
    vertices: ['D', 'D1', 'C1', 'C'],
    normal: { x: 1, y: 0, z: 0 },
  },
];

export const CUBOID_EDGES: CuboidEdge[] = [
  // Axis a (width along X: A-D, B-C, A1-D1, B1-C1)
  { id: 'AD', from: 'A', to: 'D', axis: 'a', faces: ['bottom', 'front'] },
  { id: 'BC', from: 'B', to: 'C', axis: 'a', faces: ['bottom', 'back'] },
  { id: 'A1D1', from: 'A1', to: 'D1', axis: 'a', faces: ['top', 'front'] },
  { id: 'B1C1', from: 'B1', to: 'C1', axis: 'a', faces: ['top', 'back'] },

  // Axis b (depth along Z: A-B, D-C, A1-B1, D1-C1)
  { id: 'AB', from: 'A', to: 'B', axis: 'b', faces: ['bottom', 'left'] },
  { id: 'DC', from: 'D', to: 'C', axis: 'b', faces: ['bottom', 'right'] },
  { id: 'A1B1', from: 'A1', to: 'B1', axis: 'b', faces: ['top', 'left'] },
  { id: 'D1C1', from: 'D1', to: 'C1', axis: 'b', faces: ['top', 'right'] },

  // Axis c (height along Y: A-A1, B-B1, C-C1, D-D1)
  { id: 'AA1', from: 'A', to: 'A1', axis: 'c', faces: ['front', 'left'] },
  { id: 'BB1', from: 'B', to: 'B1', axis: 'c', faces: ['back', 'left'] },
  { id: 'CC1', from: 'C', to: 'C1', axis: 'c', faces: ['back', 'right'] },
  { id: 'DD1', from: 'D', to: 'D1', axis: 'c', faces: ['front', 'right'] },
];

export function buildCuboidVertices(a = 1.45, b = 0.95, c = 1.05): Record<VertexId, Vec3> {
  const hx = a / 2;
  const hy = c / 2;
  const hz = b / 2;

  return {
    A: { x: -hx, y: -hy, z: hz },
    B: { x: -hx, y: -hy, z: -hz },
    C: { x: hx, y: -hy, z: -hz },
    D: { x: hx, y: -hy, z: hz },
    A1: { x: -hx, y: hy, z: hz },
    B1: { x: -hx, y: hy, z: -hz },
    C1: { x: hx, y: hy, z: -hz },
    D1: { x: hx, y: hy, z: hz },
  };
}

/**
 * Rotate a 3D point by yaw (around Y axis) then pitch (around X axis).
 * Positive Z points toward the viewer.
 */
export function rotatePoint(point: Vec3, yawDeg: number, pitchDeg: number): Vec3 {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;

  // Yaw around Y
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = point.x * cosY + point.z * sinY;
  const y1 = point.y;
  const z1 = -point.x * sinY + point.z * cosY;

  // Pitch around X (positive pitch tilts top toward viewer / looks from above)
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const x2 = x1;
  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;

  return { x: x2, y: y2, z: z2 };
}

/**
 * Weak perspective projection onto 2D SVG canvas coordinates.
 * SVG Y grows downward, while math Y grows upward.
 */
export function projectPoint(
  point: Vec3,
  yawDeg: number,
  pitchDeg: number,
  centerX: number,
  centerY: number,
  scale = 175,
  cameraDistance = 5.4
): ProjectedPoint {
  const r = rotatePoint(point, yawDeg, pitchDeg);
  const factor = cameraDistance / (cameraDistance - r.z);
  return {
    x: centerX + r.x * scale * factor,
    y: centerY - r.y * scale * factor,
    z: r.z,
  };
}

export function isFaceFrontFacing(
  normal: Vec3,
  yawDeg: number,
  pitchDeg: number
): boolean {
  const rotated = rotatePoint(normal, yawDeg, pitchDeg);
  return rotated.z > 0.001;
}

export function normalizeEdgeId(u: VertexId, v: VertexId): string {
  const match = CUBOID_EDGES.find(
    (e) => (e.from === u && e.to === v) || (e.from === v && e.to === u)
  );
  return match ? match.id : `${u}${v}`;
}

export function normalizePairKey(u: string, v: string): string {
  return u < v ? `${u}-${v}` : `${v}-${u}`;
}

/**
 * Builds an exact truncated rectangular parallelepiped (all 8 vertices sliced off).
 * Guarantees 24 vertices, 36 edges, and 14 faces (6 octagons + 8 triangles).
 */
export function buildTruncatedCuboidGeometry(
  a = 1.45,
  b = 0.95,
  c = 1.05,
  cutRatio = 0.28
): TruncatedCuboidGeometry {
  const hx = a / 2;
  const hy = c / 2;
  const hz = b / 2;
  const cut = Math.min(hx, hy, hz) * cutRatio * 2;

  const corners: Array<{ id: VertexId; sx: number; sy: number; sz: number }> = [
    { id: 'A', sx: -1, sy: -1, sz: 1 },
    { id: 'B', sx: -1, sy: -1, sz: -1 },
    { id: 'C', sx: 1, sy: -1, sz: -1 },
    { id: 'D', sx: 1, sy: -1, sz: 1 },
    { id: 'A1', sx: -1, sy: 1, sz: 1 },
    { id: 'B1', sx: -1, sy: 1, sz: -1 },
    { id: 'C1', sx: 1, sy: 1, sz: -1 },
    { id: 'D1', sx: 1, sy: 1, sz: 1 },
  ];

  // For each corner cIdx (0..7), create 3 cut vertices along X, Y, Z edges:
  // index = cIdx * 3 + 0 (along X), + 1 (along Y), + 2 (along Z)
  const vertices: Vec3[] = [];
  const vertexByCornerAxis = new Map<string, number>();

  corners.forEach((corner, cIdx) => {
    const px = corner.sx * hx;
    const py = corner.sy * hy;
    const pz = corner.sz * hz;

    const vx: Vec3 = { x: px - corner.sx * cut, y: py, z: pz };
    const vy: Vec3 = { x: px, y: py - corner.sy * cut, z: pz };
    const vz: Vec3 = { x: px, y: py, z: pz - corner.sz * cut };

    const ix = vertices.length;
    vertices.push(vx);
    const iy = vertices.length;
    vertices.push(vy);
    const iz = vertices.length;
    vertices.push(vz);

    vertexByCornerAxis.set(`${corner.id}:x`, ix);
    vertexByCornerAxis.set(`${corner.id}:y`, iy);
    vertexByCornerAxis.set(`${corner.id}:z`, iz);
  });

  const faces: TruncatedFace[] = [];

  // 8 triangular cut faces (one per original corner)
  corners.forEach((corner) => {
    const ix = vertexByCornerAxis.get(`${corner.id}:x`)!;
    const iy = vertexByCornerAxis.get(`${corner.id}:y`)!;
    const iz = vertexByCornerAxis.get(`${corner.id}:z`)!;

    const nLen = Math.sqrt(3);
    const normal: Vec3 = {
      x: corner.sx / nLen,
      y: corner.sy / nLen,
      z: corner.sz / nLen,
    };

    const center: Vec3 = {
      x: (vertices[ix].x + vertices[iy].x + vertices[iz].x) / 3,
      y: (vertices[ix].y + vertices[iy].y + vertices[iz].y) / 3,
      z: (vertices[ix].z + vertices[iy].z + vertices[iz].z) / 3,
    };

    faces.push({
      id: `cut-${corner.id}`,
      kind: 'cut',
      vertexIndices: [ix, iy, iz],
      center,
      normal,
    });
  });

  // 6 octagonal faces (modified original faces)
  const faceAxisInfo: Record<FaceId, { edgeAxes: ['x' | 'y' | 'z', 'x' | 'y' | 'z'] }> = {
    bottom: { edgeAxes: ['x', 'z'] },
    top: { edgeAxes: ['x', 'z'] },
    front: { edgeAxes: ['x', 'y'] },
    back: { edgeAxes: ['x', 'y'] },
    left: { edgeAxes: ['y', 'z'] },
    right: { edgeAxes: ['y', 'z'] },
  };

  CUBOID_FACES.forEach((face) => {
    const [ax1, ax2] = faceAxisInfo[face.id].edgeAxes;
    const polyIndices: number[] = [];

    // Walking around the 4 corners of the original face:
    // Each edge between corner[i] and corner[(i+1)%4] lies along either ax1 or ax2.
    for (let i = 0; i < 4; i++) {
      const currId = face.vertices[i];
      const nextId = face.vertices[(i + 1) % 4];
      const currCorner = corners.find((c) => c.id === currId)!;
      const nextCorner = corners.find((c) => c.id === nextId)!;

      // Determine which axis changes between currCorner and nextCorner
      let sharedAxis: 'x' | 'y' | 'z' = ax1;
      if (currCorner.sx !== nextCorner.sx) sharedAxis = 'x';
      else if (currCorner.sy !== nextCorner.sy) sharedAxis = 'y';
      else sharedAxis = 'z';

      const prevId = face.vertices[(i + 3) % 4];
      const prevCorner = corners.find((c) => c.id === prevId)!;
      let prevAxis: 'x' | 'y' | 'z' = ax2;
      if (currCorner.sx !== prevCorner.sx) prevAxis = 'x';
      else if (currCorner.sy !== prevCorner.sy) prevAxis = 'y';
      else prevAxis = 'z';

      polyIndices.push(vertexByCornerAxis.get(`${currId}:${prevAxis}`)!);
      polyIndices.push(vertexByCornerAxis.get(`${currId}:${sharedAxis}`)!);
    }

    const center = polyIndices.reduce(
      (acc, idx) => ({
        x: acc.x + vertices[idx].x / polyIndices.length,
        y: acc.y + vertices[idx].y / polyIndices.length,
        z: acc.z + vertices[idx].z / polyIndices.length,
      }),
      { x: 0, y: 0, z: 0 }
    );

    faces.push({
      id: `orig-${face.id}`,
      kind: 'original',
      vertexIndices: polyIndices,
      center,
      normal: face.normal,
    });
  });

  // Extract unique edges from faces and track their 2 adjacent faces
  const edgeMap = new Map<
    string,
    { from: number; to: number; faceIndices: number[]; kind: 'remaining' | 'cut' }
  >();

  faces.forEach((face, fIdx) => {
    const n = face.vertexIndices.length;
    for (let i = 0; i < n; i++) {
      const u = face.vertexIndices[i];
      const v = face.vertexIndices[(i + 1) % n];
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      const existing = edgeMap.get(key);
      if (existing) {
        existing.faceIndices.push(fIdx);
      } else {
        edgeMap.set(key, {
          from: Math.min(u, v),
          to: Math.max(u, v),
          faceIndices: [fIdx],
          kind: face.kind === 'cut' ? 'cut' : 'remaining',
        });
      }
    }
  });

  const edges: TruncatedEdge[] = Array.from(edgeMap.entries()).map(([key, val]) => {
    const f0 = faces[val.faceIndices[0]];
    const f1 = faces[val.faceIndices[1]];
    const kind: 'remaining' | 'cut' =
      f0.kind === 'cut' || f1.kind === 'cut' ? 'cut' : 'remaining';
    return {
      id: key,
      from: val.from,
      to: val.to,
      kind,
      faceIndices: [val.faceIndices[0], val.faceIndices[1]],
    };
  });

  return { vertices, edges, faces };
}
