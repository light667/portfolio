import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from 'three';
import GLYPHS from '../data/light-glyphs.json';

// Archivo (OFL) stores each letter at three weights with matching points, so any weight in
// between is an interpolation. This rebuilds a bevelled solid of the letter at a given weight.
const MASTERS = [100, 600, 900];
const AVAR = [
  [100, -1],
  [200, -0.8649],
  [300, -0.6757],
  [400, -0.4595],
  [500, -0.2432],
  [600, 0],
  [700, 0.2174],
  [800, 0.5435],
  [900, 1],
];
const CURVE_STEPS = 6;
const BEVEL_STEPS = 4;
const RINGS = BEVEL_STEPS + 2;
const SHARP = Math.cos((35 * Math.PI) / 180);

const axis = (weight) => {
  const w = Math.min(MASTERS[2], Math.max(MASTERS[0], weight));
  const i = Math.max(1, AVAR.findIndex(([v]) => v >= w));
  const [w0, n0] = AVAR[i - 1];
  const [w1, n1] = AVAR[i];
  return n0 + ((w - w0) / (w1 - w0)) * (n1 - n0);
};

// Flattens a contour at the given weight into [x, y, x, y, ...] in font units.
const flatten = ({ k, m }, n) => {
  const [a, b, t] = n < 0 ? [m[1], m[0], -n] : [m[1], m[2], n];
  const at = (i) => a[i] + (b[i] - a[i]) * t;
  const out = [];
  let x = at(0);
  let y = at(1);
  let i = 2;
  for (const curved of k) {
    out.push(x, y);
    if (curved === '1') {
      const [cx, cy, ex, ey] = [at(i), at(i + 1), at(i + 2), at(i + 3)];
      i += 4;
      for (let s = 1; s < CURVE_STEPS; s += 1) {
        const u = s / CURVE_STEPS;
        const v = 1 - u;
        out.push(v * v * x + 2 * v * u * cx + u * u * ex, v * v * y + 2 * v * u * cy + u * u * ey);
      }
      x = ex;
      y = ey;
    } else {
      x = at(i);
      y = at(i + 1);
      i += 2;
    }
  }
  return out;
};

const isOuter = (flat) => {
  let area = 0;
  for (let i = 0; i < flat.length; i += 2) {
    const j = (i + 2) % flat.length;
    area += flat[i] * flat[j + 1] - flat[j] * flat[i + 1];
  }
  return area < 0; // TrueType outlines run clockwise, holes the other way.
};

export class GlyphMesh {
  constructor(char) {
    this.contours = GLYPHS[char].c;
    this.advances = GLYPHS[char].a;
    const flats = this.contours.map((c) => flatten(c, 0));
    this.outer = flats.map(isOuter);
    this.count = flats.reduce((s, f) => s + f.length / 2, 0);
    const wall = this.count * RINGS * 2;
    this.positions = new Float32Array((wall + this.count) * 3);
    this.normals = new Float32Array((wall + this.count) * 3);
    const wallIndex = this.count * (RINGS - 1) * 6;
    this.index = new Uint32Array(wallIndex + this.count * 6);
    let o = 0;
    for (let e = 0; e < this.count; e += 1) {
      for (let r = 0; r < RINGS - 1; r += 1) {
        const v = (e * RINGS + r) * 2;
        this.index.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], o);
        o += 6;
      }
    }
    this.wall = wall;
    this.wallIndex = wallIndex;
    this.geometry = new BufferGeometry();
    this.geometry.setAttribute('position', new BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new BufferAttribute(this.normals, 3));
    this.geometry.setIndex(new BufferAttribute(this.index, 1));
  }

  // Width the letter takes in the line, in font units.
  advance(weight) {
    const n = axis(weight);
    const [thin, mid, bold] = this.advances;
    return n < 0 ? mid + (thin - mid) * -n : mid + (bold - mid) * n;
  }

  // `scale` turns font units into pixels; `depth` is in pixels. The front face sits at z = 0.
  build(weight, scale, depth) {
    const { positions: P, normals: N } = this;
    const n = axis(weight);
    const bevel = Math.min((n < 0 ? 6 + n * 3 : 6) * scale, depth);
    let edge = 0;
    let cap = this.wall;
    const groups = [];

    this.contours.forEach((contour, ci) => {
      const flat = flatten(contour, n);
      const size = flat.length / 2;
      const nx = new Float64Array(size);
      const ny = new Float64Array(size);
      for (let i = 0; i < size; i += 1) {
        const j = (i + 1) % size;
        const dx = flat[j * 2] - flat[i * 2];
        const dy = flat[j * 2 + 1] - flat[i * 2 + 1];
        const l = Math.hypot(dx, dy) || 1;
        nx[i] = -dy / l;
        ny[i] = dx / l;
      }
      // Per vertex: the miter used to inset the bevel, and the shading normal on each side.
      const joint = (i) => {
        const h = (i + size - 1) % size;
        const dot = nx[h] * nx[i] + ny[h] * ny[i];
        const mx = nx[h] + nx[i];
        const my = ny[h] + ny[i];
        const k = 1 / Math.max(0.35, 1 + dot);
        const l = Math.hypot(mx, my) || 1;
        return { mx: mx * k, my: my * k, smooth: dot > SHARP, sx: mx / l, sy: my / l };
      };
      const joints = Array.from({ length: size }, (_, i) => joint(i));
      const base = cap;
      const ring = [];

      for (let i = 0; i < size; i += 1) {
        const j = (i + 1) % size;
        for (let r = 0; r < RINGS; r += 1) {
          const phi = r > BEVEL_STEPS ? 0 : (1 - r / BEVEL_STEPS) * (Math.PI / 2);
          const inset = bevel * (1 - Math.cos(phi));
          const z = r > BEVEL_STEPS ? -depth : -bevel * (1 - Math.sin(phi));
          for (let side = 0; side < 2; side += 1) {
            const q = side ? j : i;
            const jt = joints[q];
            const o = ((edge * RINGS + r) * 2 + side) * 3;
            P[o] = flat[q * 2] * scale - jt.mx * inset;
            P[o + 1] = flat[q * 2 + 1] * scale - jt.my * inset;
            P[o + 2] = z;
            const c = Math.cos(phi);
            N[o] = (jt.smooth ? jt.sx : nx[i]) * c;
            N[o + 1] = (jt.smooth ? jt.sy : ny[i]) * c;
            N[o + 2] = Math.sin(phi);
          }
        }
        const x = flat[i * 2] * scale - joints[i].mx * bevel;
        const y = flat[i * 2 + 1] * scale - joints[i].my * bevel;
        P.set([x, y, 0], cap * 3);
        N.set([0, 0, 1], cap * 3);
        ring.push(new Vector2(x, y));
        cap += 1;
        edge += 1;
      }
      if (this.outer[ci]) groups.push({ ring, base, holes: [] });
      else groups[groups.length - 1].holes.push({ ring, base });
    });

    let o = this.wallIndex;
    for (const { ring, base, holes } of groups) {
      const lookup = [...ring.keys()].map((i) => base + i);
      holes.forEach((h) => h.ring.forEach((_, i) => lookup.push(h.base + i)));
      for (const [a, b, c] of ShapeUtils.triangulateShape(ring, holes.map((h) => h.ring))) {
        this.index[o] = lookup[a];
        this.index[o + 1] = lookup[b];
        this.index[o + 2] = lookup[c];
        o += 3;
      }
    }
    this.geometry.setDrawRange(0, o);
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
    this.geometry.index.needsUpdate = true;
  }
}
