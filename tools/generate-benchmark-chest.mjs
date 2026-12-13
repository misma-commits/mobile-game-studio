#!/usr/bin/env node
// Benchmark prop for the create-3d-asset skill: an original oak treasure
// chest with asymmetric features (offset latch + padlock, one side handle,
// teal gem inlay), multiple materials via vertex colors, a curved lid and
// metal bands. Writes a valid binary glTF (.glb) with zero dependencies.
//
//   node tools/generate-benchmark-chest.mjs
//   -> public/assets/benchmark-chest.glb
//   -> assets/benchmark/chest.manifest.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---------- tiny merged-geometry builder ----------
const positions = [];
const normals = [];
const colors = [];
const indices = [];

function quad(a, b, c, d, color) {
  // a-b-c-d counter-clockwise seen from outside.
  const base = positions.length / 3;
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len; ny /= len; nz /= len;
  for (const p of [a, b, c, d]) {
    positions.push(p[0], p[1], p[2]);
    normals.push(nx, ny, nz);
    colors.push(color[0], color[1], color[2]);
  }
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function box(cx, cy, cz, w, h, d, color, rotZ = 0, rotX = 0) {
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, z0 = -d / 2, z1 = d / 2;
  const corners = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ].map(([x, y, z]) => {
    let yy = y * Math.cos(rotX) - z * Math.sin(rotX);
    let zz = y * Math.sin(rotX) + z * Math.cos(rotX);
    let xx = x * Math.cos(rotZ) - yy * Math.sin(rotZ);
    yy = x * Math.sin(rotZ) + yy * Math.cos(rotZ);
    return [cx + xx, cy + yy, cz + zz];
  });
  const [a, b, c, dd, e, f, g, h2] = corners;
  quad(e, f, g, h2, color); // front (+Z)
  quad(b, a, dd, c, color); // back (-Z)
  quad(f, b, c, g, color); // right (+X)
  quad(a, e, h2, dd, color); // left (-X)
  quad(h2, g, c, dd, color); // top (+Y)
  quad(a, b, f, e, color); // bottom (-Y)
}

function cylinder(cx, cy, cz, r, h, color, segments = 12, axis = 'y') {
  for (let i = 0; i < segments; i++) {
    const t0 = (i / segments) * Math.PI * 2;
    const t1 = ((i + 1) / segments) * Math.PI * 2;
    const p = (t, s) => {
      const c = Math.cos(t) * r, sn = Math.sin(t) * r;
      if (axis === 'y') return [cx + c, cy + s * h / 2, cz + sn];
      if (axis === 'x') return [cx + s * h / 2, cy + c, cz + sn];
      return [cx + c, cy + sn, cz + s * h / 2];
    };
    quad(p(t0, -1), p(t1, -1), p(t1, 1), p(t0, 1), color);
  }
}

// ---------- palette (linear-ish sRGB values) ----------
const OAK = [0.62, 0.42, 0.24];
const OAK_DARK = [0.32, 0.20, 0.11];
const OAK_LIGHT = [0.75, 0.55, 0.34];
const IRON = [0.16, 0.16, 0.19];
const BRASS = [0.72, 0.53, 0.20];
const GEM = [0.05, 0.75, 0.70];

// ---------- chest: 0.90 wide, 0.55 deep, body 0.42 + curved lid ----------
box(0, 0.25, 0, 0.90, 0.42, 0.55, OAK); // body (feet lift it 0.04)
// plank seams on the front
for (const y of [0.16, 0.30]) box(0, y, 0.278, 0.88, 0.018, 0.006, OAK_DARK);
for (const x of [-0.30, 0.0, 0.30]) box(x, 0.25, 0.278, 0.018, 0.40, 0.006, OAK_DARK);
// feet
for (const x of [-0.38, 0.38]) for (const z of [-0.20, 0.20])
  box(x, 0.02, z, 0.10, 0.04, 0.10, OAK_DARK);
// curved lid: 5 arc segments spanning the depth
const lidR = 0.30, lidY = 0.46;
for (let i = 0; i < 5; i++) {
  const angle = Math.PI * (0.12 + (i / 4) * 0.76); // from front-top to back-top
  const z = Math.cos(angle) * lidR * 0.92;
  const y = lidY + Math.sin(angle) * lidR * 0.78;
  box(0, y, z, 0.92, 0.045, 0.24, i % 2 ? OAK_LIGHT : OAK, 0, Math.PI / 2 - angle);
}
// lid end caps
for (const x of [-0.46, 0.46]) box(x, 0.55, 0, 0.03, 0.22, 0.52, OAK_DARK);
// iron bands over body + lid (two, asymmetric spacing)
for (const x of [-0.32, 0.26]) {
  box(x, 0.25, 0.283, 0.07, 0.44, 0.012, IRON);
  box(x, 0.25, -0.283, 0.07, 0.44, 0.012, IRON);
  box(x, 0.035, 0, 0.07, 0.012, 0.57, IRON);
  for (let i = 0; i < 5; i++) {
    const angle = Math.PI * (0.12 + (i / 4) * 0.76);
    const z = Math.cos(angle) * lidR * 0.92;
    const y = lidY + Math.sin(angle) * lidR * 0.78 + 0.028;
    box(x, y, z, 0.07, 0.014, 0.25, IRON, 0, Math.PI / 2 - angle);
  }
  // rivets
  for (const y of [0.10, 0.25, 0.40]) cylinder(x, y, 0.292, 0.014, 0.012, BRASS, 8, 'z');
}
// offset latch + padlock (asymmetry on purpose)
box(0.10, 0.50, 0.29, 0.11, 0.16, 0.025, IRON);
box(0.10, 0.40, 0.315, 0.13, 0.15, 0.05, BRASS); // padlock body
cylinder(0.10, 0.50, 0.315, 0.045, 0.028, IRON, 12, 'z'); // shackle hint
cylinder(0.10, 0.40, 0.343, 0.018, 0.012, IRON, 10, 'z'); // keyhole
// side handle ONLY on the left (asymmetry catches mirroring bugs)
cylinder(-0.50, 0.30, 0, 0.085, 0.03, IRON, 14, 'x');
box(-0.465, 0.385, 0, 0.03, 0.05, 0.10, IRON);
box(-0.465, 0.215, 0, 0.03, 0.05, 0.10, IRON);
// teal gem inlay on the lid, right of center (asymmetry)
box(0.30, 0.715, 0.10, 0.07, 0.03, 0.07, GEM, Math.PI / 4);
// corner brackets
for (const x of [-0.44, 0.44]) for (const z of [-0.265, 0.265])
  box(x, 0.25, z, 0.035, 0.44, 0.035, IRON);

