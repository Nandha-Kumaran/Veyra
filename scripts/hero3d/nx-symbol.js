// The Nivrelo symbol in 3D: three arches and the "/." mark, extruded with soft rounded edges.
// Each part stands for one of our service groups, in the colours of the logo.
// Geometry follows the logo SVG: arch "M59 41 V25 A12 12 0 0 1 83 25 V41", stroke 12, rotated 270/0/180 about (50,50);
// "/." is the parallelogram 66,53 78,53 68,89 56,89 and the square 78,77 to 90,89.
import { Shape, ShapeUtils, ExtrudeGeometry, MeshPhysicalMaterial, Color, Mesh, Group, Vector3 } from 'three';

export const PARTS = [
  { key: 'design', color: '#FF9F1C', rot: 270, z: 6 },
  { key: 'build', color: '#FF2E7A', rot: 0, z: -4 },
  { key: 'test', color: '#2EE6C5', rot: 180, z: -8 },
  { key: 'grow', color: '#7B4DFF', rot: null, z: 10 },
];

const rotPt = (x, y, deg) => { // SVG rotate(deg, 50, 50)
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - 50, dy = y - 50;
  return [50 + dx * c - dy * s, 50 + dx * s + dy * c];
};
const to3 = ([x, y]) => [x - 50, 50 - y]; // centre on the symbol, y up

function archOutline(bevel) {
  const hw = 6 - bevel, R = 12, cx = 71, cy = 25, yEnd = 41 - bevel, pts = [];
  const arc = (r, a0, a1, n = 40) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); } };
  pts.push([59 - hw, yEnd]);
  arc(R + hw, Math.PI, 0);
  pts.push([83 + hw, yEnd], [83 - hw, yEnd]);
  arc(R - hw, 0, Math.PI);
  pts.push([59 + hw, yEnd]);
  return pts;
}

function inset(poly, d) { // inset a convex polygon by d
  const n = poly.length, lines = [];
  let area = 0; for (let i = 0; i < n; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n]; area += x1 * y2 - x2 * y1; }
  const sgn = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n], ex = x2 - x1, ey = y2 - y1, L = Math.hypot(ex, ey);
    lines.push([x1 - ey / L * sgn * d, y1 + ex / L * sgn * d, ex, ey]);
  }
  return lines.map((b, i) => {
    const a = lines[(i + n - 1) % n], den = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / den;
    return [a[0] + a[2] * t, a[1] + a[3] * t];
  });
}

function shapeFrom(svgPts, deg) {
  let pts = svgPts.map(p => to3(deg ? rotPt(p[0], p[1], deg) : p));
  if (ShapeUtils.isClockWise(pts.map(([x, y]) => ({ x, y })))) pts = pts.reverse();
  const s = new Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

export function buildSymbol(opt = {}) {
  const bevel = opt.bevel ?? 2.2, depth = opt.depth ?? 7;
  const ext = { depth, bevelEnabled: true, bevelThickness: 2.6, bevelSize: bevel, bevelSegments: opt.bevelSegments ?? 8, curveSegments: 8, steps: 1 };
  const group = new Group(), meshes = {};
  for (const p of PARTS) {
    const shapes = p.rot !== null
      ? [shapeFrom(archOutline(bevel), p.rot)]
      : [shapeFrom(inset([[66, 53], [78, 53], [68, 89], [56, 89]], bevel)), shapeFrom(inset([[78, 77], [90, 77], [90, 89], [78, 89]], bevel))];
    const g = new ExtrudeGeometry(shapes, ext);
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    g.computeBoundingBox();
    const m = new Mesh(g, new MeshPhysicalMaterial({ color: new Color(p.color), roughness: opt.roughness ?? 0.38, metalness: 0, clearcoat: 1, clearcoatRoughness: opt.clearcoatRoughness ?? 0.2 }));
    m.name = p.key;
    const c = new Vector3(); g.boundingBox.getCenter(c);
    m.userData.dir = new Vector3(c.x, c.y, 0).normalize();
    m.userData.z = p.z;
    group.add(m); meshes[p.key] = m;
  }
  return { group, meshes };
}

// e: 0 is the logo, 1 is the parts pulled apart. ax/ay stretch the spread per axis (narrow screens spread taller).
export function explode(meshes, e, dist = 16, ax = 1, ay = 1) {
  for (const m of Object.values(meshes)) m.position.set(m.userData.dir.x * dist * e * ax, m.userData.dir.y * dist * e * ay, m.userData.z * e);
}
