import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCuboidVertices,
  buildTruncatedCuboidGeometry,
  CUBOID_EDGES,
  CUBOID_FACES,
  isFaceFrontFacing,
  projectPoint,
  rotatePoint,
} from './geometry3d';

test('standard cuboid has 8 vertices, 12 edges, 6 faces and Euler V-E+F = 2', () => {
  const verts = buildCuboidVertices();
  const V = Object.keys(verts).length;
  const E = CUBOID_EDGES.length;
  const F = CUBOID_FACES.length;
  assert.equal(V, 8);
  assert.equal(E, 12);
  assert.equal(F, 6);
  assert.equal(V - E + F, 2);
});

test('truncated cuboid (all 8 vertices sliced) has 24 vertices, 36 edges, 14 faces and Euler = 2', () => {
  const geom = buildTruncatedCuboidGeometry();
  const V = geom.vertices.length;
  const E = geom.edges.length;
  const F = geom.faces.length;

  assert.equal(V, 24);
  assert.equal(E, 36);
  assert.equal(F, 14);
  assert.equal(V - E + F, 2);

  const cutFaces = geom.faces.filter((f) => f.kind === 'cut');
  const origFaces = geom.faces.filter((f) => f.kind === 'original');
  assert.equal(cutFaces.length, 8);
  assert.equal(origFaces.length, 6);

  cutFaces.forEach((f) => assert.equal(f.vertexIndices.length, 3));
  origFaces.forEach((f) => assert.equal(f.vertexIndices.length, 8));
});

test('3D rotation preserves Euclidean norm and projection returns finite coordinates', () => {
  const p = { x: 1.2, y: -0.8, z: 0.5 };
  const r = rotatePoint(p, -32, 22);
  const origNorm = Math.hypot(p.x, p.y, p.z);
  const rotNorm = Math.hypot(r.x, r.y, r.z);
  assert.ok(Math.abs(origNorm - rotNorm) < 1e-9);

  const proj = projectPoint(p, -32, 22, 280, 215);
  assert.ok(Number.isFinite(proj.x));
  assert.ok(Number.isFinite(proj.y));
  assert.ok(Number.isFinite(proj.z));
});

test('default camera angle (-32, 22) shows top, front, right faces and hides bottom, back, left', () => {
  const frontVisible = isFaceFrontFacing({ x: 0, y: 0, z: 1 }, -32, 22);
  const topVisible = isFaceFrontFacing({ x: 0, y: 1, z: 0 }, -32, 22);
  const rightVisible = isFaceFrontFacing({ x: 1, y: 0, z: 0 }, -32, 22);
  const backVisible = isFaceFrontFacing({ x: 0, y: 0, z: -1 }, -32, 22);
  const bottomVisible = isFaceFrontFacing({ x: 0, y: -1, z: 0 }, -32, 22);
  const leftVisible = isFaceFrontFacing({ x: -1, y: 0, z: 0 }, -32, 22);

  assert.equal(frontVisible, true);
  assert.equal(topVisible, true);
  assert.equal(rightVisible, true);
  assert.equal(backVisible, false);
  assert.equal(bottomVisible, false);
  assert.equal(leftVisible, false);
});