// ---------- bounds ----------
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < positions.length; i += 3) {
  for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], positions[i + a]);
    max[a] = Math.max(max[a], positions[i + a]);
  }
}
const dims = max.map((v, a) => +(v - min[a]).toFixed(3));

// ---------- write GLB ----------
const posArr = new Float32Array(positions);
const norArr = new Float32Array(normals);
const colArr = new Float32Array(colors);
const idxArr = new Uint32Array(indices);
const binParts = [posArr, norArr, colArr, idxArr].map((a) =>
  Buffer.from(a.buffer, a.byteOffset, a.byteLength),
);
let offset = 0;
const views = binParts.map((buf, i) => {
  const view = { buffer: 0, byteOffset: offset, byteLength: buf.length };
  if (i < 3) view.target = 34962; else view.target = 34963;
  offset += buf.length;
  return view;
});
const vertexCount = positions.length / 3;
const gltf = {
  asset: { version: '2.0', generator: 'mobile-game-studio create-3d-asset benchmark' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0, name: 'benchmark-chest' }],
  meshes: [{
    name: 'benchmark-chest',
    primitives: [{
      attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 },
      indices: 3,
      material: 0,
    }],
  }],
  materials: [{
    name: 'oak-iron-brass (vertex colors)',
    pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.25, roughnessFactor: 0.72 },
  }],
  accessors: [
    { bufferView: 0, componentType: 5126, count: vertexCount, type: 'VEC3', min, max },
    { bufferView: 1, componentType: 5126, count: vertexCount, type: 'VEC3' },
    { bufferView: 2, componentType: 5126, count: vertexCount, type: 'VEC3' },
    { bufferView: 3, componentType: 5125, count: indices.length, type: 'SCALAR' },
  ],
  bufferViews: views,
  buffers: [{ byteLength: offset }],
};
const jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
const pad4 = (n) => (4 - (n % 4)) % 4;
const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(pad4(jsonBuf.length), 0x20)]);
const binChunk = Buffer.concat([...binParts, Buffer.alloc(pad4(offset), 0)]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0); // 'glTF'
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + binChunk.length, 8);
const chunkHeader = (len, type) => {
  const b = Buffer.alloc(8);
  b.writeUInt32LE(len, 0);
  b.writeUInt32LE(type, 4);
  return b;
};
const glb = Buffer.concat([
  header,
  chunkHeader(jsonChunk.length, 0x4e4f534a), jsonChunk, // JSON
  chunkHeader(binChunk.length, 0x004e4942), binChunk, // BIN\0
]);

mkdirSync(join(ROOT, 'public', 'assets'), { recursive: true });
mkdirSync(join(ROOT, 'assets', 'benchmark'), { recursive: true });
writeFileSync(join(ROOT, 'public', 'assets', 'benchmark-chest.glb'), glb);

const manifest = {
  asset_id: 'benchmark-chest',
  provenance: 'original design (benchmark prop for the create-3d-asset skill, no reference photo)',
  dimensions_m: { width: dims[0], height: dims[1], depth: dims[2] },
  scale_confidence: 'assumed (designed at 0.9 m wide, typical storage chest)',
  pivot: 'ground-contact center, Y up, -Z forward (latch faces +Z in file; rotate PI in-game if needed)',
  collision: { type: 'box', size_m: [dims[0], dims[1], dims[2]] },
  triangles: indices.length / 3,
  materials: 1,
  textures: [],
  glb_kb: +(glb.length / 1024).toFixed(1),
  observed: ['curved lid', 'iron bands', 'offset latch with padlock', 'single left side handle', 'teal gem inlay'],
  inferred: ['oak planks with seams', 'brass rivets', 'corner brackets'],
  uncertain: ['interior (not modeled; lid does not open in benchmark v1)'],
  runtime_dependencies: [],
  source: 'tools/generate-benchmark-chest.mjs',
};
writeFileSync(
  join(ROOT, 'assets', 'benchmark', 'chest.manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);
console.log(JSON.stringify(manifest, null, 2));
