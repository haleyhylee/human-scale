
/* ---------- model files: the product as drawn, at its size now, in millimeters ----------
   One zip with a Rhino file (.3dm), an OBJ and an STL. The .3dm is written here (openNURBS layout: what rhino3dm writes for a mesh, the tables
   before and after the objects copied from a file it wrote, units millimeters, one layer); OBJ and STL are plain. */
/* EXPORT-WRITERS-BEGIN */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8, c = 0) { c = ~c >>> 0; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }
class Bytes { // a growing little-endian buffer
  constructor(n = 1 << 16) { this.u = new Uint8Array(n); this.v = new DataView(this.u.buffer); this.n = 0; }
  room(k) { if (this.n + k <= this.u.length) return; let m = this.u.length * 2; while (m < this.n + k) m *= 2; const u = new Uint8Array(m); u.set(this.u.subarray(0, this.n)); this.u = u; this.v = new DataView(u.buffer); }
  u8(x) { this.room(1); this.u[this.n++] = x; return this; }
  u16(x) { this.room(2); this.v.setUint16(this.n, x, true); this.n += 2; return this; }
  i32(x) { this.room(4); this.v.setInt32(this.n, x, true); this.n += 4; return this; }
  u32(x) { this.room(4); this.v.setUint32(this.n, x >>> 0, true); this.n += 4; return this; }
  i64(x) { this.room(8); this.v.setUint32(this.n, x >>> 0, true); this.v.setInt32(this.n + 4, Math.floor(x / 4294967296), true); this.n += 8; return this; }
  f32(x) { this.room(4); this.v.setFloat32(this.n, x, true); this.n += 4; return this; }
  f64(x) { this.room(8); this.v.setFloat64(this.n, x, true); this.n += 8; return this; }
  raw(a) { this.room(a.length); this.u.set(a, this.n); this.n += a.length; return this; }
  str(s) { return this.raw(new TextEncoder().encode(s)); }
  out() { return this.u.slice(0, this.n); }
}
const b64u8 = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const T3DM = { pre: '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', hist: 'JgAAEAwAAAAAAAAA/////wAAAAAAAAAA', tag: 'AIAAQKQAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8D8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPA/AAAAAGk8mKM=' }; // written by rhino3dm 8 (openNURBS): header, comment, properties, settings (mm) and tables up to the objects; the empty history table; a mesh's default texture-mapping tag
const ON_UNSET = -1.23432101234321e308, MESH_UUID = [0xe4, 0xd4, 0xd7, 0x4e, 0x47, 0xe9, 0xd3, 0x11, 0xbf, 0xe5, 0x00, 0x10, 0x83, 0x01, 0x22, 0xf0];
/* a chunk: typecode, 8-byte length, the body; with a CRC the body ends in the CRC of its own bytes (nested chunks left out), which own() collects */
function chunk(B, tc, body, own) { B.u32(tc).i64(body.length + (tc & 0x8000 ? 4 : 0)).raw(body); if (tc & 0x8000) B.u32(crc32(own || body)); }
function cbuf(B, own, u8) { // a "compressed" buffer stored as is: size, CRC, method 0, the bytes
  const head = new Bytes(16).u32(u8.length); if (u8.length) head.u32(crc32(u8)).u8(0);
  const h = head.out(); B.raw(h); own.push(h); if (u8.length) { B.raw(u8); own.push(u8); }
}
const cat = (arrs) => { const n = arrs.reduce((t, a) => t + a.length, 0), o = new Uint8Array(n); let k = 0; for (const a of arrs) { o.set(a, k); k += a.length; } return o; };
function meshData(p) { // ON_Mesh::Write, chunk version 3.8, as rhino3dm writes it: floats and doubles for the vertices, normals, triangles
  const vc = p.pos.length / 3, fc = p.idx.length / 3, B = new Bytes(64 + vc * 60 + fc * 16), own = [];
  const head = new Bytes(256).u8(0x38).i32(vc).i32(fc);
  for (let i = 0; i < 8; i++) head.f64(ON_UNSET); head.f64(0).f64(0);
  for (const v of [1, 1, 1, -1, -1, -1, 1, 1, 1, -1, -1, -1, 1, 1, -1, -1]) head.f32(v); // cached boxes, unset
  head.i32(-1).u8(0).u8(0).u8(0).u8(0).u8(0);
  const isz = vc < 256 ? 1 : vc < 65536 ? 2 : 4; head.i32(isz);
  let h = head.out(); B.raw(h); own.push(h);
  const F = new Bytes(fc * 4 * isz + 8);
  for (let f = 0; f < fc; f++) { const a = p.idx[f * 3], b = p.idx[f * 3 + 1], c = p.idx[f * 3 + 2]; for (const x of [a, b, c, c]) isz === 1 ? F.u8(x) : isz === 2 ? F.u16(x) : F.u32(x); }
  h = F.out(); B.raw(h); own.push(h);
  cbuf(B, own, new Uint8Array(Float32Array.from(p.pos).buffer));
  cbuf(B, own, p.nrm ? new Uint8Array(Float32Array.from(p.nrm).buffer) : new Uint8Array(0));
  for (let i = 0; i < 3; i++) cbuf(B, own, new Uint8Array(0)); // no texture coordinates, curvatures or colors
  h = new Uint8Array(24); B.raw(h); own.push(h);
  B.raw(b64u8(T3DM.tag)); // the texture-mapping tag: a nested chunk, left out of this chunk's CRC
  h = new Bytes(8).i32(0).u8(1).out(); B.raw(h); own.push(h);
  const dv = new Bytes(32 + vc * 24); dv.i32(1).i32(0).i32(vc); // the double-precision vertices, in their own chunk
  const dvo = []; dvo.push(dv.out());
  const dbl = new Uint8Array(Float64Array.from(p.pos).buffer), dh = new Bytes(16).u32(dbl.length).u32(crc32(dbl)).u8(0).out();
  const dBody = cat([dvo[0], dh, dbl]); chunk(B, 0x40008000, dBody);
  h = new Bytes(48); for (let i = 0; i < 6; i++) h.f64(ON_UNSET); h = h.out(); B.raw(h); own.push(h);
  return { body: B.out(), own: cat(own) };
}
function utf16z(s) { const b = new Bytes(s.length * 2 + 8).i32(s.length + 1); for (let i = 0; i < s.length; i++) b.u16(s.charCodeAt(i)); return b.u16(0).out(); }
function uuid4() { const u = new Uint8Array(16); (globalThis.crypto || {}).getRandomValues ? crypto.getRandomValues(u) : u.forEach((_, i) => (u[i] = (Math.random() * 256) | 0)); u[7] = (u[7] & 0x0f) | 0x40; u[8] = (u[8] & 0x3f) | 0x80; return u; }
const LAYER_UUID = [0x13, 0x98, 0x80, 0x95, 0x85, 0xe9, 0xd3, 0x11, 0xbf, 0xe5, 0x00, 0x10, 0x83, 0x01, 0x22, 0xf0]; // ON_Layer's class id
/* one layer record as openNURBS writes it (chunk 1.15): its index, color, name, id and parent's id; its CRC leaves the nested chunk out */
function layerRec(i, name, rgb, id, parent) {
  const head = new Bytes(64).u8(0x1f).u32(0).i32(i).u32(0xffffffff).u32(0xffffffff).u32(0).u8(rgb[0]).u8(rgb[1]).u8(rgb[2]).u8(0);
  for (let k = 0; k < 12; k++) head.u8(0);
  head.f64(1); // the plot weight
  const nm = utf16z(name), mid = new Bytes(64).u8(1).u32(0xffffffff).u32(0xffffffff); for (let k = 0; k < 9; k++) mid.u8(0);
  const pre = cat([head.out(), nm, mid.out(), id, parent || new Uint8Array(16), new Uint8Array([1])]);
  const nest = new Bytes(32); chunk(nest, 0x40008000, new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  const tail = new Uint8Array(17), body = cat([pre, nest.out(), tail]), own = cat([pre, tail]);
  const cls = new Bytes(body.length + 96); chunk(cls, 0x0002fffb, new Uint8Array(LAYER_UUID)); chunk(cls, 0x0002fffc, body, own); cls.u32(0x80027fff).i64(0);
  const rec = new Bytes(body.length + 128); chunk(rec, 0x00027ffa, cls.out());
  return rec.out();
}
/* the template's own bytes before and after its layer table, found once: the layers are written per file */
let T3DM_SPLIT = null;
function t3dmSplit(pre) {
  if (T3DM_SPLIT) return T3DM_SPLIT;
  const dv = new DataView(pre.buffer, pre.byteOffset, pre.byteLength); let i = 32;
  while (i + 12 <= pre.length) { const tc = dv.getUint32(i, true), ln = Number(dv.getBigInt64(i + 4, true)); if (tc === 0x10000011) return (T3DM_SPLIT = [i, i + 12 + ln]); i += 12 + (tc & 0x80000000 ? 0 : ln); }
  throw new Error('3dm template: no layer table');
}
function write3dm(parts, layers) { // parts: [{ name, layer, pos (mm, Z up), nrm, idx }]; layers: [{ name, rgb, parent (index) }] (Product, Person, Scene and Product's own under it)
  const pre0 = b64u8(T3DM.pre), hist = b64u8(T3DM.hist), OT = new Bytes(1 << 16), [la, lb] = t3dmSplit(pre0);
  const pre = pre0.slice(); pre[30] = 0x37; // "70": a Rhino 7 file, which Rhino 7 and later open
  const L = layers || [{ name: 'Product', rgb: [222, 92, 50] }, { name: 'Person', rgb: [150, 150, 150] }, { name: 'Scene', rgb: [205, 205, 200] }], ids = L.map(() => uuid4()), LT = new Bytes(1 << 14);
  L.forEach((l, i) => chunk(LT, 0x20008050, layerRec(i, l.name, l.rgb, ids[i], l.parent != null ? ids[l.parent] : null), new Uint8Array(0)));
  LT.u32(0xffffffff).i64(0);
  for (const p of parts.flatMap((p) => p.solids || [p])) { // solids: the same part as surfaces (p7n.js)
    if (!p.brep && !p.idx.length) continue;
    const bd = p.brep && brepData(p.brep), md = bd || meshData(p), cls = new Bytes(md.body.length + 64);
    chunk(cls, 0x0002fffb, new Uint8Array(bd ? BREP_UUID : MESH_UUID));
    chunk(cls, 0x0002fffc, md.body, md.own);
    cls.u32(0x80027fff).i64(0);
    const at = cat([new Uint8Array([0x2d]), uuid4(), new Bytes(4).i32(p.layer || 0).out(), new Uint8Array([1]), utf16z(p.name || 'part'), new Uint8Array([0])]);
    const rec = new Bytes(md.body.length + 256);
    rec.u32(0x82000071).i64(bd ? 16 : 32); // a polysurface or a mesh
    chunk(rec, 0x00027ffa, cls.out());
    chunk(rec, 0x02008072, at);
    rec.u32(0x8200007f).i64(0);
    chunk(OT, 0x20008070, rec.out(), new Uint8Array(0));
  }
  OT.u32(0xffffffff).i64(0);
  const F = new Bytes(pre.length + LT.n + OT.n + 128);
  F.raw(pre.subarray(0, la)); chunk(F, 0x10000011, LT.out()); F.raw(pre.subarray(lb)); chunk(F, 0x10000013, OT.out()); F.raw(hist);
  const total = F.n + 20; F.u32(0x00007fff).i64(8).i64(total); // the end, with the whole file's length
  return F.out();
}
function writeOBJ(parts, title) { // Z up (as Rhino has it), the front toward -Y, millimeters; positions welded so each part is one connected mesh; a group per layer
  const L = [`# ${title}`, '# Human Scale export · units: millimeters · Z up · front -Y · floor at Z 0'], q = (x) => (Math.round(x * 1e4) / 1e4).toString();
  let vBase = 1, nBase = 1;
  for (const p of parts) {
    const vk = new Map(), nk = new Map(), vs = [], ns = [], fv = [];
    const vid = (i) => { const k = q(p.pos[i * 3]) + ' ' + q(p.pos[i * 3 + 1]) + ' ' + q(p.pos[i * 3 + 2]); let j = vk.get(k); if (j === undefined) { j = vs.length; vk.set(k, j); vs.push(k); } return j; };
    const nid = (i) => { if (!p.nrm) return -1; const k = p.nrm.slice(i * 3, i * 3 + 3).map((x) => (Math.round(x * 1e4) / 1e4).toString()).join(' '); let j = nk.get(k); if (j === undefined) { j = ns.length; nk.set(k, j); ns.push(k); } return j; };
    for (let f = 0; f < p.idx.length; f += 3) { const t = [p.idx[f], p.idx[f + 1], p.idx[f + 2]].map((i) => [vid(i), nid(i)]); if (t[0][0] === t[1][0] || t[1][0] === t[2][0] || t[0][0] === t[2][0]) continue; fv.push(t); }
    L.push(`o ${(p.name || 'part').replace(/\s+/g, '_')}`); if (p.lname) L.push(`g ${p.lname.replace(/\s+/g, '_')}`);
    for (const v of vs) L.push('v ' + v);
    for (const n of ns) L.push('vn ' + n);
    for (const t of fv) L.push('f ' + t.map(([v, n]) => (n < 0 ? `${v + vBase}` : `${v + vBase}//${n + nBase}`)).join(' '));
    vBase += vs.length; nBase += ns.length;
  }
  return L.join('\n') + '\n';
}
function writeSTL(parts, title) { // binary STL, Z up (Rhino, slicers), front toward -Y, millimeters
  const tris = parts.reduce((t, p) => t + p.idx.length / 3, 0), B = new Bytes(84 + tris * 50), head = new Uint8Array(80);
  head.set(new TextEncoder().encode(`Human Scale export, mm, Z up: ${title}`.slice(0, 79)));
  B.raw(head).u32(tris);
  for (const p of parts) for (let f = 0; f < p.idx.length; f += 3) {
    const P = [0, 1, 2].map((k) => { const i = p.idx[f + k]; return [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]; });
    const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    B.f32(nx).f32(ny).f32(nz); for (const v of P) B.f32(v[0]).f32(v[1]).f32(v[2]); B.u16(0);
  }
  return B.out();
}
function zipStore(files) { // [{ name, data: Uint8Array }] → a zip, stored (no compression), UTF-8 names
  const B = new Bytes(files.reduce((t, f) => t + f.data.length + 128, 64)), dir = [], enc = new TextEncoder(), now = new Date();
  const dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff, dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
  for (const f of files) {
    const nm = enc.encode(f.name), c = crc32(f.data), off = B.n;
    B.u32(0x04034b50).u16(20).u16(0x0800).u16(0).u16(dt).u16(dd).u32(c).u32(f.data.length).u32(f.data.length).u16(nm.length).u16(0).raw(nm).raw(f.data);
    dir.push({ nm, c, n: f.data.length, off });
  }
  const cd = B.n;
  for (const d of dir) B.u32(0x02014b50).u16(20).u16(20).u16(0x0800).u16(0).u16(dt).u16(dd).u32(d.c).u32(d.n).u32(d.n).u16(d.nm.length).u16(0).u16(0).u16(0).u16(0).u32(0).u32(d.off).raw(d.nm);
  const cdLen = B.n - cd; B.u32(0x06054b50).u16(0).u16(0).u16(dir.length).u16(dir.length).u32(cdLen).u32(cd).u16(0);
  return B.out();
}
/* EXPORT-WRITERS-END */

/* the meshes to export, at the drawn size (mm), without a cup's water or coffee, markers or printed images. The product alone: in its own
   frame, its bottom at 0, its front at 0, its middle on the centre line. With the person or what it stands on: the scene as drawn, the floor
   at 0 and the product's front-centre over the origin; the person and the plinth (or table…) each one mesh on its own layer */
function meshesOf(root, frame, cb) {
  const skip = new Set([mats.water, mats.coffee, mats.marker]), v = new V3(), was = root.visible;
  root.visible = true; root.updateMatrixWorld(true);
  try {
    root.traverseVisible((m) => {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position || skip.has(m.material) || m.userData.decal) return;
      const W = frame.clone().multiply(m.matrixWorld); if (!m.isInstancedMesh) { const p = one(m.geometry, W); if (p) cb(m, p, [[p, W]]); return; }
      const all = []; for (let i = 0; i < m.count; i++) { const M = new THREE.Matrix4(); m.getMatrixAt(i, M); M.premultiply(W); const p = one(m.geometry, M); if (p) all.push([p, M]); } // one shape drawn many times: every one of them
      if (all.length) cb(m, mergeParts(all.map((a) => a[0])), all);
    });
    function one(g, M) {
      const P = g.attributes.position, N = g.attributes.normal, NM = new THREE.Matrix3().getNormalMatrix(M);
      const pos = new Float32Array(P.count * 3), nrm = N ? new Float32Array(P.count * 3) : null;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(M).multiplyScalar(1000); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
        if (N) { v.fromBufferAttribute(N, i).applyMatrix3(NM).normalize(); nrm[i * 3] = v.x; nrm[i * 3 + 1] = v.y; nrm[i * 3 + 2] = v.z; }
      }
      const all = g.userData.ix0 || g.index ? g.userData.ix0 || g.index.array : Uint32Array.from({ length: P.count - (P.count % 3) }, (_, i) => i), keep = [], no = [], flip = M.determinant() < 0;
      for (let i = 0; i + 2 < all.length; i += 3) { // slivers and collapsed triangles left out (CAD calls a mesh with them invalid)
        const a = all[i] * 3, b = all[i + 1] * 3, c = all[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
        const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx;
        if (!(Math.hypot(cx, cy, cz) > 1e-9) || !(Math.hypot(ux, uy, uz) > 1e-6) || !(Math.hypot(wx, wy, wz) > 1e-6) || !(Math.hypot(wx - ux, wy - uy, wz - uz) > 1e-6)) continue;
        no.push(i / 3); if (flip) keep.push(all[i], all[i + 2], all[i + 1]); else keep.push(all[i], all[i + 1], all[i + 2]); // mirrored: faces kept outward
      }
      if (!keep.length) return null;
      const used = new Int32Array(P.count).fill(-1), map = []; for (const k of keep) if (used[k] < 0) { used[k] = map.length; map.push(k); } // only the vertices the faces use
      const idx = Uint32Array.from(keep, (k) => used[k]), pos2 = new Float32Array(map.length * 3), nrm2 = nrm && new Float32Array(map.length * 3);
      map.forEach((k, j) => { for (let q = 0; q < 3; q++) { pos2[j * 3 + q] = pos[k * 3 + q]; if (nrm2) nrm2[j * 3 + q] = nrm[k * 3 + q]; } });
      return { pos: pos2, nrm: nrm2, idx, src: map, no };
    }
  } finally { root.visible = was; }
}
function mergeParts(list, name, layer) { // several meshes as one
  const nv = list.reduce((t, p) => t + p.pos.length, 0), ni = list.reduce((t, p) => t + p.idx.length, 0), pos = new Float32Array(nv), nrm = new Float32Array(nv), idx = new Uint32Array(ni);
  let ov = 0, oi = 0; for (const p of list) { pos.set(p.pos, ov); if (p.nrm) nrm.set(p.nrm, ov); else nrm.fill(0, ov, ov + p.pos.length); for (let i = 0; i < p.idx.length; i++) idx[oi + i] = p.idx[i] + ov / 3; ov += p.pos.length; oi += p.idx.length; }
  for (let i = 0; i < nrm.length; i += 3) if (!(Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) > 0.5)) nrm[i + 1] = 1;
  return { ...(name ? { name, layer } : {}), pos, nrm, idx };
}
const nbAll = (m, list, name, layer) => list.flatMap(([p, M]) => nbSolids(m.geometry, M, p).map((s) => ({ name, layer, ...s }))); // as surfaces, or the mesh where it has none
function exportParts(opt = {}) {
  const scene = !!(opt.person || (opt.surf && expSurfOk()));
  product.updateMatrixWorld(true);
  const frame = scene ? new THREE.Matrix4() : new THREE.Matrix4().copy(product.matrixWorld).invert(), parts = [], names = new Map(Object.entries(mats).map(([k, m]) => [m, k])), count = {};
  if (typeof MIRROR_MAT !== 'undefined' && MIRROR_MAT) names.set(MIRROR_MAT, 'lens');
  const subs = [], subOf = (nm) => { let i = subs.indexOf(nm); if (i < 0) { subs.push(nm); i = subs.length - 1; } return 3 + i; }; // the product's own layers, under Product
  meshesOf(holder, frame, (m, p, list) => {
    let unit = '', pn = null; for (let o = m; o && o !== holder; o = o.parent) { if (o.userData.unit) unit = o.userData.unit + '-'; if (!pn && o.userData.part) pn = o.userData.part; }
    const base = unit + (names.get(m.material) || 'part'); count[base] = (count[base] || 0) + 1;
    const lname = pn ? L(...pn) : matLayer(m.material);
    const q = { name: `${base}-${count[base]}`, layer: subOf(lname), lname: `Product::${lname}`, ...p }; if (opt.nurbs && list.length <= 300) { const s = nbAll(m, list, q.name, q.layer); if (s.some((x) => x.brep) && s.reduce((t, x) => t + (x.brep ? x.brep.F.length : 0), 0) < 10000) q.solids = s; } parts.push(q); // gravel, chips: hundreds of bits, lighter as one mesh
  });
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.pos[i + k]); hi[k] = Math.max(hi[k], p.pos[i + k]); }
  if (opt.person) { const l = []; meshesOf(human, frame, (m, p) => l.push(p)); if (l.length) parts.push({ ...mergeParts(l, 'person', 1), lname: 'Person' }); }
  if (opt.surf && expSurfOk()) { const l = [], name = surfName()[1].replace(/ /g, '-'), s = []; meshesOf(surface, frame, (m, p, list) => { l.push(p); if (opt.nurbs) s.push(...nbAll(m, list, name, 2)); }); if (l.length) parts.push({ ...mergeParts(l, name, 2), lname: 'Scene', ...(opt.nurbs ? { solids: s } : {}) }); }
  const o = [(lo[0] + hi[0]) / 2, scene ? 0 : lo[1], hi[2]];
  for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) p.pos[i + k] -= o[k];
  for (const p of parts) if (p.solids) p.solids = p.solids.map((s) => (s.brep ? { ...s, brep: nbShift(s.brep, o) } : zUp({ ...mergeParts([s.raw], s.name, s.layer), pos: s.raw.pos.map((x, i) => x - o[i % 3]) }))); // as zUp will have the meshes
  const pal = [[222, 92, 50], [70, 70, 74], [120, 150, 190], [190, 160, 90], [150, 110, 80], [230, 200, 140], [255, 215, 120], [120, 160, 120], [170, 120, 170], [110, 170, 170]];
  const layers = [{ name: 'Product', rgb: [222, 92, 50] }, { name: 'Person', rgb: [150, 150, 150] }, { name: 'Scene', rgb: [205, 205, 200] }, ...subs.map((nm, i) => ({ name: nm, rgb: pal[i % pal.length], parent: 0 }))];
  return { parts, layers, size: parts.length ? [hi[0] - lo[0], hi[2] - lo[2], hi[1] - lo[1]].map((x) => Math.round(x)) : [0, 0, 0] }; // the product's W D H
}
/* a product layer's name from what a part is made of, where the part has no name of its own */
function matLayer(m) {
  const is = (...a) => a.includes(m), T = TOP_MAT;
  if (is(mats.foam, mats.foamDS)) return L('본체(제품색)', 'Body (product color)');
  if (is(mats.stemBlack, darkGloss, mats.tire, mats.lens)) return L('블랙 파츠', 'Black parts');
  if (is(mats.frame, steel, mats.shadeMetal, mats.metal, T.metal, mats.gold)) return L('금속', 'Metal');
  if (is(T.glass, mats.glass, lensMat) || (typeof MIRROR_MAT !== 'undefined' && m === MIRROR_MAT) || (m && m.transparent && m.opacity < 0.9)) return L('유리·투명', 'Glass');
  if (is(T.wood)) return L('나무', 'Wood');
  if (is(lampShade, mats.paper, mats.shade, mats.leather) || Object.values(SHADE_MATS).includes(m)) return L('갓·패브릭·종이', 'Shade, fabric, paper');
  if (is(bulbMat) || (m && m.emissive && m.emissiveIntensity > 0.5) || (m && m.map)) return L('빛·화면·이미지', 'Light, screen, image');
  return L('기타 파츠', 'Other parts');
}
const zUp = (p) => { const pos = new Float32Array(p.pos.length), nrm = p.nrm && new Float32Array(p.nrm.length); for (let i = 0; i < p.pos.length; i += 3) { pos[i] = p.pos[i]; pos[i + 1] = -p.pos[i + 2]; pos[i + 2] = p.pos[i + 1]; if (nrm) { nrm[i] = p.nrm[i]; nrm[i + 1] = -p.nrm[i + 2]; nrm[i + 2] = p.nrm[i + 1]; } } return { ...p, pos, nrm }; }; // Rhino: Z up, the front toward -Y
let DL = null; // the viewer's save, where the page runs as an artifact
(async () => { try { if (window.claude && typeof window.claude.use === 'function') DL = await window.claude.use('downloads'); } catch { DL = null; } })();
async function saveBytes(name, u8, type = 'application/zip') {
  if (!DL && window.claude && typeof window.claude.use === 'function') { try { DL = await window.claude.use('downloads'); } catch { DL = null; } } // asked again: the answer may have come late
  if (DL) {
    try { await DL.save({ filename: name, data: new Blob([u8], { type }) }); return 'saved'; }
    catch (e) { const c = e && e.code; if (c === 'declined') return 'declined'; if (c === 'rate_limited') return 'busy'; if (c === 'too_large') return 'big'; }
  }
  const url = URL.createObjectURL(new Blob([u8], { type })), a = document.createElement('a'); // an ordinary page: a link to the bytes
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'saved';
}
function readme(title, size, scene) {
  return '﻿' + [
    `Human Scale — ${title}`, `크기 W×D×H ${size.join(' × ')} mm`, '',
    scene ? '· 단위는 mm예요. 화면 그대로의 장면이에요: 바닥이 0, 제품 앞면 가운데가 원점. 사람·받침의 STL은 따로 파일이에요.' : '· 단위는 mm예요. 화면에 그려진 그대로, 지금 크기(배율 포함)로 담았어요. 사람·바닥·단상은 빠져 있어요.',
    '· .3dm — 라이노 7 이상에서 열어요. 위쪽이 Z, 앞면이 -Y, 바닥이 Z 0이에요. 레이어: Product(그 아래 부품별) / Person / Scene.',
    '· .obj / .stl — 라이노와 같이 위쪽이 Z, 앞면이 -Y예요 (블렌더 등 Y-up 프로그램은 가져올 때 Up을 Z로).',
    '· SOLIDWORKS: 전용 파일(.sldprt)은 만들 수 없어요. 파일 > 열기에서 파일 형식을 Mesh Files로 바꾸고, 옵션에서 가져오기를 Solid Body로 두고 .stl이나 .obj를 열어요.',
    EXP_SRF === 'nurbs' ? '· .3dm의 제품은 부품마다 NURBS 폴리서피스예요. 사람과, 조각하거나 천처럼 늘어진 모양은 메시로 남아요.' : '· 모두 메시예요. 매끈한 면이 필요하면 3DM 면을 NURBS로 바꿔 다시 받아요.', '',
    `Human Scale — ${title} · W×D×H ${size.join(' × ')} mm`,
    scene ? '· Millimetres. The scene as drawn: floor at 0, the product front-centre at the origin; the person and the plinth one STL each.' : '· Millimetres, at the size drawn (scale included). The person, floor and plinth are left out.',
    '· .3dm opens in Rhino 7 and later: Z up, the front toward -Y, the floor at Z 0. Layers: Product (and its parts under it) / Person / Scene.',
    EXP_SRF === 'nurbs' ? '· In the .3dm each part of the product is a NURBS polysurface; the person, and carved or draped shapes, stay meshes.' : '· All meshes. For surfaces, set 3DM surfaces to NURBS and download again.',
    '· .obj / .stl: Z up and the front toward -Y, as in Rhino (in Y-up apps such as Blender, import with Up = Z).',
    "· SOLIDWORKS: its own files can't be written. File > Open, Files of type: Mesh Files, Options: Import as Solid Body, then open the .stl or .obj.",
  ].join('\r\n') + '\r\n';
}
/* which file to take: one format on its own (a single file where it can be), or all three in a zip */
var EXP_FMT = 'zip'; try { const f = localStorage.getItem('hs-exp-fmt'); if (['3dm', 'obj', 'stl', 'zip'].includes(f)) EXP_FMT = f; } catch {}
var EXP_SRF = 'nurbs'; try { if (localStorage.getItem('hs-exp-srf') === 'mesh') EXP_SRF = 'mesh'; } catch {} // the 3DM's parts: surfaces or meshes
var VEC_FMT = 'zip'; try { const f = localStorage.getItem('hs-vec-fmt'); if (['svg', 'dxf', 'zip'].includes(f)) VEC_FMT = f; } catch {}
function syncExpFmt() {
  for (const b of $('expSrf').children) b.setAttribute('aria-pressed', String(b.dataset.f === EXP_SRF));
  $('expSrfRow').hidden = EXP_FMT !== '3dm' && EXP_FMT !== 'zip';
  for (const b of $('expFmt').children) b.setAttribute('aria-pressed', String(b.dataset.f === EXP_FMT));
  for (const b of $('vecFmt').children) b.setAttribute('aria-pressed', String(b.dataset.f === VEC_FMT));
  $('btnVector').textContent = VEC_FMT === 'zip' ? L('SVG · DXF 받기 (zip)', 'Download SVG · DXF (zip)') : L(`${VEC_FMT.toUpperCase()} 파일 받기`, `Download ${VEC_FMT.toUpperCase()}`);
  $('btnExport').textContent = EXP_FMT === 'zip' ? L('3DM · OBJ · STL 받기 (zip)', 'Download 3DM · OBJ · STL (zip)') : L(`${EXP_FMT.toUpperCase()} 파일 받기`, `Download ${EXP_FMT.toUpperCase()}`);
}
$('vecFmt').addEventListener('click', (e) => { const b = e.target.closest('button[data-f]'); if (!b) return; VEC_FMT = b.dataset.f; try { localStorage.setItem('hs-vec-fmt', VEC_FMT); } catch {} syncExpFmt(); });
$('expFmt').addEventListener('click', (e) => { const b = e.target.closest('button[data-f]'); if (!b) return; EXP_FMT = b.dataset.f; try { localStorage.setItem('hs-exp-fmt', EXP_FMT); } catch {} syncExpFmt(); $('expMsg').hidden = true; });
$('expSrf').addEventListener('click', (e) => { const b = e.target.closest('button[data-f]'); if (!b) return; EXP_SRF = b.dataset.f; try { localStorage.setItem('hs-exp-srf', EXP_SRF); } catch {} syncExpFmt(); $('expMsg').hidden = true; });
syncExpFmt();
const expName = (size) => ({ base: `${String((S.source === 'model' ? 'model' : S.pkey) || 'custom').replace(/[^a-z0-9_-]+/gi, '') || 'model'}-${size.join('x')}mm`, title: `${prodName()} ${size.join('×')} mm` });
/* the Rhino script: copied to paste, or as a .py file */
async function makePy() {
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  const { parts, layers, size } = exportParts({ person: $('expPerson').checked, surf: $('expSurf').checked, nurbs: true }); if (!parts.length) return null;
  const { base, title } = expName(size); return { name: `human-scale-${base}.py`, text: await rhinoPy(write3dm(parts.map(zUp), layers), title) };
}
for (const [id, copy] of [['btnPyCopy', true], ['btnPyFile', false]]) $(id).addEventListener('click', async () => {
  const bs = [$('btnPyCopy'), $('btnPyFile')], msg = $('pyMsg'), say = (t) => { msg.textContent = t; msg.hidden = !t; }; if (bs[0].disabled) return;
  for (const b of bs) b.disabled = true; say(L('코드를 만드는 중이에요…', 'Writing the code…'));
  try {
    const made = makePy(); let ok = true;
    if (copy) { // asked for at the tap and filled in when the code is ready: a browser lets a page copy only as a tap's answer
      try { if (window.ClipboardItem && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': made.then((r) => new Blob([r ? r.text : ''], { type: 'text/plain' })) })]); else { const r = await made; if (r) await navigator.clipboard.writeText(r.text); } } catch (e) { console.warn('copy', e); ok = false; }
    }
    const r = await made; if (!r) { say(L('내보낼 모양이 없어요', 'Nothing to export')); return; }
    const kb = r.text.length / 1024, mb = kb >= 1000 ? `${(kb / 1024).toFixed(1)}MB` : `${Math.ceil(kb)}KB`;
    if (copy && ok) say(kb > 800 && $('expPerson').checked ? L(`복사했어요 · ${mb}. '사람도 함께'를 끄면 코드가 훨씬 짧아져요`, `Copied · ${mb}. Turn off 'With the person' for a much shorter code`) : kb > 3000 ? L(`복사했어요 · ${mb}. 길어서 붙여넣기가 느리면 .py 파일을 받아 열어 주세요`, `Copied · ${mb}. If pasting is slow, open the .py file instead`) : L(`복사했어요 · ${mb}. 라이노에 붙여넣고 실행해 주세요`, `Copied · ${mb}. Paste it in Rhino and run`));
    else if (copy) say(L('여기서는 복사가 안 돼요. .py 파일을 받아 라이노에서 열어 주세요', "Can't copy here. Download the .py file and open it in Rhino"));
    else { const s = await saveBytes(r.name, new TextEncoder().encode(r.text), 'text/x-python'); say(s === 'saved' ? `${r.name.replace(/^human-scale-/, '')} · ${mb}` : s === 'declined' ? L('저장을 취소했어요', 'Not saved') : L('저장하지 못했어요. 잠시 뒤 다시 눌러 주세요', "Couldn't save; try again in a moment")); }
  } catch (e) { console.error(e); say(L('코드를 만들지 못했어요', "Couldn't write the code")); }
  finally { for (const b of bs) b.disabled = false; }
});
$('btnExport').addEventListener('click', async () => {
  const btn = $('btnExport'), msg = $('expMsg'), say = (t) => { msg.textContent = t; msg.hidden = !t; };
  if (btn.disabled) return;
  btn.disabled = true; say(L('파일을 만드는 중이에요…', 'Making the files…'));
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  try {
    const opt = { person: $('expPerson').checked, surf: $('expSurf').checked, nurbs: EXP_SRF === 'nurbs' && (EXP_FMT === '3dm' || EXP_FMT === 'zip') }, { parts, layers, size } = exportParts(opt);
    if (!parts.length) { say(L('내보낼 모양이 없어요', 'Nothing to export')); return; }
    const { base, title } = expName(size);
    const extra = parts.filter((p) => p.layer === 1 || p.layer === 2), tag = extra.map((p) => '-' + p.name).join(''), enc = new TextEncoder(); // the person and the plinth (the product's own layers aren't extra)
    const f3dm = () => ({ name: `${base}${tag}.3dm`, data: write3dm(parts.map(zUp), layers) }), fobj = () => ({ name: `${base}${tag}.obj`, data: enc.encode(writeOBJ(parts.map(zUp), title)) });
    const fstl = () => [{ name: `${base}.stl`, data: writeSTL(parts.filter((p) => p.layer !== 1 && p.layer !== 2).map(zUp), title) }, ...extra.map((p) => ({ name: `${base}-${p.name}.stl`, data: writeSTL([zUp(p)], `${title} · ${p.name}`) }))]; // one STL each, to place as separate parts
    const one = EXP_FMT === '3dm' ? f3dm() : EXP_FMT === 'obj' ? fobj() : EXP_FMT === 'stl' && !extra.length ? fstl()[0] : null; // a single file; STL with the person or the plinth is several, so zipped
    const out = one ? { name: `human-scale-${one.name}`, data: one.data, type: EXP_FMT === 'obj' ? 'text/plain' : 'application/octet-stream' }
      : { name: `human-scale-${base}${tag}${EXP_FMT === 'stl' ? '-stl' : ''}.zip`, data: zipStore([...(EXP_FMT === 'stl' ? fstl() : [f3dm(), fobj(), ...fstl()]), { name: 'README.txt', data: enc.encode(readme(title, size, extra.length > 0)) }]), type: 'application/zip' };
    const r = await saveBytes(out.name, out.data, out.type), fn = out.name.replace(/^human-scale-/, ''), mb = (out.data.length / 1048576).toFixed(1);
    say(r === 'saved' ? L(`${fn} · ${mb}MB`, `${fn} · ${mb} MB`) : r === 'declined' ? L('저장을 취소했어요', 'Not saved') : r === 'busy' ? L('저장 창이 이미 열려 있어요. 잠시 뒤 다시 눌러 주세요', 'A save is already open; try again in a moment') : L('파일이 너무 커서 저장하지 못했어요', 'Too large to save here'));
  } catch (e) { console.error(e); say(L('파일을 만들지 못했어요', "Couldn't make the files")); }
  finally { btn.disabled = false; }
});

/* the view as a picture: the 3D scene alone (no buttons, tags or guide lines, no control marker), drawn again at twice the screen's sharpness, as a PNG */
async function snapPNG() {
  const btn = $('btnSnap'); if (btn.disabled) return; btn.disabled = true;
  easeFull(); const bg0 = scene.background; const pr = renderer.getPixelRatio(), size = renderer.getSize(new THREE.Vector2()), k = Math.min(2 * pr, 4096 / Math.max(size.x, size.y)), mk = marker.visible;
  try {
    marker.visible = false; if (BG_CLEAR) scene.background = null; /* no background: see-through, by night too */ renderer.setPixelRatio(k); renderer.setSize(size.x, size.y, false); drawScene();
    const gl = renderer.domElement, out = document.createElement('canvas'); out.width = gl.width; out.height = gl.height;
    const x = out.getContext('2d'); x.drawImage(gl, 0, 0); paintOverlay(x, out.width / gl.getBoundingClientRect().width, gl.getBoundingClientRect()); // the sizes on screen go in too
    const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
    if (!blob) throw new Error('no image');
    const key = String((S.source === 'model' ? 'model' : S.pkey) || 'custom').replace(/[^a-z0-9_-]+/gi, '') || 'view', d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`;
    const r = await saveBytes(`human-scale-${key}-${S.view}-${stamp}.png`, new Uint8Array(await blob.arrayBuffer()), 'image/png');
    if (r !== 'saved' && r !== 'declined') console.warn('image not saved', r);
  } catch (e) { console.error(e); }
  finally { marker.visible = mk; scene.background = bg0; renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); btn.disabled = false; }
}
$('btnSnap').addEventListener('click', snapPNG);
/* the labels and lines drawn over the 3D view (the sizes, the person, the guide heights, the ruler), painted onto a picture of it as they are on screen */
function paintOverlay(x, k, cr) {
  const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const box = (el) => { const r = el.getBoundingClientRect(); return { l: (r.left - cr.left) * k, t: (r.top - cr.top) * k, w: r.width * k, h: r.height * k }; };
  const paint = (c) => c && c !== 'none' && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  const label = (el) => { // a box with its text, as styled
    if (!shown(el) || !el.textContent.trim()) return;
    const st = getComputedStyle(el), b = box(el), rad = (parseFloat(st.borderTopLeftRadius) || 0) * k, bw = (parseFloat(st.borderTopWidth) || 0) * k;
    x.beginPath(); x.roundRect(b.l, b.t, b.w, b.h, rad);
    if (paint(st.backgroundColor)) { x.fillStyle = st.backgroundColor; x.fill(); }
    if (bw > 0 && st.borderTopStyle !== 'none' && paint(st.borderTopColor)) { x.lineWidth = bw; x.strokeStyle = st.borderTopColor; x.beginPath(); x.roundRect(b.l + bw / 2, b.t + bw / 2, b.w - bw, b.h - bw, rad); x.stroke(); }
    x.fillStyle = st.color; x.font = `${st.fontWeight} ${parseFloat(st.fontSize) * k}px ${st.fontFamily}`; x.textBaseline = 'middle'; x.textAlign = 'left';
    const lines = el.innerText.split('\n').filter((t) => t.trim()), pl = (parseFloat(st.paddingLeft) || 0) * k + bw, pt = (parseFloat(st.paddingTop) || 0) * k + bw, lh = (b.h - 2 * pt) / Math.max(1, lines.length);
    lines.forEach((t, i) => x.fillText(t, b.l + pl, b.t + pt + lh * (i + 0.5)));
  };
  const svg = (sv) => { // lines and dots
    if (!sv || !shown(sv)) return; const o = sv.getBoundingClientRect();
    for (const el of sv.querySelectorAll('line, circle, path, polyline, rect')) {
      if (!shown(el)) continue; const st = getComputedStyle(el); x.save(); x.translate((o.left - cr.left) * k, (o.top - cr.top) * k); x.scale(k, k);
      const p = el.tagName === 'line' ? new Path2D(`M${el.getAttribute('x1')} ${el.getAttribute('y1')}L${el.getAttribute('x2')} ${el.getAttribute('y2')}`)
        : el.tagName === 'circle' ? (() => { const q = new Path2D(); q.arc(+el.getAttribute('cx'), +el.getAttribute('cy'), +el.getAttribute('r'), 0, 2 * Math.PI); return q; })()
        : el.tagName === 'rect' ? (() => { const q = new Path2D(); q.rect(+el.getAttribute('x'), +el.getAttribute('y'), +el.getAttribute('width'), +el.getAttribute('height')); return q; })()
        : el.tagName === 'polyline' ? new Path2D('M' + el.getAttribute('points').trim().replace(/\s+/g, 'L')) : new Path2D(el.getAttribute('d') || '');
      if (paint(st.fill) && el.tagName !== 'line') { x.fillStyle = st.fill; x.globalAlpha = +st.fillOpacity || 1; x.fill(p); }
      if (paint(st.stroke)) { x.globalAlpha = +st.strokeOpacity || 1; x.strokeStyle = st.stroke; x.lineWidth = parseFloat(st.strokeWidth) || 1; const da = st.strokeDasharray; x.setLineDash(da && da !== 'none' ? da.split(/[ ,]+/).map(parseFloat) : []); x.stroke(p); }
      x.restore();
    }
  };
  svg($('leaderSvg')); svg($('measureSvg'));
  for (const g of document.querySelectorAll('#stage .overlay .guide')) { // a dashed line right across, with its name
    if (!shown(g)) continue; const st = getComputedStyle(g), b = box(g);
    if (paint(st.borderTopColor) && st.borderTopStyle !== 'none') { x.save(); x.strokeStyle = st.borderTopColor; x.lineWidth = Math.max(1, (parseFloat(st.borderTopWidth) || 1) * k); x.setLineDash(st.borderTopStyle === 'dashed' ? [3 * k, 3 * k] : []); x.beginPath(); x.moveTo(b.l, b.t + x.lineWidth / 2); x.lineTo(b.l + b.w, b.t + x.lineWidth / 2); x.stroke(); x.restore(); }
    const sp = g.querySelector('span'); if (sp) label(sp);
  }
  for (const t of document.querySelectorAll('#stage .overlay .tag, #measureTag #measureTxt')) label(t);
}

/* ---------- the drawing: the view as lines (SVG for Illustrator, DXF for CAD). Every edge of what is drawn — outlines, folds and the
   silhouette against the camera — with what is hidden behind something left out (a depth picture of the scene is checked along each edge).
   In the front, side and top views it is at real size (1 mm in the file is 1 mm of the thing); in the others it is the picture's shape only ---------- */
function vectorDrawing() {
  const C = cam; C.updateMatrixWorld(true); scene.updateMatrixWorld(true);
  const ortho = !!C.isOrthographicCamera, real = ortho && isTrueScale(), Vi = C.matrixWorldInverse, VP = new THREE.Matrix4().multiplyMatrices(C.projectionMatrix, Vi);
  const near = C.near, far = C.far, roots = [[product, 'Product'], ...(human.visible && personVis() ? [[human, 'Person']] : []), ...(surface.visible ? [[surface, 'Scene']] : [])];
  // the depth picture: only these, each pixel the distance from the camera
  const db = renderer.getDrawingBufferSize(new THREE.Vector2()), k = Math.min(1, 3000 / Math.max(db.x, db.y)), RW = Math.max(2, Math.round(db.x * k)), RH = Math.max(2, Math.round(db.y * k));
  const rt = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const dm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { n: { value: near }, f: { value: far } },
    vertexShader: 'varying float vz; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vz = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: '#include <packing>\nuniform float n; uniform float f; varying float vz; void main() { gl_FragColor = packDepthToRGBA(clamp((vz - n) / (f - n), 0.0, 0.9999)); }' });
  const tops = new Set(roots.map(([r]) => r)), hid = [];
  for (const o of scene.children) if (!tops.has(o) && o.visible) { hid.push(o); o.visible = false; }
  const seeThru = (m) => { const a = Array.isArray(m) ? m : [m]; return a.some((x) => x && ((x.transparent && x.opacity < 0.95) || x.transmission > 0 || x.colorWrite === false)); }; // glass and overlays hide nothing behind them
  const skipM = []; for (const [r] of roots) r.traverse((o) => { if (o.visible && o.isMesh && (o.material === mats.marker || o.userData.decal || seeThru(o.material))) { skipM.push(o); o.visible = false; } }); // the control marker isn't part of the thing
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), ov = scene.overrideMaterial, bg = scene.background;
  const buf = new Uint8Array(RW * RH * 4);
  try {
    scene.overrideMaterial = dm; scene.background = null; renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, C);
    renderer.readRenderTargetPixels(rt, 0, 0, RW, RH, buf);
  } finally {
    renderer.setRenderTarget(null); scene.overrideMaterial = ov; scene.background = bg; renderer.setClearColor(cc, ca);
    hid.forEach((o) => (o.visible = true)); skipM.forEach((o) => (o.visible = true)); rt.dispose(); dm.dispose();
  }
  const depthAt = (x, y) => { const i = (y * RW + x) * 4; return (buf[i] / 255 / 16777216 + buf[i + 1] / 255 / 65536 + buf[i + 2] / 255 / 256 + buf[i + 3] / 255) * (far - near) + near; }; // unpackRGBAToDepth
  const pxW = (d) => ortho ? (C.top - C.bottom) / C.zoom / RH : (2 * d * Math.tan((C.fov * Math.PI) / 360)) / RH; // a pixel's size in metres at that distance
  const cssW = renderer.domElement.clientWidth || db.x, cssH = renderer.domElement.clientHeight || db.y;
  const out2 = (p) => { // a world point to the drawing (mm, y up)
    if (ortho) { const q = p.clone().applyMatrix4(Vi); return [q.x * 1000, q.y * 1000]; }
    const q = p.clone().applyMatrix4(VP); return [q.x * cssW / 2 * 0.2645833, q.y * cssH / 2 * 0.2645833]; // a perspective picture: at the size it is on screen (96 dpi)
  };
  const camPos = C.getWorldPosition(new V3()), camDir = C.getWorldDirection(new V3());
  const layers = new Map(), seg = (lay, a, b) => { if (!layers.has(lay)) layers.set(lay, []); layers.get(lay).push([a, b]); };
  const A = new V3(), B = new V3(), Q = new V3(), N0 = new V3(), N1 = new V3(), U = new V3(), W = new V3();
  for (const [root, lay] of roots) {
    const parts = []; meshesOf(root, new THREE.Matrix4(), (m, p) => parts.push(p)); // see-through ones too (a person shown faintly, glass): drawn, but hiding nothing
    for (const { pos, idx } of parts) {
      // the same corner of neighbouring faces is one point (meshes split their corners for flat shading)
      const key = new Map(), vid = new Int32Array(pos.length / 3), P = [];
      for (let i = 0; i < pos.length / 3; i++) { const kk = `${Math.round(pos[i * 3] * 50)},${Math.round(pos[i * 3 + 1] * 50)},${Math.round(pos[i * 3 + 2] * 50)}`; let j = key.get(kk); if (j === undefined) { j = P.length / 3; key.set(kk, j); P.push(pos[i * 3] / 1000, pos[i * 3 + 1] / 1000, pos[i * 3 + 2] / 1000); } vid[i] = j; }
      const nf = idx.length / 3, FN = new Float32Array(nf * 3), FC = new Float32Array(nf * 3), edges = new Map();
      for (let f = 0; f < nf; f++) {
        const a = vid[idx[f * 3]], b = vid[idx[f * 3 + 1]], c = vid[idx[f * 3 + 2]];
        A.fromArray(P, a * 3); B.fromArray(P, b * 3); Q.fromArray(P, c * 3); U.subVectors(B, A); W.subVectors(Q, A); U.cross(W).normalize(); U.toArray(FN, f * 3);
        FC[f * 3] = (A.x + B.x + Q.x) / 3; FC[f * 3 + 1] = (A.y + B.y + Q.y) / 3; FC[f * 3 + 2] = (A.z + B.z + Q.z) / 3;
        for (const [u, v] of [[a, b], [b, c], [c, a]]) { if (u === v) continue; const e = u < v ? u * 4194304 + v : v * 4194304 + u; const l = edges.get(e); if (l) l.push(f); else edges.set(e, [f]); }
      }
      const front = (f) => { N0.fromArray(FN, f * 3); if (ortho) return N0.dot(camDir) < 0; Q.fromArray(FC, f * 3).sub(camPos); return N0.dot(Q) < 0; };
      for (const [e, fs] of edges) {
        let keep = fs.length !== 2; // an open edge, or one shared by more than two faces
        if (!keep) { N0.fromArray(FN, fs[0] * 3); N1.fromArray(FN, fs[1] * 3); keep = N0.dot(N1) < 0.82 || front(fs[0]) !== front(fs[1]); } // a fold of over 35°, or the outline against the camera
        if (!keep) continue;
        const u = Math.floor(e / 4194304), v = e % 4194304; A.fromArray(P, u * 3); B.fromArray(P, v * 3);
        // walk along it in the depth picture: the parts nothing is in front of are drawn
        const pa = A.clone().applyMatrix4(VP), pb = B.clone().applyMatrix4(VP), lenPx = Math.hypot((pb.x - pa.x) * RW / 2, (pb.y - pa.y) * RH / 2), n = Math.max(2, Math.min(4000, Math.ceil(lenPx / 1.2)));
        let run = null;
        const flush = (t1) => { if (run !== null && t1 > run) seg(lay, out2(A.clone().lerp(B, run)), out2(A.clone().lerp(B, t1))); run = null; };
        let last = -1;
        for (let i = 0; i <= n; i++) {
          const t = i / n; Q.lerpVectors(A, B, t); const q = Q.clone().applyMatrix4(VP), x = Math.floor((q.x * 0.5 + 0.5) * RW), y = Math.floor((q.y * 0.5 + 0.5) * RH);
          let vis = false;
          if (x >= 0 && y >= 0 && x < RW && y < RH && q.z > -1 && q.z < 1) {
            const d = ortho ? -Q.clone().applyMatrix4(Vi).z : -Q.clone().applyMatrix4(Vi).z; let dmax = 0;
            for (let yy = Math.max(0, y - 1); yy <= Math.min(RH - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(RW - 1, x + 1); xx++) dmax = Math.max(dmax, depthAt(xx, yy));
            vis = d <= dmax + 0.0015 + 3 * pxW(d);
          }
          if (vis) { if (run === null) run = t; last = t; } else if (run !== null) flush(last);
        }
        if (run !== null) flush(last);
      }
    }
  }
  // the floor, in the side-on views
  if (real && S.view !== 'top') { const bx = new THREE.Box3().setFromObject(product); if (human.visible) bx.expandByObject(human); const y0 = out2(new V3(bx.getCenter(new V3()).x, 0, bx.getCenter(new V3()).z))[1]; let x0 = Infinity, x1 = -Infinity; for (const l of layers.values()) for (const s of l) for (const p of s) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } if (x0 < x1) seg('Floor', [x0 - 60, y0], [x1 + 60, y0]); }
  // segments joined end to end into lines
  const lines = new Map();
  for (const [lay, segs] of layers) {
    const kf = (p) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`, at = new Map(), used = new Uint8Array(segs.length), res = [];
    segs.forEach((s, i) => { for (const p of s) { const kk = kf(p); (at.get(kk) || at.set(kk, []).get(kk)).push(i); } });
    const next = (p) => { for (const j of at.get(kf(p)) || []) if (!used[j]) return j; return -1; };
    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue; used[i] = 1; const ln = [segs[i][0], segs[i][1]];
      for (let end = 0; end < 2; end++) { for (;;) { const p = end ? ln[ln.length - 1] : ln[0], j = next(p); if (j < 0) break; used[j] = 1; const s = segs[j], o = kf(s[0]) === kf(p) ? s[1] : s[0]; if (end) ln.push(o); else ln.unshift(o); } }
      res.push(ln);
    }
    lines.set(lay, res);
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const l of lines.values()) for (const ln of l) for (const p of ln) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return { lines, box: [x0, y0, x1, y1], real };
}
function writeSVG({ lines, box }, title) {
  const m = 10, [x0, y0, x1, y1] = box, w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m, f = (v) => +v.toFixed(3);
  const sty = { Product: ['#000000', 0.35], Person: ['#555555', 0.25], Scene: ['#888888', 0.25], Floor: ['#000000', 0.25] }, esc = (s) => s.replace(/[<&>"]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' })[c]);
  let s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${f(w)}mm" height="${f(h)}mm" viewBox="0 0 ${f(w)} ${f(h)}">\n<title>${esc(title)}</title>\n`;
  for (const [lay, ls] of lines) {
    const [c, sw] = sty[lay] || ['#000000', 0.25];
    s += `<g id="${lay}" inkscape:groupmode="layer" inkscape:label="${lay}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">\n`;
    for (const ln of ls) s += `<path d="M${ln.map((p) => `${f(p[0] - x0 + m)} ${f(y1 - p[1] + m)}`).join('L')}"/>\n`;
    s += '</g>\n';
  }
  return s + '</svg>\n';
}
function writeDXF({ lines, box }) {
  const [x0, y0] = box, f = (v) => (+v.toFixed(4)).toString(), o = [], put = (...a) => { for (let i = 0; i < a.length; i += 2) o.push(String(a[i]), String(a[i + 1])); };
  const col = { Product: 1, Person: 8, Scene: 9, Floor: 7 }, names = [...lines.keys()];
  put(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 9, '$INSUNITS', 70, 4, 9, '$MEASUREMENT', 70, 1, 0, 'ENDSEC');
  put(0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LTYPE', 70, 1, 0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, 0, 0, 'ENDTAB');
  put(0, 'TABLE', 2, 'LAYER', 70, names.length + 1, 0, 'LAYER', 2, '0', 70, 0, 62, 7, 6, 'CONTINUOUS');
  for (const n of names) put(0, 'LAYER', 2, n, 70, 0, 62, col[n] || 7, 6, 'CONTINUOUS');
  put(0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES');
  for (const [lay, ls] of lines) for (const ln of ls) {
    if (ln.length === 2) { put(0, 'LINE', 8, lay, 10, f(ln[0][0] - x0), 20, f(ln[0][1] - y0), 30, 0, 11, f(ln[1][0] - x0), 21, f(ln[1][1] - y0), 31, 0); continue; }
    put(0, 'POLYLINE', 8, lay, 66, 1, 10, 0, 20, 0, 30, 0, 70, 0);
    for (const p of ln) put(0, 'VERTEX', 8, lay, 10, f(p[0] - x0), 20, f(p[1] - y0), 30, 0);
    put(0, 'SEQEND', 8, lay);
  }
  put(0, 'ENDSEC', 0, 'EOF');
  return o.join('\r\n') + '\r\n';
}
$('btnVector').addEventListener('click', async () => {
  const btn = $('btnVector'), msg = $('vecMsg'), say = (t) => { msg.textContent = t; msg.hidden = !t; };
  if (btn.disabled) return;
  btn.disabled = true; say(L('도면을 그리는 중이에요…', 'Drawing the lines…'));
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  try {
    const d = vectorDrawing(); let n = 0; for (const l of d.lines.values()) n += l.length;
    if (!n) { say(L('그릴 선이 없어요', 'Nothing to draw')); return; }
    const P = dims(), key = String((S.source === 'model' ? 'model' : S.pkey) || 'custom').replace(/[^a-z0-9_-]+/gi, '') || 'view', vw = String(S.view).replace(/[^a-z0-9]+/gi, '');
    const base = `${key}-${vw}${d.real ? '-1to1' : ''}`, title = `${prodName()} ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)} mm · ${vw}`, enc = new TextEncoder();
    const note = '﻿' + [
      `Human Scale — ${title}`, '',
      d.real ? '· 실제 크기(1:1, 단위 mm)예요. 일러스트레이터에서 .svg를 열면 그대로 mm 치수예요.' : '· 정면·측면·평면 보기가 아니라 실제 크기는 아니에요(화면에 보이는 크기). 1:1 도면은 정면·측면·평면 보기에서 받아 주세요.',
      '· .svg — 일러스트레이터·피그마에서 열어요. 레이어(그룹): Product / Person / Scene / Floor. 저장하면 .ai로 쓸 수 있어요.',
      '· .dxf — 오토캐드·라이노 등 캐드에서 열어요. 단위 mm, 레이어 같음.',
      '· 지금 화면에서 보이는 선만 담겨요(가려진 선은 빠져요).', '',
      d.real ? '· Real size (1:1, millimeters). Open the .svg in Illustrator and it measures true.' : '· Not real size (this view is not front, side or top): it is the picture as on screen. For 1:1, export from the front, side or top view.',
      '· .svg opens in Illustrator or Figma; groups as layers: Product / Person / Scene / Floor. Save as .ai from Illustrator.',
      '· .dxf opens in AutoCAD, Rhino and other CAD; millimeters, the same layers.', '· Only the lines you can see in this view; hidden lines are left out.',
    ].join('\r\n') + '\r\n';
    const out = VEC_FMT === 'svg' ? { name: `${base}.svg`, data: enc.encode(writeSVG(d, title)), type: 'image/svg+xml' } : VEC_FMT === 'dxf' ? { name: `${base}.dxf`, data: enc.encode(writeDXF(d)), type: 'application/dxf' }
      : { name: `${base}-drawing.zip`, data: zipStore([{ name: `${base}.svg`, data: enc.encode(writeSVG(d, title)) }, { name: `${base}.dxf`, data: enc.encode(writeDXF(d)) }, { name: 'README.txt', data: enc.encode(note) }]), type: 'application/zip' };
    const r = await saveBytes(`human-scale-${out.name}`, out.data, out.type);
    say(r === 'saved' ? `${out.name} · ${d.real ? L('1:1 실제 크기', '1:1 real size') : L('화면 크기(실척 아님)', 'screen size (not to scale)')}` : r === 'declined' ? L('저장을 취소했어요', 'Not saved') : L('저장하지 못했어요', "Couldn't save"));
  } catch (e) { console.error(e); say(L('도면을 만들지 못했어요', "Couldn't make the drawing")); }
  finally { btn.disabled = false; }
});
