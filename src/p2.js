import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry as RBG0 } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
/* every rounded box goes through the corner-radius slider (S.rr, % of each model's own radius): 0 sharp, 100 as modelled */
let OWN_R = false; // a product with its corner R given in mm (a card, a cube): that R is drawn as it is, not at the slider's per cent
const rrK = () => (OWN_R ? 1 : (typeof S === 'object' && S.rr != null ? S.rr : 60) / 100);
/* the product's corner R in mm: while a product is built, each rounded shape tells its size and how its radius follows the slider; the one with the largest face is the product's own, and its radius is what the row shows and sets (S.rr stays the per cent it is stored as) */
let RRM = null, RRBIG = 0, RR_ON = false;
const rrNote = (area, big, f) => { if (!RR_ON || S.source !== 'box' || big > RRBIG || (RRM && RRM.area >= area)) return; RRM = { area, f }; };
const rrMm = (p = S.rr ?? 60) => (RRM ? RRM.f(p / 100) * 1000 : null);
const rrOf = (mm) => { if (!RRM) return 60; let a = 0, b = 150; if (mm >= rrMm(150) - 1e-4) { while (b - a > 0.01) { const m = (a + b) / 2; if (rrMm(m) >= rrMm(150) - 1e-4) b = m; else a = m; } return Math.round(b * 100) / 100; } for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (rrMm(m) < mm) a = m; else b = m; } return Math.round((a + b) * 50) / 100; }; // the per cent that gives this many mm
class RoundedBoxGeometry extends RBG0 { constructor(w = 1, h = 1, d = 1, seg = 2, r = 0.1) { const k = rrK(); { const m = [w, h, d].sort((a, b) => b - a), top = m[2] / 2 - 1e-6; rrNote(m[0] * m[1], m[0], (q) => Math.min(r * q, top)); } const q = k > 0.02 ? seg : 1, x = Math.min(r * k, Math.min(w, h, d) / 2 - 1e-6); super(w, h, d, q, x); this.userData.nb = { type: 'RBox', p: { width: w, height: h, depth: d, seg: q, radius: x } }; } } // nb: what the NURBS export builds it from
/* the plain boxes of box-shaped products follow the corner slider too: a fine broken edge as they come, sharp at 0, up to nearly half round at the end; the rest stay plain boxes */
const BOXR = new Set(['shelf', 'window', 'door', 'adoor', 'frame', 'locker', 'dishwasher', 'wardrobe', 'vanity', 'sink', 'rboxS', 'rboxM', 'rboxL', 'dispA', 'dispC', 'dispW', 'showOD', 'showGD', 'vitS', 'vitM', 'showerbooth', 'checkout', 'p3dC', 'conveyor', 'scr60', 'scr80', 'scr100', 'scr120', 'scr150', 'scrCin', 'scrImax', 'calWall', 'aboard', 'pingpong', 'chip', 'signP', 'phonebooth', 'proftS', 'proftM', 'proftL']);
const BoxG = function (w = 1, h = 1, d = 1, ...seg) { const m = Math.min(w, h, d);
  if (seg.length || m < 0.005 || typeof BUILD_P === 'undefined' || !BUILD_P || S.source !== 'box' || !BOXR.has(S.pkey)) return new THREE.BoxGeometry(w, h, d, ...seg);
  const k = (S.rr ?? 60) / 100, a = Math.min(0.0025, 0.08 * m), top = Math.min(0.03, 0.45 * m), f = (q) => (q <= 0.6 ? a * q / 0.6 : a + (top - a) * (q - 0.6) / 0.9), r = f(k); { const x = Math.max(w, h, d); rrNote(w * h * d / m, x, f); } if (!(k > 0.02)) return new THREE.BoxGeometry(w, h, d); const q = k > 0.6 ? 4 : 2, g = new RBG0(w, h, d, q, r); g.userData.nb = { type: 'RBox', p: { width: w, height: h, depth: d, seg: q, radius: r } }; return g; };
{ const flat = THREE.BufferGeometry.prototype.toNonIndexed; THREE.BufferGeometry.prototype.toNonIndexed = function () { const g = flat.call(this), s = this.userData.nb || (this.parameters && this.type !== 'BufferGeometry' ? { type: this.type, p: this.parameters } : null); if (s && g !== this) g.userData.nb = { ...s, flat: true }; return g; }; } // its shape remembered when its triangles are taken apart
const nbSrc = (g) => (g.userData.nbs || [{ ...(g.userData.nb || (g.parameters && g.type !== 'BufferGeometry' ? { type: g.type, p: g.parameters } : {})), n: g.attributes.position.count }]), nbJoin = (out, list) => { const l = list.flatMap(nbSrc); if (l.some((x) => x.type)) out.userData.nbs = l; return out; }; // shapes put together as one geometry, in this order: each one's remembered

const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const hyp3 = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z); // Math.hypot without its overflow care, several times faster
/* rays against a big mesh (straps laid on the body, hands held clear of it): its triangles sorted into a tree of boxes the fourth time the same shape is asked, so a ray only tries those it can meet. The answers are the same, found sooner */
{
  const MIN = 300, LEAF = 6, full = THREE.Mesh.prototype._computeIntersections, trees = new WeakMap(), hit = [];
  const grow = (g, n) => {
    const P = g.attributes.position, I = g.index, B = new Float64Array(n * 6), C = new Float64Array(n * 3), ord = new Uint32Array(n);
    for (let i = 0; i < n; i++) { ord[i] = i; for (let k = 0; k < 3; k++) { let lo = Infinity, hi = -Infinity; for (let v = 0; v < 3; v++) { const q = I ? I.getX(i * 3 + v) : i * 3 + v, x = k === 0 ? P.getX(q) : k === 1 ? P.getY(q) : P.getZ(q); if (x < lo) lo = x; if (x > hi) hi = x; } B[i * 6 + k] = lo; B[i * 6 + 3 + k] = hi; C[i * 3 + k] = (lo + hi) / 2; } }
    const box = [], kid = [], from = [], num = [];
    const node = (a, b) => { // the triangles ord[a..b): a leaf, or two halves split across the longest way
      const id = num.length, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], cl = lo.slice(), ch = hi.slice();
      for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { const t = ord[i]; lo[k] = Math.min(lo[k], B[t * 6 + k]); hi[k] = Math.max(hi[k], B[t * 6 + 3 + k]); cl[k] = Math.min(cl[k], C[t * 3 + k]); ch[k] = Math.max(ch[k], C[t * 3 + k]); }
      const e = 1e-6 + 1e-6 * Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); for (let k = 0; k < 3; k++) box.push(lo[k] - e, hi[k] + e);
      kid.push(0); from.push(a); num.push(b - a);
      const s = [0, 1, 2].map((k) => ch[k] - cl[k]), k = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2;
      if (b - a <= LEAF || !(s[k] > 0)) return id;
      const mid = (cl[k] + ch[k]) / 2; let m = a; for (let i = a; i < b; i++) if (C[ord[i] * 3 + k] < mid) { const t = ord[i]; ord[i] = ord[m]; ord[m++] = t; }
      if (m === a || m === b) return id;
      num[id] = 0; node(a, m); kid[id] = node(m, b); return id; }; // the first half sits right after its parent
    node(0, n); return { box: new Float64Array(box), kid: new Uint32Array(kid), from: new Uint32Array(from), num: new Uint32Array(num), ord };
  };
  const meet = (T, ray) => {
    const { box, kid, from, num, ord } = T, o = ray.origin, d = ray.direction, O = [o.x, o.y, o.z], D = [d.x, d.y, d.z], st = [0]; hit.length = 0;
    while (st.length) {
      const id = st.pop(); let t0 = -Infinity, t1 = Infinity, out = false;
      for (let k = 0; k < 3; k++) { const lo = box[id * 6 + k * 2], hi = box[id * 6 + k * 2 + 1]; if (D[k] === 0) { if (O[k] < lo || O[k] > hi) { out = true; break; } continue; } let a = (lo - O[k]) / D[k], b = (hi - O[k]) / D[k]; if (a > b) { const q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; }
      if (out || t1 < t0 || t1 < 0) continue;
      if (num[id]) for (let i = 0; i < num[id]; i++) hit.push(ord[from[id] + i]); else st.push(id + 1, kid[id]);
    }
    return hit.sort((a, b) => a - b);
  };
  THREE.Mesh.prototype._computeIntersections = function (rc, out, ray) {
    const g = this.geometry, P = g.attributes.position, I = g.index, n = P ? Math.floor((I ? I.count : P.count) / 3) : 0, dr = g.drawRange;
    if (n < MIN || Array.isArray(this.material) || this.isSkinnedMesh || g.morphAttributes.position || dr.start !== 0 || dr.count !== Infinity || P.isInterleavedBufferAttribute) return full.call(this, rc, out, ray);
    let T = trees.get(g); if (!T || T.P !== P || T.I !== I || T.pv !== P.version || T.iv !== (I ? I.version : 0) || T.n !== n) trees.set(g, T = { P, I, pv: P.version, iv: I ? I.version : 0, n, asked: 0, t: null });
    if (!T.t) { if (++T.asked < 4) return full.call(this, rc, out, ray); T.t = grow(g, n); }
    for (const i of meet(T.t, ray).slice()) { dr.start = i * 3; dr.count = 3; full.call(this, rc, out, ray); }
    dr.start = 0; dr.count = Infinity;
  };
}
const deg = (d) => (d * Math.PI) / 180;
const cm1 = (m) => (Math.round(m * 1000) / 10).toFixed(1);
const mmi = (m) => Math.round(m * 1000);
const fmtH = (h) => (Math.round(h * 10) / 10).toFixed(1).replace(/\.0$/, '');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LENSES = [16, 24, 35, 50, 85, 200];
const lensFov = (mm) => (2 * Math.atan(12 / mm) * 180) / Math.PI; // vertical angle of view, full-frame

/* ---------- language: Korean or English, remembered per viewer ---------- */
let LANG = (() => { try { const v = localStorage.getItem('hs-lang'); if (v === 'ko' || v === 'en') return v; } catch {} let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {} return /^ko/i.test(navigator.language || '') || tz === 'Asia/Seoul' ? 'ko' : 'en'; })(); // Korean if the browser speaks it or the clock is on Korean time (a location guess without asking anyone's IP)
const unitSp = (s) => (typeof s === 'string' ? s.replace(/(\d)(mm|cm|kg|°C)(?![A-Za-z])/g, '$1 $2') : s); // English writes a space before a unit
const L = (ko, en) => (LANG === 'en' ? unitSp(en) : ko);
const uSp = () => (LANG === 'en' ? ' ' : ''); // the same space, for text shared by both languages

/* ---------- people and products ---------- */
/* heads: height over head height (crown to chin) for an adult: a woman's head is about 22 cm, a man's 23.5. A child's or teen's head follows
   their stature instead (kidHead): about 19.4 cm at 122 cm (6.3 heads, a 7 year old), 21.5 at 162 (7.5 heads, a 15 year old) — near
   adult size, so it is the body that is short */
const PERSONAS = {
  adultF: { label: '성인 여성', en: 'Adult woman', h: 159.6, bmi: 22.6, hr: [135, 205], br: [16, 40], sex: 'F', heads: 7.25, leg: 0.458, ticks: [150, 155, 160, 165, 170, 175] },
  adultM: { label: '성인 남성', en: 'Adult man', h: 172.5, bmi: 24.5, hr: [145, 220], br: [16, 40], sex: 'M', heads: 7.25, leg: 0.453, ticks: [165, 170, 175, 180, 185, 190] },
  teen: { label: '청소년', en: 'Teen', h: 162, bmi: 20.5, hr: [135, 205], br: [15, 35], sex: 'N', heads: 7.5, leg: 0.455, kind: 'teen', ticks: [150, 155, 160, 165, 170] },
  child: { label: '어린이', en: 'Child', h: 122, bmi: 16, hr: [90, 165], br: [12, 30], sex: 'N', heads: 6.3, leg: 0.43, kind: 'child', ticks: [100, 110, 120, 130, 140] },
  elderF: { label: '노인 여성', en: 'Older woman', h: 152, bmi: 23.5, hr: [130, 190], br: [16, 40], sex: 'F', heads: 7.1, leg: 0.45, stoop: 10, maxFlex: 40, kind: 'elder', ticks: [145, 150, 155, 160] },
  elderM: { label: '노인 남성', en: 'Older man', h: 165, bmi: 23.5, hr: [140, 205], br: [16, 40], sex: 'M', heads: 7.1, leg: 0.448, stoop: 8, maxFlex: 40, kind: 'elder', ticks: [155, 160, 165, 170] },
  short: { label: '저신장 성인', en: 'Short-stature adult', h: 125, bmi: 26, hr: [100, 150], br: [16, 40], sex: 'N', heads: 5.9, leg: 0.37, arm: 0.84, hnd: 0.92, kind: 'short', ticks: [110, 120, 130, 140] }, // achondroplasia: an adult trunk, short arms and legs, a larger head
  wheel: { label: '휠체어 사용자', en: 'Wheelchair user', h: 165, bmi: 23, hr: [130, 215], br: [16, 40], sex: 'N', heads: 7.25, leg: 0.455, seated: true, maxFlex: 25, kind: 'wheel', ticks: [150, 160, 170, 180] },
};
const bmiHi = (p, hcm) => 200 / (hcm / 100) ** 2, bmiLo = (p, hcm) => 15 / (hcm / 100) ** 2; // anyone: 15 to 200 kg
/* body data: each person's average height (cm) and BMI by where the data comes from. Korean: Size Korea (8th, 2021); US: CDC NHANES 2015–2018;
   (US adults 20+ and 70-79: Series 3 No. 46 tables, height 175.3/161.3 cm, BMI 29.4/29.8; 70-79 173.0/158.2 cm, BMI 29.2/29.8)
   The international average: NCD-RisC Lancet 2020 world mean height at 19 (2019) 170.8/158.6 cm; its BMI and Europe are estimates. The Korean set is the one written above; the others swap in */
const STDS = {
  ko: { adultF: [159.6, 22.6], adultM: [172.5, 24.5], teen: [159.4, 21.2], child: [121.6, 16.8], elderF: [152.1, 24.5], elderM: [165.7, 24.3], wheel: [165, 23], short: [125, 26] },
  intl: { adultF: [158.6, 25], adultM: [170.8, 24.5], teen: [161, 20.5], child: [121, 16.2], elderF: [154, 25.5], elderM: [166, 25], wheel: [165, 24.5], short: [125, 26] },
  us: { adultF: [161.3, 29.8], adultM: [175.3, 29.4], teen: [166, 23], child: [124, 17], elderF: [158.2, 29.8], elderM: [173.0, 29.2], wheel: [168, 29], short: [125, 26] },
  cn: { adultF: [158.0, 23.6], adultM: [169.7, 24.2], teen: [161, 20.5], child: [121, 16.2], elderF: [151, 24], elderM: [164, 24], wheel: [164, 24], short: [125, 26] }, // adults: China's 2020 nutrition report (18-44 height, 18+ weight); the rest estimated as for the others
  jp: { adultF: [157.9, 21.7], adultM: [171.5, 23.8], teen: [158, 19.5], child: [124, 16], elderF: [149.4, 22.9], elderM: [163.1, 23.5], wheel: [168, 23.5], short: [125, 26] }, // MHLW National Health and Nutrition Survey 2019: adults 20-49, the elderly 70+, child 7-8, teen 13-14
  eu: { adultF: [165, 25.4], adultM: [178, 26.6], teen: [167, 21], child: [126, 16.5], elderF: [160, 27], elderM: [173, 27.5], wheel: [170, 26.5], short: [125, 26] },
};
const STD_SRC = { ko: ['Size Korea 8차(2021) 평균', 'Size Korea 8th survey (2021) averages'], intl: ['NCD-RisC 세계 평균 키 (19세, 2019)', 'NCD-RisC world mean height (age 19, 2019)'], us: ['CDC NHANES 2015–2018 평균', 'CDC NHANES 2015–2018 averages'], eu: ['유럽 추정값 (NCD-RisC 2019 중·동유럽과 서유럽 키 사이)', 'European estimate (between NCD-RisC 2019 Central-Eastern and Western heights)'], jp: ['일본 후생노동성 국민건강·영양조사(2019) 평균', 'MHLW National Health and Nutrition Survey (2019) averages'], cn: ['중국 국가위생건강위원회 《중국 주민 영양·만성질환 보고서(2020)》 성인 평균', 'China NHC Report on Nutrition and Chronic Diseases (2020), adult averages'] };
/* Korean people outside the adult survey, each with its own source (as quoted in news reports of the releases):
   child = Ministry of Education student health examination sample statistics 2025, 1st grade (age 7), mean of boys 122.4 cm 25.5 kg and girls 120.8 cm 24.1 kg;
   teen = the same, middle-school 1st year (age 13), boys 161.4 cm 57.0 kg and girls 157.4 cm 50.7 kg;
   elderF / elderM = Size Korea 8th survey of older people (age 70-84, KATS 2023 release): women 152.1 cm 56.7 kg, men 165.7 cm 66.8 kg */
const STD_SRC_P = { ko: {
  child: ['교육부 학생건강검사 표본통계(2025) 초1 남녀 평균', 'Ministry of Education student health exam sample (2025), 1st grade, boys and girls'],
  teen: ['교육부 학생건강검사 표본통계(2025) 중1 남녀 평균', 'Ministry of Education student health exam sample (2025), middle-school 1st year, boys and girls'],
  elderF: ['Size Korea 8차 고령자 조사(70~84세) 평균', 'Size Korea 8th survey of older people (70-84) averages'],
  elderM: ['Size Korea 8차 고령자 조사(70~84세) 평균', 'Size Korea 8th survey of older people (70-84) averages'],
  short: ['질병관리청 건강정보: 연골무형성증 성인 평균 키 남 130·여 120cm (체중은 추정)', 'KDCA health information: adult height with achondroplasia about 130 cm (men) and 120 cm (women); weight estimated'],
  wheel: ['사이즈코리아 2024 / DINBelg 기준', 'Size Korea 2024 / DINBelg'] },
  intl: { wheel: ['사이즈코리아 2024 / DINBelg 기준', 'Size Korea 2024 / DINBelg'] },
  eu: { wheel: ['DINBelg 휠체어 자료 참고', 'after DINBelg wheelchair data'] },
  us: { wheel: ['U.S. Access Board 휠체어 연구 참고', 'after U.S. Access Board wheelchair research'] },
  jp: { wheel: ['일본 AIST 인체 자료 참고', 'after AIST (Japan) body data'] },
  cn: { wheel: ['중국 GB 50763·GB/T 10000 참고', 'after GB 50763 and GB/T 10000'] } };
const wheelSitCm = (h) => Math.round(0.505 * h - 3); // the sitting height the slumped wheelchair pose comes to at a stature (measured on the model: 130 -> 62.7, 165 -> 80.4, 215 -> 105.6)
/* the page each set (and each Korean person outside the adult survey) is taken from, for the small source link in the person pane */
const STD_URL = { ko: 'https://sizekorea.kr/', intl: 'https://ncdrisc.org/', us: 'https://www.cdc.gov/nchs/data/series/sr_03/sr03-046-508.pdf', eu: 'https://ncdrisc.org/', jp: 'https://www.mhlw.go.jp/bunya/kenkou/kenkou_eiyou_chousa.html', cn: 'https://www.xinhuanet.com/politics/2020-12/23/c_1126896810.htm' };
const STD_URL_P = { ko: { child: 'https://view.asiae.co.kr/article/2026042817034971129', teen: 'https://view.asiae.co.kr/article/2026042817034971129', short: 'https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5415', wheel: 'https://sizekorea.kr/human-info/meas-report-etc' }, intl: { wheel: 'https://www.dinbelg.be/wheelchair.htm' }, eu: { wheel: 'https://www.dinbelg.be/wheelchair.htm' }, us: { wheel: 'https://www.access-board.gov/research/' }, jp: { wheel: 'https://www.airc.aist.go.jp/dhrt/' }, cn: { wheel: 'https://openstd.samr.gov.cn/' } };
/* which people in each set are not taken from the source but estimated (no matching age group, or no data for that body): the source line says so */
const STD_EST = { ko: ['wheel'], intl: ['teen', 'child', 'elderF', 'elderM', 'wheel', 'short'], us: ['teen', 'child', 'wheel', 'short'], cn: ['teen', 'child', 'elderF', 'elderM', 'wheel', 'short'], jp: ['wheel', 'short'], eu: Object.keys(PERSONAS) };
let STD = (() => { try { const v = localStorage.getItem('hs.std'); if (STDS[v]) return v; } catch {} return LANG === 'ko' ? 'ko' : 'intl'; })(); // Korean in Korean, the international average otherwise, until one is picked
const applyStd = () => { for (const [k, [h, bmi]] of Object.entries(STDS[STD])) { PERSONAS[k].h = h; PERSONAS[k].bmi = bmi; } };
applyStd();
/* ceiling heights by the kind of home (mm): finished floor to finished ceiling */
const CEIL_STDS = { ko: [2300, '한국 아파트', 'Korean apt'], koNew: [2400, '한국 신축', 'Korean new'], us: [2440, '미국 주택 (8ft)', 'US house 8 ft'], usNew: [2740, '미국 신축 (9ft)', 'US new 9 ft'], eu: [2500, '유럽 아파트', 'European apt'], office: [2700, '사무실', 'Office'], gallery: [3800, '갤러리 (소)', 'Gallery, small'], galleryL: [5300, '갤러리 (대)', 'Gallery, large'] }; // galleries: a small one about 3.8 m, a big one about 5.3 m, as hire specs list them
const ORDER = ['adultF', 'adultM', 'teen', 'child', 'elderF', 'elderM', 'short', 'wheel'];
const pLabel = (p) => L(p.label, p.en);
/* furniture: shape 'desk' = anything with a top (H = top height), 'chair' = anything you sit on (H = seat height) */
const FURN = (o) => ({ place: 'floor', face: 'top', ctrl: o.h, action: 'press', ...o });
const PRESETS = {
  purifier: { name: '정수기', en: 'Water purifier', shape: 'box', look: 'purifier', w: 180, d: 420, h: 380, place: 'plinth', face: 'front', ctrl: 230, action: 'dispense', noHand: true },
  coffee: { name: '커피머신', en: 'Coffee machine', shape: 'box', look: 'coffee', w: 240, d: 400, h: 330, place: 'plinth', face: 'top', ctrl: 160, action: 'dispense', noHand: true }, // button on top, cup on the drip tray
  fwaste: { name: '음식물처리기', en: 'Food waste processor', shape: 'box', look: 'fwaste', w: 303, d: 418, h: 483, place: 'floor', face: 'top', ctrl: 483, action: 'press', noHand: true }, // the average of 17 fermenting and grind-and-dry models; a lid hinged at the back over a bucket
  fwasteM: { name: '음식물처리기 슬림형', en: 'Food waste processor, slim', shape: 'box', look: 'fwaste', style: 'minix', w: 195, d: 422, h: 341, place: 'counter', face: 'top', ctrl: 341, action: 'press', noHand: true }, // a slim grind-and-dry one on the worktop (Minix The Plender PRO/MAX 195×422×341): a round bucket under a lid that flips up off a raised back
  fwasteMini: { name: '음식물처리기 미니형', en: 'Food waste processor, mini', shape: 'box', look: 'fwaste', style: 'minix', w: 170, d: 365, h: 290, place: 'counter', face: 'top', ctrl: 290, action: 'press', noHand: true }, // Minix The Plender mini MNFD-300G 170×365×290
  binO: { name: '쓰레기통 (뚜껑 없음)', en: 'Wastebasket (open top)', shape: 'box', look: 'bin', style: 'openbin', w: 254, d: 254, h: 286, place: 'floor', face: 'top', ctrl: 330, action: 'press', noHand: true, noCtrl: true }, // a plain room wastebasket, no lid to open
  bin: { name: '쓰레기통', en: 'Trash bin', shape: 'box', look: 'bin', w: 300, d: 300, h: 460, place: 'floor', face: 'top', ctrl: 460, action: 'press', noHand: true }, // round or square, the lid lifting when its button at the front is pressed
  heaterO: { name: '오일 라디에이터', en: 'Oil-filled radiator', shape: 'box', look: 'heater', style: 'oil', w: 600, d: 250, h: 650, place: 'floor', face: 'top', ctrl: 650, action: 'press' }, // 11 fins on casters, dials on top
  heaterC: { name: '라디에이터 (방열기)', en: 'Column radiator', shape: 'box', look: 'heater', style: 'column', w: 800, d: 110, h: 600, place: 'floor', face: 'front', ctrl: 150, action: 'press', noCtrl: true, noHand: true }, // a hot-water one stood by the wall, the valve at its foot
  heaterS: { name: '석유 난로', en: 'Kerosene stove', shape: 'box', look: 'heater', style: 'stove', w: 450, d: 450, h: 550, place: 'floor', face: 'top', ctrl: 550, action: 'press', noCtrl: true, noHand: true }, // a round convection one
  campfire: { name: '캠프파이어 (돌 화로)', en: 'Campfire, stone ring', shape: 'box', look: 'campfire', w: 1220, d: 1220, h: 305, place: 'floor', face: 'front', ctrl: 300, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a wood fire in a ring of field stones: 36 in inside, 48 in outside
  campfireN: { name: '캠프파이어 (돌 없이)', en: 'Campfire, no stones', shape: 'box', look: 'campfire', style: 'bare', w: 914, d: 914, h: 380, place: 'floor', face: 'front', ctrl: 300, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // logs leant together on bare ground: 3 ft across at most
  dehum: { name: '제습기', en: 'Dehumidifier', shape: 'box', look: 'dehum', w: 360, d: 260, h: 560, place: 'floor', face: 'top', ctrl: 560, action: 'press', noHand: true }, // a 16-litre-a-day home one, on casters
  air: { name: '공기청정기', en: 'Air purifier', shape: 'box', look: 'airpurifier', w: 340, d: 340, h: 590, place: 'floor', face: 'top', ctrl: 720, action: 'press', noHand: true },
  airP: { name: '휴대용 소형 공기청정기', en: 'Portable air purifier', shape: 'box', look: 'airpurifier', w: 110, d: 110, h: 190, place: 'table', face: 'top', ctrl: 190, action: 'press', noHand: true, det: { form: 'cyl' } }, // a desk or car-cup-holder size column
  umbrella: { name: '접이식 우산', en: 'Folding umbrella', shape: 'cyl', look: 'umbrella', w: 60, d: 60, h: 280, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // folded and strapped, the handle at the bottom
  umbrellaL: { name: '장우산', en: 'Long umbrella', shape: 'box', look: 'umbrellaL', w: 130, d: 70, h: 900, place: 'floor', face: 'top', ctrl: 890, action: 'press' }, // furled, stood on its tip; the J of the handle at the top (ctrl)
  cane: { name: '지팡이', en: 'Walking cane', shape: 'box', look: 'cane', w: 120, d: 30, h: 860, place: 'floor', face: 'top', ctrl: 860, action: 'press' }, // the handle's height is the control
  beer: { name: '맥주병', en: 'Beer bottle', shape: 'cyl', look: 'beer', style: 'bottle', w: 66, d: 66, h: 255, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // 500 ml, brown glass, a crown cap
  beercan: { name: '맥주캔 500ml', en: 'Beer can 500 ml', shape: 'cyl', look: 'beer', style: 'can', w: 66, d: 66, h: 168, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true },
  beercanS: { name: '맥주캔 355ml', en: 'Beer can 355 ml', shape: 'cyl', look: 'beer', style: 'can', w: 66, d: 66, h: 122, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  cola: { name: '콜라캔 355ml', en: 'Cola can 355 ml', shape: 'cyl', look: 'beer', style: 'can', w: 66, d: 66, h: 122, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  colaS: { name: '콜라캔 250ml (슬림)', en: 'Cola can 250 ml (slim)', shape: 'cyl', look: 'beer', style: 'can', w: 53, d: 53, h: 134, place: 'hand', face: 'front', ctrl: 66, action: 'press', noCtrl: true },
  tocup: { name: '테이크아웃 컵', en: 'Takeaway coffee cup', shape: 'cyl', look: 'tocup', w: 90, d: 90, h: 150, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a 16 oz cup: 90 mm across the rim, its lid in H
  wbottle: { name: '식당 물병', en: 'Restaurant water bottle', shape: 'cyl', look: 'pet', style: 'rest', w: 92, d: 92, h: 255, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a 1 L clear cylinder with a flip-top cap, the kind put on every restaurant table
  wpitch: { name: '레몬 물병 (손잡이)', en: 'Water pitcher with lemon', shape: 'box', look: 'wpitch', w: 200, d: 125, h: 235, place: 'table', face: 'front', ctrl: 140, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a 1.5 L glass pitcher with a loop handle, lemon slices and ice in the water
  bevdisp: { name: '음료 디스펜서 (유리병)', en: 'Glass beverage dispenser', shape: 'box', look: 'bevdisp', w: 300, d: 380, h: 470, place: 'table', face: 'front', ctrl: 200, action: 'press' }, // an 8 L glass jar with a tap, on a wire stand, for a party table
  wdisp: { name: '정수기 (생수통)', en: 'Water dispenser', shape: 'box', look: 'wdisp', w: 310, d: 330, h: 1480, place: 'floor', face: 'front', ctrl: 900, action: 'press' }, // a floor water cooler: a 1 m cabinet, hot and cold taps about 90 cm up, an 18.9 L bottle on top
  pet: { name: '페트병 1.5L', en: 'PET bottle 1.5 L', shape: 'cyl', look: 'pet', w: 92, d: 92, h: 318, place: 'hand', face: 'front', ctrl: 150, action: 'press', noCtrl: true },
  tumbler: { name: '텀블러', en: 'Tumbler', shape: 'cyl', look: 'tumbler', w: 72, d: 72, h: 190, place: 'hand', face: 'front', ctrl: 120, action: 'press' },
  phonemini: { name: '스마트폰 5.4인치', en: 'Smartphone 5.4"', shape: 'box', w: 64, d: 7, h: 131, place: 'hand', face: 'front', ctrl: 65, action: 'press', screen: true },
  phone: { name: '스마트폰 6.3인치', en: 'Smartphone 6.3"', shape: 'box', w: 72, d: 8, h: 150, place: 'hand', face: 'front', ctrl: 75, action: 'press', screen: true },
  fold: { name: '폴더블폰 8인치', en: 'Foldable 8"', shape: 'box', w: 73, d: 9, h: 158, place: 'hand', face: 'front', ctrl: 75, action: 'press', screen: true, fold: 'book' }, // folded size; open about 143 x 158 x 4 mm, the inner screen near square (a tall fold)
  foldxl: { name: '폴더블폰 와이드 7.6인치', en: 'Foldable wide 7.6"', shape: 'box', w: 82, d: 10, h: 124, place: 'hand', face: 'front', ctrl: 62, action: 'press', screen: true, fold: 'book' }, // a wide, passport-shaped fold: 10:16 cover screen, open about 161 x 124 x 4.5 mm with a 4:3 inner screen
  folderph: { name: '폴더폰 (2G)', en: 'Folder phone (2G)', shape: 'box', look: 'folderph', w: 44, d: 20, h: 92, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true, screen: true }, // an old clamshell, closed; Play opens it to about 175 mm
  slidephone: { name: '슬라이드폰', en: 'Slide phone', shape: 'box', look: 'slidephone', w: 50, d: 16, h: 98, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true, screen: true }, // closed; Play slides it open to about 147 mm
  flip: { name: '플립폰', en: 'Flip phone', shape: 'box', w: 75, d: 14, h: 86, place: 'hand', face: 'front', ctrl: 40, action: 'press', screen: true, fold: 'flip' }, // folded size; open about 75 x 167 mm
  galaxy: { name: '대화면 스마트폰 6.9인치', en: 'Large smartphone 6.9"', shape: 'box', w: 78, d: 8, h: 163, place: 'hand', face: 'front', ctrl: 75, action: 'press', screen: true },
  ipadmini: { name: '태블릿 8.3인치', en: 'Tablet 8.3"', shape: 'box', w: 135, d: 6, h: 195, place: 'hand', face: 'front', ctrl: 100, action: 'press', screen: true },
  ipad13: { name: '태블릿 13인치', en: 'Tablet 13"', shape: 'box', w: 215, d: 5, h: 282, place: 'hand', face: 'front', ctrl: 140, action: 'press', screen: true }, // a 13-inch pro tablet
  ipadair: { name: '태블릿 11인치', en: 'Tablet 11"', shape: 'box', w: 179, d: 6, h: 248, place: 'hand', face: 'front', ctrl: 120, action: 'press', screen: true },
  macbook: { name: '노트북 13인치', en: 'Laptop 13"', shape: 'laptop', w: 304, d: 215, h: 11, place: 'table', face: 'top', ctrl: 11, action: 'press', posture: 'sit', noHand: true }, // opens on the table
  macbook15: { name: '노트북 15인치', en: 'Laptop 15"', shape: 'laptop', w: 340, d: 237, h: 13, place: 'table', face: 'top', ctrl: 11, action: 'press', posture: 'sit', noHand: true }, // opens on the table
  macbook17: { name: '노트북 17인치', en: 'Laptop 17"', shape: 'laptop', w: 383, d: 260, h: 19, place: 'table', face: 'top', ctrl: 11, action: 'press', posture: 'sit', noHand: true }, // opens on the table
  keyboard: { name: '키보드 풀배열', en: 'Keyboard, full size', shape: 'box', look: 'keyboard', style: 'full', w: 440, d: 135, h: 35, place: 'desk', face: 'top', ctrl: 25, action: 'press', posture: 'sit', noHand: true }, // with the number pad; typed on at the desk
  keyboardTkl: { name: '키보드 텐키리스', en: 'Keyboard, tenkeyless', shape: 'box', look: 'keyboard', style: 'tkl', w: 360, d: 135, h: 35, place: 'desk', face: 'top', ctrl: 25, action: 'press', posture: 'sit', noHand: true }, // no number pad
  keyboardSep: { name: '키보드 텐키 분리형', en: 'Keyboard with separate number pad', shape: 'box', look: 'keyboard', style: 'sep', w: 490, d: 135, h: 35, place: 'desk', face: 'top', ctrl: 25, action: 'press', posture: 'sit', noHand: true }, // a tenkeyless board, the number pad its own unit on the right
  keyboardSplit: { name: '분리형 키보드 (속기용)', en: 'Split keyboard (stenography)', shape: 'box', look: 'keyboard', style: 'split', w: 460, d: 125, h: 30, place: 'desk', face: 'top', ctrl: 25, action: 'press', posture: 'sit', noHand: true }, // two halves set apart and turned in, keys in straight columns, thumb keys under them
  keyboardBr: { name: '점자 키보드', en: 'Braille keyboard', shape: 'box', look: 'keyboard', style: 'braille', w: 300, d: 130, h: 35, place: 'desk', face: 'top', ctrl: 25, action: 'press', posture: 'sit', noHand: true }, // six dot keys and a space key, a 20-cell braille line along the front
  mouseS: { name: '마우스 (슬림)', en: 'Slim mouse', shape: 'box', look: 'mouse', style: 'slim', w: 62, d: 107, h: 26, place: 'desk', ctrl: 26, posture: 'sit' }, // a low, even office mouse, held
  mouseG: { name: '게이밍 마우스', en: 'Gaming mouse', shape: 'box', look: 'mouse', style: 'gaming', w: 64, d: 120, h: 41, place: 'desk', ctrl: 41, posture: 'sit' }, // a right-handed gaming mouse, held (no control to press), its hump toward the back, two thumb buttons
  mouseV: { name: '버티컬 마우스', en: 'Vertical mouse', shape: 'box', look: 'mouse', style: 'vertical', w: 75, d: 110, h: 72, place: 'desk', ctrl: 72, posture: 'sit' }, // held in a handshake: the grip face leans at a set angle
  tv32: { name: 'TV 32인치', en: 'TV 32"', shape: 'box', look: 'tv', w: 724, d: 60, h: 414, place: 'wall', face: 'front', ctrl: 207, action: 'press', noCtrl: true, noHand: true, diag: 32 },
  tv43: { name: 'TV 43인치', en: 'TV 43"', shape: 'box', look: 'tv', w: 968, d: 60, h: 551, place: 'wall', face: 'front', ctrl: 275, action: 'press', noCtrl: true, noHand: true, diag: 43 },
  tv50: { name: 'TV 50인치', en: 'TV 50"', shape: 'box', look: 'tv', w: 1123, d: 60, h: 638, place: 'wall', face: 'front', ctrl: 319, action: 'press', noCtrl: true, noHand: true, diag: 50 },
  tv55: { name: 'TV 55인치', en: 'TV 55"', shape: 'box', look: 'tv', w: 1234, d: 60, h: 701, place: 'wall', face: 'front', ctrl: 350, action: 'press', noCtrl: true, noHand: true, diag: 55 },
  tv65: { name: 'TV 65인치', en: 'TV 65"', shape: 'box', look: 'tv', w: 1455, d: 60, h: 825, place: 'wall', face: 'front', ctrl: 412, action: 'press', noCtrl: true, noHand: true, diag: 65 },
  tv75: { name: 'TV 75인치', en: 'TV 75"', shape: 'box', look: 'tv', w: 1676, d: 70, h: 950, place: 'wall', face: 'front', ctrl: 475, action: 'press', noCtrl: true, noHand: true, diag: 75 },
  tv85: { name: 'TV 85인치', en: 'TV 85"', shape: 'box', look: 'tv', w: 1898, d: 70, h: 1074, place: 'wall', face: 'front', ctrl: 537, action: 'press', noCtrl: true, noHand: true, diag: 85 },
  tv98: { name: 'TV 98인치', en: 'TV 98"', shape: 'box', look: 'tv', w: 2190, d: 70, h: 1240, place: 'wall', face: 'front', ctrl: 620, action: 'press', noCtrl: true, noHand: true, diag: 98 },
  tv115: { name: 'TV 115인치', en: 'TV 115"', shape: 'box', look: 'tv', w: 2566, d: 70, h: 1452, place: 'wall', face: 'front', ctrl: 726, action: 'press', noCtrl: true, noHand: true, diag: 115 }, // 16:9 screens; the panel is the size, the stand (when not on the wall) adds to H
  mon24: { name: '모니터 24인치', en: 'Monitor 24"', shape: 'box', look: 'monitor', style: 'flat', w: 540, d: 190, h: 420, place: 'desk', face: 'front', ctrl: 200, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  mon27: { name: '모니터 27인치', en: 'Monitor 27"', shape: 'box', look: 'monitor', style: 'flat', w: 614, d: 200, h: 460, place: 'desk', face: 'front', ctrl: 220, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  mon32: { name: '모니터 32인치', en: 'Monitor 32"', shape: 'box', look: 'monitor', style: 'flat', w: 716, d: 220, h: 520, place: 'desk', face: 'front', ctrl: 250, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  mon27c: { name: '커브드 모니터 27인치', en: 'Curved monitor 27"', shape: 'box', look: 'monitor', style: 'curved', w: 612, d: 230, h: 460, place: 'desk', face: 'front', ctrl: 220, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  mon32c: { name: '커브드 모니터 32인치', en: 'Curved monitor 32"', shape: 'box', look: 'monitor', style: 'curved', w: 712, d: 250, h: 520, place: 'desk', face: 'front', ctrl: 250, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  airbuds: { name: '무선 이어버드 (착용)', en: 'Wireless earbuds (worn)', shape: 'earbud', w: 19, d: 27, h: 31, place: 'head', face: 'front', ctrl: 15, action: 'press' }, // a typical stem earbud, about 19 x 27 x 31 mm, in the ears
  airpodsR: { name: '이어버드 케이스 세움형 원형', en: 'Earbuds case, upright round', shape: 'box', look: 'case', style: 'upR', w: 52, d: 24, h: 52, place: 'hand', face: 'front', ctrl: 20, action: 'press' }, // a round pebble standing on its edge
  budsSq: { name: '이어버드 케이스 눕힘형 사각', en: 'Earbuds case, flat square', shape: 'box', look: 'case', style: 'flat', w: 50, d: 50, h: 28, place: 'hand', face: 'top', ctrl: 28, action: 'press' }, // lies flat, the lid lifts off the top
  budsR: { name: '이어버드 케이스 눕힘형 원형', en: 'Earbuds case, flat round', shape: 'box', look: 'case', style: 'flatR', w: 52, d: 52, h: 26, place: 'hand', face: 'top', ctrl: 26, action: 'press' },
  airpods: { name: '이어버드 케이스 세움형 사각', en: 'Earbuds case, upright square', shape: 'box', look: 'case', style: 'up', w: 62, d: 22, h: 47, place: 'hand', face: 'front', ctrl: 20, action: 'press' }, // a typical charging case
  airmax: { name: '오버이어 헤드폰', en: 'Over-ear headphones', shape: 'headphone', w: 170, d: 85, h: 190, place: 'head', face: 'front', ctrl: 90, action: 'press' }, // typical over-ear headphones, worn
  mug: { name: '머그컵', en: 'Mug', shape: 'cup', style: 'mug', w: 82, d: 82, h: 95, place: 'hand', face: 'front', ctrl: 60, action: 'press' },
  glass: { name: '유리잔', en: 'Glass', shape: 'cup', style: 'glass', w: 72, d: 72, h: 110, place: 'hand', face: 'front', ctrl: 60, action: 'press' },
  wineG: { name: '레드와인잔', en: 'Red wine glass', shape: 'box', look: 'dglass', style: 'wine', w: 90, d: 90, h: 225, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a red-wine glass, about 500 ml: held by the stem
  whiteG: { name: '화이트와인잔', en: 'White wine glass', shape: 'box', look: 'dglass', style: 'white', w: 80, d: 80, h: 220, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a slimmer, taller bowl, about 300 ml: held by the stem
  fluteG: { name: '샴페인잔 (스파클링)', en: 'Champagne flute', shape: 'box', look: 'dglass', style: 'flute', w: 74, d: 74, h: 226, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a tall narrow bowl for sparkling wine: held by the stem
  martiniG: { name: '칵테일잔 (마티니)', en: 'Martini glass', shape: 'box', look: 'dglass', style: 'martini', w: 120, d: 120, h: 180, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  coupeG: { name: '칵테일잔 (쿠페)', en: 'Coupe glass', shape: 'box', look: 'dglass', style: 'coupe', w: 105, d: 105, h: 150, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  coupeF: { name: '칵테일잔 (플랫 쿠페)', en: 'Flat coupe glass', shape: 'box', look: 'dglass', style: 'flat', w: 110, d: 110, h: 155, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  margaritaG: { name: '칵테일잔 (마가리타)', en: 'Margarita glass', shape: 'box', look: 'dglass', style: 'margar', w: 111, d: 111, h: 175, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  rocksG: { name: '위스키잔 (온더락)', en: 'Whisky rocks glass', shape: 'box', look: 'dglass', style: 'rocks', w: 85, d: 85, h: 90, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true }, // an old-fashioned tumbler, a heavy base
  sojuG: { name: '소주잔', en: 'Soju glass', shape: 'box', look: 'dglass', style: 'soju', w: 50, d: 50, h: 60, place: 'hand', face: 'front', ctrl: 30, action: 'press', noCtrl: true }, // about 50 ml
  beerG: { name: '맥주잔', en: 'Beer glass', shape: 'box', look: 'dglass', style: 'beer', w: 80, d: 80, h: 150, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // about 500 ml
  keyfob: { name: '자동차 스마트키', en: 'Car key fob', shape: 'box', look: 'gadget', style: 'fob', w: 32, d: 14, h: 80, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  usbstick: { name: 'USB 메모리', en: 'USB flash drive', shape: 'box', look: 'gadget', style: 'usb', w: 13, d: 7, h: 42, place: 'hand', face: 'front', ctrl: 20, action: 'press', noCtrl: true },
  trackertag: { name: '분실방지 태그', en: 'Tracker tag', shape: 'box', look: 'gadget', style: 'tag', w: 32, d: 8, h: 40, place: 'hand', face: 'front', ctrl: 16, action: 'press', noCtrl: true },
  lighterC: { name: '점화기 (롱라이터)', en: 'Candle lighter', shape: 'box', look: 'smoke', style: 'candle', w: 17, d: 36, h: 270, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a long-reach lighter: a pistol grip, the index finger on its trigger, a steel wand
  lighter: { name: '일회용 라이터', en: 'Disposable lighter', shape: 'box', look: 'smoke', style: 'lighter', w: 25, d: 12, h: 80, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true },
  lighterF: { name: '플립형 라이터', en: 'Flip-top lighter', shape: 'box', look: 'smoke', style: 'flip', w: 38, d: 13, h: 57, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a windproof metal case
  vapePod: { name: '전자담배 (팟형)', en: 'Pod vape', shape: 'box', look: 'smoke', style: 'pod', w: 22, d: 12, h: 95, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  vapeStick: { name: '전자담배 (스틱형)', en: 'Stick vape', shape: 'box', look: 'smoke', style: 'stick', w: 15, d: 15, h: 120, place: 'hand', face: 'front', ctrl: 70, action: 'press', noCtrl: true },
  toolDriver: { name: '드라이버', en: 'Screwdriver', shape: 'box', look: 'tool', style: 'driver', w: 32, d: 32, h: 230, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  toolHammer: { name: '망치', en: 'Claw hammer', shape: 'box', look: 'tool', style: 'hammer', w: 130, d: 30, h: 330, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true }, // a 16 oz claw hammer
  toolSaw: { name: '톱', en: 'Hand saw', shape: 'box', look: 'tool', style: 'saw', w: 130, d: 26, h: 584, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 400 mm blade
  toolNipper: { name: '니퍼', en: 'Diagonal nippers', shape: 'box', look: 'tool', style: 'nipper', w: 50, d: 18, h: 160, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  toolSand: { name: '사포 블록', en: 'Sanding block', shape: 'box', look: 'tool', style: 'sand', w: 70, d: 30, h: 100, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  toolDrill: { name: '전동드릴', en: 'Cordless drill', shape: 'box', look: 'tool', style: 'drill', w: 76, d: 219, h: 191, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // an 18 V compact drill-driver with its battery
  toolGrinder: { name: '그라인더', en: 'Angle grinder', shape: 'box', look: 'tool', style: 'grinder', w: 115, d: 100, h: 330, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a 115 mm (4.5") disc
  dbell2: { name: '덤벨 2kg', en: 'Dumbbell 2 kg', shape: 'box', look: 'dumbbell', w: 70, d: 70, h: 220, place: 'hand', face: 'front', ctrl: 110, action: 'press', noCtrl: true },
  dbell5: { name: '덤벨 5kg', en: 'Dumbbell 5 kg', shape: 'box', look: 'dumbbell', w: 100, d: 100, h: 250, place: 'hand', face: 'front', ctrl: 125, action: 'press', noCtrl: true },
  dbell10: { name: '덤벨 10kg', en: 'Dumbbell 10 kg', shape: 'box', look: 'dumbbell', w: 125, d: 125, h: 300, place: 'hand', face: 'front', ctrl: 285, action: 'press', noCtrl: true },
  kbell8: { name: '케틀벨 8kg', en: 'Kettlebell 8 kg', shape: 'box', look: 'kbell', w: 165, d: 165, h: 240, place: 'hand', face: 'front', ctrl: 230, action: 'press', noCtrl: true },
  kbell16: { name: '케틀벨 16kg', en: 'Kettlebell 16 kg', shape: 'box', look: 'kbell', w: 210, d: 210, h: 280, place: 'hand', face: 'front', ctrl: 270, action: 'press', noCtrl: true },
  kbell24: { name: '케틀벨 24kg', en: 'Kettlebell 24 kg', shape: 'box', look: 'kbell', w: 230, d: 230, h: 305, place: 'hand', face: 'front', ctrl: 295, action: 'press', noCtrl: true },
  aclockB: { name: '자명종 (벨 시계)', en: 'Twin-bell alarm clock', shape: 'box', look: 'aclock', style: 'bell', w: 120, d: 55, h: 150, place: 'desk', face: 'front', ctrl: 140, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  aclockD: { name: '디지털 알람시계', en: 'Digital alarm clock', shape: 'box', look: 'aclock', style: 'digital', w: 130, d: 60, h: 75, place: 'desk', face: 'front', ctrl: 70, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  mbrushP: { name: '파우더 브러시', en: 'Powder brush', shape: 'box', look: 'mbrush', style: 'powder', w: 46, d: 46, h: 185, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  mbrushK: { name: '카부키 브러시', en: 'Kabuki brush', shape: 'box', look: 'mbrush', style: 'kabuki', w: 35, d: 35, h: 65, place: 'hand', face: 'front', ctrl: 30, action: 'press', noCtrl: true },
  mbrushE: { name: '아이섀도 브러시', en: 'Eyeshadow brush', shape: 'box', look: 'mbrush', style: 'eye', w: 10, d: 10, h: 160, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  cleanser: { name: '실리콘 클렌징 브러시', en: 'Silicone cleansing brush', shape: 'box', look: 'mbrush', style: 'cleanse', w: 68, d: 30, h: 150, place: 'hand', face: 'front', ctrl: 30, action: 'press', noCtrl: true }, // an electric sonic cleanser
  qtumbL: { name: '손잡이 텀블러 1.2L', en: 'Handled travel tumbler 40 oz', shape: 'box', look: 'qtumb', w: 150, d: 100, h: 310, place: 'hand', face: 'front', ctrl: 140, action: 'press', noCtrl: true }, // a quencher-type: fits a car cup holder
  qtumbM: { name: '손잡이 텀블러 890ml', en: 'Handled travel tumbler 30 oz', shape: 'box', look: 'qtumb', w: 140, d: 95, h: 265, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true },
  flosser: { name: '구강세정기 (무선)', en: 'Cordless water flosser', shape: 'box', look: 'flosser', w: 62, d: 58, h: 260, place: 'hand', face: 'front', ctrl: 150, action: 'press', noCtrl: true },
  softbox1: { name: '소프트박스 조명 (1개)', en: 'Softbox light, single', shape: 'box', look: 'softbox', style: 'one', w: 600, d: 600, h: 2100, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  softbox2: { name: '소프트박스 조명 (2개)', en: 'Softbox lights, pair', shape: 'box', look: 'softbox', style: 'two', w: 1800, d: 700, h: 1900, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  softbox4: { name: '소프트박스 조명 (4개)', en: 'Softbox lights, four', shape: 'box', look: 'softbox', style: 'four', w: 3200, d: 700, h: 1900, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  cakedome: { name: '케이크 돔', en: 'Cake dome', shape: 'box', look: 'cakedome', style: 'flat', w: 300, d: 300, h: 220, place: 'table', face: 'front', ctrl: 200, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  cloche: { name: '클로슈 (음식 덮개)', en: 'Cloche (plate cover)', shape: 'box', look: 'cakedome', style: 'cloche', w: 320, d: 320, h: 180, place: 'table', face: 'front', ctrl: 180, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a room-service plate cover: a polished steel dome on a plate over the meal; lifted off by its knob on Play
  cakeTT: { name: '케이크 돌림판', en: 'Cake turntable', shape: 'box', look: 'cakedome', style: 'turn', w: 300, d: 300, h: 215, place: 'counter', face: 'front', ctrl: 110, action: 'press', noCtrl: true, noHand: true }, // a 30 cm turning plate on a cast foot, 11 cm high, a cake on it being iced
  cakedomeS: { name: '케이크 돔 (스탠드)', en: 'Cake dome on a stand', shape: 'box', look: 'cakedome', style: 'stand', w: 300, d: 300, h: 320, place: 'table', face: 'front', ctrl: 300, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  showB9: { name: '베이커리 쇼케이스 900', en: 'Bakery showcase 900', shape: 'box', look: 'showcase', style: 'bakery', w: 900, d: 700, h: 1250, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  showB15: { name: '베이커리 쇼케이스 1500', en: 'Bakery showcase 1500', shape: 'box', look: 'showcase', style: 'bakery', w: 1500, d: 750, h: 1250, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  showM18: { name: '정육 쇼케이스 1800', en: 'Meat showcase 1800', shape: 'box', look: 'showcase', style: 'meat', w: 1800, d: 900, h: 1150, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  showOD: { name: '오픈 쇼케이스 (다단 냉장)', en: 'Open multideck chiller', shape: 'box', look: 'showcase', style: 'multideck', w: 1875, d: 850, h: 2000, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noCtrl: true, noHand: true }, // the open upright chiller of a supermarket's dairy and drinks aisle
  showGD: { name: '음료 냉장고 (유리문 3도어)', en: 'Glass-door cooler, 3 doors', shape: 'box', look: 'showcase', style: 'reachin', w: 1880, d: 750, h: 2050, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noCtrl: true, noHand: true }, // a reach-in drinks cooler, 3 doors
  showIF: { name: '아일랜드 냉동 쇼케이스', en: 'Island freezer', shape: 'box', look: 'showcase', style: 'island', w: 2100, d: 900, h: 850, place: 'floor', face: 'front', ctrl: 850, action: 'press', noCtrl: true, noHand: true }, // a chest freezer island with sliding glass lids
  bookstand: { name: '독서대', en: 'Book stand', shape: 'box', look: 'bookstand', w: 340, d: 230, h: 250, place: 'desk', face: 'front', ctrl: 120, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  checkout: { name: '마트 계산대', en: 'Supermarket checkout', shape: 'box', look: 'checkout', w: 2000, d: 800, h: 900, place: 'floor', face: 'top', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  delivbot: { name: '배달 로봇', en: 'Delivery robot', shape: 'box', look: 'delivbot', w: 560, d: 710, h: 1300, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true },
  easel: { name: '이젤', en: 'Studio easel', shape: 'box', look: 'easel', w: 650, d: 700, h: 1750, place: 'floor', face: 'front', ctrl: 1300, action: 'press', noCtrl: true, noHand: true },
  ironS: { name: '핸디 스티머', en: 'Handheld garment steamer', shape: 'box', look: 'gsteam', w: 90, d: 150, h: 270, place: 'hand', face: 'front', ctrl: 200, action: 'press', noCtrl: true },
  ironST: { name: '스탠드 스팀다리미', en: 'Standing garment steamer', shape: 'box', look: 'gsteamS', w: 440, d: 330, h: 1650, place: 'floor', face: 'front', ctrl: 220, action: 'press' },
  ironD: { name: '건식 다리미', en: 'Dry iron', shape: 'box', look: 'iron', style: 'dry', w: 250, d: 115, h: 140, place: 'hand', face: 'front', ctrl: 140, action: 'press', noCtrl: true },
  dogM: { name: '강아지 (말티즈형)', en: 'Small white dog', shape: 'box', look: 'animal', style: 'maltese', w: 420, d: 170, h: 270, place: 'floor', face: 'front', ctrl: 150, action: 'press', noCtrl: true, noHand: true, det: { harness: 'off' } },
  dogJ: { name: '진돗개형', en: 'Spitz-type dog', shape: 'box', look: 'animal', style: 'jindo', w: 745, d: 220, h: 655, place: 'floor', face: 'front', ctrl: 325, action: 'press', noCtrl: true, noHand: true, det: { harness: 'off' } },
  dogR: { name: '리트리버', en: 'Retriever', shape: 'box', look: 'animal', style: 'retriever', w: 1000, d: 240, h: 780, place: 'floor', face: 'front', ctrl: 425, action: 'press', noCtrl: true, noHand: true, det: { harness: 'off' } },
  dogD: { name: '닥스훈트', en: 'Dachshund', shape: 'box', look: 'animal', style: 'dachshund', w: 700, d: 170, h: 285, place: 'floor', face: 'front', ctrl: 165, action: 'press', noCtrl: true, noHand: true, det: { harness: 'off' } },
  dogH: { name: '허스키형', en: 'Husky-type dog', shape: 'box', look: 'animal', style: 'husky', w: 910, d: 280, h: 790, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true, det: { harness: 'off' } },
  catT: { name: '고양이 (치즈 태비)', en: 'Tabby cat', shape: 'box', look: 'animal', style: 'catT', w: 480, d: 125, h: 315, place: 'floor', face: 'front', ctrl: 165, action: 'press', noCtrl: true, noHand: true },
  catB: { name: '고양이 (검은 고양이)', en: 'Black cat', shape: 'box', look: 'animal', style: 'catB', w: 480, d: 125, h: 315, place: 'floor', face: 'front', ctrl: 165, action: 'press', noCtrl: true, noHand: true },
  catL: { name: '고양이 (장모)', en: 'Long-haired cat', shape: 'box', look: 'animal', style: 'catL', w: 495, d: 140, h: 320, place: 'floor', face: 'front', ctrl: 165, action: 'press', noCtrl: true, noHand: true },
  horse: { name: '말', en: 'Horse', shape: 'box', look: 'animal', style: 'horse', w: 2450, d: 745, h: 2250, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noCtrl: true, noHand: true },
  cow: { name: '소', en: 'Cow', shape: 'box', look: 'animal', style: 'cow', w: 2460, d: 800, h: 1460, place: 'floor', face: 'front', ctrl: 750, action: 'press', noCtrl: true, noHand: true },
  sheep: { name: '양', en: 'Sheep', shape: 'box', look: 'animal', style: 'sheep', w: 1330, d: 620, h: 980, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true },
  chicken: { name: '닭', en: 'Chicken', shape: 'box', look: 'animal', style: 'chicken', w: 435, d: 215, h: 445, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  duck: { name: '오리', en: 'Duck', shape: 'box', look: 'animal', style: 'duck', w: 565, d: 255, h: 400, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  pig: { name: '돼지', en: 'Pig', shape: 'box', look: 'animal', style: 'pig', w: 1340, d: 520, h: 780, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true },
  ballfield: { name: '야구장', en: 'Baseball field', shape: 'box', look: 'ballfield', w: 140000, d: 105000, h: 10000, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // 98 m down the lines
  pilCad: { name: '필라테스 캐딜락', en: 'Pilates cadillac (trapeze table)', look: 'reformer', style: 'cadillac', w: 2200, d: 760, h: 2100, ctrl: 660, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  pilBar: { name: '필라테스 래더 바렐', en: 'Pilates ladder barrel', look: 'reformer', style: 'barrel', w: 1200, d: 620, h: 965, ctrl: 950, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  frollS: { name: '폼롤러 (매끈)', en: 'Foam roller (smooth)', look: 'froll', style: 'smooth', w: 450, d: 150, h: 150, ctrl: 150, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  frollG: { name: '폼롤러 (돌기형)', en: 'Foam roller (grid)', look: 'froll', style: 'grid', w: 330, d: 140, h: 140, ctrl: 140, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  towelS: { name: '수건 (펼친)', en: 'Towel (spread)', look: 'towel', style: 'spread', w: 700, d: 1400, h: 4, ctrl: 4, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  towelF: { name: '수건 (갠)', en: 'Towel (folded)', look: 'towel', style: 'fold', w: 310, d: 150, h: 100, ctrl: 100, shape: 'box', place: 'table', face: 'top', action: 'press', noCtrl: true, noHand: true },
  towelK: { name: '수건 (갠 것 쌓음)', en: 'Towels (folded stack)', look: 'towel', style: 'stack', w: 310, d: 150, h: 300, ctrl: 300, shape: 'box', place: 'table', face: 'top', action: 'press', noCtrl: true, noHand: true },
  xtS: { name: '크리스마스 트리 (소형)', en: 'Christmas tree (tabletop)', look: 'xtree', style: 'small', w: 420, d: 420, h: 600, ctrl: 600, shape: 'box', place: 'table', face: 'top', action: 'press', noCtrl: true, noHand: true },
  xtM: { name: '크리스마스 트리 (가정용)', en: 'Christmas tree (home)', look: 'xtree', style: 'home', w: 1200, d: 1200, h: 1800, ctrl: 1800, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  xtL: { name: '크리스마스 트리 (대형)', en: 'Christmas tree (store atrium)', look: 'xtree', style: 'large', w: 3500, d: 3500, h: 6000, ctrl: 6000, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  giftT: { name: '선물상자 탑', en: 'Gift box tower', look: 'gifttower', w: 203, d: 203, h: 490, ctrl: 490, shape: 'box', place: 'table', face: 'top', action: 'press', noCtrl: true, noHand: true },
  reformer: { name: '필라테스 리포머', en: 'Pilates reformer', shape: 'box', look: 'reformer', w: 2400, d: 650, h: 600, place: 'floor', face: 'top', ctrl: 400, action: 'press', noCtrl: true, noHand: true },
  armrest: { name: '책상 클램프 팔받침', en: 'Desk-clamp arm rest', shape: 'box', look: 'armrest', w: 260, d: 330, h: 60, place: 'desk', face: 'top', ctrl: 40, action: 'press', posture: 'sit' }, // clamps on the desk edge; the cradle level with the top
  nbSpiral: { name: '스프링 노트 (A5)', en: 'Spiral notebook, A5', shape: 'box', look: 'notebook', style: 'spiral', w: 316, d: 210, h: 8, place: 'desk', face: 'top', ctrl: 8, action: 'press', posture: 'sit' }, // open size
  nbPlain: { name: '무선 노트 (B5)', en: 'Stitched notebook, B5', shape: 'box', look: 'notebook', style: 'plain', w: 364, d: 257, h: 6, place: 'desk', face: 'top', ctrl: 6, action: 'press', posture: 'sit' },
  nbSketch: { name: '스케치북 (A4)', en: 'Sketchbook, A4', shape: 'box', look: 'notebook', style: 'sketch', w: 297, d: 420, h: 10, place: 'desk', face: 'top', ctrl: 10, action: 'press', posture: 'sit' }, // top-bound, flipped open
  latte: { name: '라떼잔', en: 'Latte cup', shape: 'cup', style: 'latte', w: 110, d: 110, h: 70, place: 'hand', face: 'front', ctrl: 40, action: 'press' },
  a4: { name: '종이 A4', en: 'Paper A4', shape: 'box', look: 'paper', w: 210, d: 1, h: 297, place: 'hand', face: 'front', ctrl: 150, action: 'press' }, // held up in one hand to read
  a3: { name: '종이 A3', en: 'Paper A3', shape: 'box', look: 'paper', w: 297, d: 1, h: 420, place: 'wall', face: 'front', ctrl: 210, action: 'press' },
  a2: { name: '종이 A2', en: 'Paper A2', shape: 'box', look: 'paper', w: 420, d: 1, h: 594, place: 'wall', face: 'front', ctrl: 300, action: 'press' },
  a1: { name: '종이 A1', en: 'Paper A1', shape: 'box', look: 'paper', w: 594, d: 1, h: 841, place: 'wall', face: 'front', ctrl: 420, action: 'press' },
  backpack: { name: '백팩', en: 'Backpack', shape: 'box', look: 'backpack', w: 280, d: 130, h: 430, place: 'back', face: 'front', ctrl: 400, action: 'press' }, // a 20 L daypack, worn
  walletC: { name: '카드지갑', en: 'Card wallet', shape: 'box', look: 'wallet', style: 'card', w: 105, d: 6, h: 75, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  walletB: { name: '반지갑', en: 'Bifold wallet', shape: 'box', look: 'wallet', style: 'bifold', w: 108, d: 13, h: 89, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  walletCoin: { name: '동전지갑', en: 'Coin purse', shape: 'box', look: 'wallet', style: 'coin', w: 110, d: 30, h: 90, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  wallet: { name: '장지갑', en: 'Long wallet', shape: 'box', look: 'pouch', w: 190, d: 24, h: 98, place: 'hand', face: 'front', ctrl: 60, action: 'press' },
  ecobag: { name: '에코백', en: 'Tote bag', shape: 'box', look: 'tote', w: 360, d: 40, h: 380, place: 'back', face: 'front', ctrl: 200, action: 'press' }, // a flat canvas tote: d is how full it is
  hobo: { name: '호보백', en: 'Hobo bag', shape: 'box', look: 'hobo', w: 380, d: 130, h: 300, place: 'back', face: 'front', ctrl: 150, action: 'press' },
  glasses: { name: '안경', en: 'Glasses', shape: 'glasses', w: 125, d: 145, h: 39, place: 'head', face: 'front', ctrl: 0, action: 'press' }, // the front's size follows the lenses and rims (세부 치수); D is the temple
  smartgl: { name: '스마트 글라스', en: 'Smart glasses', shape: 'glasses', look: 'smart', det: { gtype: 'horn' }, w: 140, d: 145, h: 45, place: 'head', face: 'front', ctrl: 0, action: 'press' }, // a fashion frame with a display in the right lens and a camera at the corner
  sunglasses: { name: '선글라스', en: 'Sunglasses', shape: 'sunglasses', w: 146, d: 145, h: 54, place: 'head', face: 'front', ctrl: 0, action: 'press' }, // the front's size follows the lenses and rims (세부 치수)
  vr: { name: 'VR 헤드셋', en: 'VR headset', shape: 'box', look: 'vr', w: 165, d: 48, h: 78, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a standalone headset: visor, gasket, straps
  crossHS: { name: '크로스백 하프문 S', en: 'Crossbody half-moon S', shape: 'box', look: 'cross', style: 'moon', w: 200, d: 60, h: 120, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  crossHM: { name: '크로스백 하프문 M', en: 'Crossbody half-moon M', shape: 'box', look: 'cross', style: 'moon', w: 260, d: 80, h: 160, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  crossHL: { name: '크로스백 하프문 L', en: 'Crossbody half-moon L', shape: 'box', look: 'cross', style: 'moon', w: 320, d: 100, h: 200, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  crossRS: { name: '크로스백 사각 S', en: 'Crossbody rectangular S', shape: 'box', look: 'cross', style: 'rect', w: 180, d: 60, h: 120, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  crossRM: { name: '크로스백 사각 M', en: 'Crossbody rectangular M', shape: 'box', look: 'cross', style: 'rect', w: 230, d: 70, h: 160, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  crossRL: { name: '크로스백 사각 L', en: 'Crossbody rectangular L', shape: 'box', look: 'cross', style: 'rect', w: 280, d: 90, h: 210, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  helmet: { name: '헬멧', en: 'Helmet', shape: 'helmet', w: 220, d: 260, h: 170, place: 'head', face: 'front', ctrl: 0, action: 'press' },
  hardhat: { name: '안전모', en: 'Hard hat', shape: 'helmet', style: 'hard', w: 217, d: 258, h: 160, place: 'head', face: 'front', ctrl: 0, action: 'press' }, // a site safety helmet: level rim, peak, crown ridge, suspension
  cap: { name: '캡모자', en: 'Baseball cap', shape: 'cap', w: 185, d: 275, h: 125, place: 'head', face: 'front', ctrl: 0, action: 'press' }, // six panels and a curved brim, fitted to the head; no logo
  recycle: { name: '분리수거함 (아파트)', en: 'Recycling bins (apartment)', shape: 'box', look: 'recycle', w: 1800, d: 450, h: 950, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true }, // five bins in a row (about 560 wide each), the mouths in sloped hoods at about 1 m: round for bottles and cans, a slot for paper, a square for vinyl
  foodrfid: { name: '음식물 종량기 (RFID)', en: 'RFID food-waste bin', shape: 'box', look: 'foodrfid', w: 660, d: 740, h: 1670, place: 'floor', face: 'front', ctrl: 880, action: 'press', noHand: true }, // tag the card on the sloped front panel (about 88 cm), the lid over the bucket lifts (its mouth at 95 cm); the fee by weight on the display
  ausbin: { name: '거리 쓰레기통 (발판, 2구)', en: 'Street bins, pedal (pair)', shape: 'box', look: 'bin', style: 'ausbin', w: 1200, d: 560, h: 1150, place: 'floor', face: 'front', ctrl: 970, action: 'press', noHand: true, det: { op: 'pedal' } }, // a Sydney street pair: the foot on the pedal tips the slot's flap in
  wheelie120: { name: '바퀴 쓰레기통 120L', en: 'Wheelie bin 120 L', shape: 'box', look: 'bin', style: 'wheelie', w: 480, d: 555, h: 930, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true },
  wheelie: { name: '바퀴 쓰레기통 240L', en: 'Wheelie bin 240 L', shape: 'box', look: 'bin', style: 'wheelie', w: 580, d: 740, h: 1070, place: 'floor', face: 'front', ctrl: 1040, action: 'press', noHand: true }, // the common kerbside size (EN 840)
  wheelie360: { name: '바퀴 쓰레기통 360L', en: 'Wheelie bin 360 L', shape: 'box', look: 'bin', style: 'wheelie', w: 600, d: 880, h: 1100, place: 'floor', face: 'front', ctrl: 1070, action: 'press', noHand: true },
  hoodbin: { name: '공원 쓰레기통 (후드형)', en: 'Park bin with hood', shape: 'box', look: 'bin', style: 'hoodbin', w: 520, d: 520, h: 1000, place: 'floor', face: 'front', ctrl: 1015, action: 'press', noHand: true },
  swingbin: { name: '스윙 뚜껑 쓰레기통 (원통)', en: 'Swing-top bin (round)', shape: 'box', look: 'bin', style: 'swingbin', w: 300, d: 300, h: 720, place: 'floor', face: 'front', ctrl: 715, action: 'press', noHand: true },
  binwall: { name: '빈슈트 투입구 (벽 매립형)', en: 'Bin chute inlet (built into the wall)', shape: 'box', look: 'binwall', w: 590, d: 40, h: 750, place: 'wall', face: 'front', ctrl: 1240, action: 'press', mid: 1120, noHand: true },
  toolboxP: { name: '공구상자 (플라스틱)', en: 'Toolbox (plastic)', shape: 'box', look: 'toolbox', style: 'plastic', w: 460, d: 240, h: 230, place: 'floor', face: 'top', ctrl: 250, action: 'press', noCtrl: true, noHand: true },
  toolboxM: { name: '공구상자 (철제 2단)', en: 'Toolbox (metal cantilever)', shape: 'box', look: 'toolbox', style: 'metal', w: 450, d: 200, h: 205, place: 'floor', face: 'top', ctrl: 230, action: 'press', noCtrl: true, noHand: true },
  firstaid: { name: '구급상자 (공구함형)', en: 'First aid box (cantilever trays)', shape: 'box', look: 'firstaid', style: 'tray', w: 381, d: 171, h: 165, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // Play: the latch, the lid, the trays rising
  firstaidH: { name: '구급상자 (벽걸이 하드케이스)', en: 'First aid case (wall hard case)', shape: 'box', look: 'firstaid', style: 'hard', w: 320, d: 110, h: 220, place: 'table', face: 'front', ctrl: 260, action: 'press', noCtrl: true, noHand: true },
  tconeS: { name: '라바콘 (소)', en: 'Traffic cone, small', shape: 'box', look: 'tcone', w: 280, d: 280, h: 450, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true },
  tconeM: { name: '라바콘 (중)', en: 'Traffic cone, medium', shape: 'box', look: 'tcone', w: 380, d: 380, h: 700, place: 'floor', face: 'front', ctrl: 700, action: 'press', noCtrl: true, noHand: true },
  tconeL: { name: '라바콘 (대)', en: 'Traffic cone, large', shape: 'box', look: 'tcone', w: 400, d: 400, h: 900, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  binchute: { name: '쓰레기 투입구 (빈슈트)', en: 'Bin chute inlet', shape: 'box', look: 'binchute', w: 650, d: 650, h: 1450, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noHand: true }, // the outdoor inlet of a pneumatic waste pipe: a card reader, and a hopper door that tips out (its handle at about 115 cm)
  stickvac: { name: '무선 청소기 (스틱)', en: 'Stick vacuum', shape: 'box', look: 'stickvac', style: 'stick', w: 250, d: 800, h: 900, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true }, // a cordless stick (Dyson V15: 1260 long, a 250 head): pushed out in front, the grip at h (ctrl)
  stickvacH: { name: '무선 청소기 (핸디)', en: 'Stick vacuum, handheld', shape: 'box', look: 'stickvac', style: 'hand', w: 140, d: 400, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noHand: true }, // the wand off: the body with a short mini-brush tool, held out, the grip at h
  stickvacS: { name: '무선 청소기 + 청정스테이션', en: 'Stick vacuum with station', shape: 'box', look: 'stickvac', style: 'station', w: 300, d: 300, h: 1050, place: 'floor', face: 'front', ctrl: 960, action: 'press', noHand: true }, // a Samsung Bespoke Jet-style station (300×755×300) emptying the bin; the stick (930 tall) parked upright in front, its grip on top
  stickvacR: { name: '무선 청소기 + 원형 스테이션', en: 'Stick vacuum with round station', shape: 'box', look: 'stickvac', style: 'stationR', w: 300, d: 300, h: 1166, place: 'floor', face: 'front', ctrl: 960, action: 'press', noHand: true }, // a round tower (LG All-in-One Tower style) on a disc base; the stick upright in front of it
  broom: { name: '빗자루', en: 'Broom', shape: 'box', look: 'broom', w: 280, d: 450, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // a long-handled broom in both hands: the right at the top, the left 28 cm down the pole
  dustpan: { name: '쓰레받기', en: 'Dustpan', shape: 'box', look: 'broom', style: 'pan', w: 300, d: 420, h: 920, place: 'floor', face: 'front', ctrl: 920, action: 'press', noHand: true }, // a lobby dustpan on a long handle, in one hand
  broomset: { name: '빗자루 + 쓰레받기', en: 'Broom and dustpan', shape: 'box', look: 'broom', style: 'set', w: 520, d: 700, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // the broom in the right hand, the dustpan in the left
  shovel: { name: '삽', en: 'Digging shovel', shape: 'box', look: 'shovel', style: 'dig', w: 220, d: 500, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // a round-point shovel with a D-grip, about 1.1 m
  shovelS: { name: '눈삽', en: 'Snow shovel', shape: 'box', look: 'shovel', style: 'snow', w: 460, d: 950, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true },
  mop: { name: '대걸레', en: 'String mop', shape: 'box', look: 'mop', style: 'strip', w: 380, d: 450, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // a string mop on a steel pole, in both hands
  mopF: { name: '밀대 걸레', en: 'Flat mop', shape: 'box', look: 'mop', style: 'flat', w: 400, d: 450, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // a flat microfibre pad on a swivel, in both hands
  sponge: { name: '수세미 (스펀지)', en: 'Scrub sponge', shape: 'box', look: 'sponge', w: 70, d: 40, h: 110, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a kitchen sponge with a scouring pad, about 11 × 7 × 4 cm
  squeegee: { name: '스퀴지 (짧은)', en: 'Hand squeegee', shape: 'box', look: 'squeegee', style: 'hand', w: 300, d: 120, h: 1350, place: 'floor', face: 'front', ctrl: 1180, action: 'press', noHand: true }, // a 30 cm blade for shower glass and windows, flat on the pane, the handle hanging from it to an upright fist: wiped top to bottom; the grip's height is the control
  squeegeeL: { name: '바닥 물밀대 (긴)', en: 'Floor squeegee', shape: 'box', look: 'squeegee', style: 'floor', w: 450, d: 450, h: 1050, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true }, // a 45 cm double rubber blade on a pole, pushing water to the drain, in both hands
  robotS: { name: '로봇청소기 스테이션', en: 'Robot vacuum with station', shape: 'box', look: 'robotst', w: 409, d: 419, h: 470, place: 'floor', face: 'top', ctrl: 470, action: 'press', noCtrl: true, noHand: true }, // an all-in-one dock (Roborock S8 MaxV Ultra 409×419×470): dust bag and water tanks over the bay the robot backs into, on a ramp
  robot: { name: '로봇청소기', en: 'Robot vacuum', shape: 'box', look: 'robot', w: 350, d: 350, h: 96, place: 'floor', face: 'top', ctrl: 96, action: 'press', noCtrl: true }, // on the floor, out of reach standing: looked at, not bent over
  speaker: { name: '블루투스 스피커', en: 'Bluetooth speaker', shape: 'cyl', look: 'speaker', w: 75, d: 75, h: 185, place: 'plinth', face: 'top', ctrl: 185, action: 'press' },
  speakerbox: { name: '블루투스 스피커 큐브', en: 'Bluetooth speaker, cube', shape: 'box', look: 'speaker', w: 100, d: 100, h: 100, place: 'plinth', face: 'top', ctrl: 100, action: 'press' },
  mushroom: { name: '포터블 조명', en: 'Portable lamp', shape: 'box', look: 'mushroom', w: 150, d: 150, h: 170, place: 'plinth', face: 'front', ctrl: 40, action: 'press', noCtrl: true }, // stem 80 + shade 90
  plinthp: { name: '단상', en: 'Plinth', shape: 'box', w: 406, d: 406, h: 914, place: 'floor', face: 'top', ctrl: 900, action: 'press', prop: true, noCtrl: true, forms: ['box', 'cyl'] },
  pouch13: { name: '노트북 파우치 13인치', en: 'Laptop sleeve 13"', shape: 'box', look: 'pouch', w: 335, d: 25, h: 245, place: 'hand', face: 'front', ctrl: 120, action: 'press' },
  pouch16: { name: '노트북 파우치 16인치', en: 'Laptop sleeve 16"', shape: 'box', look: 'pouch', w: 385, d: 28, h: 275, place: 'hand', face: 'front', ctrl: 140, action: 'press' },
  floorlamp: { name: '스탠드 조명', en: 'Floor lamp', shape: 'box', look: 'floorlamp', w: 420, d: 420, h: 1600, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noCtrl: true, noHand: true }, // pull switch under the shade
  pendant: { name: '일자 펜던트', en: 'Linear pendant', shape: 'box', look: 'pendant', w: 1200, d: 60, h: 2400, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a long bar hung from the ceiling on two cords: H is the ceiling
  armlamp: { name: '장스탠드', en: 'Arm floor lamp', shape: 'box', look: 'armlamp', w: 1000, d: 300, h: 1650, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a pole with a long arm reaching out, a shade at its end, a counterweight behind
  tasklamp: { name: '관절 조명', en: 'Desk task lamp', shape: 'box', look: 'tasklamp', w: 921, d: 230, h: 727, place: 'plinth', face: 'front', ctrl: 300, action: 'press', noCtrl: true, noHand: true }, // a balanced two-part arm on a weighted disc, the head tilting on its knuckle; W, D, H follow from the angles
  tablelamp: { name: '테이블 조명', en: 'Table lamp', shape: 'box', look: 'tablelamp', w: 300, d: 300, h: 450, place: 'plinth', face: 'front', ctrl: 20, action: 'press', noCtrl: true, noHand: true }, // switch on the base
  lug20: { name: '캐리어 20인치', en: 'Suitcase 20"', shape: 'box', look: 'luggage', w: 360, d: 230, h: 550, place: 'floor', face: 'top', ctrl: 950, action: 'press', noHand: true }, // carry-on, with wheels
  lug24: { name: '캐리어 24인치', en: 'Suitcase 24"', shape: 'box', look: 'luggage', w: 420, d: 260, h: 650, place: 'floor', face: 'top', ctrl: 1000, action: 'press', noHand: true },
  lug26: { name: '캐리어 26인치', en: 'Suitcase 26"', shape: 'box', look: 'luggage', w: 450, d: 280, h: 700, place: 'floor', face: 'top', ctrl: 1020, action: 'press', noHand: true },
  lug28: { name: '캐리어 28인치', en: 'Suitcase 28"', shape: 'box', look: 'luggage', w: 490, d: 300, h: 760, place: 'floor', face: 'top', ctrl: 1050, action: 'press', noHand: true },
  lug30: { name: '캐리어 30인치', en: 'Suitcase 30"', shape: 'box', look: 'luggage', w: 520, d: 310, h: 800, place: 'floor', face: 'top', ctrl: 1080, action: 'press', noHand: true },
  cube: { name: '큐브', en: 'Cube', shape: 'box', w: 80, d: 80, h: 80, place: 'plinth', face: 'front', ctrl: 40, action: 'press', prop: true, noCtrl: true, forms: ['box', 'frame'] }, // solid, or a frame of square bars
  cyl: { name: '원통', en: 'Cylinder', shape: 'cyl', w: 80, d: 80, h: 150, place: 'plinth', face: 'front', ctrl: 75, action: 'press', prop: true, noCtrl: true },
  plate: { name: '판', en: 'Plate', shape: 'plate', w: 100, d: 100, h: 5, place: 'plinth', face: 'top', ctrl: 5, action: 'press', prop: true, noCtrl: true }, // an acrylic-like sheet
  tube: { name: '튜브 용기', en: 'Squeeze tube', shape: 'box', look: 'tube', w: 50, d: 34, h: 160, place: 'plinth', face: 'front', ctrl: 80, action: 'press', prop: true, noCtrl: true }, // stands on its cap, the crimped end up
  pump: { name: '펌프 용기', en: 'Pump bottle', shape: 'box', look: 'pump', w: 70, d: 70, h: 210, place: 'plinth', face: 'top', ctrl: 210, action: 'press', prop: true }, // a shampoo bottle: the pump head stays as it is, the body round or square
  cream: { name: '크림 용기', en: 'Cream jar', shape: 'box', look: 'cream', w: 62, d: 62, h: 48, place: 'plinth', face: 'front', ctrl: 24, action: 'press', prop: true, noCtrl: true }, // a squat glass jar of cream under a wide screw lid
  lipstick: { name: '립스틱 용기', en: 'Lipstick case', shape: 'box', look: 'lipstick', w: 22, d: 22, h: 80, place: 'plinth', face: 'front', ctrl: 40, action: 'press', prop: true, noCtrl: true }, // a small case with its cap, round or square
  disc: { name: '원판', en: 'Disc', shape: 'cyl', w: 120, d: 120, h: 10, place: 'plinth', face: 'top', ctrl: 10, action: 'press', prop: true, noCtrl: true }, // a round plate
  trap: { name: '사다리꼴', en: 'Trapezoid', shape: 'box', look: 'trap', w: 100, d: 100, h: 100, place: 'plinth', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true }, // a tapered block or round: narrower at the top or the bottom, by a draft angle
  // parcel boxes in the post office's standard sizes, carried in both hands from underneath
  moveS: { name: '이사박스 (소)', en: 'Moving box S', shape: 'box', look: 'movebox', w: 400, d: 300, h: 300, place: 'hand', face: 'front', ctrl: 150, action: 'press', noCtrl: true }, // typical carton sizes, not one maker's
  moveM: { name: '이사박스 (중)', en: 'Moving box M', shape: 'box', look: 'movebox', w: 500, d: 350, h: 350, place: 'hand', face: 'front', ctrl: 175, action: 'press', noCtrl: true },
  moveL: { name: '이사박스 (대)', en: 'Moving box L', shape: 'box', look: 'movebox', w: 600, d: 400, h: 400, place: 'hand', face: 'front', ctrl: 200, action: 'press', noCtrl: true },
  moveP: { name: '이사박스 (플라스틱)', en: 'Plastic moving crate', shape: 'box', look: 'movebox', style: 'plastic', w: 620, d: 420, h: 340, place: 'floor', face: 'top', ctrl: 340, action: 'press', noCtrl: true }, // lid halves that interlock; open on Play
  cont20: { name: '컨테이너 20ft', en: 'Shipping container 20 ft', shape: 'box', look: 'cont', w: 2438, d: 6058, h: 2591, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noHand: true }, // ISO 668 external size
  cont40: { name: '컨테이너 40ft', en: 'Shipping container 40 ft', shape: 'box', look: 'cont', w: 2438, d: 12192, h: 2591, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noHand: true },
  cont40H: { name: '컨테이너 40ft 하이큐브', en: 'Shipping container 40 ft high cube', shape: 'box', look: 'cont', w: 2438, d: 12192, h: 2896, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noHand: true },
  carF: { name: '자동차 (일반형)', en: 'Car, sedan', shape: 'box', look: 'car', w: 1860, d: 4910, h: 1445, place: 'floor', face: 'top', ctrl: 930, action: 'press', noCtrl: true, noHand: true }, // a mid-size saloon: the driver at the wheel, a passenger, or its boot from behind (the sill 72 cm up, the boot floor 20 cm below it)
  trunkU: { name: '자동차 (SUV형)', en: 'Car, SUV', shape: 'box', look: 'car', style: 'suv', w: 1865, d: 4640, h: 1665, place: 'floor', face: 'top', ctrl: 930, action: 'press', noCtrl: true, noHand: true }, // a mid-size SUV with a tailgate; sill about 76 cm
  eblS: { name: '전기장판 (싱글)', en: 'Electric blanket, single', shape: 'box', look: 'ebl', w: 1050, d: 1800, h: 10, place: 'floor', face: 'top', ctrl: 30, action: 'press', noHand: true },
  eblW: { name: '온수매트', en: 'Hot-water mat', shape: 'box', look: 'ebl', style: 'water', w: 1000, d: 1900, h: 15, place: 'floor', face: 'top', ctrl: 30, action: 'press', noHand: true },
  eblD: { name: '전기장판 (더블)', en: 'Electric blanket, double', shape: 'box', look: 'ebl', w: 1350, d: 1800, h: 10, place: 'floor', face: 'top', ctrl: 30, action: 'press', noHand: true },
  parcel1: { name: '택배박스 1호', en: 'Parcel box No.1', shape: 'box', look: 'parcel', w: 220, d: 190, h: 90, place: 'hand', face: 'front', ctrl: 45, action: 'press', noCtrl: true },
  parcel2: { name: '택배박스 2호', en: 'Parcel box No.2', shape: 'box', look: 'parcel', w: 270, d: 180, h: 150, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true },
  parcel3: { name: '택배박스 3호', en: 'Parcel box No.3', shape: 'box', look: 'parcel', w: 340, d: 250, h: 210, place: 'hand', face: 'front', ctrl: 105, action: 'press', noCtrl: true },
  parcel4: { name: '택배박스 4호', en: 'Parcel box No.4', shape: 'box', look: 'parcel', w: 410, d: 310, h: 280, place: 'hand', face: 'front', ctrl: 140, action: 'press', noCtrl: true },
  parcel5: { name: '택배박스 5호', en: 'Parcel box No.5', shape: 'box', look: 'parcel', w: 480, d: 380, h: 340, place: 'hand', face: 'front', ctrl: 170, action: 'press', noCtrl: true },
  parcel6: { name: '택배박스 6호', en: 'Parcel box No.6', shape: 'box', look: 'parcel', w: 520, d: 480, h: 400, place: 'hand', face: 'front', ctrl: 200, action: 'press', noCtrl: true },
  parcel7: { name: '택배박스 7호', en: 'Parcel box No.7', shape: 'box', look: 'parcel', w: 600, d: 550, h: 440, place: 'hand', face: 'front', ctrl: 220, action: 'press', noCtrl: true },
  stroller: { name: '유모차', en: 'Stroller', shape: 'box', look: 'stroller', w: 560, d: 860, h: 1060, place: 'floor', face: 'top', ctrl: 1000, action: 'press', noHand: true }, // pushed with both hands on its bar; the bar's height (the control) set to suit
  trolley: { name: '수납 트롤리', en: 'Storage trolley', shape: 'box', look: 'trolley', w: 450, d: 350, h: 800, place: 'floor', face: 'top', ctrl: 860, action: 'press', noHand: true }, // tiers of trays on castors, pushed by a bar at the back
  dish: { name: '접시', en: 'Plate', shape: 'box', look: 'bowl', w: 250, d: 250, h: 25, place: 'table', face: 'top', ctrl: 30, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // a rice bowl, a soup bowl or a shallow bowl, S/M/L
  cupnS: { name: '컵라면 작은컵', en: 'Cup noodles, small', shape: 'box', look: 'cupnoodle', w: 100, d: 100, h: 110, place: 'table', face: 'top', ctrl: 30, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // a small instant-noodle cup (about 65 g)
  cupnL: { name: '컵라면 큰컵', en: 'Cup noodles, large', shape: 'box', look: 'cupnoodle', w: 143, d: 143, h: 112, place: 'table', face: 'top', ctrl: 30, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // a large cup (about 110 g)
  bowl: { name: '그릇', en: 'Bowl', shape: 'box', look: 'bowl', w: 115, d: 115, h: 65, place: 'table', face: 'top', ctrl: 30, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // a rice bowl, a soup bowl or a shallow bowl, S/M/L
  jar: { name: '유리병', en: 'Glass jar', shape: 'box', look: 'jar', w: 80, d: 80, h: 130, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a glass jar with a screw metal lid, 250/500/1000 ml
  washer: { name: '드럼 세탁기', en: 'Front-load washer', shape: 'box', look: 'washer', w: 600, d: 650, h: 850, place: 'floor', face: 'front', ctrl: 800, action: 'press', noHand: true }, // a round glass door, the dial up on the front
  fridge: { name: '냉장고', en: 'Fridge', shape: 'box', look: 'fridge', w: 910, d: 700, h: 1850, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noHand: true }, // four flat doors; the top right one opens on its hinge
  standac: { name: '스탠드 에어컨', en: 'Tower air conditioner', shape: 'box', look: 'standac', w: 320, d: 320, h: 1850, place: 'floor', face: 'front', ctrl: 1600, action: 'press', noHand: true }, // a slim column with a round display up top: only looked at
  wallac: { name: '벽걸이 에어컨', en: 'Wall air conditioner', shape: 'box', look: 'wallac', w: 900, d: 220, h: 300, place: 'wall', face: 'front', ctrl: 150, action: 'press', noCtrl: true, noHand: true }, // on the wall up high; its vane swings open
  frame: { name: '액자', en: 'Picture frame', shape: 'box', look: 'frame', w: 250, d: 22, h: 320, place: 'wall', face: 'front', ctrl: 160, action: 'press', noCtrl: true }, // your picture in a frame, on the wall or stood on a table
  shadow1: { name: '아이섀도우 1구 (원형)', en: 'Eyeshadow, single (round)', shape: 'box', look: 'cushion', style: 'shadow', w: 46, d: 46, h: 13, place: 'hand', face: 'top', ctrl: 7, action: 'press', noCtrl: true, det: { form: 'cyl', pans: 1, slid: 'clear' } }, // a single pan in a round compact about 52 mm across, a clear lid
  shadow4: { name: '아이섀도우 4구', en: 'Eyeshadow, 4 pans', shape: 'box', look: 'cushion', style: 'shadow', w: 75, d: 75, h: 15, place: 'hand', face: 'top', ctrl: 7, action: 'press', noCtrl: true, det: { form: 'cube', pans: 4, slid: 'solid' } },
  shadow10: { name: '아이섀도우 10구', en: 'Eyeshadow, 10 pans', shape: 'box', look: 'cushion', style: 'shadow', w: 110, d: 65, h: 14, place: 'hand', face: 'top', ctrl: 7, action: 'press', noCtrl: true, det: { form: 'cube', pans: 10, slid: 'solid' } },
  shadow12: { name: '아이섀도우 12구', en: 'Eyeshadow, 12 pans', shape: 'box', look: 'cushion', style: 'shadow', w: 140, d: 100, h: 15, place: 'hand', face: 'top', ctrl: 7, action: 'press', noCtrl: true, det: { form: 'cube', pans: 12, slid: 'clear' } }, // sizes about as sold (12-pan palettes ~140×100), not measured
  hulaA: { name: '훌라후프 (성인)', en: 'Hula hoop, adult', shape: 'box', look: 'swimring', style: 'hula', w: 1000, d: 28, h: 1000, place: 'hand', face: 'front', ctrl: 500, action: 'press', noCtrl: true },
  hulaK: { name: '훌라후프 (어린이)', en: 'Hula hoop, child', shape: 'box', look: 'swimring', style: 'hula', w: 700, d: 22, h: 700, place: 'hand', face: 'front', ctrl: 350, action: 'press', noCtrl: true },
  ringK: { name: '어린이 튜브', en: 'Swim ring, child', shape: 'box', look: 'swimring', style: 'swim', w: 500, d: 140, h: 500, place: 'hand', face: 'front', ctrl: 250, action: 'press', noCtrl: true }, // inflatable rings sold by outer diameter: 50-60 cm for children, 80-100 cm for adults
  ringA: { name: '성인 튜브', en: 'Swim ring, adult', shape: 'box', look: 'swimring', style: 'swim', w: 910, d: 150, h: 910, place: 'hand', face: 'front', ctrl: 350, action: 'press', noCtrl: true },
  buoy: { name: '구명 튜브', en: 'Lifebuoy', shape: 'box', look: 'swimring', style: 'buoy', w: 760, d: 110, h: 760, place: 'hand', face: 'front', ctrl: 380, action: 'press', noCtrl: true }, // a ring buoy about 760 mm across, the grab line round it
  carton: { name: '화장품 단상자', en: 'Cosmetics carton', shape: 'box', look: 'carton', w: 50, d: 50, h: 150, place: 'plinth', face: 'front', ctrl: 75, action: 'press', noCtrl: true }, // a folding box for a toner or lotion bottle
  cartonW: { name: '화장품 단상자 (넓은형)', en: 'Cosmetics carton, wide', shape: 'box', look: 'carton', w: 70, d: 45, h: 130, place: 'plinth', face: 'front', ctrl: 65, action: 'press', noCtrl: true },
  balconyR: { name: '돌출 발코니 (원형)', en: 'Projecting balcony (round)', shape: 'box', look: 'balcony', style: 'round', w: 2400, d: 1200, h: 1200, place: 'floor', face: 'front', ctrl: 1178, action: 'press' }, // a round balcony out from the facade, 1.2 m deep, its railing 1.2 m high (as the plain railing), a sliding door behind
  balconyS: { name: '돌출 발코니 (사각)', en: 'Projecting balcony (square)', shape: 'box', look: 'balcony', style: 'square', w: 2400, d: 1200, h: 1200, place: 'floor', face: 'front', ctrl: 1178, action: 'press' },
  rail: { name: '발코니 난간', en: 'Balcony railing', shape: 'box', look: 'rail', w: 2400, d: 80, h: 1200, place: 'floor', face: 'front', ctrl: 1178, action: 'press' }, // a balcony guard: 1.2 m high as Korean building rules ask for, the gaps under 100 mm
  shampoo: { name: '샴푸 의자', en: 'Shampoo chair', shape: 'box', look: 'shampoo', w: 640, d: 1750, h: 950, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true }, // a salon shampoo unit: lie back, the neck on the bowl's lip
  salon: { name: '미용실 의자', en: 'Salon styling chair', shape: 'box', look: 'salon', w: 600, d: 620, h: 560, place: 'floor', face: 'front', ctrl: 560, action: 'press', noCtrl: true, noHand: true }, // H: the seat's top, pumped up or down (about 450-700 mm)
  cushion: { name: '쿠션 팩트', en: 'Cushion compact', shape: 'box', look: 'cushion', w: 84, d: 84, h: 26, place: 'hand', face: 'top', ctrl: 13, action: 'press', noCtrl: true }, // a compact: the lid lifts on a mirror, a puff inside
  dmirror: { name: '탁상 거울', en: 'Desk mirror', shape: 'box', look: 'dmirror', w: 200, d: 120, h: 320, place: 'table', face: 'front', ctrl: 160, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a mirror on a stand, tilted as set
  pillowSq: { name: '쿠션 정사각', en: 'Cushion, square', shape: 'box', look: 'pillow', w: 450, d: 150, h: 450, place: 'plinth', face: 'front', ctrl: 225, action: 'press', posture: 'stand', noCtrl: true }, // a sofa cushion, its corners pinched to points, hugged sitting on the sofa
  pillowL: { name: '쿠션 롱', en: 'Cushion, long', shape: 'box', look: 'pillow', w: 900, d: 140, h: 350, place: 'plinth', face: 'front', ctrl: 175, action: 'press', posture: 'stand', noCtrl: true },
  shelf: { name: '시스템 선반', en: 'System shelving', shape: 'box', look: 'shelf', w: 1625, d: 400, h: 1430, place: 'floor', face: 'front', ctrl: 800, action: 'press', noCtrl: true, noHand: true }, // square-tube posts and shelves, bays and tiers added or taken away, a closed module at the bottom if wanted
  window: { name: '창문', en: 'Window', shape: 'box', look: 'window', w: 1200, d: 100, h: 1200, place: 'wall', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // set in the wall: its frame, sashes and glass; the sill height from the floor
  door: { name: '문', en: 'Door', shape: 'box', look: 'door', w: 1050, d: 140, h: 2100, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true }, // a door in its frame: press the lever, pull it open
  toaster: { name: '토스터 (팝업)', en: 'Pop-up toaster', shape: 'box', look: 'toaster', style: 'pop', w: 310, d: 195, h: 198, place: 'counter', face: 'front', ctrl: 140, action: 'press', noHand: true }, // two slots (a retro two-slice, Smeg TSF01 310×195×198): the lever and browning dial on the right side; the bread pops up when done
  toasterO: { name: '오븐 토스터 (스팀형)', en: 'Oven toaster, steam', shape: 'box', look: 'toaster', style: 'oven', w: 357, d: 321, h: 209, place: 'counter', face: 'front', ctrl: 75, action: 'press', noHand: true }, // after BALMUDA The Toaster (357×321×209): a glass door, the mode knob over the timer on the right, a water cup on top for steam
  microwave: { name: '전자레인지', en: 'Microwave', shape: 'box', look: 'microwave', w: 480, d: 370, h: 280, place: 'counter', face: 'front', ctrl: 70, action: 'press', noHand: true }, // the door with its window swings open on the left
  ricecooker: { name: '전기밥솥', en: 'Rice cooker', shape: 'box', look: 'ricecooker', w: 270, d: 320, h: 290, place: 'counter', face: 'front', ctrl: 205, action: 'press', noHand: true }, // press the control panel on the front: the lid lifts on the pot
  humidifier: { name: '가습기', en: 'Humidifier', shape: 'box', look: 'humidifier', w: 180, d: 180, h: 280, place: 'plinth', face: 'front', ctrl: 30, action: 'press', noHand: true }, // a glowing frosted column on a white base
  panS: { name: '프라이팬 200mm', en: 'Frying pan 200 mm', shape: 'box', look: 'pan', w: 200, d: 370, h: 50, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true },
  panL: { name: '프라이팬 320mm', en: 'Frying pan 320 mm', shape: 'box', look: 'pan', w: 320, d: 540, h: 60, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true },
  wok: { name: '웍 330mm', en: 'Wok 330 mm', shape: 'box', look: 'pan', style: 'wok', w: 330, d: 610, h: 100, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true }, // a round-bottomed Chinese wok: a long wooden handle toward you, a loop helper handle opposite
  pan: { name: '프라이팬 280mm', en: 'Frying pan 280 mm', shape: 'box', look: 'pan', w: 280, d: 480, h: 55, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true }, // the handle toward you
  kettle: { name: '주전자', en: 'Kettle', shape: 'box', look: 'kettle', w: 285, d: 148, h: 205, place: 'counter', face: 'front', ctrl: 100, action: 'press', noCtrl: true, noHand: true }, // a tapered body (narrower at the top) on a power base; the spout a long gooseneck for drip coffee or a short one, chosen in the details
  sauce16: { name: '편수냄비 160mm', en: 'Saucepan 160 mm', shape: 'box', look: 'pan', style: 'sauce', w: 160, d: 330, h: 85, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true, det: { fmat: 'chrome', plid: 'off' } },
  sauce: { name: '편수냄비 180mm', en: 'Saucepan 180 mm', shape: 'box', look: 'pan', style: 'sauce', w: 180, d: 370, h: 95, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true, det: { fmat: 'chrome', plid: 'off' } }, // one long handle toward you (a 18 cm pan's is about 19 cm), a pour lip each side
  sauce20: { name: '편수냄비 200mm', en: 'Saucepan 200 mm', shape: 'box', look: 'pan', style: 'sauce', w: 200, d: 400, h: 105, place: 'counter', face: 'front', ctrl: 40, action: 'press', noCtrl: true, noHand: true, det: { fmat: 'chrome', plid: 'off' } },
  pot: { name: '냄비', en: 'Pot', shape: 'box', look: 'pot', w: 220, d: 220, h: 130, place: 'counter', face: 'front', ctrl: 100, action: 'press', noCtrl: true, noHand: true }, // W: the pot's diameter (D follows); two side handles loop out past it; no lid
  potL: { name: '업소용 대형 냄비 (곰솥)', en: 'Commercial stockpot', shape: 'box', look: 'pot', style: 'big', w: 450, d: 450, h: 900, place: 'floor', face: 'front', ctrl: 860, action: 'press', noCtrl: true, noHand: true, det: { plid: 'on' } }, // a 45 cm, about 70 L stockpot on a low gas range 45 cm high, as in restaurant and canteen kitchens
  card: { name: '명함', en: 'Business card', shape: 'box', look: 'paper', w: 90, d: 1, h: 50, place: 'hand', face: 'front', ctrl: 25, action: 'press' }, // held up by its edge to be read
  photocard: { name: '포토카드', en: 'Photo card', shape: 'box', look: 'paper', w: 55, d: 1, h: 85, place: 'hand', face: 'front', ctrl: 40, action: 'press' }, // 55 x 85, its corners rounded 3 mm, matte, gloss or holographic
  brochure: { name: '브로셔 접은 3단', en: 'Brochure, folded', shape: 'box', look: 'paper', w: 99, d: 3, h: 210, place: 'hand', face: 'front', ctrl: 100, action: 'press' }, // a DL tri-fold leaflet folded shut: three panels of 99 x 210 in a stack
  broch3: { name: '브로셔 3단 펼침', en: 'Brochure, tri-fold open', shape: 'box', look: 'paper', w: 297, d: 1, h: 210, place: 'hand', face: 'front', ctrl: 150, action: 'press' }, // the same leaflet opened out: an A4 sheet, 297 x 210, in three panels
  broch4: { name: '브로셔 4단 펼침', en: 'Brochure, 4-panel open', shape: 'box', look: 'paper', w: 396, d: 1, h: 210, place: 'hand', face: 'front', ctrl: 200, action: 'press' }, // a DL 4-panel (zig-zag) leaflet opened out: 396 x 210, four panels of 99
  flyer: { name: '전단지 B5', en: 'Flyer B5', shape: 'box', look: 'paper', w: 182, d: 1, h: 257, place: 'hand', face: 'front', ctrl: 130, action: 'press' }, // a single B5 sheet as printed in Korea (182 x 257, as Korean printers list it; ISO B5 is 176 x 250). A4 is under Paper
  flyerS: { name: '소형 전단지 B6', en: 'Small flyer B6', shape: 'box', look: 'paper', w: 128, d: 1, h: 182, place: 'hand', face: 'front', ctrl: 90, action: 'press' }, // a small B6 handbill: half the B5 sheet Korean printers list (182 x 257), i.e. JIS B6 128 x 182; ISO B6 is 125 x 176
  pencase: { name: '필통', en: 'Pencil case', shape: 'box', look: 'pencase', w: 200, d: 55, h: 55, place: 'table', face: 'front', ctrl: 27, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // a soft zipped case
  postit: { name: '포스트잇', en: 'Sticky notes', shape: 'box', look: 'postit', style: 'pad', w: 76, d: 76, h: 15, place: 'table', face: 'top', ctrl: 15, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a 76 mm pad of 100 sheets
  postitW: { name: '포스트잇 (벽)', en: 'Sticky notes on a wall', shape: 'box', look: 'postit', style: 'wall', w: 640, d: 8, h: 460, place: 'wall', face: 'front', ctrl: 230, action: 'press', noCtrl: true, noHand: true }, // notes stuck on the wall in a loose grid
  snowman: { name: '눈사람', en: 'Snowman', shape: 'box', look: 'snowman', w: 120, d: 120, h: 180, place: 'plinth', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // balls stacked, each a little into the one below
  teddy: { name: '키링', en: 'Keyring', shape: 'box', look: 'teddy', w: 62, d: 55, h: 100, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a sitting bear; up to 20 cm a keyring on its head (not in its height)
  dryerS: { name: '드라이기 살롱형', en: 'Hair dryer, salon', shape: 'box', look: 'dryer', style: 'salon', w: 95, d: 250, h: 240, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a long barrel with a vented back, a narrow nozzle, a pistol grip with its cord: dries the hair on Play
  dryerR: { name: '드라이기 링형', en: 'Hair dryer, ring', shape: 'box', look: 'dryer', style: 'ring', w: 80, d: 100, h: 245, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a short open ring on a straight round handle, the motor and filter in the handle
  mailbox: { name: '우체통', en: 'Post box', shape: 'box', look: 'mailbox', w: 460, d: 420, h: 1250, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a street post box: the letter posted through the slot under its hood
  parkpay: { name: '주차요금 정산기', en: 'Parking pay station', shape: 'box', look: 'parkpay', w: 450, d: 380, h: 1650, place: 'floor', face: 'front', ctrl: 1130, action: 'press', noHand: true }, // a pay-on-foot station in a car park lobby: a touch screen tilted back at eye level, the card reader, cash slot, ticket and receipt slots and the help-call button below it, a lit P sign on top
  atmB: { name: 'ATM (은행 부스)', en: 'ATM, bank booth', shape: 'box', look: 'atm', style: 'bank', w: 1000, d: 1000, h: 2400, place: 'floor', face: 'front', ctrl: 930, action: 'press', noHand: true }, // a Korean bank lobby ATM booth: header sign, machine in a recess, ad panel below
  atm: { name: 'ATM', en: 'ATM', shape: 'box', look: 'atm', w: 560, d: 800, h: 1450, place: 'floor', face: 'front', ctrl: 915, action: 'press', noHand: true }, // a bank cash machine: the keypad on a shelf at 90 cm, the screen above, card and cash slots
  vending: { name: '자판기', en: 'Vending machine', shape: 'box', look: 'vending', w: 1000, d: 750, h: 1830, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noHand: true }, // a drinks machine: rows behind glass, the buttons under them, the pay panel on the right, the pick-up flap at the foot
  thermoW: { name: '보일러 온도조절기', en: 'Boiler room thermostat', shape: 'box', look: 'thermoW', w: 92, d: 24, h: 120, place: 'wall', face: 'front', ctrl: 40, action: 'press', mid: 1200 }, // a wall controller for the floor heating, its middle at 120 cm: the display above, the dial turned below
  thermoR: { name: '온도조절기 (원형 디스플레이)', en: 'Round smart thermostat', shape: 'box', look: 'thermoW', style: 'round', w: 84, d: 32, h: 84, place: 'wall', face: 'front', ctrl: 1500, action: 'press', mid: 1200 },
  elevC8: { name: '엘리베이터 (8인승)', en: 'Elevator car (8 persons)', shape: 'box', look: 'elevcall', w: 100, d: 20, h: 180, place: 'wall', face: 'front', ctrl: 112, action: 'press', mid: 1100, det: { elDoor: 'open', elCW: 1400, elCD: 1100, elDW: 800 } },
  elevC13: { name: '엘리베이터 (13인승)', en: 'Elevator car (13 persons)', shape: 'box', look: 'elevcall', w: 100, d: 20, h: 180, place: 'wall', face: 'front', ctrl: 112, action: 'press', mid: 1100, det: { elDoor: 'open', elCW: 1600, elCD: 1350, elDW: 900 } },
  elevC17: { name: '엘리베이터 (17인승)', en: 'Elevator car (17 persons)', shape: 'box', look: 'elevcall', w: 100, d: 20, h: 180, place: 'wall', face: 'front', ctrl: 112, action: 'press', mid: 1100, det: { elDoor: 'open', elCW: 2000, elCD: 1350, elDW: 1000 } },
  elevBed: { name: '엘리베이터 (침대용)', en: 'Elevator car (bed / stretcher)', shape: 'box', look: 'elevcall', w: 100, d: 20, h: 180, place: 'wall', face: 'front', ctrl: 112, action: 'press', mid: 1100, det: { elDoor: 'open', elCW: 1500, elCD: 2500, elDW: 1100 } },
  elevcall: { name: '엘리베이터 버튼', en: 'Elevator call button', shape: 'box', look: 'elevcall', w: 102, d: 19, h: 348, place: 'wall', face: 'front', ctrl: 112, action: 'press', mid: 1100 }, // the call panel by the doors: up and down buttons, its middle at 110 cm
  doorlock: { name: '도어락', en: 'Digital door lock', shape: 'box', look: 'doorlock', w: 75, d: 65, h: 320, place: 'wall', face: 'front', ctrl: 225, action: 'press', mid: 1100 }, // on the door: the keypad above the handle
  mic: { name: '마이크', en: 'Microphone', shape: 'box', look: 'mic', w: 54, d: 54, h: 200, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a handheld vocal mic: a round grille on a tapering handle; up to the lips on Play
  micStand: { name: '스탠드 마이크 (삼각대)', en: 'Mic on a tripod stand', shape: 'box', look: 'micstand', style: 'tripod', w: 560, d: 400, h: 1500, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noCtrl: true, noHand: true }, // a straight chrome stand on three legs, the height clutch at about 1 m, a dynamic mic in its clip at the mouth
  dmicY: { name: '데스크 마이크 (U자 거치·RGB)', en: 'Desk USB mic (yoke, RGB)', shape: 'box', look: 'deskmic', style: 'yoke', w: 103, d: 129, h: 250, place: 'desk', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a streaming / game mic: a foam-covered front-address body in a U yoke on a round base
  dmicC: { name: '데스크 마이크 (캡슐형)', en: 'Desk USB mic (capsule)', shape: 'box', look: 'deskmic', style: 'capsule', w: 125, d: 120, h: 290, place: 'desk', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  dmicS: { name: '데스크 마이크 (사각형)', en: 'Desk USB mic (square)', shape: 'box', look: 'deskmic', style: 'square', w: 100, d: 100, h: 213, place: 'desk', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a flat-fronted slab mic: framed grille, level meter, touch mute
  dmicG: { name: '데스크 마이크 (구즈넥)', en: 'Desk gooseneck mic', shape: 'box', look: 'deskmic', style: 'goose', w: 102, d: 162, h: 429, place: 'desk', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  micVint: { name: '스탠드 마이크 (빈티지 원형 받침)', en: 'Vintage mic on a round base', shape: 'box', look: 'micstand', style: 'vintage', det: { fmat: 'black' }, w: 235, d: 235, h: 1600, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noCtrl: true, noHand: true }, // a black tube on a heavy round base, a capsule-grille mic on a yoke
  spray: { name: '스프레이', en: 'Spray bottle', shape: 'box', look: 'spray', w: 50, d: 50, h: 175, place: 'hand', face: 'front', ctrl: 160, action: 'press', noCtrl: true }, // a mist spray: a round bottle, a pump head with its nozzle, your image as its label
  briefH: { name: '서류가방 (하드 케이스)', en: 'Attaché case (hard)', shape: 'box', look: 'brief', style: 'hard', w: 450, d: 100, h: 320, place: 'hand', face: 'front', ctrl: 200, action: 'press', noCtrl: true },
  kelly: { name: '사다리꼴 탑핸들 핸드백', en: 'Trapezoid top-handle handbag', shape: 'box', look: 'brief', style: 'kelly', w: 280, d: 140, h: 220, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true, det: { mat: 'leather' } }, // a structured flap bag: a trapezoid body, a flap held by two straps meeting at a turn-lock, one short rolled handle (the classic 28 cm size)
  boxbag: { name: '탑핸들 박스백', en: 'Top-handle box bag', shape: 'box', look: 'brief', style: 'box', w: 240, d: 110, h: 170, place: 'hand', face: 'front', ctrl: 85, action: 'press', noCtrl: true },
  briefS: { name: '서류가방 (가죽)', en: 'Leather briefcase', shape: 'box', look: 'brief', style: 'soft', w: 400, d: 100, h: 290, place: 'hand', face: 'front', ctrl: 200, action: 'press', noCtrl: true },
  shopbag: { name: '쇼핑백', en: 'Shopping bag', shape: 'box', look: 'shopbag', w: 320, d: 120, h: 400, place: 'hand', face: 'front', ctrl: 200, action: 'press' }, // a paper carrier bag with rope handles: your image on its front
  trophy: { name: '트로피', en: 'Trophy', shape: 'box', look: 'trophy', w: 120, d: 80, h: 250, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a cup on a stem and a base: held by the stem, raised on Play
  dbell: { name: '탁상 호출벨 (띵 벨)', en: 'Desk call bell', shape: 'box', look: 'dbell', w: 95, d: 95, h: 70, place: 'table', face: 'top', ctrl: 70, action: 'press', noHand: true }, // pressed on the plunger: ding (a counter, a card game)
  hbell: { name: '핸드벨 (딸랑이 종)', en: 'Handbell', shape: 'box', look: 'hbell', w: 102, d: 102, h: 197, place: 'hand', face: 'front', ctrl: 150, action: 'press', noCtrl: true }, // a brass bell on a wooden handle, shaken to ring
  medal: { name: '메달', en: 'Medal', shape: 'box', look: 'medal', w: 70, d: 5, h: 70, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // on a ribbon round the neck, the disc on the chest
  watchA: { name: '손목시계', en: 'Wristwatch', shape: 'box', look: 'watch', style: 'analog', w: 38, d: 10, h: 38, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a round steel case, a printed dial with hands, on a band
  watchSq: { name: '스마트워치 사각', en: 'Smartwatch, square', shape: 'box', look: 'watch', style: 'square', w: 40, d: 11, h: 46, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // on the wrist: the case on the back of it, the band round it
  watchR: { name: '스마트워치 원형', en: 'Smartwatch, round', shape: 'box', look: 'watch', style: 'round', w: 44, d: 11, h: 44, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cart: { name: '마트 카트', en: 'Shopping cart', shape: 'box', look: 'cart', w: 560, d: 950, h: 1010, place: 'floor', face: 'top', ctrl: 1000, action: 'press', noHand: true }, // a wire basket on castors, pushed with both hands on its bar; the bar's height set to suit
  wagon: { name: '캠핑 웨건', en: 'Folding camp wagon', shape: 'box', look: 'wagon', w: 530, d: 900, h: 600, place: 'floor', face: 'top', ctrl: 900, action: 'press' }, // a fabric tub on a folding frame, four fat wheels, the pull handle stood up at the front (ctrl: its grip)
  boxcart: { name: '폴딩 박스 카트', en: 'Folding box cart', shape: 'box', look: 'boxcart', w: 400, d: 380, h: 420, place: 'floor', face: 'top', ctrl: 950, action: 'press' }, // a ribbed crate on casters, a telescopic handle
  handtruck: { name: '평판 대차', en: 'Platform hand truck', shape: 'box', look: 'handtruck', w: 480, d: 730, h: 150, place: 'floor', face: 'top', ctrl: 900, action: 'press' }, // a deck on casters, a folding U handle (H: the deck)
  mowerG: { name: '잔디깎는 기계 (엔진식)', en: 'Lawn mower, petrol', shape: 'box', look: 'mower', style: 'gas', w: 560, d: 1450, h: 440, place: 'floor', face: 'top', ctrl: 980, action: 'press' }, // a walk-behind rotary mower, 46 cm cut: pushed by the bar at the top of the handle (ctrl: its height), H the engine's top
  mowerE: { name: '잔디깎는 기계 (충전식)', en: 'Lawn mower, cordless', shape: 'box', look: 'mower', style: 'elec', w: 615, d: 1380, h: 505, place: 'floor', face: 'top', ctrl: 960, action: 'press' },
  mowerR: { name: '잔디깎는 기계 (수동 릴)', en: 'Lawn mower, manual reel', shape: 'box', look: 'mower', style: 'reel', w: 460, d: 1250, h: 260, place: 'floor', face: 'top', ctrl: 920, action: 'press' },
  shoptrolley: { name: '장바구니 카트 (바퀴가방)', en: 'Shopping trolley bag', shape: 'box', look: 'shoptrolley', w: 380, d: 300, h: 960, place: 'floor', face: 'top', ctrl: 950, action: 'press', noHand: true }, // a market trolley: a bag on a frame with two wheels, the handle on top
  epiano: { name: '전자피아노', en: 'Digital piano', shape: 'box', look: 'piano', w: 1340, d: 330, h: 740, place: 'floor', face: 'top', ctrl: 740, action: 'press', posture: 'sit' }, // 88 keys on its own stand, three pedals; H: the keys
  pianoG: { name: '그랜드피아노', en: 'Grand piano', shape: 'box', look: 'piano', style: 'grand', w: 1500, d: 1860, h: 1010, place: 'floor', face: 'top', ctrl: 725, action: 'press', posture: 'sit' }, // a medium grand: about 1.5 m wide, 1.86 m long, the keys at 72.5 cm, the lid propped open
  guitarE: { name: '일렉 기타', en: 'Electric guitar', shape: 'box', look: 'guitar', style: 'elec', w: 990, d: 45, h: 330, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // a solid double-cutaway body, 24.75" scale, on a strap
  guitarB: { name: '베이스 기타', en: 'Bass guitar', shape: 'box', look: 'guitar', style: 'bass', w: 1150, d: 45, h: 340, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // a four-string bass, 34" scale
  guitarA: { name: '어쿠스틱 기타', en: 'Acoustic guitar', shape: 'box', look: 'guitar', style: 'acou', w: 1040, d: 105, h: 400, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // a dreadnought, about 10 cm deep at the sides
  flute: { name: '플루트', en: 'Flute', shape: 'box', look: 'flute', w: 670, d: 30, h: 45, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // a concert flute, C foot: 670 mm overall, a 19 mm tube, the keys about 45 mm over its underside with the lip plate
  trumpet: { name: '트럼펫', en: 'Trumpet', shape: 'box', look: 'trumpet', w: 480, d: 125, h: 150, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // a Bb trumpet: about 48 cm long, a 123 mm bell
  sax: { name: '알토 색소폰', en: 'Alto saxophone', shape: 'box', look: 'sax', w: 300, d: 200, h: 680, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // an alto: about 68 cm tall, played on a neck strap
  harp: { name: '하프', en: 'Concert harp', shape: 'box', look: 'harp', w: 520, d: 1000, h: 1850, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, posture: 'sit' }, // a concert pedal harp: about 1.85 m tall, a metre front to back, 47 strings; played seated on its stool
  violin: { name: '바이올린', en: 'Violin', shape: 'box', look: 'violin', w: 595, d: 60, h: 210, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true }, // full size (4/4): body 356 mm, 595 mm overall, about 60 mm deep at the ribs and arching
  cello: { name: '첼로', en: 'Cello', shape: 'box', look: 'cello', w: 1230, d: 165, h: 440, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, posture: 'sit' }, // full size (4/4): about 1.23 m long without the endpin, 440 mm across the lower bout, about 165 mm deep over the arching; played seated on its chair
  drums: { name: '드럼 세트', en: 'Drum kit', shape: 'box', look: 'drums', w: 1700, d: 1400, h: 1300, place: 'floor', face: 'top', ctrl: 730, action: 'press', posture: 'sit', noCtrl: true }, // a five-piece kit with its throne: 22" kick, 14" snare, 10"/12" toms, 16" floor tom, hi-hat, crash, ride
  timp: { name: '팀파니', en: 'Timpani', shape: 'box', look: 'timp', w: 800, d: 900, h: 850, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true }, // a 26" pedal timpano, played standing with felt mallets
  timpP: { name: '팀파니 2대', en: 'Pair of timpani', shape: 'box', look: 'timpp', w: 1720, d: 1000, h: 850, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true }, // the usual pair, 29" on the left and 26" on the right
  mstand: { name: '악보대', en: 'Music stand', shape: 'box', look: 'mstand', w: 508, d: 560, h: 1200, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // an orchestra stand: a 50 cm desk, set 74 to 127 cm high
  djctrl: { name: 'DJ 컨트롤러', en: 'DJ controller', shape: 'box', look: 'djctrl', w: 540, d: 300, h: 58, place: 'table', face: 'top', ctrl: 58, action: 'press' }, // two jog wheels, the mixer between, pads under each
  padctrl: { name: '작곡용 패드', en: 'Pad controller', shape: 'box', look: 'padctrl', w: 240, d: 240, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' }, // 4 x 4 lit pads, knobs at the top
  retropc: { name: '레트로 컴퓨터', en: 'Retro computer', shape: 'box', look: 'retropc', w: 440, d: 620, h: 560, place: 'table', face: 'top', ctrl: 45, action: 'press', posture: 'sit' }, // a beige 90s desktop: the case flat, a CRT on it, the keyboard in front
  retropcD: { name: '레트로 컴퓨터 (반구형)', en: 'Retro computer, dome', shape: 'box', look: 'retropc', style: 'dome', w: 440, d: 560, h: 440, place: 'table', face: 'top', ctrl: 45, action: 'press', posture: 'sit' }, // an early-2000s all-in-one: a 270 mm half dome, a 15" flat screen on a polished arm, the keyboard in front
  gameboy: { name: '레트로 휴대용 게임기', en: 'Retro handheld console', shape: 'box', look: 'console', style: 'brick', w: 90, d: 32, h: 148, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a grey brick: the screen over a D-pad and two buttons
  gameswitch: { name: '휴대용 게임기 (컨트롤러 분리형)', en: 'Hybrid handheld console', shape: 'box', look: 'console', style: 'hybrid', w: 240, d: 14, h: 102, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a wide screen, a controller on each side
  pos: { name: '포스기', en: 'POS terminal', shape: 'box', look: 'pos', w: 360, d: 300, h: 380, place: 'counter', face: 'front', ctrl: 230, action: 'press' }, // a touch screen on a stand, tilted back; the customer display behind (ctrl: the screen's middle)
  ordertab: { name: '테이블 주문 태블릿', en: 'Table-order tablet', shape: 'box', look: 'ordertab', w: 250, d: 150, h: 335, place: 'table', face: 'front', ctrl: 250, action: 'press', posture: 'sit' }, // a 10-inch tablet on a stand at the table's edge: the diner, seated, taps the menu (ctrl: the screen's middle)
  ordertab8: { name: '테이블 주문 태블릿 (8인치)', en: 'Table-order tablet, 8"', shape: 'box', look: 'ordertab', w: 215, d: 150, h: 310, place: 'table', face: 'front', ctrl: 235, action: 'press', posture: 'sit' },
  pager: { name: '진동벨', en: 'Restaurant pager', shape: 'box', look: 'pager', w: 80, d: 80, h: 22, place: 'table', face: 'top', ctrl: 22, action: 'press', posture: 'sit' }, // the buzzer handed over with the order: Play buzzes it, the hand comes to stop it
  cardterm: { name: '카드 단말기 (버튼형)', en: 'Card terminal, keypad', shape: 'box', look: 'cardterm', w: 85, d: 185, h: 62, place: 'counter', face: 'top', ctrl: 50, action: 'press' }, // lying down: a small screen, a keypad and the colored keys, the chip slot across its nose (Ingenico Desk style)
  cardtermF: { name: '카드 단말기 (큰 화면 눕힌형)', en: 'Card terminal, screen laid back', shape: 'box', look: 'cardterm', w: 190, d: 170, h: 115, place: 'counter', face: 'top', ctrl: 85, action: 'press' }, // a big touch screen laid back on a wedge, the card slot in its front
  cardtermU: { name: '카드 단말기 (큰 화면 세운형)', en: 'Card terminal, upright screen', shape: 'box', look: 'cardterm', w: 150, d: 140, h: 225, place: 'counter', face: 'front', ctrl: 120, action: 'press' }, // the screen stood up portrait on a foot, the card slot at its foot
  servebot: { name: '서빙로봇', en: 'Serving robot', shape: 'box', look: 'servebot', w: 500, d: 520, h: 1300, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noHand: true }, // trays in tiers between two pillars, a screen up top: the dish taken off the top tray
  dishwasher: { name: '식기세척기 빌트인', en: 'Built-in dishwasher', shape: 'box', look: 'dishwasher', w: 598, d: 570, h: 815, place: 'floor', face: 'front', ctrl: 805, action: 'press', noHand: true }, // under the worktop: a door that drops open on Play, two racks inside
  dishwasherT: { name: '식기세척기 탁상형', en: 'Countertop dishwasher', shape: 'box', look: 'dishwasher', w: 550, d: 500, h: 440, place: 'counter', face: 'front', ctrl: 428, action: 'press', noHand: true }, // on the worktop (6 place settings): a cabinet of its own, a glass-windowed door that drops open on Play
  bdry: { name: '바디 드라이어 (경사 콘솔)', en: 'Body dryer, sloped console', shape: 'box', look: 'bdry', style: 'hump', w: 398, d: 508, h: 177, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // stood on after the shower: warm air up from the slots round the feet
  bdryO: { name: '바디 드라이어 (타원 콘솔)', en: 'Body dryer, oval console', shape: 'box', look: 'bdry', style: 'oval', w: 420, d: 515, h: 165, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  pstation: { name: '대용량 파워뱅크 (파워 스테이션)', en: 'Portable power station', shape: 'box', look: 'pstation', w: 330, d: 230, h: 270, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // the big battery used on shoots and campsites: outlets on the front, a handle over the top
  travU: { name: '여행용 멀티 어댑터', en: 'Universal travel adapter', shape: 'box', look: 'travadp', style: 'uni', w: 65, d: 61, h: 68, place: 'table', posture: 'sit', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  plugKR: { name: '돼지코 어댑터 (220V→110V)', en: 'Plug adapter (round to flat pins)', shape: 'box', look: 'travadp', style: 'kr', w: 38, d: 28, h: 26, place: 'table', posture: 'sit', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  plugEU: { name: '유럽형 변환 어댑터', en: 'Schuko plug adapter', shape: 'box', look: 'travadp', style: 'eu', w: 58, d: 45, h: 58, place: 'table', posture: 'sit', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  usbhub5: { name: 'USB-C 허브 (5포트)', en: 'USB-C hub (5 ports)', shape: 'box', look: 'usbhub', style: 'slim', w: 122, d: 28, h: 12, place: 'table', posture: 'sit', face: 'top', ctrl: 0, action: 'press', noCtrl: true },
  usbhub8: { name: 'USB-C 허브 (8포트)', en: 'USB-C hub (8 ports)', shape: 'box', look: 'usbhub', style: 'big', w: 230, d: 45, h: 15, place: 'table', posture: 'sit', face: 'top', ctrl: 0, action: 'press', noCtrl: true },
  powerstrip: { name: '멀티탭 (4구)', en: 'Power strip, 4 sockets', shape: 'box', look: 'powerstrip', w: 300, n: 4, d: 52, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' }, // four sockets in a row, a lit main switch, its cord
  ps2: { name: '멀티탭 (2구)', en: 'Power strip, 2 sockets', shape: 'box', look: 'powerstrip', w: 190, n: 2, d: 52, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' },
  ps3: { name: '멀티탭 (3구)', en: 'Power strip, 3 sockets', shape: 'box', look: 'powerstrip', w: 245, n: 3, d: 52, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' },
  ps5: { name: '멀티탭 (5구)', en: 'Power strip, 5 sockets', shape: 'box', look: 'powerstrip', w: 355, n: 5, d: 52, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' },
  ps6: { name: '멀티탭 (6구)', en: 'Power strip, 6 sockets', shape: 'box', look: 'powerstrip', w: 410, n: 6, d: 52, h: 38, place: 'table', face: 'top', ctrl: 38, action: 'press' },
  psCube: { name: '멀티탭 (큐브형)', en: 'Power cube', shape: 'box', look: 'pstrip2', style: 'cube', w: 70, d: 70, h: 70, place: 'table', face: 'front', ctrl: 35, action: 'press' }, // sockets on three faces, two USB-C under the cord
  psTower: { name: '멀티탭 (타워형)', en: 'Power tower', shape: 'box', look: 'pstrip2', style: 'tower', w: 150, d: 102, h: 198, place: 'table', face: 'front', ctrl: 240, action: 'press' }, // 11 sockets up four faces, USB under the front pair
  psReel: { name: '멀티탭 (원형 릴)', en: 'Cord reel', shape: 'box', look: 'pstrip2', style: 'reel', w: 235, d: 235, h: 88, place: 'table', face: 'top', ctrl: 75, action: 'press' }, // a round cord reel lying flat, three sockets and a USB pod on its face
  powerstripF: { name: '멀티탭 (평면형)', en: 'Power strip, upright', shape: 'box', look: 'powerstrip', style: 'front', w: 330, d: 38, h: 52, place: 'table', face: 'front', ctrl: 26, action: 'press' }, // the sockets face the person
  ladderS: { name: '발받침 사다리 (2단)', en: 'Step stool, 2 steps', shape: 'box', look: 'ladder', style: 'S', w: 420, d: 480, h: 450, place: 'floor', face: 'top', ctrl: 450, action: 'press', noCtrl: true }, // for things on a high shelf: a step and a top to stand on
  ladderM: { name: '사다리 (4단)', en: 'Step ladder, 4 steps', shape: 'box', look: 'ladder', style: 'M', w: 460, d: 760, h: 1100, place: 'floor', face: 'top', ctrl: 1100, action: 'press', noCtrl: true },
  ladderL: { name: '사다리 (7단)', en: 'Step ladder, 7 steps', shape: 'box', look: 'ladder', style: 'L', w: 540, d: 1250, h: 1950, place: 'floor', face: 'top', ctrl: 1950, action: 'press', noCtrl: true },
  outlet: { name: '벽 콘센트', en: 'Wall socket outlet', shape: 'box', look: 'outlet', w: 70, d: 12, h: 120, place: 'wall', face: 'front', ctrl: 60, action: 'press', mid: 430 }, // a two-gang socket low on the wall, its middle at 43 cm, inside a seated reach; the socket face follows the country
  lightswitch: { name: '조명 스위치', en: 'Light switch', shape: 'box', look: 'lightswitch', w: 70, d: 12, h: 120, place: 'wall', face: 'front', ctrl: 60, action: 'press', mid: 1200 }, // a two-gang rocker switch on the wall, its middle at 120 cm
  pinmic: { name: '핀마이크 (바디팩)', en: 'Lavalier mic with bodypack', shape: 'box', look: 'pinmic', style: 'wired', w: 62, d: 22, h: 85, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a tiny mic clipped at the collar, its cable to the transmitter pack on the waistband at the back
  clipmic: { name: '무선 클립 마이크', en: 'Wireless clip-on mic', shape: 'box', look: 'pinmic', style: 'clip', w: 30, d: 16, h: 45, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a small transmitter with its mic and a furry windshield, clipped on the chest
  boneph: { name: '골전도 이어폰', en: 'Bone-conduction headphones', shape: 'box', look: 'boneph', w: 150, d: 130, h: 60, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // pads on the cheekbones in front of the ears, hooks over them, a band round the nape
  earhook: { name: '귀걸이형 이어폰', en: 'Ear-hook earphones', shape: 'box', look: 'earhook', w: 30, d: 25, h: 50, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a bud in the ear, a hook over it
  earpiece: { name: '수신용 이어피스 (무전기용)', en: 'Receive-only earpiece (for a radio)', shape: 'box', look: 'earpiece', w: 16, d: 18, h: 25, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a clear acoustic-tube earpiece: listen only, no mic
  walkie: { name: '무전기', en: 'Two-way radio', shape: 'box', look: 'walkie', w: 58, d: 38, h: 200, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a handheld UHF radio: about 58 x 38 x 125 mm body, a rubber antenna on top (200 mm overall); the push-to-talk key on its left side
  earbud: { name: '줄이어폰', en: 'Wired earbuds', shape: 'box', look: 'earbud', w: 18, d: 18, h: 22, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // the old kind: buds on cords to a plug
  headset: { name: '이어마이크 (가수용)', en: 'Ear-set mic (stage)', shape: 'box', look: 'headset', w: 160, d: 180, h: 70, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a thin band round the back of the head over both ears, a boom to the corner of the mouth
  racket: { name: '테니스 라켓', en: 'Tennis racket', shape: 'box', look: 'racket', style: 'tennis', w: 270, d: 25, h: 685, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // held at the grip; Play swings it
  bugzap: { name: '전기 모기채', en: 'Electric fly swatter', shape: 'box', look: 'racket', style: 'bug', w: 200, d: 25, h: 460, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a fine wire grid; Play swings it
  crate: { name: '우유 박스', en: 'Milk crate', shape: 'box', look: 'crate', w: 370, d: 370, h: 290, place: 'floor', face: 'top', ctrl: 290, action: 'press', noCtrl: true }, // stood on, now and then
  phonebooth: { name: '공중전화 부스', en: 'Phone booth', shape: 'box', look: 'phonebooth', w: 900, d: 900, h: 2250, place: 'floor', face: 'front', ctrl: 1050, action: 'press' }, // the payphone on the back wall, its keypad at ctrl
  evcharger: { name: '전기차 충전기', en: 'EV charger', shape: 'box', look: 'evcharger', w: 320, d: 220, h: 1550, place: 'floor', face: 'front', ctrl: 1130, action: 'press' }, // its screen at ctrl
  fuelpump: { name: '주유기', en: 'Fuel dispenser', shape: 'box', look: 'fuelpump', w: 1000, d: 450, h: 1950, place: 'floor', face: 'front', ctrl: 1050, action: 'press' }, // the nozzles at ctrl
  podium: { name: '강연대 (단상)', en: 'Lectern', shape: 'box', look: 'podium', w: 600, d: 480, h: 1150, place: 'floor', face: 'top', ctrl: 1150, action: 'press', noCtrl: true }, // the top slopes to the speaker; a gooseneck mic as an option
  pingpong: { name: '탁구대', en: 'Ping-pong table', shape: 'box', look: 'pingpong', w: 1525, d: 2740, h: 760, place: 'floor', face: 'top', ctrl: 760, action: 'press', noCtrl: true },
  pool1: { name: '수영장 레인 (25m)', en: 'Pool lane, 25 m', shape: 'box', look: 'pool', style: 'one', w: 3600, d: 25600, h: 1800, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  pool6: { name: '수영장 6레인 (25m)', en: 'Pool, 6 lanes 25 m', shape: 'box', look: 'pool', style: 'six', w: 16100, d: 25600, h: 1800, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  tennis: { name: '테니스 코트', en: 'Tennis court', shape: 'box', look: 'tennis', w: 10970, d: 23770, h: 1070, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true }, // doubles lines; H the net at the posts
  hoop: { name: '농구 골대', en: 'Basketball hoop', shape: 'box', look: 'hoop', w: 1800, d: 2300, h: 3950, place: 'floor', face: 'top', ctrl: 3050, action: 'press', noCtrl: true }, // the rim at 3.05 m
  goal: { name: '축구 골대', en: 'Football goal', shape: 'box', look: 'goal', w: 7320, d: 2000, h: 2440, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true },
  kick: { name: '전동킥보드 (공유형)', en: 'E-scooter (shared)', shape: 'box', look: 'kick', w: 520, d: 1150, h: 1180, place: 'floor', face: 'top', ctrl: 1180, action: 'press', noHand: true }, // a rental kick scooter: stood on the deck, both hands on the bar; H the bar
  stepmill: { name: '천국의 계단 (스텝밀)', en: 'Stair climber', shape: 'box', look: 'stepmill', w: 850, d: 1500, h: 1900, place: 'floor', face: 'top', ctrl: 1780, action: 'press' },
  hoverboard: { name: '호버보드', en: 'Hoverboard', shape: 'box', look: 'hover', w: 585, d: 185, h: 180, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  treadmill: { name: '러닝머신', en: 'Treadmill', shape: 'box', look: 'treadmill', w: 800, d: 1850, h: 1400, place: 'floor', face: 'top', ctrl: 1300, action: 'press' }, // a home treadmill about 800×1850×1400, the deck 200 mm up, the belt about 520 wide; stood on mid-belt, the start key on the console
  stairs: { name: '계단 (반층)', en: 'Stairs, half storey', shape: 'box', look: 'stairs', w: 1000, d: 3140, h: 1485, place: 'floor', face: 'top', ctrl: 1485, action: 'press', noCtrl: true }, // 9 risers of 165 to a 900 landing (treads 280): half of a 3 m storey
  ski: { name: '스키', en: 'Skis', shape: 'box', look: 'ski', w: 320, d: 1650, h: 45, place: 'floor', face: 'top', ctrl: 45, action: 'press', noCtrl: true }, // a 165 cm pair, stood on
  skateboard: { name: '스케이트보드', en: 'Skateboard', shape: 'box', look: 'skateboard', w: 800, d: 210, h: 110, place: 'floor', face: 'top', ctrl: 110, action: 'press', noCtrl: true }, // ridden: the person stands on it
  lightstick: { name: '응원봉', en: 'Light stick', shape: 'box', look: 'lightstick', w: 95, d: 95, h: 250, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a globe on a handle: lights up when used
  banner: { name: '배너', en: 'Banner stand', shape: 'box', look: 'banner', w: 600, d: 400, h: 1800, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // your image on a tall stand
  wmirR: { name: '벽거울 (사각)', en: 'Wall mirror, rectangle', shape: 'box', look: 'wmirror', w: 600, d: 25, h: 900, place: 'wall', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true, mid: 1340, det: { form: 'rect' } }, // half length, its middle about eye height
  wmirA: { name: '벽거울 (아치)', en: 'Wall mirror, arch', shape: 'box', look: 'wmirror', w: 600, d: 25, h: 1000, place: 'wall', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true, mid: 1390, det: { form: 'arch' } },
  wmirO: { name: '벽거울 (타원)', en: 'Wall mirror, oval', shape: 'box', look: 'wmirror', w: 550, d: 25, h: 850, place: 'wall', face: 'front', ctrl: 425, action: 'press', noCtrl: true, noHand: true, mid: 1315, det: { form: 'oval' } },
  wmirC: { name: '벽거울 (원형)', en: 'Wall mirror, round', shape: 'box', look: 'wmirror', w: 700, d: 25, h: 700, place: 'wall', face: 'front', ctrl: 350, action: 'press', noCtrl: true, noHand: true, mid: 1240, det: { form: 'circle' } },
  wmirF: { name: '벽거울 (프레임리스)', en: 'Wall mirror, frameless', shape: 'box', look: 'wmirror', w: 600, d: 20, h: 900, place: 'wall', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true, mid: 1340, det: { form: 'round', wmf: 'none' } },
  fmirror: { name: '전신거울', en: 'Full-length mirror', shape: 'box', look: 'fmirror', w: 500, d: 460, h: 1600, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a standing mirror, tilted as set: the person sees themself in it
  kiosk: { name: '키오스크', en: 'Self-order kiosk', shape: 'box', look: 'kiosk', w: 339, d: 300, h: 1500, place: 'floor', face: 'front', ctrl: 1140, action: 'press', noHand: true }, // a portrait touch screen tilted back over a payment unit (card reader, QR scanner, receipt), on a column and base or set on a counter
  signstand: { name: '안내판 스탠드', en: 'Sign stand', shape: 'box', look: 'signstand', w: 337, d: 320, h: 1300, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a poster in a black snap frame on a pole, your image in it
  aboard: { name: '입간판', en: 'A-board', shape: 'box', look: 'aboard', w: 600, d: 550, h: 1000, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true }, // an A-frame sign, your image on its face
  bookShin: { name: '책 신국판', en: 'Book 152×225', shape: 'box', look: 'book', w: 152, d: 22, h: 225, place: 'hand', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true }, // the common Korean trade book; held up to read
  book: { name: '책 A5', en: 'Book A5', shape: 'box', look: 'book', w: 148, d: 22, h: 210, place: 'hand', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true }, // stood up: cover, spine and the block of pages
  bookA6: { name: '책 A6', en: 'Book A6', shape: 'box', look: 'book', w: 105, d: 16, h: 148, place: 'hand', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true },
  bookB5: { name: '책 B5', en: 'Book B5', shape: 'box', look: 'book', w: 188, d: 18, h: 257, place: 'hand', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true }, // workbooks, magazines, comics
  bookA4: { name: '책 A4', en: 'Book A4', shape: 'box', look: 'book', w: 210, d: 16, h: 297, place: 'hand', face: 'front', ctrl: 100, action: 'press', prop: true, noCtrl: true }, // textbooks, manuals, picture books
  sphere: { name: '구', en: 'Sphere', shape: 'sphere', w: 100, d: 100, h: 100, place: 'plinth', face: 'front', ctrl: 50, action: 'press', prop: true, noCtrl: true },
  cone: { name: '원뿔', en: 'Cone', shape: 'cone', w: 100, d: 100, h: 100, place: 'plinth', face: 'front', ctrl: 75, action: 'press', prop: true, noCtrl: true },
  bed: { name: '침대', en: 'Bed', shape: 'box', look: 'bed', w: 1160, d: 2120, h: 1000, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true }, // single to king, with or without a headboard, or the mattress on its own
  tshirt: { name: '티셔츠', en: 'T-shirt', shape: 'box', look: 'tshirt', w: 762, d: 60, h: 800, place: 'wall', face: 'front', ctrl: 1450, action: 'press', noCtrl: true, noHand: true }, // on a hanger, hung on a wall hook: sizes S–XXL, regular to oversized
  ring: { name: '반지', en: 'Ring', shape: 'ring', w: 3, d: 1.6, h: 5.2, size: 11, place: 'hand', face: 'front', ctrl: 0, action: 'press' }, // band width, band thickness, stone (mm); worn on the ring finger
  desk: FURN({ name: '컴퓨터 책상', en: 'Computer desk', shape: 'desk', style: 'desk', w: 1200, d: 600, h: 740, posture: 'sit' }),
  standing: FURN({ name: '스탠딩 책상', en: 'Standing desk', shape: 'desk', style: 'standing', w: 1200, d: 700, h: 1000, posture: 'stand' }), // electric legs, 62–127 cm
  banquet: FURN({ name: '회전 원탁 (6인)', en: 'Lazy-susan round table, 6', shape: 'desk', style: 'dining', w: 1500, d: 1500, h: 750, posture: 'sit' }),
  banquetL: FURN({ name: '회전 원탁 (10인)', en: 'Lazy-susan round table, 10', shape: 'desk', style: 'dining', w: 1800, d: 1800, h: 750, posture: 'sit' }),
  sushi: FURN({ name: '회전초밥 카운터', en: 'Conveyor sushi counter', shape: 'desk', style: 'dining', w: 2400, d: 900, h: 750, posture: 'sit' }),
  dining: FURN({ name: '식탁', en: 'Dining table', shape: 'desk', style: 'dining', w: 1400, d: 800, h: 740, posture: 'sit' }),
  coffeeR: FURN({ name: '원형 거실 테이블 (다리형)', en: 'Round coffee table (legs)', shape: 'desk', style: 'coffee', w: 800, d: 800, h: 350, posture: 'sit' }),
  cafeLR: FURN({ name: '낮은 카페 테이블 (원형)', en: 'Low cafe table (round)', shape: 'desk', style: 'coffee', w: 500, d: 500, h: 450, posture: 'sit' }), // a low round table at a cafe bench: a pedestal on a round foot
  cafeLS: FURN({ name: '낮은 카페 테이블 (사각 블록)', en: 'Low cafe table (square block)', shape: 'desk', style: 'coffee', w: 450, d: 450, h: 420, posture: 'sit' }), // a squared block open front and back, as cast in concrete
  cafeLW: FURN({ name: '낮은 카페 테이블 (와이어)', en: 'Low cafe table (wire frame)', shape: 'desk', style: 'coffee', w: 760, d: 555, h: 410, posture: 'sit' }), // a slab on a thin bent-wire frame, as on a terrace
  coffeeD: FURN({ name: '원형 거실 테이블 (드럼형)', en: 'Round coffee table (drum)', shape: 'desk', style: 'coffee', w: 900, d: 900, h: 330, posture: 'sit' }),
  cafeR: FURN({ name: '카페 테이블 (원형)', en: 'Cafe table (round)', shape: 'desk', style: 'dining', w: 600, d: 600, h: 720, posture: 'sit' }),
  cafeS: FURN({ name: '카페 테이블 (사각)', en: 'Cafe table (square)', shape: 'desk', style: 'dining', w: 600, d: 600, h: 730, posture: 'sit' }),
  cafeB: FURN({ name: '카페 테이블 (비스트로)', en: 'Cafe table (bistro)', shape: 'desk', style: 'dining', w: 500, d: 500, h: 720, posture: 'sit' }),
  proftS: FURN({ name: '프로파일 작업대 (소형)', en: 'Profile workbench (small)', shape: 'desk', style: 'dining', w: 1000, d: 500, h: 755, posture: 'sit' }), // an aluminium-profile bench
  proftM: FURN({ name: '프로파일 작업대', en: 'Profile workbench', shape: 'desk', style: 'dining', w: 1500, d: 750, h: 770, posture: 'sit' }),
  proftL: FURN({ name: '프로파일 작업대 (대형)', en: 'Profile workbench (large)', shape: 'desk', style: 'dining', w: 1500, d: 1000, h: 770, posture: 'sit' }),
  living: FURN({ name: '거실 테이블', en: 'Coffee table', shape: 'desk', style: 'coffee', w: 1100, d: 550, h: 420, posture: 'sit' }), // lift-up top
  bar: FURN({ name: '바 테이블', en: 'Bar table', shape: 'desk', style: 'bar', w: 1200, d: 600, h: 1050, posture: 'sit' }),
  basin: FURN({ name: '세면대', en: 'Washbasin', shape: 'desk', style: 'sink', look: 'basin', w: 600, d: 480, h: 830, posture: 'stand' }), // a wall-hung basin: a sink's use (water, washing hands) and checks, room for the knees under it
  basinQ: FURN({ name: '세면대 (사각 탑볼)', en: 'Washbasin, square bowl', shape: 'desk', style: 'sink', look: 'basin', w: 900, d: 480, h: 850, det: { vw: 380, vh: 140 }, posture: 'stand' }), // a square bowl standing on a wooden counter, its tap on its own ledge; w × d is the counter, h the bowl's rim
  basinO: FURN({ name: '세면대 (타원 탑볼)', en: 'Washbasin, oval bowl', shape: 'desk', style: 'sink', look: 'basin', w: 1000, d: 480, h: 850, det: { vw: 525, vh: 110 }, posture: 'stand' }), // an oval bowl, a tall tap standing behind it
  basinR: FURN({ name: '세면대 (원형 탑볼)', en: 'Washbasin, round bowl', shape: 'desk', style: 'sink', look: 'basin', w: 900, d: 480, h: 850, det: { vw: 360, vh: 120 }, posture: 'stand' }), // a round bowl, its tap on the wall
  basinH: FURN({ name: '세면대 (반원 벽걸이)', en: 'Washbasin, half round', shape: 'desk', style: 'sink', look: 'basin', w: 550, d: 435, h: 830, posture: 'stand' }),
  basinP: FURN({ name: '세면대 (긴 다리)', en: 'Washbasin, full pedestal', shape: 'desk', style: 'sink', look: 'basin', w: 650, d: 480, h: 745, posture: 'stand' }),
  basinT: FURN({ name: '세면대 (일체형 벽걸이)', en: 'Washbasin, one piece', shape: 'desk', style: 'sink', look: 'basin', w: 500, d: 380, h: 830, posture: 'stand' }), // the bowl and its shroud in one, narrowing downward
  basinV: FURN({ name: '세면대 (심리스 하부장)', en: 'Washbasin, seamless vanity', shape: 'desk', style: 'sink', look: 'basin', w: 1200, d: 550, h: 850, posture: 'stand' }), // a solid-surface top flowing into its bowl, on a floating cabinet
  sink: FURN({ name: '싱크대', en: 'Kitchen sink', shape: 'desk', style: 'sink', w: 1000, d: 600, h: 850, posture: 'stand' }),
  wardrobe: FURN({ name: '옷장', en: 'Wardrobe', shape: 'desk', style: 'wardrobe', w: 900, d: 600, h: 2000, posture: 'stand' }), // two doors, a hanging rail inside
  drawer: FURN({ name: '서랍장', en: 'Chest of drawers', shape: 'desk', style: 'drawer', w: 800, d: 450, h: 1000, posture: 'stand' }),
  armchair: FURN({ name: '1인 소파', en: 'Armchair', shape: 'chair', style: 'armchair', w: 850, d: 560, h: 420 }),
  sofa2: FURN({ name: '2인 소파', en: '2-seat sofa', shape: 'chair', style: 'sofa', w: 1500, d: 570, h: 420 }),
  sofa: FURN({ name: '3인 소파', en: '3-seat sofa', shape: 'chair', style: 'sofa', w: 2000, d: 580, h: 420 }),
  sofa4: FURN({ name: '4인 소파', en: '4-seat sofa', shape: 'chair', style: 'sofa', w: 2600, d: 600, h: 420 }),
  beanbag: FURN({ name: '빈백', en: 'Beanbag', shape: 'chair', style: 'beanbag', w: 900, d: 900, h: 220 }), // H = how high you sit once it gives way
  chair: FURN({ name: '의자', en: 'Chair', shape: 'chair', style: 'chair', w: 460, d: 420, h: 440 }),
  pew: FURN({ name: '교회 의자 (장의자)', en: 'Church pew', shape: 'chair', style: 'bench', w: 2400, d: 600, h: 440, det: { bkind: 'pew' } }), // a long pew: a typical 2.4 m length, seat about 44 cm
  busseat: { name: '버스 의자', en: 'Bus seats', shape: 'box', look: 'busseat', w: 880, d: 450, h: 1000, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true }, // a pair of moulded seats, the grab handle on their backs, a pole with the stop button
  pbooth: { name: '셀프 사진부스', en: 'Self photo booth', shape: 'box', look: 'pbooth', w: 1600, d: 1500, h: 2200, place: 'floor', face: 'front', ctrl: 1150, action: 'press' }, // a curtained booth, camera with ring light inside, payment panel outside
  tactL: { name: '점자블록 (선형 · 유도)', en: 'Tactile paving, guiding bars', shape: 'box', look: 'tact', style: 'line', w: 1200, d: 1200, h: 15, place: 'floor', face: 'top', ctrl: 15, action: 'press', noCtrl: true, noHand: true }, // 300 mm tiles; yellow is picked from the colors
  tactP: { name: '점자블록 (보행 유도로)', en: 'Tactile paving, walking path', shape: 'box', look: 'tact', style: 'line', w: 300, d: 6000, h: 15, place: 'floor', face: 'top', ctrl: 15, action: 'press', noCtrl: true, noHand: true }, // one tile wide, laid ahead along the way
  tactD: { name: '점자블록 (점형 · 경고)', en: 'Tactile paving, warning dots', shape: 'box', look: 'tact', style: 'dot', w: 1200, d: 1200, h: 15, place: 'floor', face: 'top', ctrl: 15, action: 'press', noCtrl: true, noHand: true },
  slk: { name: '휠체어 리프트 (계단형)', en: 'Wheelchair stair lift, inclined', shape: 'box', look: 'slk', w: 2600, d: 4600, h: 900, place: 'floor', face: 'front', ctrl: 1000, action: 'press', persona: 'wheel', noHand: true },
  vlift: { name: '휠체어 리프트 (수직형)', en: 'Wheelchair platform lift, vertical', shape: 'box', look: 'vlift', w: 2600, d: 3400, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', persona: 'wheel', noHand: true }, // a 1.0 x 1.45 m platform rising 1 m to the landing beside a short flight // a platform riding a rail up a short flight to an entrance; Play rides it up
  scartA: { name: '서비스 카트 (기내용)', en: 'Service trolley, airline', shape: 'box', look: 'scart', w: 302, d: 810, h: 1030, place: 'floor', face: 'front', ctrl: 990, action: 'press', noHand: true }, // a full-size galley trolley, pushed by the grip across its end
  scartH: { name: '호텔 트롤리 (3단)', en: 'Hotel trolley, 3 tiers', shape: 'box', look: 'scart', style: 'hotel', w: 480, d: 850, h: 930, place: 'floor', face: 'front', ctrl: 930, action: 'press', noHand: true }, // a gold tube frame, three wood shelves (the lower two railed), a raised push handle at one end, castors (one braked)
  scartT: { name: '티 트롤리 (큰 바퀴)', en: 'Tea trolley, big wheels', shape: 'box', look: 'scart', style: 'tea', w: 500, d: 800, h: 820, place: 'floor', face: 'front', ctrl: 820, action: 'press', noHand: true }, // two oval trays with spindle galleries, two big spoked wheels at the far end, castors under the handle
  scartB: { name: '호텔 짐 카트 (벨맨)', en: 'Hotel luggage cart (bellman)', shape: 'box', look: 'scart', style: 'bell', w: 610, d: 1090, h: 1980, place: 'floor', face: 'front', ctrl: 1020, action: 'press', noHand: true }, // a birdcage luggage cart: carpeted deck in a bumper on four castors, two arches leaning in to a crown with a ball, a garment bar under it; pushed by the near arch legs
  fenceC: { name: '이동식 바리케이드 펜스', en: 'Crowd-control barrier', shape: 'box', look: 'fence', style: 'crowd', w: 2300, d: 460, h: 1100, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noCtrl: true }, // a typical 2 m galvanised barrier on flat feet
  ropepost: { name: '로프형 차단봉', en: 'Rope stanchions', shape: 'box', look: 'ropepost', w: 1860, d: 356, h: 991, place: 'floor', face: 'front', ctrl: 990, action: 'press', noCtrl: true, noHand: true }, // two posts and the 6 ft velvet rope between them
  beltpost: { name: '벨트형 차단봉', en: 'Belt barrier posts', shape: 'box', look: 'beltpost', w: 2356, d: 356, h: 1016, place: 'floor', face: 'front', ctrl: 1010, action: 'press', noCtrl: true, noHand: true },
  fenceG: { name: '보행자 방호 울타리', en: 'Pedestrian guard rail', shape: 'box', look: 'fence', style: 'guard', w: 3600, d: 200, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true },
  fenceM: { name: '용접 메쉬 펜스', en: 'Welded mesh fence', shape: 'box', look: 'fence', style: 'mesh', w: 2500, d: 100, h: 1200, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true },
  fenceE: { name: '메탈 펜스 (1단)', en: 'Expanded metal fence', shape: 'box', look: 'fence', style: 'exp', w: 3000, d: 300, h: 1800, place: 'floor', face: 'front', ctrl: 1800, action: 'press', noCtrl: true },
  fenceE2: { name: '메탈 펜스 (2단)', en: 'Expanded metal fence, 2 tiers', shape: 'box', look: 'fence', style: 'exp2', w: 3000, d: 300, h: 3600, place: 'floor', face: 'front', ctrl: 1800, action: 'press', noCtrl: true },
  rmirS: { name: '도로 반사경 Ø600 (골목)', en: 'Road mirror, 600 (alley)', shape: 'box', look: 'rmir', w: 600, d: 350, h: 2700, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // common sizes 600 / 800 / 1000 mm, the mirror's foot about 2 m up
  rmirL: { name: '도로 반사경 Ø1000 (큰길)', en: 'Road mirror, 1000', shape: 'box', look: 'rmir', w: 1000, d: 450, h: 3200, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  rmir: { name: '도로 반사경 Ø800', en: 'Road traffic mirror, 800', shape: 'box', look: 'rmir', w: 800, d: 400, h: 3000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // an 80 cm convex mirror up on its pole
  pbayS: { name: '주차구획 (일반형)', en: 'Parking bay, standard', shape: 'box', look: 'pbay', w: 2500, d: 5000, h: 10, place: 'floor', face: 'top', ctrl: 10, action: 'press', noCtrl: true, noHand: true }, // Korean bay sizes: standard 2.5 x 5.0 m, extended 2.6 x 5.2 m, accessible 3.3 x 5.0 m
  pbayW: { name: '주차구획 (확장형)', en: 'Parking bay, extended', shape: 'box', look: 'pbay', w: 2600, d: 5200, h: 10, place: 'floor', face: 'top', ctrl: 10, action: 'press', noCtrl: true, noHand: true },
  pbayA: { name: '주차구획 (장애인 전용)', en: 'Parking bay, accessible', shape: 'box', look: 'pbay', style: 'acc', w: 3300, d: 5000, h: 10, place: 'floor', face: 'top', ctrl: 10, action: 'press', noCtrl: true, noHand: true },
  manhole: { name: '맨홀 뚜껑', en: 'Manhole cover', shape: 'box', look: 'cover', w: 700, d: 700, h: 30, place: 'floor', face: 'top', ctrl: 30, action: 'press', noCtrl: true, noHand: true },
  drain: { name: '하수구 덮개 (그레이팅)', en: 'Drain grate', shape: 'box', look: 'cover', style: 'drain', w: 400, d: 600, h: 30, place: 'floor', face: 'top', ctrl: 30, action: 'press', noCtrl: true, noHand: true },
  rsignR: { name: '도로 표지판 (원형 · 규제)', en: 'Road sign, round', shape: 'box', look: 'rsign', style: 'round', w: 600, d: 100, h: 2700, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  rsignT: { name: '도로 표지판 (삼각형 · 주의)', en: 'Road sign, warning', shape: 'box', look: 'rsign', style: 'tri', w: 900, d: 100, h: 2700, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  rsignS: { name: '도로 표지판 (역삼각형 · 정지)', en: 'Road sign, stop', shape: 'box', look: 'rsign', style: 'stop', w: 900, d: 100, h: 2700, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  rsignD: { name: '도로 표지판 (사각형 · 지시)', en: 'Road sign, direction', shape: 'box', look: 'rsign', style: 'sq', w: 600, d: 100, h: 2700, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  bstop: { name: '버스 정류장', en: 'Bus stop shelter', shape: 'box', look: 'bstop', w: 4500, d: 1600, h: 2600, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noCtrl: true, noHand: true },
  sledP: { name: '눈썰매 (플라스틱)', en: 'Snow sled, plastic', shape: 'box', look: 'sled', w: 450, d: 900, h: 250, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  sledW: { name: '눈썰매 (나무)', en: 'Snow sled, wooden', shape: 'box', look: 'sled', style: 'wood', w: 521, d: 1219, h: 165, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  cpencil: { name: '색연필 (틴케이스 12색)', en: 'Color pencils, tin of 12', shape: 'box', look: 'colorset', style: 'pencil', w: 185, d: 105, h: 11, place: 'table', posture: 'sit', face: 'top', ctrl: 20, action: 'press', noCtrl: true, noHand: true },
  crayon: { name: '크레파스 · 크레용 (12색)', en: 'Crayons, box of 12', shape: 'box', look: 'colorset', style: 'crayon', w: 125, d: 22, h: 100, place: 'table', posture: 'sit', face: 'front', ctrl: 100, action: 'press', noCtrl: true, noHand: true },
  pastel: { name: '오일 파스텔 (16색)', en: 'Oil pastels, 16', shape: 'box', look: 'colorset', style: 'pastel', w: 171, d: 84, h: 16, place: 'table', posture: 'sit', face: 'top', ctrl: 20, action: 'press', noCtrl: true, noHand: true },
  ptube: { name: '물감 튜브', en: 'Paint tube', shape: 'box', look: 'ptube', w: 24, d: 24, h: 110, place: 'hand', face: 'front', ctrl: 45, action: 'press', noCtrl: true },
  palS: { name: '팔레트 (사각)', en: 'Palette, square', shape: 'box', look: 'palette', w: 330, d: 240, h: 15, place: 'table', face: 'top', ctrl: 15, action: 'press', noCtrl: true, noHand: true },
  palR: { name: '팔레트 (원형 나무)', en: 'Palette, round wooden', shape: 'box', look: 'palette', style: 'round', w: 400, d: 300, h: 6, place: 'table', face: 'top', ctrl: 6, action: 'press', noCtrl: true, noHand: true },
  brushS: { name: '붓 (작은 둥근붓)', en: 'Brush, small round', shape: 'box', look: 'abrush', style: 'round', w: 8, d: 8, h: 185, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  brushA: { name: '붓 (사선 납작붓)', en: 'Brush, angled flat', shape: 'box', look: 'abrush', style: 'angle', w: 14, d: 9, h: 200, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  brushF: { name: '붓 (일반 납작붓)', en: 'Brush, flat', shape: 'box', look: 'abrush', style: 'flat', w: 16, d: 9, h: 205, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  pcan: { name: '페인트 통 (4L)', en: 'Paint can, 4 L', shape: 'box', look: 'pcan', w: 170, d: 170, h: 190, place: 'table', face: 'front', ctrl: 230, action: 'press', noCtrl: true, noHand: true },
  hpbrush: { name: '페인트 브러시 (50mm)', en: 'Paint brush, 50 mm', shape: 'box', look: 'hpbrush', w: 55, d: 18, h: 300, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  chip: { name: '컬러칩 (부채형)', en: 'Color chip fan deck', shape: 'box', look: 'chip', w: 45, d: 12, h: 210, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // generic swatch strips, no brand
  adoor: { name: '자동문 (슬라이딩)', en: 'Automatic sliding door', shape: 'box', look: 'adoor', w: 3600, d: 150, h: 2600, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a 2 m bi-parting opening with side lights; opens on Play
  rdoor: { name: '회전문', en: 'Revolving door', shape: 'box', look: 'rdoor', w: 2400, d: 2400, h: 2700, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noCtrl: true, noHand: true }, // a 2.4 m drum; turns on Play
  penBall: { name: '볼펜', en: 'Ballpoint pen', shape: 'box', look: 'wpen', style: 'ball', w: 11, d: 11, h: 142, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  penSign: { name: '사인펜', en: 'Felt-tip pen', shape: 'box', look: 'wpen', style: 'sign', w: 10, d: 10, h: 150, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  penName: { name: '네임펜 (트윈)', en: 'Twin-tip name pen', shape: 'box', look: 'wpen', style: 'name', w: 13, d: 13, h: 140, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  penMark: { name: '마커 (보드마카)', en: 'Whiteboard marker', shape: 'box', look: 'wpen', style: 'marker', w: 19, d: 19, h: 135, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  pencil: { name: '연필', en: 'Pencil', shape: 'box', look: 'wpen', style: 'pencil', w: 7, d: 7, h: 175, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a full-length hexagonal pencil, its grade picked below
  snackS: { name: '과자봉지 (소)', en: 'Snack bag, small', shape: 'box', look: 'snack', w: 140, d: 45, h: 190, place: 'hand', face: 'front', ctrl: 178, action: 'press', noCtrl: true },
  snackL: { name: '과자봉지 (대)', en: 'Snack bag, large', shape: 'box', look: 'snack', w: 210, d: 70, h: 300, place: 'hand', face: 'front', ctrl: 150, action: 'press', noCtrl: true },
  snackXL: { name: '과자봉지 (대용량)', en: 'Snack bag, party size', shape: 'box', look: 'snack', w: 260, d: 110, h: 330, place: 'hand', face: 'front', ctrl: 402, action: 'press', noCtrl: true },
  pbayC: { name: '주차구획 (경형)', en: 'Parking bay, compact', shape: 'box', look: 'pbay', style: 'small', w: 2000, d: 3600, h: 10, place: 'floor', face: 'top', ctrl: 10, action: 'press', noCtrl: true, noHand: true },
  pbayL: { name: '주차구획 (대형)', en: 'Parking bay, large vehicle', shape: 'box', look: 'pbay', style: 'large', w: 3500, d: 12000, h: 10, place: 'floor', face: 'top', ctrl: 10, action: 'press', noCtrl: true, noHand: true }, // a bus or truck bay: a typical size, not a rule
  brack: { name: '자전거 거치대', en: 'Bicycle rack', shape: 'box', look: 'brack', w: 4500, d: 2000, h: 800, place: 'floor', face: 'front', ctrl: 800, action: 'press', noCtrl: true, noHand: true }, // five hoops on a marked bay
  helmetJ: { name: '오토바이 헬멧 (오픈페이스)', en: 'Motorcycle helmet, open-face', shape: 'helmet', style: 'jet', w: 240, d: 290, h: 260, place: 'head', face: 'front', ctrl: 0, action: 'press' },
  helmetM: { name: '오토바이 헬멧 (풀페이스)', en: 'Motorcycle helmet, full-face', shape: 'helmet', style: 'moto', w: 250, d: 300, h: 280, place: 'head', face: 'front', ctrl: 0, action: 'press' },
  balloon1: { name: '풍선 1개', en: 'Balloon', shape: 'box', look: 'balloon', style: 'one', w: 280, d: 280, h: 1250, place: 'hand', face: 'front', ctrl: 20, action: 'press', noCtrl: true }, // a 12-inch latex balloon on a ribbon
  balloon5: { name: '풍선 5개', en: 'Balloons, five', shape: 'box', look: 'balloon', style: 'five', w: 750, d: 600, h: 1350, place: 'hand', face: 'front', ctrl: 20, action: 'press', noCtrl: true },
  balloonM: { name: '풍선 다발', en: 'Balloon bunch', shape: 'box', look: 'balloon', style: 'many', w: 800, d: 800, h: 1700, place: 'hand', face: 'front', ctrl: 20, action: 'press', noCtrl: true },
  wine: { name: '와인병 750ml', en: 'Wine bottle 750 ml', shape: 'box', look: 'wine', w: 76, d: 76, h: 300, place: 'hand', face: 'front', ctrl: 110, action: 'press', noCtrl: true }, // a Bordeaux bottle
  dive1: { name: '다이빙 스프링보드 1m', en: 'Springboard, 1 m', shape: 'box', look: 'dive', style: 'spring', w: 1600, d: 6500, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  dive3: { name: '다이빙 스프링보드 3m', en: 'Springboard, 3 m', shape: 'box', look: 'dive', style: 'spring', w: 1600, d: 6500, h: 3000, place: 'floor', face: 'front', ctrl: 3000, action: 'press', noCtrl: true, noHand: true },
  dive5: { name: '다이빙 플랫폼 5m', en: 'Diving platform, 5 m', shape: 'box', look: 'dive', style: 'plat', w: 2900, d: 6000, h: 5000, place: 'floor', face: 'front', ctrl: 5000, action: 'press', noCtrl: true, noHand: true },
  dive10: { name: '다이빙 플랫폼 10m', en: 'Diving platform, 10 m', shape: 'box', look: 'dive', style: 'plat', w: 3000, d: 6000, h: 10000, place: 'floor', face: 'front', ctrl: 10000, action: 'press', noCtrl: true, noHand: true },
  stageR: { name: '런웨이', en: 'Fashion runway', shape: 'box', look: 'stage', style: 'run', w: 2438, d: 7315, h: 610, place: 'floor', face: 'front', ctrl: 610, action: 'press', noCtrl: true, noHand: true }, // 8 x 24 ft of 4 ft decks, 24 in high
  stageI: { name: '일자형 공연 무대', en: 'Straight concert stage', shape: 'box', look: 'stage', style: 'str', w: 12802, d: 10668, h: 1524, place: 'floor', face: 'front', ctrl: 1524, action: 'press', noCtrl: true, noHand: true }, // 42 x 35 x 5 ft
  stageT: { name: 'T자형 공연 무대', en: 'T-shaped concert stage', shape: 'box', look: 'stage', style: 'tee', w: 12802, d: 17983, h: 1524, place: 'floor', face: 'front', ctrl: 1524, action: 'press', noCtrl: true, noHand: true }, // the main stage 42 x 35 x 5 ft, a 24 ft runway out of it
  mpodium: { name: '메달 시상대', en: 'Medal podium', shape: 'box', look: 'mpodium', w: 2400, d: 700, h: 450, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true }, // a typical size, not a rule
  chandC: { name: '샹들리에 (크리스탈 캔들)', en: 'Chandelier, crystal candle', shape: 'box', look: 'chand', style: 'classic', w: 700, d: 700, h: 2700, det: { cdrop: 300 }, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  chandR: { name: '샹들리에 (링 LED)', en: 'Chandelier, LED rings', shape: 'box', look: 'chand', style: 'ring', w: 800, d: 800, h: 2700, det: { cdrop: 450 }, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  chandT: { name: '샹들리에 (튜브 캐스케이드)', en: 'Chandelier, tube cascade', shape: 'box', look: 'chand', style: 'cascade', w: 600, d: 600, h: 4800, det: { cdrop: 300 }, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  chandL: { name: '샹들리에 (일자형)', en: 'Chandelier, linear', shape: 'box', look: 'chand', style: 'line', w: 1200, d: 300, h: 2700, det: { cdrop: 450 }, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  bench: FURN({ name: '벤치', en: 'Park bench', shape: 'chair', style: 'bench', w: 1500, d: 640, h: 430 }), // a park bench: wooden slats on cast-metal side frames, a reclined slatted back and armrests (either can go)
  pstool: FURN({ name: '스툴', en: 'Stool', shape: 'chair', style: 'pstool', w: 350, d: 350, h: 450 }), // no backrest
  showerbooth: { name: '샤워부스', en: 'Shower enclosure', shape: 'box', look: 'showerbooth', w: 900, d: 900, h: 2000, place: 'floor', face: 'front', ctrl: 1100, action: 'press' }, // on its tray against the wall: glass sides and a door, or a quadrant in the corner; a rain column inside
  showerH: { name: '샤워기 (슬라이드바)', en: 'Hand shower on a rail', shape: 'box', look: 'showerH', w: 300, d: 130, h: 960, place: 'wall', face: 'front', ctrl: 60, action: 'press', mid: 1450 }, // the bar mixer at about 95 cm, the rail up to 2 m
  showerR: { name: '해바라기 샤워기', en: 'Rain shower column', shape: 'box', look: 'showerR', w: 300, d: 450, h: 1250, place: 'wall', face: 'front', ctrl: 60, action: 'press', mid: 1625 }, // the mixer at about 1 m, the head at 2.2 m
  bidet: FURN({ name: '비데', en: 'Bidet toilet', shape: 'chair', style: 'toilet', w: 380, d: 700, h: 430, det: { bidet: 'on' } }), // a toilet with its bidet seat and side panel
  eshaver: { name: '전기면도기', en: 'Electric shaver', shape: 'box', look: 'shaver', style: 'rotary', w: 68, d: 62, h: 172, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a rotary shaver: its three cutters pressed on the jaw
  tailcomb: { name: '꼬리빗', en: 'Tail comb', shape: 'box', look: 'comb', style: 'tail', w: 28, d: 6, h: 215, place: 'hand', face: 'front', ctrl: 90, action: 'press', noCtrl: true }, // fine teeth off a spine, a spike for parting
  roundbrush: { name: '롤빗', en: 'Round brush', shape: 'box', look: 'comb', style: 'round', w: 52, d: 52, h: 240, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // bristles round a barrel, for blow-drying
  paddleR: { name: '쿠션 브러시 (타원)', en: 'Paddle brush, oval', shape: 'box', look: 'comb', style: 'paddleR', w: 80, d: 36, h: 235, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  paddleS: { name: '쿠션 브러시 (사각)', en: 'Paddle brush, square', shape: 'box', look: 'comb', style: 'paddleS', w: 90, d: 36, h: 245, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a wooden-pin paddle, the pins through an air cushion
  ventR: { name: '벤트 브러시 (타원)', en: 'Vent brush, oval', shape: 'box', look: 'comb', style: 'ventR', w: 78, d: 26, h: 230, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // one ribbon spiralling in, open between the turns, pins along it
  ventS: { name: '벤트 브러시 (사각)', en: 'Vent brush, square', shape: 'box', look: 'comb', style: 'ventS', w: 80, d: 26, h: 235, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  hmirrorR: { name: '손거울 (원형)', en: 'Hand mirror, round', shape: 'box', look: 'hmirror', style: 'round', w: 120, d: 14, h: 235, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  hmirrorS: { name: '손거울 (사각)', en: 'Hand mirror, square', shape: 'box', look: 'hmirror', style: 'square', w: 105, d: 14, h: 245, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  razor: { name: '면도기 (수동)', en: 'Razor', shape: 'box', look: 'shaver', style: 'razor', w: 44, d: 20, h: 145, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true }, // a cartridge razor
  flossP: { name: '치실 (손잡이형)', en: 'Floss pick', shape: 'box', look: 'oral', style: 'pick', w: 20, d: 3, h: 75, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  flossC: { name: '치실 (케이스형)', en: 'Dental floss case', shape: 'box', look: 'oral', style: 'case', w: 40, d: 18, h: 48, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  tongueP: { name: '혀클리너 (플라스틱)', en: 'Tongue cleaner', shape: 'box', look: 'oral', style: 'tongue', w: 30, d: 5, h: 180, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  tongueS: { name: '혀클리너 (스테인리스)', en: 'Steel tongue cleaner', shape: 'box', look: 'oral', style: 'steel', w: 30, d: 8, h: 147, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cardsH: { name: '플레잉 카드 (손에 든)', en: 'Playing cards, held', shape: 'box', look: 'game', style: 'cardsH', w: 130, d: 4, h: 100, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cards1: { name: '플레잉 카드 (한 장)', en: 'Playing card, single', shape: 'box', look: 'game', style: 'card1', w: 63, d: 1, h: 88, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cardsB: { name: '플레잉 카드 (팩)', en: 'Playing cards, boxed', shape: 'box', look: 'game', style: 'cardsB', w: 64, d: 19, h: 89, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  chips: { name: '포커 칩', en: 'Poker chips', shape: 'box', look: 'game', style: 'chips', w: 105, d: 75, h: 47, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  pcoin: { name: '포커 코인', en: 'Poker coin', shape: 'box', look: 'game', style: 'coin', w: 40, d: 40, h: 3.3, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  diceS: { name: '주사위 (소)', en: 'Die, small', shape: 'box', look: 'game', style: 'dice', w: 12, d: 12, h: 12, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  diceM: { name: '주사위 (중)', en: 'Die, medium', shape: 'box', look: 'game', style: 'dice', w: 16, d: 16, h: 16, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  diceL: { name: '주사위 (대)', en: 'Die, large', shape: 'box', look: 'game', style: 'dice', w: 25, d: 25, h: 25, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  chess: { name: '체스', en: 'Chess', shape: 'box', look: 'game', style: 'chess', w: 450, d: 450, h: 110, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  baduk: { name: '바둑', en: 'Baduk (Go)', shape: 'box', look: 'game', style: 'baduk', w: 455, d: 425, h: 30, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  janggi: { name: '장기', en: 'Janggi', shape: 'box', look: 'game', style: 'janggi', w: 400, d: 440, h: 25, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  bgbox: { name: '보드게임 박스', en: 'Board game box', shape: 'box', look: 'game', style: 'box', w: 300, d: 300, h: 75, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  bgboard: { name: '보드게임 (펼친 판)', en: 'Board game, spread out', shape: 'box', look: 'game', style: 'board', w: 510, d: 510, h: 20, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true, posture: 'sit' },
  album: { name: '앨범 (포토북)', en: 'Music album (photobook)', shape: 'box', look: 'media', style: 'album', w: 185, d: 250, h: 15, place: 'table', posture: 'sit', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  cdJewel: { name: 'CD 케이스', en: 'CD jewel case', shape: 'box', look: 'media', style: 'jewel', w: 142, d: 10, h: 125, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cdDisc: { name: 'CD', en: 'CD', shape: 'box', look: 'media', style: 'cd', w: 120, d: 1.2, h: 120, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  cdMini: { name: '미니 CD (80mm)', en: 'Mini CD (80 mm)', shape: 'box', look: 'media', style: 'mini', w: 80, d: 1.2, h: 80, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  vhs: { name: '비디오테이프 (VHS)', en: 'VHS tape', shape: 'box', look: 'media', style: 'vhs', w: 187, d: 103, h: 25, place: 'hand', face: 'top', ctrl: 0, action: 'press', noCtrl: true },
  floppy: { name: '플로피디스크 (3.5인치)', en: 'Floppy disk (3.5")', shape: 'box', look: 'media', style: 'floppy', w: 90, d: 94, h: 3.3, place: 'hand', face: 'top', ctrl: 0, action: 'press', noCtrl: true },
  projFilm: { name: '영사기', en: 'Film projector', shape: 'box', look: 'filmproj', w: 270, d: 410, h: 440, place: 'table', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  mgun: { name: '마사지건', en: 'Massage gun', shape: 'box', look: 'mgun', w: 70, d: 175, h: 235, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a percussion massager, ~170 mm long and ~240 mm tall like the common full-size ones
  tbrush: { name: '칫솔', en: 'Toothbrush', shape: 'box', look: 'ebrush', style: 'manual', w: 16, d: 12, h: 190, place: 'hand', face: 'front', ctrl: 95, action: 'press', noCtrl: true }, // a plain manual brush: 190 mm long, an oval handle about 16 x 12 mm
  ebrush: { name: '전동칫솔', en: 'Electric toothbrush', shape: 'box', look: 'ebrush', w: 28, d: 30, h: 245, place: 'hand', face: 'front', ctrl: 110, action: 'press', noCtrl: true },
  patio: { name: '파라솔 테이블 세트', en: 'Patio set with parasol', shape: 'box', look: 'patio', w: 900, d: 900, h: 720, place: 'floor', face: 'top', ctrl: 720, action: 'press', noCtrl: true, noHand: true }, // W, D, H: the table; the chairs and the parasol in its rows
  stylerS: { name: '의류관리기 (3벌)', en: 'Clothing care cabinet, 3 hangers', shape: 'box', look: 'styler', w: 445, d: 585, h: 1850, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noHand: true, det: { hangers: 3 } }, // a steam closet: one tall door, clothes hung side-on on a moving rail
  stylerL: { name: '의류관리기 (5벌)', en: 'Clothing care cabinet, 5 hangers', shape: 'box', look: 'styler', w: 600, d: 620, h: 1965, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noHand: true, det: { hangers: 5 } },
  projectorB: { name: '빔프로젝터 (큐브)', en: 'Projector, cube', shape: 'box', look: 'projector', w: 108, d: 136, h: 135, place: 'table', face: 'top', ctrl: 120, action: 'press', det: { pform: 'box' } }, // a small cube with a strap handle, the lens in front
  projectorR: { name: '빔프로젝터 (원통)', en: 'Projector, drum', shape: 'box', look: 'projector', w: 102, d: 95, h: 173, place: 'table', face: 'top', ctrl: 109, action: 'press', det: { pform: 'round' } }, // a lens drum in a cradle, tilted up
  aispeakerM: { name: 'AI 스피커 (미니)', en: 'Smart speaker, mini', shape: 'box', look: 'aispeaker', style: 'mini', w: 98, d: 98, h: 42, place: 'table', face: 'top', ctrl: 42, action: 'press', noCtrl: true, noHand: true }, // a fabric puck, four lights on top
  aispeakerT: { name: 'AI 스피커 (세로형)', en: 'Smart speaker, tall', shape: 'box', look: 'aispeaker', style: 'tall', w: 124, d: 78, h: 175, place: 'table', face: 'top', ctrl: 175, action: 'press', noCtrl: true, noHand: true }, // a fabric pill standing up
  aispeakerB: { name: 'AI 스피커 (구형)', en: 'Smart speaker, ball', shape: 'box', look: 'aispeaker', style: 'ball', w: 100, d: 100, h: 89, place: 'table', face: 'top', ctrl: 89, action: 'press', noCtrl: true, noHand: true }, // a ball with a light ring at its foot
  sbagO: { name: '침낭 (펼친)', en: 'Sleeping bag, laid out', shape: 'box', look: 'sbag', style: 'open', w: 740, d: 1880, h: 230, place: 'floor', face: 'top', ctrl: 30, action: 'press', noCtrl: true, noHand: true },
  sbagP: { name: '침낭 (파우치)', en: 'Sleeping bag, packed', shape: 'box', look: 'sbag', style: 'pack', w: 406, d: 241, h: 241, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  tent: { name: '텐트', en: 'Tent', shape: 'box', look: 'tent', w: 2100, d: 1500, h: 1150, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // a two-pole dome for two to three: the door on the front, rolled up or zipped shut
  loft: { name: '2층 침대', en: 'Bunk / loft bed', shape: 'box', look: 'loft', posture: 'sit', w: 2000, d: 1000, h: 1800, place: 'floor', face: 'front', ctrl: 740, action: 'press', noCtrl: true, noHand: true }, // the bed up top behind a guard rail, a ladder at one end, a desk and a shelf under it
  sunbed: { name: '선베드', en: 'Sun lounger', shape: 'box', look: 'sunbed', w: 700, d: 1950, h: 350, place: 'floor', face: 'top', ctrl: 350, action: 'press', noCtrl: true, noHand: true }, // H: the cushion's top; the back raised at the far end
  wchgS: { name: '무선충전기 (스탠드)', en: 'Wireless charger, stand', shape: 'box', look: 'wchg', style: 'stand', w: 100, d: 100, h: 110, place: 'table', face: 'front', ctrl: 60, action: 'press', noCtrl: true, posture: 'sit' }, // Belkin WIB001-class: tilted panel, ledge, rear prop
  wchgR: { name: '무선충전기 (원형 패드)', en: 'Wireless charger, round pad', shape: 'box', look: 'wchg', style: 'round', w: 100, d: 100, h: 13, place: 'table', face: 'top', ctrl: 13, action: 'press', noCtrl: true, posture: 'sit' }, // Anker 313 pad Ø100, Belkin WIA001 Ø90×13.3
  wchgQ: { name: '무선충전기 (사각 패드)', en: 'Wireless charger, square pad', shape: 'box', look: 'wchg', style: 'square', w: 102, d: 102, h: 11, place: 'table', face: 'top', ctrl: 11, action: 'press', noCtrl: true, posture: 'sit' }, // Belkin WIA012 102×102×10.75
  chargerF: { name: '3in1 무선충전기 (패드)', en: '3-in-1 charger, pad', shape: 'box', look: 'charger', style: 'flat', w: 220, d: 95, h: 14, place: 'table', face: 'top', ctrl: 14, action: 'press', noCtrl: true, posture: 'sit' }, // earbuds, a MagSafe phone, a watch in a row
  chargerS: { name: '3in1 무선충전기 (스탠드)', en: '3-in-1 charger, stand', shape: 'box', look: 'charger', style: 'stand', w: 170, d: 110, h: 165, place: 'table', face: 'front', ctrl: 120, action: 'press', noCtrl: true, posture: 'sit' }, // the phone upright on a MagSafe arm
  tray: { name: '오브제 트레이', en: 'Valet tray', shape: 'box', look: 'tray', w: 280, d: 180, h: 25, place: 'table', face: 'top', ctrl: 25, action: 'press', noCtrl: true, posture: 'sit' }, // round, square or rounded; incense on it if wanted
  plantS: { name: '화분 (소)', en: 'Potted plant, small', shape: 'box', look: 'plant', w: 130, d: 130, h: 320, place: 'table', face: 'top', ctrl: 320, action: 'press', noCtrl: true, posture: 'sit', det: { pk: 'cactus', potH: 120, pform: 'cyl' } },
  plantM: { name: '화분 (중)', en: 'Potted plant, medium', shape: 'box', look: 'plant', w: 280, d: 280, h: 900, place: 'floor', face: 'top', ctrl: 900, action: 'press', noCtrl: true, noHand: true, det: { pk: 'monstera', potH: 280, pform: 'taper' } },
  plantL: { name: '화분 (대)', en: 'Potted plant, large', shape: 'box', look: 'plant', w: 400, d: 400, h: 1600, place: 'floor', face: 'top', ctrl: 1600, action: 'press', noCtrl: true, noHand: true, det: { pk: 'olive', potH: 400, pform: 'square' } },
  nailC: { name: '네일 폴리시 (원통형)', en: 'Nail polish, round', shape: 'box', look: 'nail', w: 30, d: 30, h: 78, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  nailS: { name: '네일 폴리시 (사각형)', en: 'Nail polish, square', shape: 'box', look: 'nail', style: 'sq', w: 30, d: 30, h: 78, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  nailRC: { name: '네일 진열대 (원통형)', en: 'Nail polish display, round', shape: 'box', look: 'nail', w: 305, d: 216, h: 165, place: 'table', face: 'front', ctrl: 120, action: 'press', noCtrl: true, noHand: true, det: { nrow: 'row' } }, // three acrylic steps of colors
  nailRS: { name: '네일 진열대 (사각형)', en: 'Nail polish display, square', shape: 'box', look: 'nail', style: 'sq', w: 305, d: 216, h: 165, place: 'table', face: 'front', ctrl: 120, action: 'press', noCtrl: true, noHand: true, det: { nrow: 'row' } },
  perfume: { name: '향수', en: 'Perfume', shape: 'box', look: 'perfume', w: 52, d: 52, h: 120, place: 'hand', face: 'front', ctrl: 110, action: 'press', noCtrl: true }, // a plain heavy bottle, a label, a cap
  incH: { name: '인센스 (홀더에 꽂은)', en: 'Incense on a holder', shape: 'box', look: 'inc', style: 'holder', w: 255, d: 32, h: 100, place: 'table', face: 'top', ctrl: 14, action: 'press', noCtrl: true, noHand: true }, // a boat holder, a stick leaning in its eyelet
  incS: { name: '인센스 스틱 (1개)', en: 'Incense stick', shape: 'box', look: 'inc', style: 'stick', w: 3, d: 3, h: 230, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  incB: { name: '인센스 (패키지 박스)', en: 'Incense, boxed', shape: 'box', look: 'inc', style: 'box', w: 35, d: 27, h: 250, place: 'table', face: 'front', ctrl: 120, action: 'press', noCtrl: true },
  candle: { name: '향초', en: 'Candle', shape: 'box', look: 'candle', w: 80, d: 80, h: 95, place: 'table', face: 'top', ctrl: 95, action: 'press', noCtrl: true, posture: 'sit' }, // in a glass jar, or a pillar; lit if wanted
  petri: { name: '샬레 (페트리 접시)', en: 'Petri dish', shape: 'box', look: 'petri', w: 90, d: 90, h: 15, place: 'table', face: 'top', ctrl: 15, action: 'press', noCtrl: true, posture: 'sit' },
  flask: { name: '삼각 플라스크', en: 'Conical flask', shape: 'box', look: 'flask', w: 85, d: 85, h: 145, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // 250 ml
  beaker: { name: '비커', en: 'Beaker', shape: 'box', look: 'beaker', w: 70, d: 70, h: 95, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // 250 ml
  locker: { name: '철제 캐비닛 (락커)', en: 'Steel locker', shape: 'box', look: 'locker', w: 900, d: 450, h: 1800, place: 'floor', face: 'front', ctrl: 1350, action: 'press' }, // school or changing-room lockers: doors in columns and rows
  rack2: { name: '2단 행거', en: 'Two-rail clothes rack', shape: 'box', look: 'rack', w: 1000, d: 450, h: 1800, place: 'floor', face: 'front', ctrl: 1800, action: 'press', noCtrl: true, noHand: true, det: { rform: 'double' } },
  rackS: { name: '시스템 행거', en: 'System wardrobe rack', shape: 'box', look: 'rack', w: 1600, d: 450, h: 1900, place: 'floor', face: 'front', ctrl: 1760, action: 'press', noCtrl: true, noHand: true, det: { rform: 'system' } },
  coatstand: { name: '스탠드 옷걸이', en: 'Coat stand', shape: 'box', look: 'coatstand', w: 500, d: 500, h: 1750, place: 'floor', face: 'front', ctrl: 1520, action: 'press' }, // one pole, hooks round its top; the hand on the front hook
  rack: { name: '행거 (옷걸이)', en: 'Clothes rack', shape: 'box', look: 'rack', w: 1200, d: 450, h: 1600, place: 'floor', face: 'front', ctrl: 1600, action: 'press', noCtrl: true, noHand: true }, // the rail across the top, clothes on hangers
  airfryB: { name: '에어프라이어 (바스켓형)', en: 'Air fryer, basket', shape: 'box', look: 'airfryB', w: 300, d: 380, h: 330, place: 'counter', face: 'front', ctrl: 230, action: 'press', noHand: true }, // a drawer basket under a touch column
  airfryO: { name: '에어프라이어 (오븐형)', en: 'Air fryer oven', shape: 'box', look: 'airfryO', w: 400, d: 400, h: 370, place: 'counter', face: 'front', ctrl: 310, action: 'press', noHand: true }, // a glass door that drops open, four knobs at its side
  oven: { name: '오븐 빌트인', en: 'Built-in oven', shape: 'box', look: 'oven', w: 595, d: 567, h: 595, place: 'floor', face: 'front', ctrl: 550, action: 'press', noHand: true }, // a drop-down door, a knob band over it
  pctower: { name: '데스크톱 본체', en: 'Desktop PC tower', shape: 'box', look: 'pctower', w: 210, d: 450, h: 470, place: 'desk', face: 'front', ctrl: 470, action: 'press', noHand: true }, // a glass side showing fans and a graphics card
  mixer: { name: '스탠드 믹서', en: 'Stand mixer', shape: 'box', look: 'mixer', w: 221, d: 353, h: 358, place: 'counter', face: 'front', ctrl: 260, action: 'press', noHand: true }, // a tilting head over a steel bowl
  hairironF: { name: '고데기 (판형)', en: 'Hair straightener', shape: 'box', look: 'hairiron', style: 'flat', w: 30, d: 40, h: 300, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true },
  hairironC: { name: '고데기 (봉형)', en: 'Curling iron', shape: 'box', look: 'hairiron', style: 'curl', w: 32, d: 32, h: 330, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true },
  tape: { name: '테이프 디스펜서', en: 'Tape dispenser', shape: 'box', look: 'tape', w: 40, d: 150, h: 80, place: 'desk', face: 'front', ctrl: 60, action: 'press', noCtrl: true, noHand: true },
  scissors: { name: '가위', en: 'Scissors', shape: 'box', look: 'scissors', w: 80, d: 210, h: 12, place: 'desk', face: 'top', ctrl: 12, action: 'press', noCtrl: true, noHand: true },
  lockboxS: { name: '밀폐용기 (소)', en: 'Food container, small', shape: 'box', look: 'lockbox', w: 150, d: 110, h: 60, place: 'counter', face: 'front', ctrl: 60, action: 'press', noCtrl: true, noHand: true },
  lockboxM: { name: '밀폐용기 (중)', en: 'Food container, medium', shape: 'box', look: 'lockbox', w: 200, d: 150, h: 85, place: 'counter', face: 'front', ctrl: 85, action: 'press', noCtrl: true, noHand: true },
  lockboxL: { name: '밀폐용기 (대)', en: 'Food container, large', shape: 'box', look: 'lockbox', w: 255, d: 185, h: 105, place: 'counter', face: 'front', ctrl: 105, action: 'press', noCtrl: true, noHand: true },
  mealtray: { name: '급식 식판 (5칸)', en: 'School lunch tray, 5 wells', shape: 'box', look: 'mealtray', w: 280, d: 220, h: 45, place: 'table', face: 'top', ctrl: 45, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // a stainless tray: three small side-dish wells at the back (the middle one shallow), rice and soup in front, the day's meal in them
  lunchbox3: { name: '3단 도시락통', en: 'Three-tier lunch box', shape: 'box', look: 'lunchbox3', w: 175, d: 175, h: 150, place: 'table', face: 'front', ctrl: 150, action: 'press', posture: 'sit', noCtrl: true, noHand: true }, // three round stainless tubs (50 mm each), each with its own lid
  whtrB: { name: '전자동 온수기 (박스형)', en: 'Water boiler, countertop box', shape: 'box', look: 'whtr', style: 'box', w: 243, d: 353, h: 553, place: 'counter', face: 'front', ctrl: 330, action: 'press' }, // a stainless case, a black front panel with a red read-out and buttons, a lever tap over a slotted drip tray
  whtrU: { name: '전기 물끓이기 (원통형)', en: 'Water urn, round', shape: 'box', look: 'whtr', style: 'urn', w: 280, d: 280, h: 610, place: 'counter', face: 'front', ctrl: 210, action: 'press' }, // a ribbed stainless drum, a domed lid with a knob, side handles, a front tap with a blue lever, its cord
  induct1: { name: '휴대용 인덕션 1구', en: 'Portable induction, 1 zone', shape: 'box', look: 'induct', w: 290, d: 360, h: 45, place: 'counter', face: 'front', ctrl: 22, action: 'press', noHand: true },
  induct2: { name: '휴대용 인덕션 2구', en: 'Portable induction, 2 zones', shape: 'box', look: 'induct', w: 640, d: 370, h: 45, place: 'counter', face: 'front', ctrl: 22, action: 'press', noHand: true },
  inductR: { name: '휴대용 인덕션 원형', en: 'Portable induction, round', shape: 'box', look: 'induct', w: 280, d: 265, h: 75, place: 'counter', face: 'front', ctrl: 22, action: 'press', noHand: true, det: { pform: 'round' } },
  knifeC: { name: '식칼 (셰프나이프)', en: "Chef's knife", shape: 'box', look: 'ktool', style: 'chef', w: 48, d: 22, h: 330, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 20 cm blade on a 13 cm handle
  knifeV: { name: '중식도', en: 'Cleaver', shape: 'box', look: 'ktool', style: 'cleaver', w: 100, d: 22, h: 300, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // an 18 x 10 cm blade
  knifeP: { name: '과도', en: 'Paring knife', shape: 'box', look: 'ktool', style: 'paring', w: 22, d: 16, h: 200, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a 10 cm blade
  knifeB: { name: '빵칼', en: 'Bread knife', shape: 'box', look: 'ktool', style: 'bread', w: 30, d: 22, h: 335, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 21 cm serrated blade on a 12.5 cm handle
  knifeT: { name: '버터나이프', en: 'Butter knife', shape: 'box', look: 'ktool', style: 'butter', w: 22, d: 16, h: 175, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true }, // a round-ended 8 cm spreader
  icingS: { name: '아이싱 스패출러', en: 'Icing spatula', shape: 'box', look: 'ktool', style: 'icing', w: 32, d: 20, h: 380, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 25 cm round-ended flexible blade, for smoothing cream on a cake
  ladle: { name: '국자', en: 'Ladle', shape: 'box', look: 'ktool', style: 'ladle', w: 90, d: 50, h: 320, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 9 cm bowl
  turner: { name: '뒤집개', en: 'Turner', shape: 'box', look: 'ktool', style: 'turner', w: 80, d: 16, h: 320, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a slotted blade
  spoon: { name: '숟가락', en: 'Spoon', shape: 'box', look: 'cutl', style: 'spoon', w: 42, d: 18, h: 200, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 20 cm table spoon: an oval handle, a shallow 42 x 58 mm bowl
  chopst: { name: '젓가락', en: 'Chopsticks', shape: 'box', look: 'cutl', style: 'chop', w: 20, d: 8, h: 220, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a pair of 22 cm flat stainless chopsticks
  fork: { name: '포크', en: 'Fork', shape: 'box', look: 'cutl', style: 'fork', w: 26, d: 18, h: 200, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 20 cm dinner fork, four tines
  tknife: { name: '테이블 나이프', en: 'Table knife', shape: 'box', look: 'cutl', style: 'knife', w: 18, d: 12, h: 230, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a 23 cm dinner knife, a rounded tip, finely serrated
  cutset: { name: '커트러리 세트 (레스토랑 세팅)', en: 'Place setting (restaurant)', shape: 'box', look: 'cutset', w: 560, d: 420, h: 210, place: 'table', face: 'top', ctrl: 30, action: 'press', posture: 'sit', prop: true, noCtrl: true }, // forks left, plate centre, knife and spoon right, dessert pieces above, bread plate and glasses
  board: { name: '도마', en: 'Cutting board', shape: 'box', look: 'board', w: 400, d: 250, h: 20, place: 'counter', face: 'top', ctrl: 20, action: 'press', noCtrl: true, noHand: true },
  overbed: { name: '베드오버 테이블', en: 'Overbed table', shape: 'box', look: 'overbed', w: 1150, d: 450, h: 800, place: 'floor', face: 'front', ctrl: 800, action: 'press', noCtrl: true, noHand: true }, // a top across the bed on posts with casters, its height set by the posts
  yogamat: { name: '요가 매트', en: 'Yoga mat', shape: 'box', look: 'yogamat', w: 610, d: 1830, h: 6, place: 'floor', face: 'top', ctrl: 6, action: 'press', noCtrl: true, noHand: true }, // a mat on the floor, sat on cross-legged in its middle
  floordesk: { name: '좌식 책상', en: 'Floor desk', shape: 'box', look: 'floordesk', w: 900, d: 500, h: 350, place: 'floor', face: 'front', ctrl: 350, action: 'press', noCtrl: true, noHand: true }, // a low desk for sitting on the floor
  pbed: { name: '플랫폼 침대 (데크)', en: 'Platform bed with deck', shape: 'box', look: 'bed', w: 2470, d: 2070, h: 1000, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true, det: { bsize: 'Q', btype: 'head', fh: 150, deck: 'both', dkw: 450 } }, // a low wide deck either side of the mattress
  sbedD: { name: '수납 침대 (서랍+선반 헤드)', en: 'Storage bed, drawers + shelf headboard', shape: 'box', look: 'bed', w: 1170, d: 2310, h: 1000, place: 'floor', face: 'front', ctrl: 550, action: 'press', noCtrl: true, noHand: true, det: { bsize: 'SS', btype: 'head', bstore: 'drawer', hshelf: 'on', fh: 300 } },
  sbedH: { name: '수납 침대 (높은 수납장+계단)', en: 'Storage bed, high cabinet + step', shape: 'box', look: 'bed', w: 1530, d: 2140, h: 1100, place: 'floor', face: 'front', ctrl: 700, action: 'press', noCtrl: true, noHand: true, det: { bsize: 'SS', btype: 'head', bstore: 'high', fh: 450, hh: 1100 } },
  sbedB: { name: '수납 침대 (옆 책장)', en: 'Storage bed with side bookshelf', shape: 'box', look: 'bed', w: 1470, d: 2140, h: 1000, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true, det: { bsize: 'SS', btype: 'head', bside: 'R' } },
  bedtable: { name: '베드 테이블', en: 'Bed table', shape: 'box', look: 'bedtable', w: 600, d: 350, h: 260, place: 'floor', face: 'front', ctrl: 260, action: 'press', noCtrl: true, noHand: true }, // a lap desk: a tilting top, a side tray with a cup hole, folding legs
  petcarrier: { name: '반려동물 이동장', en: 'Pet carrier', shape: 'box', look: 'petcarrier', w: 320, d: 480, h: 300, place: 'floor', face: 'front', ctrl: 300, action: 'press', noCtrl: true }, // held by the handle on top
  petstroller: { name: '개모차 (반려동물 유모차)', en: 'Pet stroller', shape: 'box', look: 'stroller', style: 'pet', w: 560, d: 860, h: 1060, place: 'floor', face: 'top', ctrl: 1000, action: 'press', noHand: true }, // a cabin with a mesh dome on the stroller frame
  cattowerS: { name: '캣타워 (소형)', en: 'Cat tree, small', shape: 'box', look: 'cattower', w: 450, d: 450, h: 900, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  cattowerM: { name: '캣타워 (중형)', en: 'Cat tree, medium', shape: 'box', look: 'cattower', w: 550, d: 550, h: 1300, place: 'floor', face: 'front', ctrl: 1300, action: 'press', noCtrl: true, noHand: true },
  cattowerL: { name: '캣타워 (대형)', en: 'Cat tree, large', shape: 'box', look: 'cattower', w: 600, d: 600, h: 1700, place: 'floor', face: 'front', ctrl: 1700, action: 'press', noCtrl: true, noHand: true },
  scratchF: { name: '고양이 스크래처 (평판형)', en: 'Cat scratcher, flat', shape: 'box', look: 'scratch', style: 'flat', w: 450, d: 250, h: 50, place: 'floor', face: 'front', ctrl: 50, action: 'press', noCtrl: true, noHand: true },
  scratchW: { name: '고양이 스크래처 (라운지형)', en: 'Cat scratcher lounge', shape: 'box', look: 'scratch', style: 'wave', w: 300, d: 650, h: 190, place: 'floor', face: 'front', ctrl: 190, action: 'press', noCtrl: true, noHand: true },
  kibble: { name: '사료 포대 (15kg)', en: 'Pet food sack (15 kg)', shape: 'box', look: 'kibble', w: 480, d: 150, h: 660, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // a 15 kg dry food sack standing up: listed sacks run 484×153×664 and 375×150×700 mm
  litterH: { name: '고양이 화장실 (후드형)', en: 'Hooded litter box', shape: 'box', look: 'litter', style: 'hood', w: 520, d: 400, h: 420, place: 'floor', face: 'front', ctrl: 440, action: 'press', noCtrl: true, noHand: true },
  litterO: { name: '고양이 화장실 (오픈형)', en: 'Open litter tray', shape: 'box', look: 'litter', style: 'open', w: 500, d: 380, h: 130, place: 'floor', face: 'front', ctrl: 130, action: 'press', noCtrl: true, noHand: true },
  cratew24: { name: '철장 켄넬 24"', en: 'Wire dog crate 24"', shape: 'box', look: 'cratew', w: 610, d: 460, h: 510, place: 'floor', face: 'front', ctrl: 250, action: 'press', noHand: true },
  cratew30: { name: '철장 켄넬 30"', en: 'Wire dog crate 30"', shape: 'box', look: 'cratew', w: 760, d: 530, h: 560, place: 'floor', face: 'front', ctrl: 250, action: 'press', noHand: true },
  cratew36: { name: '철장 켄넬 36"', en: 'Wire dog crate 36"', shape: 'box', look: 'cratew', w: 910, d: 580, h: 640, place: 'floor', face: 'front', ctrl: 250, action: 'press', noHand: true },
  cratew42: { name: '철장 켄넬 42"', en: 'Wire dog crate 42"', shape: 'box', look: 'cratew', w: 1070, d: 710, h: 790, place: 'floor', face: 'front', ctrl: 250, action: 'press', noHand: true },
  coolerS: { name: '아이스박스 소 (15L)', en: 'Cooler S, 15 L', shape: 'box', look: 'cooler', w: 380, d: 260, h: 320, place: 'floor', face: 'front', ctrl: 290, action: 'press', noCtrl: true, noHand: true },
  coolerM: { name: '아이스박스 중 (28L)', en: 'Cooler M, 28 L', shape: 'box', look: 'cooler', w: 520, d: 340, h: 380, place: 'floor', face: 'front', ctrl: 345, action: 'press', noCtrl: true, noHand: true },
  coolerL: { name: '아이스박스 대 (45L)', en: 'Cooler L, 45 L', shape: 'box', look: 'cooler', w: 600, d: 400, h: 430, place: 'floor', face: 'front', ctrl: 390, action: 'press', noCtrl: true, noHand: true },
  coolerXL: { name: '아이스박스 특대 (70L)', en: 'Cooler XL, 70 L', shape: 'box', look: 'cooler', w: 760, d: 440, h: 460, place: 'floor', face: 'front', ctrl: 420, action: 'press', noCtrl: true, noHand: true },
  jerry5: { name: '말통 5L', en: 'Jerry can, 5 L', shape: 'box', look: 'jerry', w: 200, d: 135, h: 270, place: 'hand', face: 'front', ctrl: 135, action: 'press', noCtrl: true }, // a white HDPE can carried by its moulded top handle (H to the handle's top)
  jerry10: { name: '말통 10L', en: 'Jerry can, 10 L', shape: 'box', look: 'jerry', w: 250, d: 165, h: 330, place: 'hand', face: 'front', ctrl: 165, action: 'press', noCtrl: true },
  jerry20: { name: '말통 20L', en: 'Jerry can, 20 L', shape: 'box', look: 'jerry', w: 340, d: 170, h: 470, place: 'hand', face: 'front', ctrl: 210, action: 'press', noCtrl: true },
  dryrackW: { name: '빨래건조대 (날개형)', en: 'Drying rack, gull-wing', shape: 'box', look: 'dryrack', style: 'wing', w: 1700, d: 560, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a folding stainless rack, both wings out
  dryrackL: { name: '빨랫줄 (스탠드형)', en: 'Clothesline stand', shape: 'box', look: 'dryrack', style: 'line', w: 1850, d: 950, h: 1810, place: 'floor', face: 'front', ctrl: 1800, action: 'press', noCtrl: true, noHand: true }, // two T posts on feet, three lines between them
  safeS: { name: '금고 소형', en: 'Safe, small', shape: 'box', look: 'safe', w: 350, d: 330, h: 280, place: 'floor', face: 'front', ctrl: 100, action: 'press', noHand: true },
  safeM: { name: '금고 중형', en: 'Safe, medium', shape: 'box', look: 'safe', w: 430, d: 400, h: 500, place: 'floor', face: 'front', ctrl: 180, action: 'press', noHand: true },
  safeL: { name: '금고 대형', en: 'Safe, large', shape: 'box', look: 'safe', w: 550, d: 500, h: 1000, place: 'floor', face: 'front', ctrl: 490, action: 'press', noHand: true },
  bbqK: { name: '바베큐 그릴 (원형 차콜)', en: 'Kettle charcoal grill', shape: 'box', look: 'bbq', style: 'kettle', w: 640, d: 640, h: 1000, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true },
  bbqG: { name: '바베큐 그릴 (가스 카트형)', en: 'Gas grill on a cart', shape: 'box', look: 'bbq', style: 'gas', w: 1300, d: 620, h: 1150, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noHand: true },
  tankBowl: { name: '어항 원형', en: 'Fish bowl', shape: 'box', look: 'fishtank', style: 'bowl', w: 250, d: 250, h: 230, place: 'table', face: 'front', ctrl: 230, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tankS: { name: '어항 사각 소형', en: 'Fish tank, small', shape: 'box', look: 'fishtank', style: 'rect', w: 300, d: 200, h: 260, place: 'table', face: 'front', ctrl: 260, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tankL: { name: '수족관 대형 (받침장)', en: 'Aquarium on its cabinet', shape: 'box', look: 'fishtank', style: 'big', w: 1200, d: 450, h: 1250, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noCtrl: true, noHand: true },
  calDesk: { name: '탁상 달력', en: 'Desk calendar', shape: 'box', look: 'calendar', style: 'desk', w: 210, d: 100, h: 160, place: 'table', face: 'front', ctrl: 80, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  calWall: { name: '벽걸이 달력', en: 'Wall calendar', shape: 'box', look: 'calendar', style: 'wall', w: 300, d: 12, h: 460, place: 'wall', face: 'front', ctrl: 230, action: 'press', noCtrl: true, noHand: true },
  penholdR: { name: '펜꽂이 원형', en: 'Pen holder, round', shape: 'box', look: 'penhold', style: 'round', w: 80, d: 80, h: 100, place: 'table', face: 'front', ctrl: 50, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  penholdS: { name: '펜꽂이 사각', en: 'Pen holder, square', shape: 'box', look: 'penhold', style: 'square', w: 80, d: 80, h: 100, place: 'table', face: 'front', ctrl: 50, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  cardhold: { name: '명함꽂이', en: 'Business-card holder', shape: 'box', look: 'cardhold', w: 95, d: 60, h: 45, place: 'table', face: 'front', ctrl: 22, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  nameplate: { name: '명패', en: 'Desk nameplate', shape: 'box', look: 'nameplate', w: 250, d: 60, h: 75, place: 'table', face: 'front', ctrl: 37, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  cutter9: { name: '커터칼 (9mm)', en: 'Utility knife, 9 mm', shape: 'box', look: 'cutter', w: 18, d: 10, h: 140, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  cutter18: { name: '커터칼 (18mm)', en: 'Utility knife, 18 mm', shape: 'box', look: 'cutter', w: 27, d: 16, h: 165, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  cutterP: { name: '고급형 커터칼', en: 'Utility knife, premium metal', shape: 'box', look: 'cutter', style: 'pro', w: 28, d: 18, h: 170, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  tapeRD: { name: '다꾸 테이프 (15mm)', en: 'Washi tape, 15 mm', shape: 'box', look: 'troll2', style: 'washi', w: 38, d: 38, h: 15, place: 'desk', face: 'top', ctrl: 15, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tapeRS: { name: '테이프 (18mm 기본)', en: 'Clear tape, 18 mm', shape: 'box', look: 'troll2', w: 50, d: 50, h: 18, place: 'desk', face: 'top', ctrl: 18, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tapeRL: { name: '테이프 (24mm 대)', en: 'Clear tape, 24 mm', shape: 'box', look: 'troll2', w: 106, d: 106, h: 24, place: 'desk', face: 'top', ctrl: 24, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tapeRP: { name: '택배 테이프 (48mm)', en: 'Packing tape, 48 mm', shape: 'box', look: 'troll2', style: 'pack', w: 100, d: 100, h: 48, place: 'desk', face: 'top', ctrl: 48, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  glueL: { name: '물풀', en: 'Liquid glue', shape: 'box', look: 'glue', w: 32, d: 32, h: 120, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  glueS: { name: '딱풀', en: 'Glue stick', shape: 'box', look: 'glue', style: 'stick', w: 28, d: 28, h: 95, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  glueW: { name: '목공풀', en: 'Wood glue', shape: 'box', look: 'glue', style: 'wood', w: 55, d: 35, h: 170, place: 'hand', face: 'front', ctrl: 70, action: 'press', noCtrl: true },
  glueC: { name: '순간접착제', en: 'Super glue', shape: 'box', look: 'glue', style: 'super', w: 33, d: 33, h: 96, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true }, // a 20 g bottle
  glueGun: { name: '글루건', en: 'Hot glue gun', shape: 'box', look: 'tool', style: 'gluegun', w: 38, d: 205, h: 175, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a corded gun for 11 mm sticks
  ruler10: { name: '자 (100mm)', en: 'Ruler, 100 mm', shape: 'box', look: 'ruler', w: 120, d: 15, h: 1, place: 'desk', face: 'top', ctrl: 1, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  ruler15: { name: '자 (150mm)', en: 'Ruler, 150 mm', shape: 'box', look: 'ruler', w: 175, d: 15, h: 0.5, place: 'desk', face: 'top', ctrl: 2, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  ruler30: { name: '자 (300mm)', en: 'Ruler, 300 mm', shape: 'box', look: 'ruler', w: 335, d: 25, h: 1, place: 'desk', face: 'top', ctrl: 2, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  rulerSq: { name: '사각 모눈자', en: 'Square grid ruler', shape: 'box', look: 'ruler', style: 'sq', w: 160, d: 160, h: 2, place: 'desk', face: 'top', ctrl: 2, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  tmeas: { name: '줄자', en: 'Tape measure', shape: 'box', look: 'tmeas', w: 32, d: 70, h: 70, place: 'hand', face: 'front', ctrl: 35, action: 'press', noCtrl: true },
  calc: { name: '계산기', en: 'Desk calculator', shape: 'box', look: 'calc', w: 150, d: 190, h: 32, place: 'desk', face: 'front', ctrl: 16, action: 'press', posture: 'sit' },
  pbankF: { name: '보조배터리 (일반형)', en: 'Power bank', shape: 'box', look: 'pbank', style: 'flat', w: 70, d: 15, h: 140, place: 'hand', face: 'front', ctrl: 70, action: 'press', noCtrl: true },
  pbankP: { name: '보조배터리 (폰 하단 직결형)', en: 'Power bank, plug-in stub', shape: 'box', look: 'pbank', style: 'plug', w: 56, d: 22, h: 38, place: 'hand', face: 'front', ctrl: 19, action: 'press', noCtrl: true },
  spice: { name: '회전 양념통', en: 'Revolving spice rack', shape: 'box', look: 'spice', w: 220, d: 220, h: 280, place: 'table', face: 'front', ctrl: 140, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  phoneRot: { name: '다이얼 전화기', en: 'Rotary telephone', shape: 'box', look: 'deskphone', style: 'rotary', w: 220, d: 230, h: 130, place: 'table', face: 'front', ctrl: 65, action: 'press', posture: 'sit' },
  phonePush: { name: '버튼식 전화기', en: 'Push-button telephone', shape: 'box', look: 'deskphone', style: 'push', w: 220, d: 230, h: 130, place: 'table', face: 'front', ctrl: 65, action: 'press', posture: 'sit' },
  phoneLcd: { name: '사무용 전화기 (LCD)', en: 'Office phone, caller-ID screen', shape: 'box', look: 'deskphone', style: 'lcd', w: 172, d: 220, h: 104, place: 'table', face: 'front', ctrl: 70, action: 'press', posture: 'sit' }, // a low wedge base, the handset along its left side, a small LCD and keypad on the right, a coiled cord
  wb60: { name: '화이트보드 60×45', en: 'Whiteboard 60 × 45', shape: 'box', look: 'wboard', style: 'wall', w: 600, d: 30, h: 450, place: 'wall', face: 'front', ctrl: 225, action: 'press', mid: 1450, noHand: true },
  wb90: { name: '화이트보드 90×60', en: 'Whiteboard 90 × 60', shape: 'box', look: 'wboard', style: 'wall', w: 900, d: 30, h: 600, place: 'wall', face: 'front', ctrl: 300, action: 'press', mid: 1450, noHand: true },
  wb120: { name: '화이트보드 120×90', en: 'Whiteboard 120 × 90', shape: 'box', look: 'wboard', style: 'wall', w: 1200, d: 30, h: 900, place: 'wall', face: 'front', ctrl: 450, action: 'press', mid: 1450, noHand: true },
  wb180: { name: '화이트보드 180×90', en: 'Whiteboard 180 × 90', shape: 'box', look: 'wboard', style: 'wall', w: 1800, d: 30, h: 900, place: 'wall', face: 'front', ctrl: 450, action: 'press', mid: 1450, noHand: true },
  wbStand: { name: '이동식 화이트보드', en: 'Whiteboard on a stand', shape: 'box', look: 'wboard', style: 'stand', w: 1300, d: 600, h: 1800, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true, noCtrl: true },
  scr60: { name: '프로젝터 스크린 60인치', en: 'Projection screen 60"', shape: 'box', look: 'pscreen', style: 'wall', w: 1395, d: 90, h: 1055, place: 'wall', face: 'front', ctrl: 527, action: 'press', mid: 1820, noCtrl: true, noHand: true },
  scr80: { name: '프로젝터 스크린 80인치', en: 'Projection screen 80"', shape: 'box', look: 'pscreen', style: 'wall', w: 1931, d: 90, h: 1411, place: 'wall', face: 'front', ctrl: 705, action: 'press', mid: 1695, noCtrl: true, noHand: true },
  scr100: { name: '프로젝터 스크린 100인치', en: 'Projection screen 100"', shape: 'box', look: 'pscreen', style: 'wall', w: 2374, d: 90, h: 1660, place: 'wall', face: 'front', ctrl: 830, action: 'press', mid: 1570, noCtrl: true, noHand: true },
  scr120: { name: '프로젝터 스크린 120인치', en: 'Projection screen 120"', shape: 'box', look: 'pscreen', style: 'wall', w: 2817, d: 90, h: 1909, place: 'wall', face: 'front', ctrl: 954, action: 'press', mid: 1445, noCtrl: true, noHand: true },
  scrCin: { name: '극장 스크린', en: 'Cinema screen', shape: 'box', look: 'cscreen', style: 'cinema', w: 13000, d: 1500, h: 6600, place: 'floor', face: 'front', ctrl: 3000, action: 'press', noCtrl: true, noHand: true },
  scrImax: { name: '아이맥스 스크린', en: 'IMAX-format screen', shape: 'box', look: 'cscreen', style: 'imax', w: 31000, d: 2500, h: 22400, place: 'floor', face: 'front', ctrl: 3000, action: 'press', noCtrl: true, noHand: true },
  scr150: { name: '프로젝터 스크린 150인치', en: 'Projection screen 150"', shape: 'box', look: 'pscreen', style: 'wall', w: 3481, d: 90, h: 2283, place: 'wall', face: 'front', ctrl: 1141, action: 'press', mid: 1260, noCtrl: true, noHand: true },
  scrTri: { name: '프로젝터 스크린 삼각대 80인치', en: 'Tripod projection screen 80"', shape: 'box', look: 'pscreen', style: 'tripod', w: 1931, d: 900, h: 2200, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noCtrl: true, noHand: true },
  vitS: { name: '유리 진열장 (좌대형 소)', en: 'Museum vitrine, plinth S', shape: 'box', look: 'vitrine', style: 'tall', w: 400, d: 400, h: 1500, place: 'floor', face: 'front', ctrl: 750, action: 'press', noCtrl: true, noHand: true },
  vitM: { name: '유리 진열장 (좌대형 대)', en: 'Museum vitrine, plinth L', shape: 'box', look: 'vitrine', style: 'tall', w: 600, d: 600, h: 1600, place: 'floor', face: 'front', ctrl: 800, action: 'press', noCtrl: true, noHand: true },
  vitT: { name: '유리 진열장 (테이블형)', en: 'Museum vitrine, table case', shape: 'box', look: 'vitrine', style: 'table', w: 1200, d: 600, h: 1100, place: 'floor', face: 'front', ctrl: 550, action: 'press', noCtrl: true, noHand: true },
  dhBar: { name: '문걸이 후크 (직선형)', en: 'Over-door hooks, bar', shape: 'box', look: 'doorhook', style: 'bar', w: 420, d: 70, h: 300, place: 'wall', face: 'front', ctrl: 150, action: 'press', mid: 1850, noCtrl: true, noHand: true },
  dhBall: { name: '문걸이 후크 (원형 볼)', en: 'Over-door hooks, ball tips', shape: 'box', look: 'doorhook', style: 'ball', w: 391, d: 133, h: 279, place: 'wall', face: 'front', ctrl: 160, action: 'press', mid: 1850, noCtrl: true, noHand: true },
  efanB: { name: '선풍기 (날개형)', en: 'Pedestal fan', shape: 'box', look: 'efan', style: 'blade', w: 420, d: 380, h: 1150, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noHand: true, noCtrl: true }, // Play: the blades spin, the head turns side to side
  efanD: { name: '선풍기 (탁상용)', en: 'Desk fan', shape: 'box', look: 'efan', style: 'desk', w: 338, d: 254, h: 428, place: 'table', face: 'front', ctrl: 0, action: 'press', noHand: true, noCtrl: true },
  efanI: { name: '선풍기 (공업용)', en: 'Industrial drum fan', shape: 'box', look: 'efan', style: 'drum', w: 640, d: 285, h: 580, place: 'floor', face: 'front', ctrl: 0, action: 'press', noHand: true, noCtrl: true },
  efanL: { name: '선풍기 (날개 없는 타워)', en: 'Bladeless tower fan', shape: 'box', look: 'efan', style: 'bladeless', w: 230, d: 230, h: 1007, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noHand: true, noCtrl: true },
  hhfanB: { name: '손선풍기 (일반형)', en: 'Handheld fan', shape: 'box', look: 'hhfan', style: 'blade', w: 105, d: 45, h: 235, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  hhfanL: { name: '손선풍기 (냉각팬)', en: 'Cooling handheld fan', shape: 'box', look: 'hhfan', style: 'cool', w: 59, d: 58, h: 188, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  nfan: { name: '넥밴드 선풍기', en: 'Neckband fan', shape: 'box', look: 'nfan', w: 210, d: 200, h: 70, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // round the neck on the shoulders, the ends blowing up at the face
  awnR: { name: '어닝 (접이식)', en: 'Awning, retractable', shape: 'box', look: 'awning', style: 'retract', w: 3000, d: 2000, h: 700, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2300, noCtrl: true, noHand: true }, // a folding-arm shop awning in its cassette, rolled in on Play
  awnD: { name: '어닝 (돔형)', en: 'Awning, dome', shape: 'box', look: 'awning', style: 'dome', w: 1945, d: 610, h: 787, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2300, noCtrl: true, noHand: true },
  awnS: { name: '어닝 (고정 경사형)', en: 'Awning, fixed slope', shape: 'box', look: 'awning', style: 'slope', w: 2553, d: 914, h: 610, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2250, noCtrl: true, noHand: true },
  hdryJ: { name: '핸드 드라이어 (핸즈인)', en: 'Hand dryer (hands-in jet)', shape: 'box', look: 'hdry', style: 'jet', w: 300, d: 230, h: 680, place: 'wall', face: 'front', ctrl: 1000, action: 'press', mid: 720, /* the maker's sheet: its top 1050 mm off the floor */ noHand: true },
  hdryC: { name: '핸드 드라이어 (온풍 소형)', en: 'Hand dryer (compact warm air)', shape: 'box', look: 'hdry', style: 'compact', w: 250, d: 160, h: 280, place: 'wall', face: 'front', ctrl: 1000, action: 'press', mid: 1150, noHand: true },
  winac: { name: '창문형 에어컨', en: 'Window air conditioner', shape: 'box', look: 'winac', w: 400, d: 280, h: 1500, place: 'wall', face: 'front', ctrl: 750, action: 'press', mid: 1650, noHand: true },
  sbar: { name: '사운드바', en: 'Soundbar', shape: 'box', look: 'sbar', w: 900, d: 100, h: 65, place: 'table', face: 'front', ctrl: 32, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  sbarL: { name: '사운드바 (대형)', en: 'Soundbar, large', shape: 'box', look: 'sbar', w: 1200, d: 120, h: 70, place: 'table', face: 'front', ctrl: 35, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  hifiB: { name: '하이파이 스피커 (북쉘프)', en: 'Hi-fi speaker, bookshelf', shape: 'box', look: 'hifi', style: 'book', w: 200, d: 280, h: 330, place: 'table', face: 'front', ctrl: 165, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  hifiT: { name: '하이파이 스피커 (톨보이)', en: 'Hi-fi speaker, floor tower', shape: 'box', look: 'hifi', style: 'tower', w: 220, d: 300, h: 1050, place: 'floor', face: 'front', ctrl: 525, action: 'press', noCtrl: true, noHand: true },
  hifiC: { name: '하이파이 스피커 (원통형)', en: 'Hi-fi speaker, column', shape: 'box', look: 'hifi', style: 'cyl', w: 260, d: 260, h: 1000, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true },
  hifiL: { name: '하이파이 스피커 (렌즈형)', en: 'Hi-fi speaker, cone with lens', shape: 'box', look: 'hifi', style: 'lens', w: 340, d: 340, h: 1050, place: 'floor', face: 'front', ctrl: 525, action: 'press', noCtrl: true, noHand: true },
  hifiLS: { name: '블루투스 스피커 (콘 렌즈형)', en: 'Bluetooth speaker, small cone', shape: 'box', look: 'hifi', style: 'lensS', w: 170, d: 170, h: 360, place: 'table', face: 'front', ctrl: 180, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  bookcase: { name: '책장', en: 'Bookcase', shape: 'box', look: 'bookcase', w: 800, d: 300, h: 1800, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  bookcaseL: { name: '책장 (낮은형)', en: 'Bookcase, low', shape: 'box', look: 'bookcase', w: 800, d: 300, h: 1100, place: 'floor', face: 'front', ctrl: 550, action: 'press', noCtrl: true, noHand: true },
  magX: { name: '매거진랙 (X 프레임)', en: 'Magazine rack, X frame', shape: 'box', look: 'magrack', style: 'xframe', w: 500, d: 400, h: 380, place: 'floor', face: 'front', ctrl: 190, action: 'press', noCtrl: true, noHand: true },
  magS: { name: '매거진랙 (가죽 슬링)', en: 'Magazine rack, leather sling', shape: 'box', look: 'magrack', style: 'sling', w: 502, d: 349, h: 502, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  magL: { name: '매거진랙 (벽기댐 사다리)', en: 'Magazine rack, leaning ladder', shape: 'box', look: 'magrack', style: 'ladder', w: 660, d: 250, h: 1600, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  magW: { name: '매거진랙 (철제 계단식)', en: 'Magazine rack, wire tiers', shape: 'box', look: 'magrack', style: 'wire', w: 401, d: 343, h: 1092, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true },
  magA: { name: '매거진랙 (아치 보드)', en: 'Magazine board, arched', shape: 'box', look: 'magrack', style: 'arch', w: 610, d: 305, h: 1067, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true },
  magC: { name: '책 진열장 (경사 칸)', en: 'Magazine display cabinet', shape: 'box', look: 'magrack', style: 'cubby', w: 1200, d: 400, h: 1000, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true },
  wclockR: { name: '벽시계 원형', en: 'Wall clock, round', shape: 'box', look: 'wclock', style: 'round', w: 300, d: 45, h: 300, place: 'wall', face: 'front', ctrl: 150, action: 'press', mid: 1900, noCtrl: true, noHand: true },
  wclockS: { name: '벽시계 사각', en: 'Wall clock, square', shape: 'box', look: 'wclock', style: 'square', w: 300, d: 45, h: 300, place: 'wall', face: 'front', ctrl: 150, action: 'press', mid: 1900, noCtrl: true, noHand: true },
  extg: { name: '소화기', en: 'Fire extinguisher', shape: 'box', look: 'extg', w: 170, d: 140, h: 480, place: 'floor', face: 'front', ctrl: 240, action: 'press', noCtrl: true, noHand: true },
  cctvB: { name: 'CCTV (불릿형)', en: 'CCTV camera, bullet', shape: 'box', look: 'cctv', style: 'bullet', w: 90, d: 220, h: 120, place: 'wall', face: 'front', ctrl: 60, action: 'press', mid: 2350, noCtrl: true, noHand: true },
  cctvD: { name: 'CCTV (돔형)', en: 'CCTV camera, dome', shape: 'box', look: 'cctv', style: 'dome', w: 130, d: 110, h: 130, place: 'wall', face: 'front', ctrl: 65, action: 'press', mid: 2350, noCtrl: true, noHand: true },
  cctvH: { name: '홈캠', en: 'Home camera', shape: 'box', look: 'cctv', style: 'home', w: 87, d: 85, h: 118, place: 'table', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a pan-and-tilt camera for a shelf
  chime: { name: '도어벨 (풍경)', en: 'Door chime', shape: 'box', look: 'chime', w: 90, d: 70, h: 380, place: 'wall', face: 'front', ctrl: 190, action: 'press', mid: 1780, noCtrl: true, noHand: true },
  rose1: { name: '꽃 한 송이 (장미)', en: 'A single flower (rose)', shape: 'box', look: 'rose', style: 'one', w: 60, d: 60, h: 600, place: 'hand', face: 'front', ctrl: 300, action: 'press', noCtrl: true },
  rose5: { name: '꽃다발 5송이 (장미)', en: 'Flowers, 5 (roses)', shape: 'box', look: 'rose', style: 'b5', w: 200, d: 200, h: 450, place: 'hand', face: 'front', ctrl: 225, action: 'press', noCtrl: true },
  rose10: { name: '꽃다발 10송이 (장미)', en: 'Flowers, 10 (roses)', shape: 'box', look: 'rose', style: 'b10', w: 240, d: 240, h: 500, place: 'hand', face: 'front', ctrl: 250, action: 'press', noCtrl: true },
  rose100: { name: '꽃다발 100송이 (장미)', en: 'Flowers, 100 (roses)', shape: 'box', look: 'rose', style: 'b100', w: 600, d: 600, h: 650, place: 'hand', face: 'front', ctrl: 350, action: 'press', noCtrl: true },
  tapeS: { name: '테이프 디스펜서 (소)', en: 'Tape dispenser, small', shape: 'box', look: 'tape', w: 34, d: 115, h: 62, place: 'desk', face: 'front', ctrl: 35, action: 'press', noCtrl: true, noHand: true },
  tapeG: { name: '택배용 테이프 커터', en: 'Packing tape gun', shape: 'box', look: 'tapegun', w: 80, d: 200, h: 240, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true }, // a pistol-grip tape gun for sealing boxes: 48 mm tape on a hub, a roller and toothed blade at the front
  tapeL: { name: '테이프 디스펜서 (대)', en: 'Tape dispenser, large', shape: 'box', look: 'tape', w: 46, d: 190, h: 100, place: 'desk', face: 'front', ctrl: 65, action: 'press', noCtrl: true, noHand: true },
  aispeakerC: { name: 'AI 스피커 (원통 롱)', en: 'Smart speaker, tall cylinder', shape: 'box', look: 'aispeaker', style: 'cylT', w: 85, d: 85, h: 235, place: 'table', face: 'front', ctrl: 117, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  aispeakerD: { name: 'AI 스피커 (돔형)', en: 'Smart speaker, dome', shape: 'box', look: 'aispeaker', style: 'dome', w: 142, d: 142, h: 172, place: 'table', face: 'front', ctrl: 86, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  aispeakerS: { name: 'AI 스피커 (사선 원통)', en: 'Smart speaker, slanted top', shape: 'box', look: 'aispeaker', style: 'slant', w: 96, d: 96, h: 143, place: 'table', face: 'front', ctrl: 71, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  prtI: { name: '잉크젯 프린터', en: 'Inkjet printer', shape: 'box', look: 'printer', style: 'inkjet', w: 440, d: 340, h: 170, place: 'table', face: 'front', ctrl: 110, action: 'press' },
  prtL: { name: '레이저 프린터', en: 'Laser printer', shape: 'box', look: 'printer', style: 'laser', w: 400, d: 380, h: 260, place: 'table', face: 'front', ctrl: 262, action: 'press' },
  mfpD: { name: '복합기 (프린트·스캔·복사)', en: 'Multifunction printer', shape: 'box', look: 'printer', style: 'mfp', w: 420, d: 400, h: 330, place: 'table', face: 'front', ctrl: 225, action: 'press' }, // Play lifts the scanner lid
  mfpF: { name: '사무용 복합기', en: 'Office copier', shape: 'box', look: 'printer', style: 'copier', w: 620, d: 680, h: 1180, place: 'floor', face: 'front', ctrl: 1010, action: 'press' }, // Play lifts the document feeder
  teapotE: { name: '티팟', en: 'Teapot', shape: 'box', look: 'teapot', style: 'round', w: 420, d: 170, h: 170, place: 'counter', face: 'front', ctrl: 85, action: 'press', noCtrl: true, noHand: true }, // a round-bellied pot for black tea
  teapotK: { name: '다관 (옆손잡이)', en: 'Side-handle teapot', shape: 'box', look: 'teapot', style: 'side', w: 150, d: 150, h: 95, place: 'counter', face: 'front', ctrl: 50, action: 'press', noCtrl: true, noHand: true }, // a small pot for green tea, the handle at right angles to the spout
  teaset: { name: '녹차 다기 세트', en: 'Green tea set', shape: 'box', look: 'teapot', style: 'set', w: 360, d: 220, h: 111, place: 'counter', face: 'front', ctrl: 50, action: 'press', noCtrl: true, noHand: true }, // the side-handled pot, the cooling bowl and two cups on a tray
  teainf: { name: '거름망 티팟', en: 'Infuser teapot', shape: 'box', look: 'teapot', style: 'inf', w: 210, d: 130, h: 160, place: 'counter', face: 'front', ctrl: 80, action: 'press', noCtrl: true, noHand: true }, // a glass pot with a steel mesh infuser
  dripM: { name: '드립 커피메이커', en: 'Drip coffee maker', shape: 'box', look: 'dripmaker', w: 240, d: 260, h: 360, place: 'counter', face: 'front', ctrl: 22, action: 'press' }, // its switch on the base
  moka: { name: '모카포트', en: 'Moka pot', shape: 'box', look: 'moka', w: 190, d: 100, h: 200, place: 'counter', face: 'front', ctrl: 100, action: 'press', noCtrl: true, noHand: true },
  pchFlat: { name: '포장 파우치 (롤 파우치)', en: 'Packaging pouch (flat sachet)', shape: 'box', look: 'dripbag', style: 'flat', w: 120, d: 10, h: 170, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true },
  pchStick: { name: '포장 파우치 (스틱)', en: 'Packaging pouch (stick)', shape: 'box', look: 'dripbag', style: 'stick', w: 36, d: 9, h: 152, place: 'hand', face: 'front', ctrl: 70, action: 'press', noCtrl: true },
  dripbag: { name: '포장 파우치 (스탠딩)', en: 'Packaging pouch (stand-up)', shape: 'box', look: 'dripbag', style: 'stand', w: 140, d: 70, h: 210, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true },
  pchSpout: { name: '포장 파우치 (스파우트)', en: 'Packaging pouch (spout)', shape: 'box', look: 'dripbag', style: 'spout', w: 130, d: 60, h: 225, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true },
  pchGusset: { name: '포장 파우치 (사이드 거셋)', en: 'Packaging pouch (side gusset)', shape: 'box', look: 'dripbag', style: 'gusset', w: 105, d: 60, h: 340, place: 'hand', face: 'front', ctrl: 90, action: 'press', noCtrl: true },
  radio: { name: '라디오', en: 'Portable radio', shape: 'box', look: 'radio', w: 260, d: 90, h: 170, place: 'table', face: 'front', ctrl: 42, action: 'press' },
  pcupT: { name: '종이컵 (티백)', en: 'Paper cup with tea bag', shape: 'cyl', look: 'tocup', w: 70, d: 70, h: 80, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true, det: { lid: 'none', _ld: 'none' } },
  pcup: { name: '종이컵', en: 'Paper cup', shape: 'cyl', look: 'tocup', w: 70, d: 70, h: 80, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true, det: { lid: 'none', _ld: 'none' } }, // a 6.5 oz cup, no lid
  cupdisp: { name: '종이컵 디스펜서', en: 'Paper-cup dispenser', shape: 'box', look: 'cupdisp', w: 100, d: 100, h: 406, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 1350, noHand: true }, // the bottom cup pulled down at ctrl
  ustandR: { name: '우산꽂이 (원형)', en: 'Umbrella stand, round', shape: 'box', look: 'ustand', style: 'round', w: 260, d: 260, h: 500, place: 'floor', face: 'front', ctrl: 500, action: 'press', noCtrl: true, noHand: true },
  ustandS: { name: '우산꽂이 (사각)', en: 'Umbrella stand, square', shape: 'box', look: 'ustand', style: 'square', w: 240, d: 240, h: 520, place: 'floor', face: 'front', ctrl: 520, action: 'press', noCtrl: true, noHand: true },
  castArm: { name: '팔 깁스', en: 'Arm cast', shape: 'box', look: 'cast', style: 'arm', w: 90, d: 90, h: 230, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // made to this person's forearm, the arm held across the front
  castLeg: { name: '다리 깁스', en: 'Leg cast', shape: 'box', look: 'cast', style: 'leg', w: 117, d: 292, h: 406, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // on the right shin, a walking boot over the foot
  castHead: { name: '머리 붕대', en: 'Head bandage', shape: 'box', look: 'cast', style: 'head', w: 180, d: 220, h: 140, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  thermoIR: { name: '비접촉 체온계', en: 'Infrared thermometer', shape: 'box', look: 'thermo', style: 'ir', w: 42, d: 100, h: 150, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true },
  thermoS: { name: '디지털 체온계', en: 'Digital thermometer', shape: 'box', look: 'thermo', style: 'stick', w: 18, d: 10, h: 130, place: 'hand', face: 'front', ctrl: 25, action: 'press', noCtrl: true },
  bscale: { name: '체중계', en: 'Scale', shape: 'box', look: 'bscale', style: 'glass', w: 300, d: 300, h: 25, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  bscaleS: { name: '체지방 체중계', en: 'Body-composition scale', shape: 'box', look: 'bscale', style: 'smart', w: 300, d: 300, h: 26, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  bpm: { name: '혈압계', en: 'Blood pressure monitor', shape: 'box', look: 'bpm', w: 260, d: 150, h: 70, place: 'table', face: 'front', ctrl: 40, action: 'press', posture: 'sit' }, // an upper-arm type, its cuff laid beside it
  bpmH: { name: '혈압계 (병원용 팔 넣는 형)', en: 'Hospital arm-in BP monitor', shape: 'box', look: 'bpmH', w: 360, d: 520, h: 330, place: 'table', face: 'front', ctrl: 300, action: 'press', posture: 'sit' }, // the automatic kind in clinic waiting rooms: the arm slides into a tunnel cuff
  maskKF: { name: '마스크 (KF94)', en: 'Face mask (KF94)', shape: 'box', look: 'fmask', style: 'kf', w: 210, d: 60, h: 105, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // the three-panel folding kind, about 21 cm wide flat
  maskDB: { name: '마스크 (새부리형)', en: 'Face mask (bird-beak)', shape: 'box', look: 'fmask', style: 'sb', w: 190, d: 55, h: 110, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // two halves joined down a vertical middle seam, a soft beak in profile, snug at the cheeks
  maskDT: { name: '마스크 (덴탈)', en: 'Face mask (dental)', shape: 'box', look: 'fmask', style: 'dt', w: 175, d: 20, h: 95, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // the flat three-pleat kind, about 175 x 95 mm flat
  goggles: { name: '보안경 (투명 고글)', en: 'Clear safety goggles', shape: 'box', look: 'goggles', w: 172, d: 70, h: 82, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // the wraparound kind for labs and workshops, on an elastic strap
  steth: { name: '청진기', en: 'Stethoscope', shape: 'box', look: 'steth', w: 45, d: 15, h: 700, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // worn round the neck: chestpiece about 4.5 cm across, the tube about 70 cm
  eyechart: { name: '시력표', en: 'Eye chart', shape: 'box', look: 'eyechart', w: 300, d: 12, h: 600, place: 'wall', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true, mid: 1300 }, // a wall chart of tumbling Es, read from a few metres away
  aed: { name: '자동심장충격기 (AED 보관함)', en: 'AED wall cabinet', shape: 'box', look: 'aed', w: 400, d: 200, h: 520, place: 'wall', face: 'front', ctrl: 220, action: 'press', mid: 1200 }, // a defibrillator in its wall cabinet, the box about 40 × 43 cm, its middle about 1.2 m up
  gluco: { name: '혈당 측정기', en: 'Blood glucose meter', shape: 'box', look: 'gluco', w: 52, d: 18, h: 92, place: 'hand', face: 'front', ctrl: 22, action: 'press', noCtrl: true },
  pillbox: { name: '요일 약통', en: '7-day pill organizer', shape: 'box', look: 'pillbox', w: 170, d: 40, h: 22, place: 'table', face: 'front', ctrl: 22, action: 'press', posture: 'sit', noCtrl: true, noHand: true },
  syringe1: { name: '주사기 1 mL', en: 'Syringe 1 mL', shape: 'box', look: 'syringe', w: 10, d: 10, h: 154, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  syringe3: { name: '주사기 3 mL', en: 'Syringe 3 mL', shape: 'box', look: 'syringe', w: 17, d: 17, h: 122, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  syringe5: { name: '주사기 5 mL', en: 'Syringe 5 mL', shape: 'box', look: 'syringe', w: 21, d: 21, h: 139, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  syringe: { name: '주사기 10 mL', en: 'Syringe 10 mL', shape: 'box', look: 'syringe', w: 27, d: 27, h: 158, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  syringe20: { name: '주사기 20 mL', en: 'Syringe 20 mL', shape: 'box', look: 'syringe', w: 34, d: 34, h: 185, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  syringe50: { name: '주사기 50 mL', en: 'Syringe 50 mL', shape: 'box', look: 'syringe', w: 48, d: 48, h: 230, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true },
  dental: { name: '치과 의자', en: 'Dental chair', shape: 'box', look: 'dental', w: 700, d: 1800, h: 1900, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // reclined, the light over the head, the tray and cuspidor at its sides
  stretchP: { name: '이송용 들것 (접이식)', en: 'Carry stretcher (folding)', shape: 'box', look: 'stretch', style: 'pole', w: 550, d: 2100, h: 160, place: 'floor', face: 'front', ctrl: 160, action: 'press', noCtrl: true, noHand: true }, // two poles with rubber grips, canvas between, a hinge in the middle, stirrup feet; or a folding aluminium frame with corner hand-holes: about 2.1 m x 0.55 m
  stretchT: { name: '구급차용 들것 (스트레처)', en: 'Ambulance stretcher', shape: 'box', look: 'stretch', style: 'trolley', w: 560, d: 1950, h: 880, place: 'floor', face: 'front', ctrl: 880, action: 'press', noCtrl: true, noHand: true }, // aluminium frame on scissor legs and castors, the mattress top about 880 mm, guard rails, IV pole
  optable: { name: '수술대', en: 'Operating table', shape: 'box', look: 'optable', w: 1200, d: 2000, h: 2100, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // the top at 900 mm, a surgical light on its stand
  jumprope: { name: '줄넘기', en: 'Skipping rope', shape: 'box', look: 'crutch', style: 'rope', w: 440, d: 350, h: 1000, place: 'floor', face: 'top', ctrl: 850, action: 'press' }, // a 2.7 m rope, the handles at the hips, the loop on the floor behind the heels
  trekpole: { name: '등산 스틱', en: 'Trekking poles', shape: 'box', look: 'crutch', style: 'trek', w: 560, d: 220, h: 1250, place: 'floor', face: 'top', ctrl: 1000, action: 'press' }, // a pair, set so the forearm is level holding the grip
  crutchF: { name: '목발 (팔꿈치형)', en: 'Forearm crutches', shape: 'box', look: 'crutch', style: 'fore', w: 560, d: 220, h: 1040, place: 'floor', face: 'top', ctrl: 820, action: 'press', noCtrl: true }, // a pair, the grips at the wrist when the arms hang
  crutchU: { name: '목발 (겨드랑이형)', en: 'Underarm crutches', shape: 'box', look: 'crutch', style: 'under', w: 640, d: 220, h: 1250, place: 'floor', face: 'top', ctrl: 820, action: 'press', noCtrl: true }, // the pad two fingers below the armpit
  barre: { name: '발레 바', en: 'Ballet barre', shape: 'box', look: 'barre', w: 1500, d: 450, h: 1080, place: 'floor', face: 'front', ctrl: 1050, action: 'press' }, // the upper rail at the waist; both hands on it
  vault: { name: '뜀틀', en: 'Vaulting box', shape: 'box', look: 'vault', w: 1200, d: 800, h: 1100, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noCtrl: true, noHand: true },
  hjump: { name: '높이뛰기대', en: 'High-jump stands', shape: 'box', look: 'hjump', w: 4200, d: 3500, h: 2500, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noHand: true, noCtrl: true }, // the crossbar's height is the control
  pullup: { name: '턱걸이대 (파워타워)', en: 'Pull-up station (power tower)', shape: 'box', look: 'pullup', w: 1150, d: 1350, h: 2300, place: 'floor', face: 'front', ctrl: 2170, action: 'press', noCtrl: true, noHand: true },
  conveyor: { name: '컨베이어 벨트', en: 'Belt conveyor', shape: 'box', look: 'conveyor', w: 3000, d: 600, h: 850, place: 'floor', face: 'front', ctrl: 910, action: 'press' }, // a work-height line: the stop button on the front, cartons move on Play
  bow: { name: '양궁 활 (리커브)', en: 'Recurve bow', shape: 'box', look: 'bow', w: 1000, d: 40, h: 1700, place: 'hand', face: 'front', ctrl: 850, action: 'press', noCtrl: true }, // 68 in, held at the grip
  ballSoc: { name: '축구공 5호', en: 'Football (size 5)', shape: 'box', look: 'ball', style: 'soccer', w: 220, d: 220, h: 220, place: 'hand', face: 'front', ctrl: 110, action: 'press', noCtrl: true },
  ballBas: { name: '농구공 7호', en: 'Basketball (size 7)', shape: 'box', look: 'ball', style: 'basket', w: 240, d: 240, h: 240, place: 'hand', face: 'front', ctrl: 120, action: 'press', noCtrl: true },
  whistle: { name: '호루라기', en: 'Whistle', shape: 'box', look: 'whistle', w: 20, d: 50, h: 26, place: 'head', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a pea whistle on its lanyard round the neck
  megaph: { name: '확성기', en: 'Megaphone', shape: 'box', look: 'megaph', w: 230, d: 340, h: 300, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a hand megaphone held by its pistol grip: Play lifts it to the mouth
  thunder: { name: '응원 막대풍선', en: 'Thundersticks', shape: 'box', look: 'thunder', w: 100, d: 100, h: 600, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // a pair of inflatable cheering sticks, one in each fist: Play bangs them together
  bglove: { name: '권투 글러브', en: 'Boxing gloves', shape: 'box', look: 'bglove', w: 173, d: 122, h: 351, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // 12 oz training gloves, worn on both fists in guard; Play throws a straight right
  heavybag: { name: '샌드백', en: 'Heavy bag', shape: 'box', look: 'heavybag', w: 1200, d: 1300, h: 2300, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // a 120 cm, 35 kg bag on an L stand; Play knocks it swinging
  bring: { name: '권투 링', en: 'Boxing ring', shape: 'box', look: 'bring', w: 7300, d: 7300, h: 2500, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // 6.1 m inside the ropes, the platform 1 m up, four ropes 46-137 cm over the canvas
  ballBase: { name: '야구공', en: 'Baseball', shape: 'box', look: 'ball', style: 'baseball', w: 73, d: 73, h: 73, place: 'hand', face: 'front', ctrl: 36, action: 'press', noCtrl: true },
  bat: { name: '야구 배트', en: 'Baseball bat', shape: 'box', look: 'racket', style: 'bat', w: 66, d: 66, h: 840, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true }, // a 33-inch bat held at the handle; Play swings it
  mitt: { name: '야구 글러브', en: 'Baseball glove', shape: 'box', look: 'mitt', w: 200, d: 120, h: 300, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // an 11.75-inch fielder's glove on the left hand, held up ready for the catch; Play reaches out for the ball
  ballTen: { name: '테니스공', en: 'Tennis ball', shape: 'box', look: 'ball', style: 'tennis', w: 67, d: 67, h: 67, place: 'hand', face: 'front', ctrl: 33, action: 'press', noCtrl: true },
  ballShu: { name: '배드민턴 셔틀콕', en: 'Shuttlecock', shape: 'box', look: 'ball', style: 'shuttle', w: 65, d: 65, h: 85, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  ballGolf: { name: '골프공', en: 'Golf ball', shape: 'box', look: 'ball', style: 'golf', w: 43, d: 43, h: 43, place: 'hand', face: 'front', ctrl: 21, action: 'press', noCtrl: true },
  ballPing: { name: '탁구공', en: 'Ping-pong ball', shape: 'box', look: 'ball', style: 'ping', w: 40, d: 40, h: 40, place: 'hand', face: 'front', ctrl: 20, action: 'press', noCtrl: true },
  ballBowl: { name: '볼링공', en: 'Bowling ball', shape: 'box', look: 'ball', style: 'bowl', w: 218, d: 218, h: 218, place: 'hand', face: 'front', ctrl: 109, action: 'press', noCtrl: true },
  golfclub: { name: '골프채', en: 'Golf club', shape: 'box', look: 'golfclub', w: 100, d: 550, h: 830, place: 'floor', face: 'top', ctrl: 900, action: 'press' }, // an iron on its sole, the hand on the grip's top; the ball in front of it
  fishrod: { name: '낚싯대 (스피닝)', en: 'Spinning fishing rod', shape: 'box', look: 'fishrod', w: 60, d: 110, h: 2100, place: 'hand', face: 'front', ctrl: 360, action: 'press', noCtrl: true },
  golfbagS: { name: '골프백 (스탠드백)', en: 'Golf stand bag', shape: 'box', look: 'golfbag', style: 'stand', w: 300, d: 420, h: 1200, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  golfbagC: { name: '골프백 (카트백)', en: 'Golf cart bag', shape: 'box', look: 'golfbag', style: 'cart', w: 330, d: 330, h: 1250, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true },
  minigolf: { name: '미니골프 홀', en: 'Mini golf hole', shape: 'box', look: 'minigolf', w: 900, d: 6250, h: 650, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  green: { name: '골프 그린', en: 'Putting green', shape: 'box', look: 'green', w: 20000, d: 16000, h: 2130, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  puck: { name: '하키 퍽', en: 'Hockey puck', shape: 'box', look: 'puck', w: 76, d: 76, h: 25, place: 'hand', face: 'front', ctrl: 12, action: 'press', noCtrl: true },
  hstick: { name: '하키 스틱', en: 'Hockey stick', shape: 'box', look: 'hstick', w: 320, d: 800, h: 860, place: 'floor', face: 'front', ctrl: 860, action: 'press', noHand: true }, // leant forward, the blade flat on the ice; the puck by it
  rink: { name: '아이스링크', en: 'Ice rink', shape: 'box', look: 'rink', w: 60000, d: 30000, h: 1220, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  wbenchF: { name: '플랫 벤치', en: 'Flat bench', shape: 'box', look: 'wbenchF', w: 520, d: 1220, h: 440, place: 'floor', face: 'top', ctrl: 440, action: 'press', noCtrl: true, noHand: true }, // a flat weight bench, lain on: pad 300 wide, 440 high, the feet on the floor either side
  wbenchA: { name: '조절식 벤치', en: 'Adjustable bench', shape: 'box', look: 'wbenchA', w: 600, d: 1300, h: 450, place: 'floor', face: 'top', ctrl: 450, action: 'press', noCtrl: true, noHand: true }, // seat + back pad, the back raised 0-85 degrees on a ladder rack
  climb: { name: '클라이밍 벽', en: 'Climbing wall', shape: 'box', look: 'climb', w: 3600, d: 2600, h: 4200, place: 'floor', face: 'front', ctrl: 1500, action: 'press', noCtrl: true, noHand: true }, // a bouldering wall leaning out over a crash mat, holds bolted on
  track: { name: '육상 트랙', en: 'Athletics track', shape: 'box', look: 'track', w: 178000, d: 94000, h: 1067, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // the 400 m oval, eight lanes
  pitch: { name: '축구장', en: 'Football pitch', shape: 'box', look: 'pitch', w: 105000, d: 68000, h: 2440, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true }, // 105 x 68 m, a goal at each end
  planeF: { name: '비행기 일등석', en: 'First-class airline suite', shape: 'box', look: 'planeF', w: 1500, d: 2300, h: 1300, place: 'floor', face: 'top', ctrl: 700, action: 'press', noCtrl: true, noHand: true }, // one wide seat in its suite: side console, ottoman, screen
  theatre: { name: '극장 의자', en: 'Theatre seats', shape: 'box', look: 'theatre', w: 1900, d: 1500, h: 1050, place: 'floor', face: 'top', ctrl: 700, action: 'press', noCtrl: true, noHand: true }, // a row of three flip seats; the empty ones stay folded up
  planeT: { name: '기차 좌석', en: 'Train seats', shape: 'box', look: 'plane', style: 'train', w: 1150, d: 1900, h: 1300, place: 'floor', face: 'top', ctrl: 700, action: 'press', noCtrl: true, noHand: true }, // a high-speed train's pair of seats and the one in front (about 98 cm pitch): wing headrests, fixed arms, a wooden tray that folds down on Play
  plane: { name: '비행기 일반석', en: 'Economy airline seats', shape: 'box', look: 'plane', w: 1030, d: 1700, h: 1150, place: 'floor', face: 'top', ctrl: 700, action: 'press', noCtrl: true, noHand: true }, // my seat, my neighbour's, the seat in front (81 cm pitch); its tray folds down on Play
  bcourt: { name: '농구 코트', en: 'Basketball court', shape: 'box', look: 'bcourt', w: 28000, d: 15000, h: 3950, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  bdcourt: { name: '배드민턴 코트', en: 'Badminton court', shape: 'box', look: 'bdcourt', w: 6100, d: 13400, h: 1550, place: 'floor', face: 'top', ctrl: 0, action: 'press', noCtrl: true, noHand: true },
  racketB: { name: '배드민턴 라켓', en: 'Badminton racket', shape: 'box', look: 'racket', style: 'bad', w: 230, d: 20, h: 665, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true },
  pbat: { name: '탁구채', en: 'Table-tennis bat', shape: 'box', look: 'racket', style: 'ping', w: 152, d: 25, h: 258, place: 'hand', face: 'front', ctrl: 100, action: 'press', noCtrl: true },
  bowlane: { name: '볼링 레인', en: 'Bowling lane', shape: 'box', look: 'bowlane', w: 1524, d: 25000, h: 2000, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true }, // the approach, the 18.29 m lane, ten pins at the end
  atarget: { name: '양궁 과녁 (70m·1220mm)', en: 'Archery target (70 m, 1220 mm face)', shape: 'box', look: 'atarget', w: 1300, d: 900, h: 2000, place: 'floor', face: 'front', ctrl: 1300, action: 'press', noCtrl: true, noHand: true },
  pistol: { name: '사격 권총 (10m 공기권총)', en: 'Air pistol (10 m)', shape: 'box', look: 'pistol', w: 50, d: 400, h: 150, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // sport shooting, held by the grip
  rifle50: { name: '사격 소총 (50m)', en: 'Target rifle (50 m)', shape: 'box', look: 'rifle', style: '50', w: 700, d: 1300, h: 1000, place: 'floor', face: 'front', ctrl: 860, action: 'press' }, // on the bench, the grip at the control
  rifle300: { name: '장거리 소총 (300m)', en: 'Long-range rifle (300 m)', shape: 'box', look: 'rifle', style: '300', w: 762, d: 1400, h: 1000, place: 'floor', face: 'front', ctrl: 860, action: 'press' },
  magnif: { name: '돋보기', en: 'Magnifier', shape: 'box', look: 'magnif', w: 100, d: 16, h: 195, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true },
  jet: { name: '비행기 (실물 크기)', en: 'Airliner, full size', shape: 'box', look: 'jet', w: 35800, d: 37570, h: 11760, place: 'floor', face: 'front', ctrl: 3400, action: 'press', noCtrl: true, noHand: true }, // a single-aisle airliner on its wheels: wingspan × length × the fin's top
  train: { name: '기차 (선두차 1량)', en: "Train, lead car", shape: 'box', look: 'train', w: 3150, d: 26250, h: 3650, place: 'floor', face: 'front', ctrl: 1150, action: 'press', noCtrl: true, noHand: true }, // a high-speed train's lead car on its rails
  yacht: { name: '요트 (12m)', en: 'Motor yacht, 12 m', shape: 'box', look: 'yacht', w: 3800, d: 12000, h: 3200, place: 'floor', face: 'front', ctrl: 2240, action: 'press' }, // standing at the wheel in the cockpit
  mgym: { name: '멀티 홈짐 (랫풀다운·체스트프레스)', en: 'Multi-gym (lat pulldown, chest press)', look: 'mgym', w: 1500, d: 1250, h: 2100, ctrl: 1660, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  hack: { name: '핵 스쿼트 머신', en: 'Hack squat machine', look: 'hack', w: 1550, d: 2160, h: 1500, ctrl: 900, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  trampSR: { name: '트램폴린 (소형·원형)', en: 'Trampoline (small, round)', look: 'tramp', style: 'SR', w: 1016, d: 1016, h: 330, ctrl: 230, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  trampSS: { name: '트램폴린 (소형·사각)', en: 'Trampoline (small, square)', look: 'tramp', style: 'SS', w: 1000, d: 1000, h: 230, ctrl: 230, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  trampLR: { name: '트램폴린 (대형·원형)', en: 'Trampoline (large, round)', look: 'tramp', style: 'LR', w: 3660, d: 3660, h: 2700, ctrl: 900, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  trampLS: { name: '트램폴린 (대형·사각)', en: 'Trampoline (large, square)', look: 'tramp', style: 'LS', w: 3000, d: 3000, h: 2700, ctrl: 900, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  spiral: { name: '나선형 계단', en: 'Spiral staircase', shape: 'box', look: 'spiral', w: 1600, d: 1600, h: 3000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a 1.6 m diameter, 17 risers of 176 to a 3 m storey
  mwalk: { name: '무빙워크', en: 'Moving walkway', shape: 'box', look: 'mwalk', w: 2000, d: 12000, h: 1000, place: 'floor', face: 'top', ctrl: 950, action: 'press', noCtrl: true, noHand: true }, // a 1.4 m pallet, flush in the floor; airport ones run much longer
  escal: { name: '에스컬레이터', en: 'Escalator', look: 'escal', w: 1600, d: 10500, h: 5000, ctrl: 950, shape: 'box', place: 'floor', face: 'top', action: 'press', noCtrl: true, noHand: true },
  pslide: { name: '미끄럼틀', en: 'Playground slide', shape: 'box', look: 'pslide', w: 800, d: 2600, h: 1800, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true },
  archC: { name: '아치 몰딩', en: 'Arch casing', shape: 'box', look: 'arch', style: 'casing', w: 1040, d: 150, h: 2400, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true }, // a half-round head and jambs round a 900 mm opening
  archW: { name: '아치 벽', en: 'Arched wall', shape: 'box', look: 'arch', style: 'wall', w: 2440, d: 120, h: 2440, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true },
  colI: { name: '기둥 (이오니아식)', en: 'Column, Ionic', shape: 'box', look: 'col', style: 'ionic', w: 425, d: 410, h: 2440, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true }, // a 12-inch fluted shaft, 8 ft overall (HB&G PermaCast); a 12 in Scamozzi capital, abacus 16 3/4 in, 4 7/8 in high; plinth 16 1/8 in
  colC: { name: '기둥 (콘크리트 원형)', en: 'Column, round concrete', shape: 'box', look: 'col', style: 'concrete', w: 800, d: 800, h: 4000, place: 'floor', face: 'front', ctrl: 2000, action: 'press', noCtrl: true, noHand: true }, // 800 mm round, a double-height hall
  mfacC: { name: '미디어 파사드 (코너형)', en: 'Media facade, corner', shape: 'box', look: 'mfac', style: 'corner', w: 62000, d: 24000, h: 30300, place: 'floor', face: 'front', ctrl: 15000, action: 'press', noCtrl: true, noHand: true }, // COEX K-pop Square: 80.9 x 20.1 m of screen round the corner on a podium
  shopfT: { name: '상점 파사드 (타일)', en: 'Shop front, tiled', shape: 'box', look: 'shopf', style: 'tile', w: 6000, d: 1000, h: 4000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a small tiled shop front: knee wall, timber window and door, two steps
  shopfS: { name: '상점 파사드 (스터코)', en: 'Shop front, stucco', shape: 'box', look: 'shopf', style: 'stucco', w: 5400, d: 600, h: 3800, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a white plastered shop front: oak door and fixed pane, name above
  pergL: { name: '파고라 (루버형)', en: 'Pergola, louvred', shape: 'box', look: 'pergola', style: 'louver', w: 3000, d: 4000, h: 2500, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true }, // aluminium louvred pergola, 120 mm posts, blades open on Play
  pergW: { name: '파고라 (목재 쉼터)', en: 'Pergola, timber shelter', shape: 'box', look: 'pergola', style: 'wood', w: 2400, d: 2400, h: 2400, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noCtrl: true, noHand: true }, // a park shelter: steel frame, timber slats and screens, two benches
  robarm: { name: '로봇팔 (협동로봇)', en: 'Robot arm (cobot)', shape: 'box', look: 'robarm', w: 1200, d: 600, h: 1700, place: 'floor', face: 'front', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // a 6-joint cobot (UR5e-class: base Ø149, reach 850) on a profile bench
  ironbd: { name: '다리미판', en: 'Ironing board', shape: 'box', look: 'ironbd', w: 1495, d: 490, h: 900, place: 'floor', face: 'top', ctrl: 900, action: 'press', noCtrl: true, noHand: true }, // a standing ironing board, 124 x 45 cm top, 75-98 cm high
  fireC: { name: '벽난로 (클래식 맨틀)', en: 'Fireplace, classic mantel', shape: 'box', look: 'fireplace', style: 'classic', w: 1219, d: 249, h: 1049, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // an electric fireplace in a painted mantel (48" suites)
  fireM: { name: '벽난로 (모던 라인형)', en: 'Fireplace, modern linear', shape: 'box', look: 'fireplace', style: 'modern', w: 3050, d: 500, h: 2390, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // a boxed-out wall with a long linear burner slot
  mfacF: { name: '미디어 파사드 (건물 전면)', en: 'Media facade, whole front', shape: 'box', look: 'mfac', style: 'flat', w: 99000, d: 30000, h: 81900, place: 'floor', face: 'front', ctrl: 40000, action: 'press', noCtrl: true, noHand: true }, // Seoul Square: 99 x 78 m of screen
  hfan: { name: '접이식 부채', en: 'Folding fan', shape: 'box', look: 'hfan', w: 30, d: 16, h: 225, place: 'hand', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // Play opens it out
  streetlight: { name: '가로등', en: 'Streetlight', shape: 'box', look: 'streetlight', w: 300, d: 1200, h: 4500, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // a pole and a head arching out over the path
  ledstrip: { name: 'LED 스트립', en: 'LED strip', shape: 'box', look: 'ledstrip', w: 1000, d: 15, h: 18, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 1800, noCtrl: true, noHand: true }, // an aluminium channel with a lit diffuser
  stagelight: { name: '무대 조명', en: 'Stage lights', shape: 'box', look: 'stagelight', w: 1200, d: 700, h: 2000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // two par cans on a tripod T-bar
  traffic: { name: '보행자 신호등', en: 'Pedestrian signal', style: 'ped', shape: 'box', look: 'traffic', w: 400, d: 400, h: 3500, place: 'floor', face: 'front', ctrl: 1070, action: 'press' }, // the pedestrian push button on the pole at ctrl
  trafficC: { name: '보행자 신호등 (잔여시간)', en: 'Pedestrian signal with countdown', style: 'pedcd', shape: 'box', look: 'traffic', w: 400, d: 400, h: 3500, place: 'floor', face: 'front', ctrl: 1070, action: 'press' }, // the walking figure with the seconds left counting down below it
  trafficV: { name: '차량 신호등', en: 'Traffic signal (vehicles)', shape: 'box', look: 'traffic', style: 'car', w: 9000, d: 600, h: 6500, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // the four-lamp heads on a mast arm over the road
  trafficD: { name: '디지털 신호등 (LED 바)', en: 'Digital traffic signal (LED bar)', shape: 'box', look: 'traffic', style: 'digital', w: 9000, d: 600, h: 7000, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true }, // an LED bar along the arm lit in the signal's color
  signB: { name: '간판 (전면)', en: 'Shop sign, fascia', shape: 'box', look: 'signb', style: 'box', w: 1800, d: 120, h: 450, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2700, noCtrl: true, noHand: true },
  signP: { name: '돌출 간판', en: 'Shop sign, blade', shape: 'box', look: 'signb', style: 'blade', w: 120, d: 620, h: 600, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2600, noCtrl: true, noHand: true },
  banL: { name: '현수막 (가로)', en: 'Banner, long', shape: 'box', look: 'wbanner', w: 5000, d: 30, h: 900, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2600, noCtrl: true, noHand: true },
  banW: { name: '현수막 (대형 가로)', en: 'Banner, large landscape', shape: 'box', look: 'wbanner', w: 3000, d: 30, h: 1500, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2000, noCtrl: true, noHand: true },
  banT: { name: '현수막 (세로)', en: 'Banner, portrait', shape: 'box', look: 'wbanner', w: 900, d: 30, h: 3000, place: 'wall', face: 'front', ctrl: 0, action: 'press', mid: 2300, noCtrl: true, noHand: true },
  giftS: { name: '선물상자 S', en: 'Gift box S', shape: 'box', look: 'giftbox', w: 120, d: 120, h: 90, place: 'hand', face: 'front', ctrl: 45, action: 'press', noCtrl: true },
  giftM: { name: '선물상자 M', en: 'Gift box M', shape: 'box', look: 'giftbox', w: 220, d: 180, h: 110, place: 'hand', face: 'front', ctrl: 55, action: 'press', noCtrl: true },
  giftL: { name: '선물상자 L', en: 'Gift box L', shape: 'box', look: 'giftbox', w: 340, d: 260, h: 150, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true },
  rboxS: { name: '제품 박스 S', en: 'Retail box S', shape: 'box', look: 'rbox', w: 66, d: 50, h: 160, place: 'hand', face: 'front', ctrl: 80, action: 'press', noCtrl: true },
  rboxM: { name: '제품 박스 M', en: 'Retail box M', shape: 'box', look: 'rbox', w: 200, d: 100, h: 280, place: 'hand', face: 'front', ctrl: 140, action: 'press', noCtrl: true },
  rboxL: { name: '제품 박스 L', en: 'Retail box L', shape: 'box', look: 'rbox', w: 520, d: 286, h: 521, place: 'hand', face: 'front', ctrl: 260, action: 'press', noCtrl: true },
  swheel: { name: '레이싱 휠', en: 'Racing wheel', shape: 'box', look: 'swheel', w: 300, d: 320, h: 300, place: 'table', face: 'front', ctrl: 150, action: 'press', posture: 'sit', noHand: true }, // clamped to the desk edge
  ctlBox: { name: '노브·다이얼 컨트롤러', en: 'Knob & dial controller', shape: 'box', look: 'ctlbox', w: 116, d: 101, h: 44, place: 'desk', face: 'top', ctrl: 44, action: 'press', posture: 'sit' }, // a one-hand editing controller beside a pen tablet: knob, dial, scroll wheel, keys
  ctlKnob: { name: '다이얼 노브', en: 'Dial knob', shape: 'box', look: 'knob', w: 60, d: 60, h: 42, place: 'desk', face: 'top', ctrl: 42, action: 'press', posture: 'sit' }, // a heavy round knob with a light ring at its foot
  bag5: { name: '종량제 봉투 5L (묶음)', en: 'Rubbish bag 5 L, tied', shape: 'box', look: 'trashbag', w: 210, d: 190, h: 300, place: 'hand', face: 'front', ctrl: 290, action: 'press', noCtrl: true },
  bag10: { name: '종량제 봉투 10L (묶음)', en: 'Rubbish bag 10 L, tied', shape: 'box', look: 'trashbag', w: 260, d: 230, h: 380, place: 'hand', face: 'front', ctrl: 370, action: 'press', noCtrl: true },
  bag20: { name: '종량제 봉투 20L (묶음)', en: 'Rubbish bag 20 L, tied', shape: 'box', look: 'trashbag', w: 320, d: 290, h: 480, place: 'hand', face: 'front', ctrl: 470, action: 'press', noCtrl: true },
  bag50: { name: '종량제 봉투 50L (묶음)', en: 'Rubbish bag 50 L, tied', shape: 'box', look: 'trashbag', w: 430, d: 390, h: 640, place: 'floor', face: 'front', ctrl: 630, action: 'press', noCtrl: true },
  bag75: { name: '종량제 봉투 75L (묶음)', en: 'Rubbish bag 75 L, tied', shape: 'box', look: 'trashbag', w: 490, d: 440, h: 740, place: 'floor', face: 'front', ctrl: 730, action: 'press', noCtrl: true },
  bag100: { name: '종량제 봉투 100L (묶음)', en: 'Rubbish bag 100 L, tied', shape: 'box', look: 'trashbag', w: 540, d: 490, h: 820, place: 'floor', face: 'front', ctrl: 810, action: 'press', noCtrl: true },
  pentabS: { name: '펜 태블릿 S', en: 'Pen tablet S', shape: 'box', look: 'pentab', style: 'pad', w: 200, d: 160, h: 9, place: 'desk', face: 'top', ctrl: 9, action: 'press', posture: 'sit' },
  pentabM: { name: '펜 태블릿 M', en: 'Pen tablet M', shape: 'box', look: 'pentab', style: 'pad', w: 280, d: 190, h: 9, place: 'desk', face: 'top', ctrl: 9, action: 'press', posture: 'sit' },
  pentabD: { name: '액정 타블렛', en: 'Pen display', shape: 'box', look: 'pentab', style: 'display', w: 420, d: 300, h: 160, place: 'desk', face: 'top', ctrl: 80, action: 'press', posture: 'sit' }, // leaning back on its stand
  rtub: { name: '원형 월풀 욕조', en: 'Round whirlpool tub', shape: 'box', look: 'rtub', w: 1800, d: 1800, h: 650, place: 'floor', face: 'top', ctrl: 650, action: 'press', noCtrl: true, noHand: true },
  fspa: { name: '족욕기', en: 'Foot spa', shape: 'box', look: 'fspa', w: 420, d: 380, h: 260, place: 'floor', face: 'top', ctrl: 260, action: 'press', noHand: true }, // the panel on its front rim
  sauna1: { name: '적외선 사우나 (1인)', en: 'Infrared sauna, 1 person', shape: 'box', look: 'sauna', w: 950, d: 950, h: 1900, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true, noCtrl: true },
  sauna2: { name: '적외선 사우나 (2~3인)', en: 'Infrared sauna, 2–3 people', shape: 'box', look: 'sauna', w: 1500, d: 1100, h: 1900, place: 'floor', face: 'front', ctrl: 1050, action: 'press', noHand: true, noCtrl: true },
  hsauna: { name: '반신욕 사우나', en: 'Half-body sauna', shape: 'box', look: 'hsauna', w: 760, d: 900, h: 860, place: 'floor', face: 'front', ctrl: 800, action: 'press', noHand: true, noCtrl: true }, // you sit inside with your head out the top
  steamer: { name: '찜기', en: 'Steamer pot', shape: 'box', look: 'steamer', w: 300, d: 260, h: 260, place: 'counter', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  booth: { name: '1인 부스', en: 'Phone & study booth', shape: 'box', look: 'booth', w: 1100, d: 1300, h: 2250, place: 'floor', face: 'front', ctrl: 0, action: 'press', noCtrl: true }, // the glass door opens on Play; nothing to operate: the hands rest on the desk
  lboxS: { name: '리빙박스 소 (15L)', en: 'Lidded storage box S, 15 L', shape: 'box', look: 'livingbox', w: 380, d: 280, h: 200, place: 'floor', face: 'front', ctrl: 188, action: 'press', noCtrl: true, noHand: true },
  lboxM: { name: '리빙박스 중 (35L)', en: 'Lidded storage box M, 35 L', shape: 'box', look: 'livingbox', w: 480, d: 360, h: 280, place: 'floor', face: 'front', ctrl: 268, action: 'press', noCtrl: true, noHand: true },
  lboxL: { name: '리빙박스 대 (60L)', en: 'Lidded storage box L, 60 L', shape: 'box', look: 'livingbox', w: 580, d: 420, h: 330, place: 'floor', face: 'front', ctrl: 318, action: 'press', noCtrl: true, noHand: true },
  lboxXL: { name: '리빙박스 특대 (85L)', en: 'Lidded storage box XL, 85 L', shape: 'box', look: 'livingbox', w: 680, d: 470, h: 380, place: 'floor', face: 'front', ctrl: 368, action: 'press', noCtrl: true, noHand: true },
  lboxSlim: { name: '리빙박스 침대밑 (슬림)', en: 'Under-bed storage box', shape: 'box', look: 'livingbox', w: 780, d: 440, h: 180, place: 'floor', face: 'front', ctrl: 168, action: 'press', noCtrl: true, noHand: true },
  petfount: { name: '반려동물 정수기', en: 'Pet water fountain', shape: 'box', look: 'petfount', w: 190, d: 190, h: 160, place: 'floor', face: 'top', ctrl: 160, action: 'press', noCtrl: true, noHand: true }, // a 2-litre circulating fountain
  feeder: { name: '자동 급식기', en: 'Automatic pet feeder', shape: 'box', look: 'feeder', w: 200, d: 330, h: 380, place: 'floor', face: 'top', ctrl: 386, action: 'press', noCtrl: true, noHand: true },
  hamsterS: { name: '햄스터 케이지 (소형)', en: 'Hamster cage, small', shape: 'box', look: 'hamster', w: 470, d: 300, h: 300, place: 'table', face: 'top', ctrl: 300, action: 'press', noHand: true },
  hamsterL: { name: '햄스터 케이지 (대형)', en: 'Hamster cage, large', shape: 'box', look: 'hamster', w: 800, d: 500, h: 450, place: 'table', face: 'top', ctrl: 450, action: 'press', noHand: true },
  birdS: { name: '새장 (탁상형)', en: 'Bird cage, tabletop', shape: 'box', look: 'birdcage', w: 350, d: 280, h: 450, place: 'table', face: 'front', ctrl: 200, action: 'press', noHand: true },
  birdL: { name: '새장 (스탠드형)', en: 'Bird cage on a stand', shape: 'box', look: 'birdcage', w: 600, d: 450, h: 1500, place: 'floor', face: 'front', ctrl: 900, action: 'press', noHand: true },
  dogstairs: { name: '강아지 계단', en: 'Dog stairs', shape: 'box', look: 'dogstep', style: 'stairs', w: 400, d: 600, h: 400, place: 'floor', face: 'top', ctrl: 400, action: 'press', noCtrl: true, noHand: true },
  dogramp: { name: '강아지 슬로프', en: 'Dog ramp', shape: 'box', look: 'dogstep', style: 'ramp', w: 400, d: 1000, h: 400, place: 'floor', face: 'top', ctrl: 400, action: 'press', noCtrl: true, noHand: true },
  petbedR: { name: '반려동물 방석 (원형)', en: 'Round pet bed', shape: 'box', look: 'pethouse', style: 'round', w: 600, d: 600, h: 180, place: 'floor', face: 'front', ctrl: 180, action: 'press', noCtrl: true, noHand: true },
  petbedS: { name: '반려동물 방석 (사각)', en: 'Bolster pet bed', shape: 'box', look: 'pethouse', style: 'rect', w: 800, d: 600, h: 200, place: 'floor', face: 'front', ctrl: 200, action: 'press', noCtrl: true, noHand: true },
  pethouseD: { name: '고양이 숨숨집 (돔)', en: 'Cat dome house', shape: 'box', look: 'pethouse', style: 'dome', w: 420, d: 420, h: 400, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true },
  dogHM: { name: '강아지 집 (모던 협탁형)', en: 'Dog house, modern end table', shape: 'box', look: 'pethouse', style: 'cabinet', w: 600, d: 500, h: 650, place: 'floor', face: 'front', ctrl: 650, action: 'press', noCtrl: true, noHand: true }, // an end table with an arched door, on peg legs
  dogHP: { name: '강아지 집 (받침형 협탁)', en: 'Dog house, plinth end table', shape: 'box', look: 'pethouse', style: 'cabinetP', w: 699, d: 508, h: 610, place: 'floor', face: 'front', ctrl: 610, action: 'press', noCtrl: true, noHand: true }, // a wider cabinet on a recessed plinth, a name tag
  dogHT: { name: '강아지 집 (패브릭 텐트)', en: 'Dog house, fabric tent', shape: 'box', look: 'pethouse', style: 'tent', w: 600, d: 600, h: 700, place: 'floor', face: 'front', ctrl: 700, action: 'press', noCtrl: true, noHand: true }, // a gable tent, white padded front, a bolster just inside the door
  pethouseW: { name: '강아지 집 (나무)', en: 'Wooden dog house', shape: 'box', look: 'pethouse', style: 'wood', w: 700, d: 850, h: 750, place: 'floor', face: 'front', ctrl: 750, action: 'press', noCtrl: true, noHand: true },
  petbowl: { name: '반려동물 밥그릇', en: 'Pet bowl', shape: 'box', look: 'petbowl', style: 'one', w: 160, d: 160, h: 60, place: 'floor', face: 'front', ctrl: 60, action: 'press', noCtrl: true, noHand: true },
  petbowl2: { name: '반려동물 밥그릇 (2구 높이형)', en: 'Raised double pet bowl', shape: 'box', look: 'petbowl', style: 'two', w: 300, d: 150, h: 100, place: 'floor', face: 'front', ctrl: 100, action: 'press', noCtrl: true, noHand: true },
  washerT: { name: '통돌이 세탁기', en: 'Top-load washer', shape: 'box', look: 'washer', style: 'top', w: 600, d: 640, h: 1000, place: 'floor', face: 'front', ctrl: 960, action: 'press', noHand: true, det: { wact: 'load' } }, // a glass lid over the tub, the buttons on a console along the back
  cdryer: { name: '의류 건조기', en: 'Clothes dryer', shape: 'box', look: 'washer', style: 'dryer', w: 600, d: 650, h: 850, place: 'floor', face: 'front', ctrl: 790, action: 'press', noHand: true, det: { wact: 'load' } }, // a big round door low on the front
  shoecab: { name: '신발장', en: 'Shoe cabinet', shape: 'box', look: 'shoecab', w: 900, d: 350, h: 1800, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noHand: true }, // tall or low with doors, or an open rack (its kinds in the options)
  ebench: FURN({ name: '현관 벤치', en: 'Entry bench', shape: 'chair', style: 'bench', w: 900, d: 360, h: 450, det: { bkind: 'entry' } }), // a padded seat to put shoes on, a shelf for them under it
  bathtub: { name: '욕조', en: 'Bathtub', shape: 'box', look: 'tub', style: 'rect', w: 750, d: 1500, h: 550, place: 'floor', face: 'top', ctrl: 550, action: 'press', noCtrl: true, noHand: true }, // a rectangular acrylic tub: lain back against the sloped end
  bathtubJ: { name: '월풀 욕조', en: 'Whirlpool bathtub', shape: 'box', look: 'tub', style: 'spa', w: 850, d: 1700, h: 600, place: 'floor', face: 'top', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // a hotel spa tub: jets in the walls, a pillow, bubbles on Play
  crib: { name: '아기침대', en: 'Baby crib', shape: 'box', look: 'crib', w: 1260, d: 680, h: 950, place: 'floor', face: 'front', ctrl: 925, action: 'press' }, // a 120 x 60 cm mattress; a sleeping baby as the support
  babybath: { name: '아기 욕조', en: 'Baby bath', shape: 'box', look: 'babybath', style: 'floor', w: 800, d: 480, h: 240, place: 'floor', face: 'front', ctrl: 100, action: 'press', noHand: true, noCtrl: true }, // on the floor: knelt at
  babybathS: { name: '아기 욕조 (스탠드)', en: 'Baby bath on a stand', shape: 'box', look: 'babybath', style: 'stand', w: 800, d: 480, h: 900, place: 'floor', face: 'front', ctrl: 800, action: 'press', noHand: true, noCtrl: true },
  changer: { name: '기저귀 교환대', en: 'Changing table', shape: 'box', look: 'changer', style: 'chest', w: 900, d: 550, h: 1000, place: 'floor', face: 'front', ctrl: 920, action: 'press', noHand: true, noCtrl: true }, // a chest of drawers, a padded tray on top
  changerW: { name: '기저귀 교환대 (벽걸이)', en: 'Wall changing station', shape: 'box', look: 'changer', style: 'wall', w: 890, d: 520, h: 570, place: 'wall', face: 'front', ctrl: 300, action: 'press', noHand: true, noCtrl: true, mid: 820 }, // a public toilet's fold-down bed
  gate: { name: '지하철 개찰구', en: 'Subway fare gate', shape: 'box', look: 'gate', w: 1070, d: 1200, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press' }, // a flap gate: two cabinets round a 55 cm aisle, a typical layout, not one maker's
  gateW: { name: '지하철 개찰구 (넓은 통로)', en: 'Subway fare gate, wide aisle', shape: 'box', look: 'gate', w: 1420, d: 1200, h: 1000, place: 'floor', face: 'front', ctrl: 1000, action: 'press' }, // the wide aisle for wheelchairs, prams and luggage
  psd: { name: '스크린도어 · 열차 간격', en: 'Platform screen door, train gap', shape: 'box', look: 'psd', w: 4000, d: 4500, h: 2500, place: 'floor', face: 'front', ctrl: 1100, action: 'press', noHand: true }, // the gap and the step are set in the panel; open on Play
  strap: { name: '지하철 손잡이', en: 'Subway hand strap', shape: 'box', look: 'strap', w: 1000, d: 60, h: 1900, place: 'floor', face: 'front', ctrl: 1650, action: 'press', noHand: true }, // the straps' rings, their feet at the height set
  busbell: { name: '버스 하차벨', en: 'Bus stop bell', shape: 'box', look: 'busbell', w: 120, d: 90, h: 2100, place: 'floor', face: 'front', ctrl: 1200, action: 'press', noHand: true }, // on a grab pole, the button at the height set
  tissue: { name: '각티슈', en: 'Tissue box', shape: 'box', look: 'tissue', style: 'flat', w: 240, d: 120, h: 90, place: 'table', face: 'top', ctrl: 90, action: 'press', noCtrl: true },
  tissueC: { name: '각티슈 (큐브)', en: 'Tissue cube', shape: 'box', look: 'tissue', style: 'cube', w: 120, d: 120, h: 130, place: 'table', face: 'top', ctrl: 130, action: 'press', noCtrl: true },
  trollW: { name: '두루마리 휴지 (휴지걸이)', en: 'Toilet roll holder', shape: 'box', look: 'troll', style: 'wall', w: 150, d: 130, h: 140, place: 'wall', face: 'front', ctrl: 70, action: 'press', noCtrl: true, mid: 700 }, // beside the toilet, about 70 cm up
  troll: { name: '두루마리 휴지', en: 'Toilet roll', shape: 'box', look: 'troll', style: 'roll', w: 115, d: 115, h: 117, place: 'table', face: 'top', ctrl: 100, action: 'press', noCtrl: true },
  remoteTV: { name: 'TV 리모컨', en: 'TV remote', shape: 'box', look: 'remote', style: 'tv', w: 45, d: 20, h: 190, place: 'hand', face: 'front', ctrl: 87, action: 'press' },
  remoteAC: { name: '에어컨 리모컨', en: 'Air conditioner remote', shape: 'box', look: 'remote', style: 'ac', w: 55, d: 22, h: 150, place: 'hand', face: 'front', ctrl: 90, action: 'press' },
  remoteP: { name: '산업용 펜던트 스위치', en: 'Crane pendant control', shape: 'box', look: 'remote', style: 'pendant', w: 90, d: 70, h: 300, place: 'hand', face: 'front', ctrl: 168, action: 'press', noCtrl: true }, // a hoist's pendant on its cable: big paired buttons, a red stop on top
  mtable: { name: '마사지 베드 (얼굴 구멍)', en: 'Massage table (face hole)', shape: 'box', look: 'mtable', w: 1850, d: 700, h: 700, place: 'floor', face: 'front', ctrl: 700, action: 'press', noCtrl: true }, // the fixed wooden kind in spas and clinics: about 185 × 70 cm, the top about 70 cm up, the therapist at its side
  massage: { name: '안마의자', en: 'Massage chair', shape: 'box', look: 'massage', w: 820, d: 1600, h: 1250, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true }, // D: the footprint at the default recline; laid further back, the leg rest reaches past the front
  rollator: { name: '보행보조기', en: 'Rollator walker', shape: 'box', look: 'rollator', w: 600, d: 680, h: 900, place: 'floor', face: 'top', ctrl: 880, action: 'press', noHand: true }, // a walker on four wheels with a seat, pushed on its two grips
  foldchair: { name: '접이식 의자', en: 'Folding chair', shape: 'box', look: 'foldchair', w: 460, d: 500, h: 800, place: 'floor', face: 'front', ctrl: 450, action: 'press', noCtrl: true, noHand: true }, // a steel folding chair, open or folded flat
  clipboard: { name: '메뉴판 (클립보드)', en: 'Menu on a clipboard', shape: 'box', look: 'clipboard', w: 230, d: 6, h: 320, place: 'hand', face: 'front', ctrl: 160, action: 'press', noCtrl: true }, // an A4 sheet under the steel clip
  p3dO: { name: '3D 프린터 (오픈형)', en: '3D printer, open frame', shape: 'box', look: 'printer3d', style: 'open', w: 440, d: 440, h: 470, place: 'table', face: 'front', ctrl: 30, action: 'press' }, // a bed slinger: bed, two posts, gantry, spool on top
  p3dC: { name: '3D 프린터 (케이스형)', en: '3D printer, enclosed', shape: 'box', look: 'printer3d', style: 'closed', w: 390, d: 400, h: 460, place: 'table', face: 'front', ctrl: 35, action: 'press' }, // a box with a glass door round the bed and head
  cdP: { name: 'CD 플레이어 (휴대용)', en: 'CD player, portable', shape: 'box', look: 'cdplayer', style: 'port', w: 140, d: 150, h: 28, place: 'table', face: 'top', ctrl: 28, action: 'press' }, // a round portable player, the disc under a window
  cdD: { name: 'CD 플레이어 (오디오 데크)', en: 'CD player, hi-fi deck', shape: 'box', look: 'cdplayer', style: 'deck', w: 430, d: 300, h: 90, place: 'table', face: 'front', ctrl: 50, action: 'press' }, // a component deck: tray, display, keys
  cdW: { name: 'CD 플레이어 (벽걸이)', en: 'CD player, wall-mounted', shape: 'box', look: 'cdplayer', style: 'wall', w: 170, d: 40, h: 170, place: 'wall', face: 'front', ctrl: 0, action: 'press' }, // a square speaker on the wall, played by pulling its cord
  turntable: { name: 'LP 턴테이블', en: 'Record player', shape: 'box', look: 'turntable', w: 420, d: 340, h: 130, place: 'table', face: 'top', ctrl: 80, action: 'press' }, // a plinth, platter, tone arm, dust cover
  binder: { name: '바인더', en: 'Ring binder', shape: 'box', look: 'binder', w: 70, d: 290, h: 320, place: 'table', face: 'front', ctrl: 160, action: 'press', noCtrl: true, noHand: true }, // A4, 3 rings
  dispM: { name: '진열대 (메탈 메쉬)', en: 'Display stand, steel mesh', shape: 'box', look: 'display', style: 'mesh', w: 914, d: 356, h: 1372, place: 'floor', face: 'front', ctrl: 1350, action: 'press', noCtrl: true, noHand: true },
  dispW: { name: '진열대 (벽면 조명 선반)', en: 'Display stand, lit wall shelves', shape: 'box', look: 'display', style: 'wall', w: 1200, d: 450, h: 2200, place: 'floor', face: 'front', ctrl: 1400, action: 'press', noCtrl: true, noHand: true },
  dispC: { name: '진열대 (잡지 칸)', en: 'Display stand, magazine cubbies', shape: 'box', look: 'display', style: 'cubby', w: 914, d: 305, h: 1937, place: 'floor', face: 'front', ctrl: 1350, action: 'press', noCtrl: true, noHand: true },
  dispE: { name: '진열대 (잡지꽂이 스탠드)', en: 'Display stand, magazine stand', shape: 'box', look: 'display', style: 'easel', w: 700, d: 300, h: 1100, place: 'floor', face: 'front', ctrl: 1000, action: 'press', noCtrl: true, noHand: true },
  dispA: { name: '진열대 (아크릴 벽걸이)', en: 'Display stand, clear wall pockets', shape: 'box', look: 'dispwall', w: 787, d: 51, h: 991, place: 'wall', face: 'front', ctrl: 1300, action: 'press', noCtrl: true, noHand: true },
  vanity: { name: '화장대', en: 'Vanity', shape: 'box', look: 'vanity', w: 800, d: 400, h: 1450, place: 'floor', face: 'front', ctrl: 750, action: 'press', noCtrl: true, noHand: true }, // a desk with a mirror on it, sat at on a stool
  campchair: { name: '캠핑 의자', en: 'Camping chair', shape: 'box', look: 'campchair', w: 560, d: 600, h: 880, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true }, // a folding frame, a sagging fabric seat; sat on in Use
  digicam: { name: '디지털카메라 (컴팩트)', en: 'Compact digital camera', shape: 'box', look: 'digicam', w: 98, d: 32, h: 58, place: 'hand', face: 'front', ctrl: 58, action: 'press', noCtrl: true }, // the lens away from the person, the screen toward them
  camcorder: { name: '캠코더', en: 'Camcorder', shape: 'box', look: 'camcorder', w: 60, d: 125, h: 68, place: 'hand', face: 'front', ctrl: 42, action: 'press', noCtrl: true }, // a long body, the lens in front, the screen swung out on the left, the right hand under the strap
  gimbal: { name: '짐벌 카메라 (포켓형)', en: 'Pocket gimbal camera', shape: 'box', look: 'gimbal', w: 42, d: 34, h: 140, place: 'hand', face: 'front', ctrl: 60, action: 'press', noCtrl: true }, // a handheld 3-axis gimbal camera, the size of the common pocket kind (about 14 cm tall)
  dslr: { name: '전문가용 카메라 (DSLR)', en: 'Professional camera (DSLR)', shape: 'box', look: 'dslr', w: 130, d: 150, h: 100, place: 'hand', face: 'front', ctrl: 75, action: 'press', noCtrl: true }, // D includes the kit zoom lens
  instphoto: { name: '즉석 사진 (미니)', en: 'Instant photo, mini', shape: 'box', look: 'instphoto', w: 54, d: 1, h: 86, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  instphotoW: { name: '즉석 사진 (와이드)', en: 'Instant photo, wide', shape: 'box', look: 'instphoto', w: 108, d: 1, h: 86, place: 'hand', face: 'front', ctrl: 40, action: 'press', noCtrl: true },
  instphotoSq: { name: '즉석 사진 (정사각)', en: 'Instant photo, square', shape: 'box', look: 'instphoto', w: 72, d: 1, h: 86, place: 'hand', face: 'front', ctrl: 50, action: 'press', noCtrl: true },
  blender: { name: '블렌더 (믹서기)', en: 'Blender', shape: 'box', look: 'blender', w: 200, d: 200, h: 430, place: 'counter', face: 'front', ctrl: 60, action: 'press', noHand: true }, // a motor base, a tall jar of fruit
  espresso3: { name: '에스프레소 머신 3구 (카페용)', en: 'Espresso machine, 3 groups', shape: 'box', look: 'espresso', w: 1100, d: 580, h: 530, place: 'counter', face: 'front', ctrl: 310, action: 'press', noHand: true, det: { groups: 3 } },
  espresso: { name: '에스프레소 머신 2구 (카페용)', en: 'Espresso machine, café', shape: 'box', look: 'espresso', w: 800, d: 580, h: 530, place: 'counter', face: 'front', ctrl: 310, action: 'press', noHand: true }, // a two-group café machine: portafilters, steam wands, gauges, a cup warmer on top
  tvsL: { name: 'TV장 1800', en: 'TV stand 1800', shape: 'box', look: 'tvstand', w: 1800, d: 400, h: 400, place: 'floor', face: 'front', ctrl: 300, action: 'press', noCtrl: true, noHand: true },
  tvsM: { name: 'TV장 1500', en: 'TV stand 1500', shape: 'box', look: 'tvstand', w: 1500, d: 400, h: 450, place: 'floor', face: 'front', ctrl: 300, action: 'press', noCtrl: true, noHand: true },
  tvsS: { name: 'TV장 1200', en: 'TV stand 1200', shape: 'box', look: 'tvstand', w: 1200, d: 380, h: 500, place: 'floor', face: 'front', ctrl: 300, action: 'press', noCtrl: true, noHand: true },
  night: { name: '침대 협탁', en: 'Nightstand', shape: 'box', look: 'night', w: 450, d: 400, h: 500, place: 'floor', face: 'front', ctrl: 400, action: 'press', noCtrl: true, noHand: true }, // ten styles in its options
  bathshelf: { name: '욕실 선반', en: 'Bathroom shelf', shape: 'box', look: 'bathshelf', w: 420, d: 200, h: 780, place: 'floor', face: 'front', ctrl: 780, action: 'press', noCtrl: true, noHand: true }, // perforated trays on tubes
  bathshelfC: { name: '욕실 코너 선반', en: 'Corner bathroom shelf', shape: 'box', look: 'bathshelf', w: 420, d: 210, h: 780, place: 'floor', face: 'front', ctrl: 780, action: 'press', noCtrl: true, noHand: true, det: { bsform: 'corner' } },
  wshelf: { name: '벽선반', en: 'Wall shelf', shape: 'box', look: 'wshelf', w: 800, d: 200, h: 600, place: 'wall', face: 'front', ctrl: 300, action: 'press', noCtrl: true, noHand: true }, // five kinds in its options
  mbed: { name: '모션베드 1인', en: 'Motion bed, single', shape: 'box', look: 'mbed', w: 1100, d: 2150, h: 1050, place: 'floor', face: 'front', ctrl: 330, action: 'press', noCtrl: true, noHand: true }, // the back and the knees raised by motors
  mbedQ: { name: '모션베드 2인 일체형', en: 'Motion bed, double (one deck)', shape: 'box', look: 'mbed', w: 1600, d: 2150, h: 1050, place: 'floor', face: 'front', ctrl: 330, action: 'press', noCtrl: true, noHand: true },
  mbed2: { name: '모션베드 2인 분리형', en: 'Motion bed, split twin', shape: 'box', look: 'mbed', w: 2100, d: 2150, h: 1050, place: 'floor', face: 'front', ctrl: 330, action: 'press', noCtrl: true, noHand: true, det: { mtwin: 'split' } }, // two singles side by side: one side raised, the other flat
  mbedC: { name: '환자용 전동침대', en: 'Electric care bed', shape: 'box', look: 'mbed', w: 1000, d: 2150, h: 950, place: 'floor', face: 'front', ctrl: 600, action: 'press', noCtrl: true, noHand: true, det: { mkind: 'care' } }, // casters, side rails, a hand control; an overbed table in its options
  gbed: { name: '보호자 간이침대', en: "Caregiver's cot", shape: 'box', look: 'gbed', style: 'low', w: 650, d: 1850, h: 190, place: 'floor', face: 'front', ctrl: 420, action: 'press', noCtrl: true, noHand: true }, // beside a hospital bed: a folding steel cot, or the storage-bench kind
  ivpole: { name: '수액걸이 (수액대)', en: 'IV pole', shape: 'box', look: 'ivpole', w: 600, d: 600, h: 2000, place: 'floor', face: 'front', ctrl: 900, action: 'press' }, // five castors, four hooks, height set from about 1.3 to 2.2 m; a bag hung on it
  toilet: FURN({ name: '변기', en: 'Toilet', shape: 'chair', style: 'toilet', w: 380, d: 700, h: 430 }), // H is the seat's top
  infseat: { name: '아기 카시트', en: 'Infant car seat', shape: 'box', look: 'infseat', w: 660, d: 440, h: 570, place: 'floor', face: 'front', ctrl: 1000, action: 'press' }, // a rear-facing infant carrier on its base, installed on a car's rear bench, a baby strapped in (hidden with the support)
  carseat: FURN({ name: '카시트', en: 'Car seat', shape: 'chair', style: 'carseat', w: 540, d: 600, h: 300 }), // H is the cushion's top: low as in a car, or on a wheeled base (a mobility scooter's seat)
  carseatK: FURN({ name: '어린이 카시트', en: "Child's car seat", shape: 'chair', style: 'carseat', det: { kid: 'on' }, persona: 'child', ph: 100, w: 450, d: 530, h: 410 }), // a child's seat on the car's seat: its own seat about 110 mm up on the cushion, wings round the head, a harness
  ecart: FURN({ name: '전동카트 (스쿠터)', en: 'Mobility scooter', shape: 'chair', style: 'carseat', det: { wheels: 'on', _wh: 'on', recline: 12 }, w: 540, d: 600, h: 520 }), // the same seat up on a wheeled scooter deck with a tiller
  lounge: FURN({ name: '라운지 체어', en: 'Lounge chair', shape: 'chair', style: 'lounge', w: 840, d: 840, h: 390 }), // plywood shells, leather cushions, a swivel base, an ottoman; H is the seat's front
  bike: FURN({ name: '자전거', en: 'Bicycle', shape: 'chair', style: 'bike', w: 600, d: 1720, h: 820 }),
  bikeK: FURN({ name: '어린이 자전거', en: 'Kids bike', shape: 'chair', style: 'bike', w: 500, d: 1450, h: 600, det: { bwheel: '20' } }), // 20 in, for about 7 to 10
  bikeT: FURN({ name: '보조바퀴 자전거', en: 'Bike with training wheels', shape: 'chair', style: 'bike', w: 460, d: 1100, h: 540, det: { bwheel: '16', btrain: 'on' } }), // 16 in, for about 4 to 6
  spinbike: FURN({ name: '실내자전거', en: 'Exercise bike', shape: 'chair', style: 'bike', w: 600, d: 1250, h: 880, det: { cycle: 'spin' } }), // H the saddle; stationary, a flywheel ahead of the cranks
  jetski: FURN({ name: '제트스키', en: 'Jet ski', shape: 'chair', style: 'bike', w: 1240, d: 3340, h: 880, det: { cycle: 'jetski' } }), // a sit-down 3-seater; H the seat, the feet in the footwells
  cruiser: FURN({ name: '크루저 바이크 (에이프 행어)', en: 'Cruiser motorcycle (ape hangers)', shape: 'chair', style: 'bike', w: 960, d: 2400, h: 690, det: { cycle: 'cruiser' } }), // the hands up high on the bars, the feet forward on the pegs
  scooterSC: FURN({ name: '스쿠터 (사이드카)', en: 'Motor scooter with sidecar', shape: 'chair', style: 'bike', w: 1550, d: 1850, h: 770, det: { cycle: 'scooter', sidecar: 'on' } }),
  scooter: FURN({ name: '스쿠터', en: 'Motor scooter', shape: 'chair', style: 'bike', w: 720, d: 1850, h: 770, det: { cycle: 'scooter' } }), // a 125 cc step-through: H the seat, W the bar with its mirrors; feet flat on the floorboard
  trike: FURN({ name: '세발자전거', en: 'Tricycle', shape: 'chair', style: 'bike', w: 480, d: 760, h: 420, det: { cycle: 'trike' } }), // pedals on the front wheel, for about 2 to 4 // H is the saddle's height off the ground; W the handlebar
  stool: FURN({ name: '바 의자', en: 'Bar stool', shape: 'chair', style: 'stool', w: 380, d: 380, h: 750 }),
  office: FURN({ name: '사무용 의자', en: 'Office chair', shape: 'chair', style: 'office', w: 500, d: 480, h: 460 }),
};
/* one product, several sizes: the product is picked first, then its size */
const FAMILIES = {
  bike: { ko: '자전거', en: 'Bicycle', sizes: [['bike', '성인', 'Adult'], ['bikeK', '어린이 두발', 'Kids'], ['bikeT', '보조바퀴', 'Training wheels'], ['trike', '세발', 'Tricycle']] },
  fwaste: { ko: '음식물처리기', en: 'Food waste processor', sizes: [['fwaste', '바닥형', 'Floor'], ['fwasteM', '슬림형', 'Slim'], ['fwasteMini', '미니형', 'Mini']] },
  wheelie: { ko: '바퀴 쓰레기통', en: 'Wheelie bin', last: 'wheelie', sizes: [['wheelie120', '120L', '120 L'], ['wheelie', '240L', '240 L'], ['wheelie360', '360L', '360 L']] },
  stretch: { ko: '들것', en: 'Stretchers', sizes: [['stretchP', '이송용', 'Carry'], ['stretchT', '구급차용', 'Ambulance']] },
  carebed: { ko: '간병 침대', en: 'Care beds', sizes: [['mbedC', '환자용 전동침대', 'Electric care bed'], ['gbed', '보호자 간이침대', "Caregiver's cot"]] },
  streetbin: { ko: '거리 쓰레기통', en: 'Street bins', sizes: [['ausbin', '발판 2구', 'Pedal pair'], ['hoodbin', '후드형', 'Hooded']] },
  binchute: { ko: '빈슈트', en: 'Bin chute', sizes: [['binchute', '원형 (외부)', 'Round (outdoor)'], ['binwall', '벽 매립형 (아파트)', 'Built-in wall']] },
  toolbox: { ko: '공구상자', en: 'Toolbox', sizes: [['toolboxP', '플라스틱', 'Plastic'], ['toolboxM', '철제 2단', 'Metal']] },
  tcone: { ko: '라바콘', en: 'Traffic cone', last: 'tconeM', sizes: [['tconeS', '소', 'Small'], ['tconeM', '중', 'Medium'], ['tconeL', '대', 'Large']] },
  pubbin: { ko: '쓰레기 배출', en: 'Waste points', sizes: [['recycle', '분리수거함', 'Recycling bins'], ['foodrfid', '음식물 종량기', 'Food-waste RFID']] },
  stickvac: { ko: '무선 청소기', en: 'Stick vacuum', sizes: [['stickvac', '스틱', 'Stick'], ['stickvacH', '핸디 (봉 분리)', 'Handheld'], ['stickvacS', '청정스테이션', 'With station'], ['stickvacR', '원형 스테이션', 'Round station']] },
  shovel: { ko: '삽', en: 'Shovel', sizes: [['shovel', '삽', 'Digging'], ['shovelS', '눈삽', 'Snow']] },
  mop: { ko: '대걸레', en: 'Mop', sizes: [['mop', '실 대걸레', 'String'], ['mopF', '밀대', 'Flat']] },
  toaster: { ko: '토스터', en: 'Toaster', sizes: [['toaster', '팝업', 'Pop-up'], ['toasterO', '오븐형 (스팀)', 'Oven (steam)']] },
  squeegee: { ko: '스퀴지 (물기 제거)', en: 'Squeegee', sizes: [['squeegee', '짧은 (유리·욕실)', 'Short (glass)'], ['squeegeeL', '긴 (바닥 물밀대)', 'Long (floor)'], ['sponge', '수세미', 'Scrub sponge']] },
  robot: { ko: '로봇청소기', en: 'Robot vacuum', sizes: [['robot', '로봇만', 'Robot only'], ['robotS', '스테이션 포함', 'With station']] },
  dishwash: { ko: '식기세척기', en: 'Dishwasher', sizes: [['dishwasher', '빌트인', 'Built-in'], ['dishwasherT', '탁상형', 'Countertop']] },
  printer3d: { ko: '3D 프린터', en: '3D printer', sizes: [['p3dO', '오픈형', 'Open frame'], ['p3dC', '케이스형', 'Enclosed']] },
  cdplayer: { ko: 'CD 플레이어', en: 'CD player', sizes: [['cdP', '휴대용', 'Portable'], ['cdD', '오디오 데크', 'Hi-fi deck'], ['cdW', '벽걸이', 'Wall']] },
  display: { ko: '진열대', en: 'Display stand', sizes: [['dispW', '벽면 조명', 'Lit wall'], ['dispM', '메탈 메쉬', 'Steel mesh'], ['dispC', '잡지 칸', 'Cubbies'], ['dispE', '잡지꽂이', 'Magazine stand'], ['dispA', '아크릴 벽걸이', 'Clear pockets']] },
  parcel: { ko: '택배박스', en: 'Parcel box', last: 'parcel4', sizes: [['parcel1', '1호', 'No.1'], ['parcel2', '2호', 'No.2'], ['parcel3', '3호', 'No.3'], ['parcel4', '4호', 'No.4'], ['parcel5', '5호', 'No.5'], ['parcel6', '6호', 'No.6'], ['parcel7', '7호', 'No.7']] },
  laptop: { ko: '노트북', en: 'Laptop', sizes: [['macbook', '13인치', '13"'], ['macbook15', '15인치', '15"'], ['macbook17', '17인치', '17"']] },
  dialctl: { ko: '작업용 컨트롤러', en: 'Editing controllers', sizes: [['ctlBox', '노브·다이얼', 'Knob & dial'], ['ctlKnob', '다이얼 노브', 'Dial knob']] },
  tbag: { ko: '종량제 봉투 (묶음)', en: 'Rubbish bags, tied', sizes: [['bag5', '5L', '5 L'], ['bag10', '10L', '10 L'], ['bag20', '20L', '20 L'], ['bag50', '50L', '50 L'], ['bag75', '75L', '75 L'], ['bag100', '100L', '100 L']] },
  air: { ko: '공기청정기', en: 'Air purifiers', sizes: [['air', '스탠드형', 'Floor'], ['airP', '휴대용 소형', 'Portable']] },
  keyboard: { ko: '키보드', en: 'Keyboard', sizes: [['keyboard', '풀배열', 'Full size'], ['keyboardTkl', '텐키리스', 'Tenkeyless'], ['keyboardSep', '텐키 분리형', 'Separate number pad'], ['keyboardSplit', '좌우 분리형 (속기용)', 'Split (stenography)'], ['keyboardBr', '점자 키보드', 'Braille keyboard']] },
  helmetF: { ko: '헬멧', en: 'Helmet', sizes: [['helmet', '헬멧', 'Helmet'], ['helmetM', '오토바이 (풀페이스)', 'Full-face'], ['helmetJ', '오토바이 (오픈페이스)', 'Open-face'], ['hardhat', '안전모', 'Hard hat']] },
  earF: { ko: '이어폰', en: 'Earphones', sizes: [['airbuds', '무선 이어버드', 'Wireless earbuds'], ['boneph', '골전도', 'Bone-conduction'], ['earhook', '귀걸이형', 'Ear-hook'], ['earbud', '줄이어폰', 'Wired'], ['earpiece', '수신용 이어피스', 'Receive-only earpiece']] },
  balcF: { ko: '돌출 발코니', en: 'Projecting balcony', sizes: [['balconyR', '원형', 'Round'], ['balconyS', '사각', 'Square']] },
  pianoF: { ko: '피아노', en: 'Pianos', sizes: [['epiano', '전자피아노', 'Digital'], ['pianoG', '그랜드피아노', 'Grand']] },
  guitarF: { ko: '기타', en: 'Guitars', sizes: [['guitarE', '일렉', 'Electric'], ['guitarB', '베이스', 'Bass'], ['guitarA', '어쿠스틱', 'Acoustic']] },
  windF: { ko: '관악기', en: 'Wind instruments', sizes: [['flute', '플루트', 'Flute'], ['trumpet', '트럼펫', 'Trumpet'], ['sax', '색소폰', 'Saxophone']] },
  bowF: { ko: '현악기', en: 'Bowed strings', sizes: [['violin', '바이올린', 'Violin'], ['cello', '첼로', 'Cello'], ['harp', '하프', 'Harp']] },
  dmic: { ko: '게임·방송용 마이크', en: 'Desk mic (games, streaming)', sizes: [['dmicY', 'U자 거치형', 'Yoke'], ['dmicC', '캡슐형', 'Capsule'], ['dmicS', '사각형', 'Square'], ['dmicG', '구즈넥', 'Gooseneck']] },
  micH: { ko: '노래·공연용 마이크', en: 'Microphones (singing, stage)', sizes: [['mic', '핸드 마이크', 'Handheld'], ['micStand', '스탠드 (삼각대)', 'Tripod stand'], ['micVint', '스탠드 (빈티지)', 'Vintage stand']] },
  micF: { ko: '착용 마이크', en: 'Wearable mic', sizes: [['pinmic', '핀마이크', 'Lavalier'], ['clipmic', '무선 클립', 'Clip-on'], ['headset', '이어마이크', 'Ear-set']] },
  case: { ko: '이어버드 케이스', en: 'Earbuds case', sizes: [['airpods', '세움형 사각', 'Upright square'], ['airpodsR', '세움형 원형', 'Upright round'], ['budsSq', '눕힘형 사각', 'Flat square'], ['budsR', '눕힘형 원형', 'Flat round']] },
  pillow: { ko: '쿠션', en: 'Cushion', sizes: [['pillowSq', '정사각 45×45', 'Square 45×45'], ['pillowL', '롱 35×90', 'Long 35×90']] },
  mouse: { ko: '마우스', en: 'Mouse', sizes: [['mouseS', '기본 (슬림)', 'Slim'], ['mouseG', '게이밍', 'Gaming'], ['mouseV', '버티컬', 'Vertical']] },
  tv: { ko: 'TV', en: 'TV', last: 'tv65', sizes: [['tv32', '32인치', '32"'], ['tv43', '43인치', '43"'], ['tv50', '50인치', '50"'], ['tv55', '55인치', '55"'], ['tv65', '65인치', '65"'], ['tv75', '75인치', '75"'], ['tv85', '85인치', '85"'], ['tv98', '98인치', '98"'], ['tv115', '115인치', '115"']] },
  monitor: { ko: '모니터', en: 'Monitor', last: 'mon27', sizes: [['mon24', '24인치', '24"'], ['mon27', '27인치', '27"'], ['mon32', '32인치', '32"'], ['mon27c', '커브드 27인치', 'Curved 27"'], ['mon32c', '커브드 32인치', 'Curved 32"']] },
  speaker: { ko: '블루투스 스피커', en: 'Bluetooth speaker', sizes: [['speaker', '원통', 'Round'], ['speakerbox', '큐브', 'Cube'], ['hifiLS', '콘 렌즈형', 'Small cone']] },
  book: { ko: '책', en: 'Book', last: 'bookShin', sizes: [['bookA6', 'A6', 'A6'], ['book', 'A5', 'A5'], ['bookShin', '신국판', '152×225'], ['bookB5', 'B5', 'B5'], ['bookA4', 'A4', 'A4']] },
  fold: { ko: '폴더블폰', en: 'Foldable phone', last: 'foldxl', sizes: [['foldxl', '와이드 7.6인치', 'Wide 7.6"'], ['fold', '8인치', '8"']] }, // the wide one first, and the default
  phone: { ko: '스마트폰', en: 'Smartphone', last: 'galaxy', sizes: [['phonemini', '5.4인치 미니', '5.4" mini'], ['phone', '6.3인치', '6.3"'], ['galaxy', '6.9인치', '6.9"']] },
  tablet: { ko: '태블릿', en: 'Tablet', sizes: [['ipadmini', '8.3인치 미니', '8.3" mini'], ['ipadair', '11인치', '11"'], ['ipad13', '13인치', '13"']] },
  sofa: { ko: '소파', en: 'Sofa', sizes: [['armchair', '1인', '1-seat'], ['sofa2', '2인', '2-seat'], ['sofa', '3인', '3-seat'], ['sofa4', '4인', '4-seat']] },
  brochure: { ko: '브로셔', en: 'Brochure', sizes: [['brochure', '접은 3단', 'Folded'], ['broch3', '3단 펼침', 'Tri-fold open'], ['broch4', '4단 펼침', '4-panel open'], ['flyer', '전단지 B5', 'Flyer B5'], ['flyerS', '소형 전단지 B6', 'Small flyer B6']] },
  paper: { ko: '종이', en: 'Paper', sizes: [['a4', 'A4', 'A4'], ['a3', 'A3', 'A3'], ['a2', 'A2', 'A2'], ['a1', 'A1', 'A1']] },
  pouch: { ko: '노트북 파우치', en: 'Laptop sleeve', sizes: [['pouch13', '13인치', '13"'], ['pouch16', '16인치', '16"']] },
  luggage: { ko: '캐리어', en: 'Suitcase', sizes: [['lug20', '20인치', '20"'], ['lug24', '24인치', '24"'], ['lug26', '26인치', '26"'], ['lug28', '28인치', '28"'], ['lug30', '30인치', '30"']] },
  styler: { ko: '의류관리기', en: 'Clothing care cabinet', sizes: [['stylerS', '3벌', '3 hangers'], ['stylerL', '5벌', '5 hangers']] },
  projector: { ko: '빔프로젝터', en: 'Projector', sizes: [['projectorR', '원통', 'Drum'], ['projectorB', '큐브', 'Cube']] },
  aispeaker: { ko: 'AI 스피커', en: 'Smart speaker', sizes: [['aispeakerM', '미니', 'Mini'], ['aispeakerT', '세로형', 'Tall'], ['aispeakerB', '구형', 'Ball'], ['aispeakerC', '원통 롱', 'Tall cylinder'], ['aispeakerD', '돔형', 'Dome'], ['aispeakerS', '사선 원통', 'Slanted']] },
  sauce: { ko: '편수냄비', en: 'Saucepan', last: 'sauce', sizes: [['sauce16', '160mm', '160 mm'], ['sauce', '180mm', '180 mm'], ['sauce20', '200mm', '200 mm']] },
  cupn: { ko: '컵라면 용기', en: 'Cup noodles', sizes: [['cupnS', '작은컵', 'Small'], ['cupnL', '큰컵', 'Large']] },
  dglass: { ko: '술잔', en: 'Drinking glasses', sizes: [['wineG', '레드와인', 'Red wine'], ['whiteG', '화이트와인', 'White wine'], ['fluteG', '샴페인', 'Champagne'], ['martiniG', '마티니', 'Martini'], ['coupeG', '쿠페', 'Coupe'], ['coupeF', '플랫 쿠페', 'Flat coupe'], ['margaritaG', '마가리타', 'Margarita'], ['rocksG', '위스키', 'Rocks'], ['sojuG', '소주잔', 'Soju'], ['beerG', '맥주잔', 'Beer']] },
  lighter: { ko: '라이터', en: 'Lighter', sizes: [['lighterC', '점화기', 'Candle'], ['lighter', '일회용', 'Disposable'], ['lighterF', '플립형', 'Flip-top']] },
  vape: { ko: '전자담배', en: 'E-cigarette', sizes: [['vapePod', '팟형', 'Pod'], ['vapeStick', '스틱형', 'Stick']] },
  tool: { ko: '공구', en: 'Hand tools', sizes: [['toolDriver', '드라이버', 'Screwdriver'], ['toolHammer', '망치', 'Hammer'], ['toolSaw', '톱', 'Saw'], ['toolNipper', '니퍼', 'Nippers'], ['toolSand', '사포', 'Sanding'], ['toolGrinder', '그라인더', 'Grinder'], ['toolDrill', '전동드릴', 'Cordless drill']] },
  dbell: { ko: '덤벨·케틀벨', en: 'Dumbbells & kettlebells', sizes: [['dbell2', '덤벨 2kg', 'Dumbbell 2 kg'], ['dbell5', '덤벨 5kg', 'Dumbbell 5 kg'], ['dbell10', '덤벨 10kg', 'Dumbbell 10 kg'], ['kbell8', '케틀벨 8kg', 'Kettlebell 8 kg'], ['kbell16', '케틀벨 16kg', 'Kettlebell 16 kg'], ['kbell24', '케틀벨 24kg', 'Kettlebell 24 kg']] },
  subway: { ko: '지하철', en: 'Subway', sizes: [['gate', '개찰구', 'Fare gate'], ['gateW', '개찰구 (넓은 통로)', 'Fare gate, wide'], ['strap', '손잡이', 'Hand strap'], ['psd', '스크린도어 · 간격', 'Screen door, gap']] },
  bus: { ko: '버스', en: 'Bus', sizes: [['bstop', '버스 정류장', 'Bus stop'], ['busbell', '하차벨', 'Stop bell'], ['busseat', '버스 의자', 'Seats']] },
  tact: { ko: '점자블록', en: 'Tactile paving', sizes: [['tactL', '선형 (유도)', 'Guiding bars'], ['tactD', '점형 (경고)', 'Warning dots'], ['tactP', '보행 유도로', 'Walking path']] },
  scart: { ko: '서비스 카트', en: 'Service cart', sizes: [['scartA', '기내용', 'Airline trolley'], ['scartH', '호텔 3단', 'Hotel 3-tier'], ['scartT', '티 트롤리', 'Tea trolley'], ['scartB', '짐 카트 (벨맨)', 'Luggage cart (bellman)']] },
  aclock: { ko: '시계', en: 'Clocks', sizes: [['aclockB', '자명종 (벨)', 'Twin-bell alarm'], ['aclockD', '디지털 알람', 'Digital alarm'], ['wclockR', '벽시계 원형', 'Wall, round'], ['wclockS', '벽시계 사각', 'Wall, square']] },
  mbrush: { ko: '메이크업 브러시', en: 'Makeup brush', sizes: [['mbrushP', '파우더', 'Powder'], ['mbrushK', '카부키', 'Kabuki'], ['mbrushE', '아이섀도', 'Eyeshadow'], ['cleanser', '클렌징', 'Cleansing']] },
  qtumb: { ko: '손잡이 텀블러', en: 'Handled tumbler', sizes: [['qtumbM', '890ml', '30 oz'], ['qtumbL', '1.2L', '40 oz']] },
  crossH: { ko: '크로스백', en: 'Crossbody bags', sizes: [['crossHS', '하프문 S', 'Half-moon S'], ['crossHM', '하프문 M', 'Half-moon M'], ['crossHL', '하프문 L', 'Half-moon L'], ['crossRS', '사각 S', 'Rect. S'], ['crossRM', '사각 M', 'Rect. M'], ['crossRL', '사각 L', 'Rect. L']] },
  brief: { ko: '서류가방', en: 'Briefcase', sizes: [['briefH', '하드 케이스', 'Attaché'], ['briefS', '가죽', 'Leather']] },
  handbag: { ko: '핸드백', en: 'Handbag', sizes: [['kelly', '사다리꼴 탑핸들', 'Trapezoid top-handle'], ['boxbag', '탑핸들 박스백', 'Top-handle box bag'], ['hobo', '호보백', 'Hobo']] },
  trunkF: { ko: '자동차', en: 'Car', sizes: [['carF', '일반형', 'Sedan'], ['trunkU', 'SUV형', 'SUV']] },
  sbagF: { ko: '침낭', en: 'Sleeping bag', sizes: [['sbagO', '펼친', 'Laid out'], ['sbagP', '파우치', 'Packed']] },
  eblF: { ko: '전기장판', en: 'Electric blanket', sizes: [['eblS', '싱글', 'Single'], ['eblD', '더블', 'Double'], ['eblW', '온수매트', 'Hot-water mat']] },
  motoF: { ko: '오토바이·스쿠터', en: 'Motorbike, scooter', sizes: [['scooter', '스쿠터', 'Scooter'], ['scooterSC', '사이드카', 'With sidecar'], ['cruiser', '크루저', 'Cruiser']] },
  nailF: { ko: '네일 폴리시', en: 'Nail polish', sizes: [['nailC', '원통형', 'Round'], ['nailS', '사각형', 'Square'], ['nailRC', '진열 (원통형)', 'Display, round'], ['nailRS', '진열 (사각형)', 'Display, square']] },
  wmirH: { ko: '벽거울 (하프)', en: 'Half-length wall mirror', sizes: [['wmirR', '사각', 'Rectangle'], ['wmirA', '아치', 'Arch'], ['wmirO', '타원', 'Oval'], ['wmirC', '원형', 'Round'], ['wmirF', '프레임리스', 'Frameless']] },
  incF: { ko: '인센스', en: 'Incense', sizes: [['incH', '홀더에 꽂은', 'On a holder'], ['incS', '스틱 1개', 'One stick'], ['incB', '패키지 박스', 'Boxed']] },
  benchF: { ko: '벤치', en: 'Bench', sizes: [['bench', '공원 벤치', 'Park bench'], ['pew', '교회 의자', 'Church pew']] },
  stageF: { ko: '공연 무대', en: 'Concert stage', sizes: [['stageI', '일자형', 'Straight'], ['stageT', 'T자형', 'T-shaped']] },
  queueF: { ko: '차단봉', en: 'Crowd barriers', sizes: [['ropepost', '로프형', 'Rope'], ['beltpost', '벨트형', 'Belt'], ['fenceC', '바리케이드', 'Steel barrier']] },
  fenceF: { ko: '펜스', en: 'Fence', sizes: [['fenceG', '방호 울타리', 'Guard rail'], ['fenceM', '메쉬 펜스', 'Welded mesh'], ['fenceE', '메탈 펜스 1단', 'Expanded metal'], ['fenceE2', '메탈 펜스 2단', 'Expanded, 2 tiers']] },
  rmirF: { ko: '도로 반사경', en: 'Road mirror', sizes: [['rmirS', 'Ø600 골목', '600 alley'], ['rmir', 'Ø800', '800'], ['rmirL', 'Ø1000', '1000']] },
  pbayF: { ko: '주차구획', en: 'Parking bay', sizes: [['pbayA', '장애인 전용', 'Accessible'], ['pbayC', '경형 (소형차)', 'Compact'], ['pbayS', '일반형', 'Standard'], ['pbayW', '확장형', 'Extended'], ['pbayL', '대형', 'Large vehicle']] },
  coverF: { ko: '맨홀 · 하수구 뚜껑', en: 'Manhole & drain covers', sizes: [['manhole', '맨홀 뚜껑', 'Manhole'], ['drain', '하수구 그레이팅', 'Drain grate']] },
  rsignF: { ko: '도로 표지판', en: 'Road signs', sizes: [['rsignR', '원형 (규제)', 'Round'], ['rsignT', '삼각형 (주의)', 'Warning'], ['rsignS', '역삼각형 (정지)', 'Stop'], ['rsignD', '사각형 (지시)', 'Direction']] },
  sledF: { ko: '눈썰매', en: 'Snow sled', sizes: [['sledP', '플라스틱', 'Plastic'], ['sledW', '나무', 'Wooden']] },
  colorF: { ko: '색칠도구', en: 'Coloring', sizes: [['cpencil', '색연필', 'Pencils'], ['crayon', '크레파스', 'Crayons'], ['pastel', '파스텔', 'Pastels']] },
  paintF: { ko: '물감', en: 'Paints', sizes: [['ptube', '튜브', 'Tube'], ['palS', '팔레트 사각', 'Square palette'], ['palR', '팔레트 원형', 'Round palette']] },
  abrushF: { ko: '붓', en: 'Brushes', sizes: [['brushS', '작은 붓', 'Small round'], ['brushA', '사선 납작붓', 'Angled flat'], ['brushF', '일반 붓', 'Flat']] },
  hpaintF: { ko: '페인트', en: 'House paint', sizes: [['pcan', '페인트 통', 'Can'], ['hpbrush', '페인트 브러시', 'Brush']] },
  doorAF: { ko: '자동문 · 회전문', en: 'Automatic & revolving doors', sizes: [['adoor', '자동문', 'Sliding'], ['rdoor', '회전문', 'Revolving']] },
  wpenF: { ko: '펜', en: 'Pens', sizes: [['penBall', '볼펜', 'Ballpoint'], ['penSign', '사인펜', 'Felt-tip'], ['penName', '네임펜', 'Name pen'], ['penMark', '마커', 'Marker'], ['pencil', '연필', 'Pencil']] },
  snackF: { ko: '과자봉지', en: 'Snack bag', sizes: [['snackS', '소', 'Small'], ['snackL', '대', 'Large'], ['snackXL', '대용량', 'Party size']] },
  balloonF: { ko: '풍선', en: 'Balloons', sizes: [['balloon1', '1개', 'One'], ['balloon5', '5개', 'Five'], ['balloonM', '여러 개', 'Bunch']] },
  diveF: { ko: '다이빙대', en: 'Diving boards', sizes: [['dive1', '스프링보드 1m', 'Springboard 1 m'], ['dive3', '스프링보드 3m', 'Springboard 3 m'], ['dive5', '플랫폼 5m', 'Platform 5 m'], ['dive10', '플랫폼 10m', 'Platform 10 m']] },
  chandF: { ko: '샹들리에', en: 'Chandelier', sizes: [['chandC', '크리스탈 캔들', 'Crystal candle'], ['chandR', '링 LED', 'LED rings'], ['chandT', '튜브 캐스케이드', 'Tube cascade'], ['chandL', '일자형', 'Linear']] },
  wliftF: { ko: '휠체어 리프트', en: 'Wheelchair lift', sizes: [['vlift', '수직형', 'Vertical'], ['slk', '계단형', 'Inclined']] },
  moveF: { ko: '이사박스', en: 'Moving box', sizes: [['moveS', '소', 'S'], ['moveM', '중', 'M'], ['moveL', '대', 'L'], ['moveP', '플라스틱', 'Plastic crate']] },
  contF: { ko: '컨테이너', en: 'Shipping container', sizes: [['cont20', '20ft', '20 ft'], ['cont40', '40ft', '40 ft'], ['cont40H', '40ft 하이큐브', '40 ft high cube']] },
  hula: { ko: '훌라후프', en: 'Hula hoop', sizes: [['hulaA', '성인 1000mm', 'Adult 1000 mm'], ['hulaK', '어린이 700mm', 'Child 700 mm']] },
  softbox: { ko: '소프트박스 조명', en: 'Softbox lights', sizes: [['softbox1', '1개', '1'], ['softbox2', '2개', '2'], ['softbox4', '4개', '4']] },
  cakedome: { ko: '케이크 돔', en: 'Cake dome', sizes: [['cakedome', '플레이트', 'Plate'], ['cakedomeS', '스탠드', 'Stand'], ['cloche', '클로슈', 'Cloche'], ['cakeTT', '케이크 돌림판', 'Turntable']] },
  showcase: { ko: '쇼케이스', en: 'Showcase', sizes: [['showB9', '베이커리 900', 'Bakery 900'], ['showB15', '베이커리 1500', 'Bakery 1500'], ['showM18', '정육 1800', 'Meat 1800']] },
  showcaseL: { ko: '대형 냉장 쇼케이스', en: 'Refrigerated display case', sizes: [['showOD', '오픈 다단', 'Open multideck'], ['showGD', '유리문 냉장', 'Glass-door cooler'], ['showIF', '아일랜드 냉동', 'Island freezer']] },
  iron: { ko: '다리미', en: 'Iron', sizes: [['ironD', '건식 다리미', 'Dry iron'], ['ironS', '핸디 스티머', 'Handheld steamer'], ['ironST', '스탠드 스티머', 'Standing steamer']] },
  pool: { ko: '수영장', en: 'Swimming pool', sizes: [['pool1', '1레인', '1 lane'], ['pool6', '6레인', '6 lanes']] },
  dogs: { ko: '강아지', en: 'Dogs', sizes: [['dogM', '말티즈형', 'Small'], ['dogD', '닥스훈트', 'Dachshund'], ['dogJ', '진돗개형', 'Spitz'], ['dogH', '허스키형', 'Husky'], ['dogR', '리트리버', 'Retriever']] },
  cats: { ko: '고양이', en: 'Cats', sizes: [['catT', '태비', 'Tabby'], ['catB', '검은 고양이', 'Black'], ['catL', '장모', 'Long-haired']] },
  farm: { ko: '농장 동물', en: 'Farm animals', sizes: [['pig', '돼지', 'Pig'], ['cow', '소', 'Cow'], ['horse', '말', 'Horse'], ['sheep', '양', 'Sheep'], ['chicken', '닭', 'Chicken'], ['duck', '오리', 'Duck']] },
  notebook: { ko: '노트·스케치북', en: 'Notebooks', sizes: [['nbSpiral', '스프링', 'Spiral'], ['nbPlain', '무선', 'Stitched'], ['nbSketch', '스케치북', 'Sketchbook']] },
  knife: { ko: '주방 칼', en: 'Kitchen knife', sizes: [['knifeC', '식칼', "Chef's"], ['knifeV', '중식도', 'Cleaver'], ['knifeP', '과도', 'Paring'], ['knifeB', '빵칼', 'Bread'], ['knifeT', '버터나이프', 'Butter'], ['icingS', '아이싱 스패출러', 'Icing spatula']] },
  ktools: { ko: '조리도구', en: 'Cooking utensils', sizes: [['ladle', '국자', 'Ladle'], ['turner', '뒤집개', 'Turner']] },
  cutl: { ko: '커트러리', en: 'Cutlery', sizes: [['spoon', '숟가락', 'Spoon'], ['chopst', '젓가락', 'Chopsticks'], ['fork', '포크', 'Fork'], ['tknife', '나이프', 'Knife'], ['cutset', '레스토랑 세트', 'Place setting']] },
  pan: { ko: '프라이팬', en: 'Frying pan', last: 'pan', sizes: [['panS', '200mm (소)', '200 mm'], ['pan', '280mm (중)', '280 mm'], ['panL', '320mm (대)', '320 mm'], ['wok', '웍 (중식)', 'Wok']] },
  airfry: { ko: '에어프라이어', en: 'Air fryer', sizes: [['airfryB', '바스켓형', 'Basket'], ['airfryO', '오븐형', 'Oven']] },
  hairiron: { ko: '고데기', en: 'Hair iron', sizes: [['hairironF', '판형', 'Straightener'], ['hairironC', '봉형', 'Curling']] },
  lockbox: { ko: '밀폐용기', en: 'Food container', last: 'lockboxM', sizes: [['lockboxS', '소', 'Small'], ['lockboxM', '중', 'Medium'], ['lockboxL', '대', 'Large']] },
  induct: { ko: '휴대용 인덕션', en: 'Portable induction', sizes: [['induct1', '1구', '1 zone'], ['induct2', '2구', '2 zones'], ['inductR', '원형', 'Round']] },
  carseat: { ko: '카시트', en: 'Car seat', sizes: [['carseat', '자동차 좌석', 'Car seat'], ['carseatK', '어린이 카시트', "Child's seat"], ['infseat', '아기 카시트', 'Infant seat']] },
  stroller: { ko: '유모차', en: 'Stroller', sizes: [['stroller', '유모차', 'Baby'], ['petstroller', '개모차', 'Pet']] },
  cattower: { ko: '캣타워', en: 'Cat tree', sizes: [['cattowerS', '소형', 'Small'], ['cattowerM', '중형', 'Medium'], ['cattowerL', '대형', 'Large']] },
  heater: { ko: '난로·라디에이터', en: 'Heaters', sizes: [['heaterO', '오일 라디에이터', 'Oil radiator'], ['heaterC', '라디에이터', 'Column radiator'], ['heaterS', '석유 난로', 'Kerosene stove']] },
  scratch: { ko: '고양이 스크래처', en: 'Cat scratcher', sizes: [['scratchF', '평판형', 'Flat'], ['scratchW', '라운지형', 'Lounge']] },
  litter: { ko: '고양이 화장실', en: 'Litter box', sizes: [['litterO', '오픈형', 'Open'], ['litterH', '후드형', 'Hooded']] },
  cratew: { ko: '철장 켄넬', en: 'Wire dog crate', sizes: [['cratew24', '24"', '24"'], ['cratew30', '30"', '30"'], ['cratew36', '36"', '36"'], ['cratew42', '42"', '42"']] },
  hamster: { ko: '햄스터 케이지', en: 'Hamster cage', sizes: [['hamsterS', '소형', 'Small'], ['hamsterL', '대형', 'Large']] },
  birdcage: { ko: '새장', en: 'Bird cage', sizes: [['birdS', '탁상형', 'Tabletop'], ['birdL', '스탠드형', 'On a stand']] },
  dogstep: { ko: '강아지 계단·슬로프', en: 'Dog stairs & ramp', sizes: [['dogstairs', '계단', 'Stairs'], ['dogramp', '슬로프', 'Ramp']] },
  syringe: { ko: '주사기', en: 'Syringe', sizes: [['syringe1', '1 mL', '1 mL'], ['syringe3', '3 mL', '3 mL'], ['syringe5', '5 mL', '5 mL'], ['syringe', '10 mL', '10 mL'], ['syringe20', '20 mL', '20 mL'], ['syringe50', '50 mL', '50 mL']] },
  lab: { ko: '실험도구', en: 'Lab glassware', sizes: [['beaker', '비커', 'Beaker'], ['flask', '삼각 플라스크', 'Conical flask'], ['petri', '샬레', 'Petri dish']] },
  doghouse: { ko: '강아지 집', en: 'Dog house', sizes: [['dogHM', '모던 협탁형', 'Modern end table'], ['dogHP', '받침형 협탁', 'Plinth end table'], ['dogHT', '패브릭 텐트', 'Fabric tent'], ['pethouseW', '나무 집', 'Wooden house']] },
  pethouse: { ko: '펫 하우스·방석', en: 'Pet beds & houses', sizes: [['petbedR', '원형 방석', 'Round bed'], ['petbedS', '사각 방석', 'Bolster bed'], ['pethouseD', '고양이 돔', 'Cat dome']] },
  petbowl: { ko: '반려동물 밥그릇', en: 'Pet bowl', sizes: [['petbowl', '1구', 'Single'], ['petbowl2', '2구 높이형', 'Raised double']] },
  washer: { ko: '드럼 세탁기·건조기', en: 'Front-load washer & dryer', sizes: [['washer', '드럼 세탁기', 'Front-load'], ['cdryer', '건조기', 'Dryer']] }, // the top loader is its own product
  tub: { ko: '욕조', en: 'Bathtub', sizes: [['bathtub', '사각', 'Rectangular'], ['bathtubJ', '호텔식 월풀', 'Hotel whirlpool'], ['rtub', '원형 월풀', 'Round whirlpool']] },
  waterF: { ko: '물병·정수기', en: 'Water bottles & drink dispenser', sizes: [['wbottle', '식당 물병', 'Restaurant bottle'], ['wpitch', '레몬 물병', 'Lemon pitcher'], ['bevdisp', '음료 디스펜서', 'Drink dispenser']] },
  whtr: { ko: '온수기', en: 'Water boiler', sizes: [['whtrB', '박스형', 'Countertop box'], ['whtrU', '원통형', 'Round urn']] },
  purifierF: { ko: '정수기', en: 'Water purifier', sizes: [['purifier', '카운터형', 'Countertop'], ['wdisp', '생수통 스탠드형', 'Bottle cooler']] },
  massageF: { ko: '안마의자·마사지 베드', en: 'Massage chair & table', sizes: [['massage', '안마의자', 'Massage chair'], ['mtable', '마사지 베드', 'Massage table']] },
  maskF: { ko: '마스크', en: 'Face masks', sizes: [['maskKF', 'KF94', 'KF94'], ['maskDB', '새부리형', 'Bird-beak'], ['maskDT', '덴탈', 'Dental']] },
  bpF: { ko: '혈압·혈당계', en: 'BP & glucose meters', sizes: [['bpm', '가정용 커프형', 'Home cuff'], ['bpmH', '병원용 팔 넣는 형', 'Hospital arm-in'], ['gluco', '혈당 측정기', 'Glucose meter']] },
  plane: { ko: '비행기', en: 'Aeroplane', thumb: 'jet', sizes: [['plane', '일반석', 'Economy seats'], ['planeF', '일등석', 'First-class suite'], ['jet', '비행기 전체 (실물 크기)', 'Whole aircraft, full size']] },
  trainF: { ko: '기차', en: 'Train', thumb: 'train', sizes: [['planeT', '좌석', 'Seats'], ['train', '기차 전체 (선두차 1량)', 'Whole lead car']] },
  babybath: { ko: '아기 욕조', en: 'Baby bath', sizes: [['babybath', '바닥', 'On the floor'], ['babybathS', '스탠드', 'On a stand']] },
  changer: { ko: '기저귀 교환대', en: 'Changing table', sizes: [['changer', '서랍장형', 'On a chest'], ['changerW', '벽걸이 (공공 화장실)', 'Wall, fold-down']] },
  shadow: { ko: '아이섀도우', en: 'Eyeshadow', sizes: [['shadow1', '1구 원형', 'Single, round'], ['shadow4', '4구', '4 pans'], ['shadow10', '10구', '10 pans'], ['shadow12', '12구', '12 pans']] },
  cheer: { ko: '응원도구', en: 'Cheering gear', sizes: [['thunder', '막대풍선', 'Thundersticks'], ['megaph', '확성기', 'Megaphone'], ['whistle', '호루라기', 'Whistle']] },
  swimring: { ko: '튜브', en: 'Swim ring', sizes: [['ringA', '성인', 'Adult'], ['ringK', '어린이', 'Child'], ['buoy', '구명 튜브', 'Lifebuoy']] },
  cardterm: { ko: '카드 단말기', en: 'Card terminal', sizes: [['cardterm', '버튼형', 'Keypad'], ['cardtermF', '큰 화면 눕힌형', 'Screen, laid back'], ['cardtermU', '큰 화면 세운형', 'Screen, upright']] },
  ordertab: { ko: '테이블 주문 태블릿', en: 'Table-order tablet', sizes: [['ordertab', '10인치', '10"'], ['ordertab8', '8인치', '8"']] },
  carton: { ko: '화장품 단상자', en: 'Cosmetics carton', sizes: [['carton', '기본', 'Standard'], ['cartonW', '넓은형', 'Wide']] },
  salonch: { ko: '미용실 의자', en: 'Salon chair', sizes: [['salon', '높이조절 의자', 'Styling chair'], ['shampoo', '샴푸 의자', 'Shampoo chair']] },
  efan: { ko: '선풍기', en: 'Fans', sizes: [['efanB', '스탠드형', 'Pedestal'], ['efanD', '탁상용', 'Desk'], ['efanI', '공업용', 'Industrial'], ['efanL', '날개 없는', 'Bladeless']] },
  hhfan: { ko: '손선풍기', en: 'Portable fans', sizes: [['hhfanB', '일반형', 'Standard'], ['hhfanL', '냉각팬', 'Cooling plate'], ['nfan', '넥밴드', 'Neckband']] },
  bdryF: { ko: '바디 드라이어', en: 'Body dryers', sizes: [['bdry', '경사 콘솔', 'Sloped console'], ['bdryO', '타원 콘솔', 'Oval console']] },
  hdry: { ko: '핸드 드라이어', en: 'Hand dryers', sizes: [['hdryJ', '핸즈인 (제트)', 'Hands-in jet'], ['hdryC', '온풍 소형', 'Compact']] },
  trash: { ko: '쓰레기통', en: 'Trash bins', sizes: [['bin', '뚜껑 (센서·페달)', 'Lidded (sensor, pedal)'], ['binO', '뚜껑 없음', 'Open top']] },
  tissue: { ko: '각티슈', en: 'Tissue box', sizes: [['tissue', '납작형', 'Flat'], ['tissueC', '큐브형', 'Cube']] },
  troll: { ko: '두루마리 휴지', en: 'Toilet roll', sizes: [['trollW', '휴지걸이', 'On a holder'], ['troll', '롤만', 'Roll alone']] },
  remote: { ko: '리모컨', en: 'Remote control', sizes: [['remoteTV', 'TV', 'TV'], ['remoteAC', '에어컨', 'Air conditioner'], ['remoteP', '산업용 펜던트', 'Crane pendant']] },
  comb: { ko: '빗', en: 'Comb & brush', sizes: [['tailcomb', '꼬리빗', 'Tail comb'], ['roundbrush', '롤빗', 'Round'], ['paddleR', '쿠션 타원', 'Paddle oval'], ['paddleS', '쿠션 사각', 'Paddle square'], ['ventR', '벤트 타원', 'Vent oval'], ['ventS', '벤트 사각', 'Vent square']] },
  hmirror: { ko: '손거울', en: 'Hand mirror', sizes: [['hmirrorR', '원형', 'Round'], ['hmirrorS', '사각', 'Square']] },
  shaver: { ko: '면도기', en: 'Shaver', sizes: [['eshaver', '전기면도기', 'Electric'], ['razor', '수동 면도기', 'Razor']] },
  instphoto: { ko: '즉석 사진', en: 'Instant photo', sizes: [['instphoto', '미니', 'Mini'], ['instphotoSq', '정사각', 'Square'], ['instphotoW', '와이드', 'Wide']] },
  bathshelf: { ko: '욕실 선반', en: 'Bathroom shelf', sizes: [['bathshelf', '네모형', 'Rectangular'], ['bathshelfC', '세모형 (코너)', 'Corner']] },
  mbed: { ko: '모션베드', en: 'Motion bed', sizes: [['mbed', '1인', 'Single'], ['mbedQ', '2인 일체형', 'Double, one deck'], ['mbed2', '2인 분리형', 'Split twin']] },
  espresso: { ko: '에스프레소 머신 (카페용)', en: 'Espresso machine, café', sizes: [['espresso', '2구', '2 groups'], ['espresso3', '3구', '3 groups']] },
  cooler: { ko: '아이스박스', en: 'Cooler', sizes: [['coolerS', '소 15L', 'S 15 L'], ['coolerM', '중 28L', 'M 28 L'], ['coolerL', '대 45L', 'L 45 L'], ['coolerXL', '특대 70L', 'XL 70 L']] },
  safe: { ko: '금고', en: 'Safe', sizes: [['safeS', '소형', 'Small'], ['safeM', '중형', 'Medium'], ['safeL', '대형', 'Large']] },
  jerry: { ko: '말통', en: 'Jerry can', last: 'jerry20', sizes: [['jerry5', '5L', '5 L'], ['jerry10', '10L', '10 L'], ['jerry20', '20L', '20 L']] },
  dryrack: { ko: '빨래건조대', en: 'Clothes drying rack', sizes: [['dryrackW', '빨래건조대', 'Drying rack'], ['dryrackL', '빨랫줄', 'Clothesline']] },
  coffeeT: { ko: '거실 테이블', en: 'Coffee table', sizes: [['living', '사각 수납형', 'Lift-top'], ['coffeeR', '원형 다리', 'Round, legs'], ['coffeeD', '원형 드럼', 'Round, drum']] },
  proftF: { ko: '프로파일 작업대', en: 'Profile workbench', sizes: [['proftM', '1500×750', '1500×750'], ['proftS', '1000×500', '1000×500'], ['proftL', '1500×1000', '1500×1000']] },
  cafeT: { ko: '카페 테이블', en: 'Cafe table', sizes: [['cafeR', '원형 튤립', 'Round tulip'], ['cafeS', '사각', 'Square'], ['cafeLR', '낮은 원형', 'Low round'], ['cafeLS', '낮은 사각 블록', 'Low block'], ['cafeLW', '낮은 와이어', 'Low wire'], ['cafeB', '비스트로', 'Bistro']] },
  tvstand: { ko: 'TV장', en: 'TV stand', sizes: [['tvsL', '1800 로우', '1800 low'], ['tvsM', '1500', '1500'], ['tvsS', '1200', '1200']] },
  packpouch: { ko: '포장 파우치', en: 'Packaging pouch', sizes: [['pchFlat', '롤 파우치', 'Flat sachet'], ['pchStick', '스틱', 'Stick'], ['dripbag', '스탠딩', 'Stand-up'], ['pchSpout', '스파우트', 'Spout'], ['pchGusset', '사이드 거셋', 'Side gusset']] },
  mower: { ko: '잔디깎는 기계', en: 'Lawn mower', sizes: [['mowerG', '엔진식', 'Petrol'], ['mowerE', '충전식', 'Cordless'], ['mowerR', '수동 릴', 'Manual reel']] },
  campfire: { ko: '캠프파이어', en: 'Campfire', sizes: [['campfire', '돌 있음', 'Stone ring'], ['campfireN', '돌 없음', 'No stones']] },
  gymM: { ko: '헬스장 기구', en: 'Gym equipment', sizes: [['treadmill', '러닝머신', 'Treadmill'], ['spinbike', '실내자전거', 'Exercise bike'], ['stepmill', '천국의 계단', 'Stair climber'], ['mgym', '멀티 홈짐', 'Multi-gym'], ['hack', '핵 스쿼트', 'Hack squat'], ['pullup', '풀업스테이션', 'Pull-up station'], ['wbenchF', '플랫 벤치', 'Flat bench'], ['wbenchA', '조절식 벤치', 'Adjustable bench']] },
  bbq: { ko: '바베큐 그릴', en: 'Barbecue grill', sizes: [['bbqK', '원형 차콜', 'Kettle'], ['bbqG', '가스 카트형', 'Gas cart']] },
  fishtank: { ko: '어항', en: 'Fish tank', sizes: [['tankBowl', '원형', 'Bowl'], ['tankS', '사각 소형', 'Small'], ['tankL', '대형 수족관', 'Aquarium']] },
  calendar: { ko: '달력', en: 'Calendar', sizes: [['calDesk', '탁상형', 'Desk'], ['calWall', '벽걸이형', 'Wall']] },
  penhold: { ko: '펜꽂이', en: 'Pen holder', sizes: [['penholdR', '원형', 'Round'], ['penholdS', '사각', 'Square']] },
  pbank: { ko: '보조배터리', en: 'Power bank', sizes: [['pbankF', '일반형', 'Slab'], ['pbankP', '직결형', 'Plug-in']] },
  deskphone: { ko: '유선 전화기', en: 'Desk telephone', sizes: [['phoneRot', '다이얼', 'Rotary'], ['phonePush', '버튼식', 'Push-button'], ['phoneLcd', 'LCD 사무용', 'Office LCD']] },
  wboard: { ko: '화이트보드', en: 'Whiteboard', sizes: [['wb60', '60×45', '60 × 45'], ['wb90', '90×60', '90 × 60'], ['wb120', '120×90', '120 × 90'], ['wb180', '180×90', '180 × 90'], ['wbStand', '이동식', 'On a stand']] },
  pscreen: { ko: '프로젝터 스크린', en: 'Projection screen', sizes: [['scr60', '60인치', '60"'], ['scr80', '80인치', '80"'], ['scr100', '100인치', '100"'], ['scr120', '120인치', '120"'], ['scr150', '150인치', '150"'], ['scrTri', '삼각대 80인치', 'Tripod 80"']] },
  cinscr: { ko: '극장 스크린', en: 'Cinema screen', sizes: [['scrCin', '극장', 'Cinema'], ['scrImax', '아이맥스', 'IMAX']] },
  vitrine: { ko: '유리 진열장', en: 'Museum vitrine', sizes: [['vitS', '좌대 소', 'Plinth S'], ['vitM', '좌대 대', 'Plinth L'], ['vitT', '테이블형', 'Table case']] },
  doorhook: { ko: '문걸이 후크', en: 'Over-door hooks', sizes: [['dhBar', '직선형', 'Bar'], ['dhBall', '원형 볼', 'Ball tips']] },
  sbar: { ko: '사운드바', en: 'Soundbar', sizes: [['sbar', '기본', 'Standard'], ['sbarL', '대형', 'Large']] },
  hifi: { ko: '하이파이 스피커', en: 'Hi-fi speaker', sizes: [['hifiB', '북쉘프', 'Bookshelf'], ['hifiT', '톨보이', 'Tower'], ['hifiC', '원통형', 'Column'], ['hifiL', '렌즈형', 'Lens cone']] },
  bookcase: { ko: '책장', en: 'Bookcase', sizes: [['bookcase', '기본', 'Tall'], ['bookcaseL', '낮은형', 'Low']] },
  magrack: { ko: '매거진랙·책 진열', en: 'Magazine rack', sizes: [['magX', 'X 프레임', 'X frame'], ['magS', '가죽 슬링', 'Sling'], ['magL', '벽기댐 사다리', 'Leaning'], ['magW', '철제 계단식', 'Wire tiers'], ['magA', '아치 보드', 'Arched'], ['magC', '경사 칸 진열장', 'Cubbies']] },
  wclock: { ko: '벽시계', en: 'Wall clock', sizes: [['wclockR', '원형', 'Round'], ['wclockS', '사각', 'Square']] },
  ebrush: { ko: '칫솔·전동칫솔', en: 'Toothbrushes', sizes: [['ebrush', '전동칫솔', 'Electric'], ['tbrush', '칫솔', 'Manual'], ['flosser', '구강세정기', 'Water flosser']] },
  broom: { ko: '빗자루', en: 'Broom', sizes: [['broom', '빗자루', 'Broom'], ['dustpan', '쓰레받기', 'Dustpan'], ['broomset', '빗자루 + 쓰레받기', 'Broom + dustpan']] },
  potF: { ko: '냄비', en: 'Pot', sizes: [['pot', '냄비', 'Pot'], ['potL', '업소용 대형', 'Commercial stockpot']] },
  postit: { ko: '포스트잇', en: 'Sticky notes', sizes: [['postit', '네모 패드', 'Pad'], ['postitW', '벽에 붙인', 'On a wall']] },
  bell: { ko: '종', en: 'Bells', sizes: [['dbell', '탁상 호출벨', 'Desk bell'], ['hbell', '핸드벨', 'Handbell']] },
  traffic: { ko: '신호등', en: 'Traffic lights', sizes: [['traffic', '보행자', 'Pedestrian'], ['trafficC', '보행자 잔여시간', 'Pedestrian + countdown'], ['trafficV', '차량용', 'Vehicles'], ['trafficD', '디지털 LED 바', 'Digital LED bar']] },
  cctv: { ko: 'CCTV', en: 'CCTV camera', sizes: [['cctvB', '불릿형', 'Bullet'], ['cctvD', '돔형', 'Dome'], ['cctvH', '홈캠', 'Home cam']] },
  retropcF: { ko: '레트로 컴퓨터', en: 'Retro computer', sizes: [['retropc', '브라운관', 'CRT'], ['retropcD', '반구형', 'Dome base']] },
  drumF: { ko: '드럼', en: 'Drums', sizes: [['drums', '드럼 세트', 'Drum kit'], ['timp', '팀파니', 'Timpani'], ['timpP', '팀파니 2대', 'Pair of timpani']] },
  rose: { ko: '꽃', en: 'Flowers', sizes: [['rose1', '한 송이', 'One'], ['rose5', '5송이', '5'], ['rose10', '10송이', '10'], ['rose100', '100송이', '100']] },
  tapeF: { ko: '테이프 디스펜서', en: 'Tape dispenser', sizes: [['tapeS', '소', 'Small'], ['tape', '중', 'Medium'], ['tapeL', '대', 'Large'], ['tapeG', '택배용', 'Packing gun']] },
  printer: { ko: '프린터·복합기', en: 'Printer', sizes: [['prtI', '잉크젯', 'Inkjet'], ['prtL', '레이저', 'Laser'], ['mfpD', '복합기', 'Multifunction'], ['mfpF', '사무용 복합기', 'Office copier']] },
  coffeeF: { ko: '스페셜 커피', en: 'Specialty coffee', sizes: [['dripM', '드립 커피메이커', 'Drip maker'], ['moka', '모카포트', 'Moka pot']] },
  blendF: { ko: '블렌더·믹서', en: 'Blender & mixer', sizes: [['blender', '블렌더 (믹서기)', 'Blender'], ['mixer', '스탠드 믹서', 'Stand mixer']] },
  teaF: { ko: '티 메이커', en: 'Tea maker', sizes: [['teapotE', '티팟', 'Teapot'], ['teaset', '녹차 다기 세트', 'Green tea set'], ['teainf', '거름망 티팟', 'Infuser teapot']] },
  pcupF: { ko: '종이컵', en: 'Paper cup', sizes: [['pcup', '기본', 'Plain'], ['pcupT', '티백', 'Tea bag'], ['cupdisp', '디스펜서', 'Dispenser']] },
  bscale: { ko: '체중계', en: 'Scale', sizes: [['bscale', '기본', 'Basic'], ['bscaleS', '체지방', 'Body fat']] },
  thermo: { ko: '체온계', en: 'Thermometer', sizes: [['thermoIR', '비접촉', 'Infrared'], ['thermoS', '디지털', 'Digital stick']] },
  gadget: { ko: '소형 기기', en: 'Small gadgets', sizes: [['usbstick', 'USB 메모리', 'USB drive'], ['keyfob', '스마트키', 'Key fob'], ['trackertag', '분실방지 태그', 'Tracker tag']] },
  umb: { ko: '우산', en: 'Umbrella', sizes: [['umbrella', '접이식', 'Folding'], ['umbrellaL', '장우산', 'Long']] },
  djF: { ko: 'DJ 컨트롤러', en: 'DJ controller', sizes: [['djctrl', 'DJ 컨트롤러', 'DJ controller'], ['padctrl', '작곡용 패드', 'Pad controller']] },
  ustand: { ko: '우산꽂이', en: 'Umbrella stand', sizes: [['ustandR', '원형', 'Round'], ['ustandS', '사각', 'Square']] },
  crutch: { ko: '목발', en: 'Crutches', sizes: [['crutchF', '팔꿈치형', 'Forearm'], ['crutchU', '겨드랑이형', 'Underarm']] },
  sbed: { ko: '수납 침대', en: 'Storage bed', sizes: [['sbedD', '서랍', 'Drawers'], ['sbedH', '높은 수납장', 'High cabinet'], ['sbedB', '옆 책장', 'Bookshelf side']] },
  banquet: { ko: '회전 원탁', en: 'Lazy-susan table', sizes: [['banquet', '6인', '6 seats'], ['banquetL', '10인', '10 seats']] },
  cutter: { ko: '커터칼', en: 'Utility knife', sizes: [['cutter9', '9mm', '9 mm'], ['cutter18', '18mm', '18 mm'], ['cutterP', '고급형', 'Premium']] },
  mugs: { ko: '머그컵', en: 'Mug', sizes: [['mug', '머그컵', 'Mug'], ['latte', '라떼잔', 'Latte cup']] },
  tapeR: { ko: '테이프', en: 'Tape roll', sizes: [['tapeRD', '다꾸용', 'Washi'], ['tapeRS', '기본', 'Standard'], ['tapeRL', '대', 'Wide'], ['tapeRP', '택배용', 'Packing']] },
  glue: { ko: '풀', en: 'Glue', sizes: [['glueL', '물풀', 'Liquid'], ['glueS', '딱풀', 'Stick'], ['glueW', '목공풀', 'Wood'], ['glueC', '순간접착제', 'Super glue'], ['glueGun', '글루건', 'Glue gun']] },
  ruler: { ko: '자', en: 'Ruler', sizes: [['ruler10', '100mm', '100 mm'], ['ruler15', '150mm', '150 mm'], ['ruler30', '300mm', '300 mm'], ['rulerSq', '사각', 'Square']] },
  basinF: { ko: '세면대', en: 'Washbasin', sizes: [['basin', '사각 벽걸이', 'Wall-hung'], ['basinH', '반원 벽걸이', 'Half round'], ['basinT', '일체형 벽걸이', 'One piece'], ['basinP', '긴 다리', 'Pedestal'], ['basinQ', '사각 탑볼', 'Square bowl'], ['basinO', '타원 탑볼', 'Oval bowl'], ['basinR', '원형 탑볼', 'Round bowl'], ['basinV', '심리스 하부장', 'Vanity']] },
  wc: { ko: '변기', en: 'Toilet', sizes: [['toilet', '변기', 'Toilet'], ['bidet', '비데 변기', 'With bidet']] },
  sBox: { ko: '권투', en: 'Boxing', sizes: [['bglove', '글러브', 'Gloves'], ['heavybag', '샌드백', 'Heavy bag'], ['bring', '권투 링', 'Ring']] },
  sBase: { ko: '야구', en: 'Baseball', sizes: [['ballBase', '야구공', 'Ball'], ['bat', '야구 배트', 'Bat'], ['mitt', '야구 글러브', 'Glove'], ['ballfield', '야구장', 'Field']] },
  sSoccer: { ko: '축구', en: 'Football', sizes: [['ballSoc', '축구공', 'Ball'], ['goal', '축구 골대', 'Goal'], ['pitch', '축구장', 'Pitch']] },
  sBasket: { ko: '농구', en: 'Basketball', sizes: [['ballBas', '농구공', 'Ball'], ['hoop', '농구 골대', 'Hoop'], ['bcourt', '농구 코트', 'Court']] },
  sTennis: { ko: '테니스', en: 'Tennis', sizes: [['ballTen', '테니스공', 'Ball'], ['racket', '테니스 라켓', 'Racket'], ['tennis', '테니스 코트', 'Court']] },
  sBadm: { ko: '배드민턴', en: 'Badminton', sizes: [['ballShu', '셔틀콕', 'Shuttlecock'], ['racketB', '배드민턴 라켓', 'Racket'], ['bdcourt', '배드민턴 코트', 'Court']] },
  sPing: { ko: '탁구', en: 'Table tennis', sizes: [['ballPing', '탁구공', 'Ball'], ['pbat', '탁구채', 'Bat'], ['pingpong', '탁구대', 'Table']] },
  sGolf: { ko: '골프', en: 'Golf', sizes: [['ballGolf', '골프공', 'Ball'], ['golfclub', '골프채', 'Club'], ['golfbagS', '골프백 스탠드', 'Stand bag'], ['golfbagC', '골프백 카트', 'Cart bag'], ['green', '골프 그린', 'Green'], ['minigolf', '미니골프', 'Mini golf']] },
  sHockey: { ko: '하키 (아이스링크)', en: 'Hockey (ice rink)', sizes: [['puck', '퍽', 'Puck'], ['hstick', '하키 스틱', 'Stick'], ['rink', '아이스링크', 'Rink']] },
  sBowl: { ko: '볼링', en: 'Bowling', sizes: [['ballBowl', '볼링공', 'Ball'], ['bowlane', '볼링 레인', 'Lane']] },
  archery: { ko: '양궁', en: 'Archery', sizes: [['bow', '활', 'Bow'], ['atarget', '과녁 70m', 'Target 70 m']] },
  shoot: { ko: '사격', en: 'Sport shooting', sizes: [['pistol', '권총 10m', 'Pistol 10 m'], ['rifle50', '소총 50m', 'Rifle 50 m'], ['rifle300', '장거리 300m', 'Long range 300 m']] },
  sauna: { ko: '사우나', en: 'Sauna', sizes: [['hsauna', '반신욕', 'Half-body'], ['sauna1', '1인', '1 person'], ['sauna2', '2~3인', '2–3 people']] },
  cast: { ko: '깁스·붕대', en: 'Cast', sizes: [['castArm', '팔', 'Arm'], ['castLeg', '다리', 'Leg'], ['castHead', '머리', 'Head']] },
  atmF: { ko: 'ATM', en: 'ATM', sizes: [['atmB', '은행 부스', 'Bank booth'], ['atm', '단독형', 'Freestanding']] },
  shopF: { ko: '상점 파사드', en: 'Shop front', sizes: [['shopfT', '타일', 'Tiled'], ['shopfS', '스터코', 'Stucco']] },
  pergF: { ko: '파고라', en: 'Pergola', sizes: [['pergL', '루버형', 'Louvred'], ['pergW', '목재 쉼터', 'Timber shelter']] },
  fireF: { ko: '벽난로', en: 'Fireplace', sizes: [['fireC', '클래식', 'Classic'], ['fireM', '모던', 'Modern']] },
  arch: { ko: '아치', en: 'Arch', sizes: [['archC', '몰딩', 'Casing'], ['archW', '벽', 'Wall']] },
  colF: { ko: '기둥', en: 'Column', sizes: [['colI', '클래식 (이오니아)', 'Classic (Ionic)'], ['colC', '콘크리트', 'Concrete']] },
  mfacF2: { ko: '미디어 파사드', en: 'Media facade', sizes: [['mfacC', '코너형', 'Corner'], ['mfacF', '건물 전면', 'Whole front']] },
  sign: { ko: '간판', en: 'Shop sign', sizes: [['signB', '전면', 'Fascia'], ['signP', '돌출', 'Blade']] },
  wbanner: { ko: '현수막', en: 'Banner', sizes: [['banL', '가로형', 'Long'], ['banW', '대형 가로', 'Landscape'], ['banT', '세로형', 'Portrait']] },
  pilates: { ko: '필라테스 기구', en: 'Pilates equipment', sizes: [['reformer', '리포머', 'Reformer'], ['pilCad', '캐딜락', 'Cadillac'], ['pilBar', '래더 바렐', 'Ladder barrel']] },
  froll: { ko: '폼롤러', en: 'Foam roller', sizes: [['frollS', '매끈', 'Smooth'], ['frollG', '돌기형', 'Grid']] },
  towel: { ko: '수건', en: 'Towel', sizes: [['towelS', '펼친', 'Spread'], ['towelF', '갠', 'Folded'], ['towelK', '쌓은', 'Stacked']] },
  xtree: { ko: '크리스마스 트리', en: 'Christmas tree', sizes: [['xtS', '소형', 'Tabletop'], ['xtM', '가정용', 'Home'], ['xtL', '대형', 'Store']] },
  tramp: { ko: '트램폴린', en: 'Trampoline', sizes: [['trampSR', '소형 원형', 'Small round'], ['trampSS', '소형 사각', 'Small square'], ['trampLR', '대형 원형', 'Large round'], ['trampLS', '대형 사각', 'Large square']] },
  giftbox: { ko: '선물상자', en: 'Gift box', sizes: [['giftS', 'S', 'S'], ['giftM', 'M', 'M'], ['giftL', 'L', 'L'], ['giftT', '탑', 'Tower']] },
  rbox: { ko: '제품 박스', en: 'Retail box', sizes: [['rboxS', 'S', 'S'], ['rboxM', 'M', 'M'], ['rboxL', 'L', 'L']] },
  pentab: { ko: '드로잉 태블릿', en: 'Drawing tablet', sizes: [['pentabS', '펜 태블릿 S', 'Pen tablet S'], ['pentabM', '펜 태블릿 M', 'Pen tablet M'], ['pentabD', '액정 타블렛', 'Pen display']] },
  livingbox: { ko: '리빙박스', en: 'Lidded storage box', sizes: [['lboxS', '소 15L', 'S 15 L'], ['lboxM', '중 35L', 'M 35 L'], ['lboxL', '대 60L', 'L 60 L'], ['lboxXL', '특대 85L', 'XL 85 L'], ['lboxSlim', '침대밑 슬림', 'Under-bed']] },
  rack: { ko: '행거', en: 'Clothes rack', sizes: [['rack', '1단', 'Single rail'], ['rack2', '2단', 'Two rails']] },
  dryer: { ko: '헤어 드라이기', en: 'Hair dryer', sizes: [['dryerS', '살롱형', 'Salon'], ['dryerR', '링형', 'Ring']] },
  travadp: { ko: '여행용 어댑터', en: 'Travel adapters', sizes: [['travU', '멀티 어댑터', 'Universal'], ['plugKR', '돼지코', 'Pig-nose'], ['plugEU', '유럽형', 'Schuko']] },
  usbhub: { ko: 'USB 허브', en: 'USB hub', sizes: [['usbhub5', '5포트', '5 ports'], ['usbhub8', '8포트', '8 ports']] },
  oral: { ko: '구강 관리', en: 'Oral care', thumb: 'flossC', sizes: [['flossP', '치실 (손잡이형)', 'Floss pick'], ['flossC', '치실 (케이스형)', 'Floss case'], ['tongueP', '혀클리너', 'Tongue cleaner'], ['tongueS', '혀클리너 (스테인리스)', 'Steel tongue cleaner']] },
  cards: { ko: '플레잉 카드', en: 'Playing cards', thumb: 'cards1', sizes: [['cards1', '한 장', 'Single'], ['cardsH', '손에 든', 'Held'], ['cardsB', '팩', 'Boxed']] },
  gchip: { ko: '게임용 칩', en: 'Game chips', sizes: [['chips', '포커 칩', 'Poker chips'], ['pcoin', '포커 코인', 'Poker coin']] },
  dice: { ko: '주사위', en: 'Dice', sizes: [['diceS', '소', 'Small'], ['diceM', '중', 'Medium'], ['diceL', '대', 'Large']] },
  bdgame: { ko: '판 게임', en: 'Board games (classic)', sizes: [['chess', '체스', 'Chess'], ['baduk', '바둑', 'Baduk'], ['janggi', '장기', 'Janggi']] },
  bgame: { ko: '보드게임', en: 'Board game', sizes: [['bgbox', '박스', 'Box'], ['bgboard', '펼친 판', 'Spread out']] },
  cdmedia: { ko: 'CD·앨범', en: 'CDs & albums', sizes: [['album', '앨범', 'Album'], ['cdJewel', 'CD 케이스', 'Jewel case'], ['cdDisc', 'CD', 'CD'], ['cdMini', '미니 CD', 'Mini CD']] },
  oldmedia: { ko: '옛날 저장장치', en: 'Old storage media', sizes: [['vhs', 'VHS 테이프', 'VHS tape'], ['floppy', '플로피디스크', 'Floppy disk']] },
  walletF: { ko: '지갑', en: 'Wallet', sizes: [['walletC', '카드지갑', 'Card wallet'], ['walletB', '반지갑', 'Bifold'], ['wallet', '장지갑', 'Long wallet'], ['walletCoin', '동전지갑', 'Coin purse']] },
  firstaidF: { ko: '구급상자', en: 'First aid kits', sizes: [['firstaid', '공구함형', 'Tray box'], ['firstaidH', '하드케이스', 'Hard case']] },
  thermoF: { ko: '보일러 온도조절기', en: 'Thermostats', sizes: [['thermoW', '사각 다이얼', 'Square dial'], ['thermoR', '원형 디스플레이', 'Round display']] },
  elevF: { ko: '엘리베이터', en: 'Elevators', sizes: [['elevC8', '8인승', '8 persons'], ['elevC13', '13인승', '13 persons'], ['elevC17', '17인승', '17 persons'], ['elevBed', '침대용', 'Bed'], ['elevcall', '호출 버튼', 'Call button']] },
  awning: { ko: '어닝 (차양)', en: 'Shop awning', sizes: [['awnR', '접이식', 'Retractable'], ['awnD', '돔형', 'Dome'], ['awnS', '고정 경사형', 'Fixed slope']] },
  strip: { ko: '멀티탭', en: 'Power strip', sizes: [['ps2', '2구', '2 sockets'], ['ps3', '3구', '3 sockets'], ['powerstrip', '4구', '4 sockets'], ['ps5', '5구', '5 sockets'], ['ps6', '6구', '6 sockets'], ['psCube', '큐브형', 'Cube'], ['psTower', '타워형', 'Tower'], ['psReel', '원형 릴', 'Reel'], ['powerstripF', '세운형 (4구)', 'Upright, 4']] },
  ladder: { ko: '사다리', en: 'Step ladder', last: 'ladderM', sizes: [['ladderS', '2단 발판', '2-step stool'], ['ladderM', '4단', '4 steps'], ['ladderL', '7단', '7 steps']] },
  beercan: { ko: '캔', en: 'Can', sizes: [['beercan', '맥주 500ml', 'Beer 500 ml'], ['beercanS', '맥주 355ml', 'Beer 355 ml'], ['cola', '콜라 355ml', 'Cola 355 ml'], ['colaS', '콜라 250ml', 'Cola 250 ml']] },
  watch: { ko: '시계', en: 'Watch', sizes: [['watchA', '손목시계', 'Wristwatch'], ['watchSq', '스마트워치 사각', 'Smartwatch, square'], ['watchR', '스마트워치 원형', 'Smartwatch, round']] },
  wchgF: { ko: '무선충전기', en: 'Wireless charger', sizes: [['wchgS', '스탠드', 'Stand'], ['wchgR', '원형 패드', 'Round pad'], ['wchgQ', '사각 패드', 'Square pad']] },
  charger: { ko: '3in1 충전기', en: '3-in-1 charger', sizes: [['chargerF', '패드형', 'Pad'], ['chargerS', '스탠드형', 'Stand']] },
  plant: { ko: '화분', en: 'Potted plant', last: 'plantM', sizes: [['plantS', '소', 'Small'], ['plantM', '중', 'Medium'], ['plantL', '대', 'Large']] },
  shower: { ko: '샤워기', en: 'Shower', sizes: [['showerH', '슬라이드바', 'Hand shower on rail'], ['showerR', '해바라기', 'Rain shower column']] },
};
const groupOf = (k) => { const f = Object.keys(FAMILIES).find((n) => FAMILIES[n].sizes.some((x) => x[0] === k)); return PRESET_GROUPS.findIndex(([, keys]) => keys.includes(k) || (f && keys.includes(`fam:${f}`))); }; // the category a product sits in
const familyOf = (k) => Object.keys(FAMILIES).find((f) => FAMILIES[f].sizes.some((x) => x[0] === k)) || null;
/* the plain object's forms, each with its own starting size (W, D, H mm) */
const FORMS = { box: [80, 80, 80], frame: [200, 200, 200], cyl: [80, 80, 150], sphere: [100, 100, 100], cone: [100, 100, 150], plate: [100, 100, 5] };
const roundSeat = () => S.source === 'box' && S.shape === 'chair' && (S.style === 'stool' || (S.style === 'pstool' && ['legs', 'cyl'].includes((S.det && S.det.form) || 'legs'))); // a round stool: its seat is W across, so D follows W
const SURF_LIM = { air: [0, 2000], wall: [300, 2200], plinth: [50, 1500], table: [400, 1100], desk: [600, 1250], counter: [750, 1100], vanity: [700, 1400] }; // how low and high a place's height goes (mm)
const FURN_H = { desk: [400, 2000], standing: [400, 2000], dining: [650, 800], bar: [850, 1150], coffee: [250, 550] }; // a desk or table's own height: sitting desks 600-900, standing ones up to 1250
const roundBase = (sh = S.shape) => sh === 'cup' || sh === 'cone' || (sh === S.shape && (S.look === 'tumbler' || S.look === 'pot' || roundSeat() || (S.look === 'induct' && S.w <= 450 && (S.det || {}).pform === 'round'))); // W = D (a cylinder can be deeper: its middle stretches)
/* other words people type for a product, searched like its name */
/* a rule inside a category after this item: electronics with a screen (a picture can go on it) above, the rest below */
const GROUP_BREAK = new Set(['fam:wbanner', 'fam:tv', 'wshelf']); // within a category: a line after these (image-taking ones above it; in Public, the screen and ordering machines above it)
const ALIAS = { proftM: ['프로파일','알루미늄 프로파일','작업대','작업 테이블','workbench','aluminium profile','aluminum extrusion','t-slot'], jet: ['비행기','여객기','항공기','airplane','aircraft','airliner','jet'], train: ['기차','열차','고속철도','선두차','train','high-speed train','rail'], trunkU: ['SUV','자동차','car','승용차','트렁크','짐칸','boot','trunk','cargo'], basinQ: ['세면대','세면기','탑볼','사각 세면대','basin','vessel sink'], basinO: ['세면대','세면기','탑볼','타원 세면대','basin','vessel sink'], basinR: ['세면대','세면기','탑볼','원형 세면대','벽수전','basin','vessel sink'], basinH: ['세면대','세면기','반원 세면대','basin','wall-hung sink'], basinP: ['세면대','세면기','긴다리 세면대','페데스탈','pedestal basin'], basinT: ['세면대','세면기','일체형 세면대','basin','semi pedestal'], basinV: ['세면대','하부장','심리스 세면대','욕실장','vanity','sink cabinet'], stageR: ['무대','런웨이','패션쇼','캣워크','runway','catwalk','stage','fashion show'], stageI: ['무대','공연장','콘서트','돌출무대','T자무대','stage','concert','thrust stage'], stageT: ['무대','공연장','콘서트','돌출무대','T자무대','stage','concert','thrust stage'], carF: ['자동차','승용차','세단','차','운전석','조수석','앞좌석','뒷좌석','뒷자리','트렁크','짐칸','운전','car','sedan','saloon','sedan','driver seat','front seat','back seat','rear seat','trunk','boot','cockpit'], sbagO: ['침낭','슬리핑백','sleeping bag'], scrCin: ['극장 스크린','영화관 스크린','cinema screen'], scrImax: ['아이맥스','IMAX','imax'], eblW: ['온수매트','온수 매트','hot water mat'], helmetJ: ['오픈페이스','제트 헬멧','open-face helmet'], tactP: ['점자블록 길','유도로'], vlift: ['휠체어 리프트','수직형 리프트','platform lift'], helmetM: ['오토바이 헬멧','풀페이스','motorcycle helmet'], balloon1: ['풍선','balloon'], wine: ['와인','와인병','wine bottle'], dive1: ['다이빙','다이빙대','스프링보드','diving board'], mpodium: ['시상대','메달 시상대','podium'], chandC: ['샹들리에','chandelier'], adoor: ['자동문','auto door'], rdoor: ['회전문','revolving door'], penBall: ['볼펜','펜','pen'], penSign: ['사인펜'], penName: ['네임펜','유성매직'], penMark: ['마커','보드마카','marker'], pencil: ['연필','4B','2B','pencil'], snackS: ['과자','과자봉지','스낵','chips'], brack: ['자전거거치대','자전거 보관대','bike rack'], cpencil: ['색연필','색칠도구','color pencil'], crayon: ['크레파스','크레용','crayon'], pastel: ['파스텔','오일파스텔'], ptube: ['물감','물감튜브','paint tube'], palS: ['팔레트','palette'], brushS: ['붓','화필','paint brush'], pcan: ['페인트','페인트통','paint can'], chip: ['컬러칩','색상칩','팬톤','color chip'], spiral: ['나선계단','나선형계단','원형계단','spiral stairs'], mwalk: ['무빙워크','무빙 워크','travelator','moving walkway'], ropepost: ['차단봉','로프','로프형 차단봉','줄서기','크라우드 배리어','stanchion','velvet rope','crowd barrier','queue'], beltpost: ['차단봉','벨트','벨트형 차단봉','대기선','줄서기','크라우드 배리어','stanchion','retractable belt','queue barrier'], fenceC: ['펜스','울타리','바리케이드','크라우드 배리어','crowd barrier','fence','barrier'], rmir: ['반사경','도로반사경','커브미러','road mirror'], pbayS: ['주차장','주차구획','parking'], manhole: ['맨홀','하수구','배수구','manhole','drain'], rsignR: ['표지판','도로표지판','road sign'], bstop: ['버스정류장','정류장','bus stop'], sledP: ['썰매','눈썰매','sled'], gate: ['개찰구','지하철','subway gate','turnstile'], psd: ['스크린도어','승강장','platform gap'], busseat: ['버스의자','버스 좌석','bus seat'], pbooth: ['네컷','인생네컷','사진부스','포토부스','photo booth'], tactL: ['점자블록','노란블록','tactile paving'], slk: ['계단리프트','휠체어리프트','장애인 리프트','stair lift'], scartA: ['기내카트','서비스카트','트롤리','룸서비스','trolley'], pew: ['교회의자','장의자','pew'], incH: ['인센스','향','향꽂이','incense'], wmirR: ['벽거울','하프미러','half mirror','wall mirror','거울'], nailC: ['네일','매니큐어','네일폴리시','nail polish'], eblS: ['전기장판','전기요','전기담요','electric blanket','heating pad'], scooterSC: ['사이드카','sidecar'], kelly: ['핸드백','handbag','토트백'], moveL: ['이사박스','이삿짐박스','moving box'], moveP: ['플라스틱 이사박스','이사 박스'], cont20: ['컨테이너','콘테이너','shipping container'], tconeM: ['라바콘','트래픽콘','고깔','주차콘','traffic cone','safety cone'], firstaid: ['구급상자','구급함','응급키트','first aid','first aid kit'], toolboxP: ['공구함','공구통','tool box','toolbox'], binwall: ['빈슈트','쓰레기투입구','bin chute'], escal: ['에스컬레이터','escalator','무빙워크'], mgym: ['홈짐','멀티짐','랫풀다운','체스트프레스','레그익스텐션','lat pulldown','home gym'], hack: ['핵스쿼트','스쿼트머신','스쿼트 머신','레그프레스','하체운동','hack squat','leg press'], trampLR: ['트램폴린','방방','trampoline'], xtM: ['트리','크리스마스','크리스마스트리','christmas tree','xmas tree'], towelF: ['수건','타월','towel','bath towel'], frollS: ['폼롤러','foam roller','마사지롤러'], giftT: ['선물상자탑','선물 탑','gift tower'], tvsL: ['TV장','티비장','거실장','TV 스탠드','tv stand','tv cabinet'], coffeeR: ['원형 테이블','원형 커피테이블','소파 테이블','coffee table'], cafeR: ['카페 테이블','카페테이블','인스타 카페','cafe table','bistro table'], pchFlat: ['롤 파우치','삼방 파우치','사셰','sachet'], pchStick: ['스틱 파우치','스틱포','stick pack'], pchSpout: ['스파우트 파우치','스파우트','spout pouch'], pchGusset: ['사이드 거셋','원두 봉투','커피 봉투','gusset bag','coffee bag'], mowerG: ['잔디깎이','잔디 깎는 기계','잔디깍는기계','lawnmower','mower'], mowerR: ['릴 잔디깎이','수동 잔디깎이'], jerry20: ['말통','물통','기름통','jerrycan','jerry can'], dryrackW: ['건조대','빨래 건조대','날개형 건조대','drying rack'], dryrackL: ['빨래줄','clothesline'], maskDT: ['덴탈마스크','덴탈 마스크','수술용 마스크','surgical mask'], balconyR: ['발코니','돌출 발코니','원형 발코니','balcony'], balconyS: ['사각 발코니','돌출형 발코니'], harp: ['하프','그랜드 하프','페달 하프','concert harp'], sax: ['색소폰','섹소폰','알토 색소폰','saxophone'], trumpet: ['트럼펫','나팔','trumpet'], maskKF: ['마스크','KF94','KF80','방역 마스크','mask'], maskDB: ['새부리 마스크','덴탈 마스크'], goggles: ['고글','보안경','실험용 고글','safety goggles'], steth: ['청진기','stethoscope'], eyechart: ['시력표','시력검사표','eye chart'], mtable: ['마사지베드','마사지 테이블','경락 베드','스파 베드','massage bed'], aed: ['AED','자동심장충격기','제세동기','심장충격기','defibrillator'], bpmH: ['병원 혈압계','자동 혈압계','팔 넣는 혈압계'], sponge: ['수세미','스펀지','설거지','sponge','scrubber'], gimbal: ['짐벌','짐벌캠','액션캠','포켓캠','브이로그 카메라','오즈모','gimbal','action cam','vlog camera'], showOD: ['오픈쇼케이스','다단 냉장','마트 냉장고','냉장 진열대','multideck'], showGD: ['음료냉장고','유리문 냉장고','편의점 냉장고','쇼케이스 냉장고','beverage cooler'], showIF: ['냉동쇼케이스','아일랜드','냉동 진열대','island freezer'], mitt: ['야구글러브','야구 장갑','미트','글러브 야구','baseball glove','mitt'], gbed: ['보호자침대','간이침대','보호자 침대','접이식침대','cot','caregiver bed'], ivpole: ['수액걸이','수액대','링거','링거대','수액','IV','iv pole','drip stand'], dbell: ['종','벨','호출벨','띵벨','카운터벨','할리갈리','bell','call bell'], hbell: ['종','핸드벨','딸랑이','손종','bell','handbell'], climb: ['클라이밍','암벽','볼더링','인공암벽','bouldering','climbing wall'], wbenchF: ['벤치','플랫벤치','운동벤치','벤치프레스','bench press','weight bench'], wbenchA: ['조절식벤치','인클라인벤치','incline bench','adjustable bench'], track: ['육상','트랙','400m','running track'], pethouseW: ['강아지집','개집','펫하우스','dog house','kennel house'], pethouseD: ['고양이집','숨숨집','캣하우스','cat house','cat cave'], petbedR: ['방석','펫방석','강아지 방석','고양이 방석','펫 침대','pet bed','dog bed','cat bed'], thunder: ['응원','응원도구','막대풍선','응원풍선','짝짝이','thundersticks','cheer sticks','bam bam'], megaph: ['확성기','메가폰','megaphone','bullhorn'], whistle: ['호루라기','휘슬','whistle'], heavybag: ['샌드백','펀칭백','샌드백 스탠드','heavy bag','punching bag'], bring: ['권투링','복싱링','링','boxing ring','ring'], bglove: ['권투','복싱','글러브','권투장갑','boxing','gloves','boxing glove'], sheep: ['양','면양','sheep','lamb'], chicken: ['닭','암탉','수탉','병아리','chicken','hen','rooster'], duck: ['오리','집오리','duck'], teddy: ['인형','곰인형','키링인형','봉제인형','teddy','teddy bear','plush','doll','keychain'], thermoW: ['보일러','온도조절기','보일러 조절기','난방','thermostat','boiler','heating control'], mailbox: ['우체통','우편함','편지','우편','post box','mailbox','postbox','letter box'], parkpay: ['주차','주차정산기','주차요금','사전정산기','정산기','parking','pay station','parking meter'], bpm: ['혈압','혈압측정기','자동혈압계','blood pressure','sphygmomanometer'], gluco: ['혈당','혈당계','당뇨','glucometer','glucose'], heaterO: ['난로','히터','라디에이터','방열기','보일러','온풍기','heater','radiator','stove','오일히터'], heaterS: ['석유난로','등유난로','kerosene'], campfireN: ['모닥불','장작불','불멍','campfire','bonfire','wood fire'], campfire: ['캠프파이어','모닥불','장작불','화로','불멍','장작난로','campfire','bonfire','fire pit','wood fire'], petfount: ['펫 정수기','고양이 정수기','강아지 정수기','급수기','물그릇','pet fountain','water fountain'], dehum: ['제습기','습기','dehumidifier'], folderph: ['폴더폰','2G폰','2g폰','피처폰','옛날 폴더폰','옛날폰','폴더 핸드폰','clamshell phone','feature phone','folder phone'], scratchF: ['스크래처','스크레쳐','고양이 스크래처','scratcher','cat scratcher'], bscale: ['체중계','저울','몸무게','인바디','scale','weighing scale'], keyfob: ['스마트키','자동차키','차키','key fob','car key'], usbstick: ['usb','유에스비','usb메모리','flash drive'], trackertag: ['태그','분실방지','트래커','tracker','tag'], thermoIR: ['체온계','온도계','thermometer','비접촉체온계'], pillbox: ['약통','알약','pill box','pill organizer','약케이스'], spinbike: ['실내자전거','스피닝','exercise bike','spin bike','헬스자전거'], fishrod: ['낚싯대','낚시','fishing rod','rod'], stepmill: ['천국의계단','스텝밀','계단오르기','stair climber','stepmill'], hoverboard: ['호버보드','hoverboard','밸런스보드'], golfbagS: ['골프백','캐디백','golf bag'], minigolf: ['미니골프','퍼터골프','mini golf','putt putt'], boxbag: ['박스백','탑핸들','토트백 박스','box bag','top handle bag'], nbSpiral: ['노트','공책','스프링노트','notebook','볼펜','연필','만년필','pen','pencil'], nbSketch: ['스케치북','sketchbook'], armrest: ['팔받침','팔걸이','손목받침','arm rest','armrest'], ballfield: ['야구장','야구','baseball field','diamond'], reformer: ['필라테스','리포머','pilates','reformer'], dogJ: ['강아지','개','dog','puppy','진돗개','시바'], catT: ['고양이','cat','냥이'], horse: ['말','horse'], cow: ['소','젖소','cow'], pig: ['돼지','pig'], dogR: ['리트리버','골든리트리버','retriever'], dogD: ['닥스훈트','dachshund'], dogH: ['허스키','husky'], dogM: ['말티즈','maltese'], pool1: ['수영장','수영장 레인','레인','swimming pool','pool lane'], slidephone: ['슬라이드폰','슬라이드 폰','피처폰','slide phone'], ironS: ['다리미','스팀다리미','iron','steam iron'], checkout: ['계산대','마트 계산대','캐셔','checkout','cash counter'], delivbot: ['배달 로봇','배송 로봇','delivery robot'], easel: ['이젤','그림 이젤','easel'], softbox1: ['소프트박스','스튜디오 조명','촬영 조명','softbox'], cakedome: ['케이크 돔','케이크 커버','cake dome','cloche'], showB9: ['쇼케이스','베이커리 쇼케이스','빵 진열대','bakery case'], showM18: ['정육 쇼케이스','정육 진열대','meat case'], bookstand: ['독서대','책받침대','book stand','book holder'], jumprope: ['줄넘기','줄넘기줄','skipping rope','jump rope'], hulaA: ['훌라후프','훌라','hula hoop'], shovel: ['삽','스콥','shovel','spade'], shovelS: ['눈삽','제설','snow shovel'], briefH: ['서류가방','007가방','브리프케이스','attache case','briefcase'], briefS: ['가죽 서류가방','비즈니스 가방','leather briefcase'], crossHM: ['크로스백','하프문백','crossbody bag','슬링백'], crossRM: ['사각 크로스백','미니백','crossbody'], vr: ['VR','VR 헤드셋','가상현실','vr headset','고글'], flosser: ['구강세정기','워터픽','물치실','water flosser','oral irrigator'], qtumbL: ['손잡이 텀블러','대용량 텀블러','빨대 텀블러','quencher','travel tumbler'], smartgl: ['스마트 글라스','스마트 안경','AR 안경','smart glasses','AR glasses'], mbrushP: ['메이크업 브러시','화장 브러시','파우더 브러시','makeup brush'], mbrushK: ['카부키','파운데이션 브러시','kabuki'], mbrushE: ['아이섀도 브러시','eyeshadow brush'], cleanser: ['클렌징 브러시','세안 브러시','클렌저','cleansing brush'], dbell5: ['덤벨','아령','dumbbell'], kbell16: ['케틀벨','kettlebell'], aclockB: ['알람시계','자명종','alarm clock','탁상시계'], aclockD: ['디지털 시계','알람','digital clock'], toolDriver: ['드라이버','스크류드라이버','screwdriver','공구'], toolHammer: ['망치','장도리','hammer'], toolSaw: ['톱','손톱','saw'], toolNipper: ['니퍼','펜치','플라이어','nippers','pliers'], toolSand: ['사포','샌딩','sandpaper'], toolGrinder: ['그라인더','앵글 그라인더','grinder'], lighter: ['라이터','불','lighter'], lighterF: ['지포','오일 라이터','플립 라이터','zippo','flip lighter'], vapePod: ['전자담배','액상 전자담배','베이프','vape','e-cigarette','pod'], vapeStick: ['전자담배 스틱','스틱형 전자담배','vape pen'], wineG: ['와인잔','레드와인잔','와인 글라스','wine glass','red wine glass','술잔'], whiteG: ['와인잔','화이트와인잔','와인 글라스','white wine glass','wine glass','술잔'], martiniG: ['칵테일잔','마티니','cocktail glass','martini'], fluteG: ['샴페인잔','스파클링잔','스파클링 와인잔','플루트잔','champagne flute','champagne glass','sparkling wine glass','술잔'], coupeG: ['쿠페잔','샴페인 쿠페','coupe'], coupeF: ['쿠페잔','칵테일잔','금귤 칵테일','coupe','cocktail glass'], margaritaG: ['마가리타잔','마르가리타','칵테일잔','margarita','cocktail glass'], rocksG: ['위스키잔','온더락','락글라스','whisky glass','rocks glass'], sojuG: ['소주잔','소주 잔','soju glass','shot glass','샷잔'], beerG: ['맥주잔','맥주 글라스','beer glass','pint'], planeF: ['일등석','퍼스트클래스','비즈니스석','first class','business class'], theatre: ['극장 의자','극장','영화관','영화관 의자','공연장 좌석','theatre seat','cinema seat','movie seat'], crib: ['아기침대','아기 침대','유아침대','베이비 베드','crib','cot','baby bed'], plane: ['비행기','비행기 좌석','이코노미','일반석','기내','airplane seat','economy seat','plane'], coatstand: ['스탠드 옷걸이','옷걸이','코트 걸이','스탠드 행거','coat stand','coat rack','hat stand'], golfclub: ['골프채','골프 클럽','아이언','golf club','iron'], green: ['골프장','그린','퍼팅','putting green','golf course'], puck: ['퍽','하키','hockey puck'], hstick: ['하키채','하키 스틱','hockey stick'], rink: ['아이스링크','빙상장','스케이트장','ice rink','rink'], pitch: ['축구장','운동장','football pitch','soccer field'], bcourt: ['농구장','농구 코트','basketball court'], bdcourt: ['배드민턴장','badminton court'], racketB: ['배드민턴 라켓','badminton racket'], pbat: ['탁구채','탁구 라켓','ping pong paddle','table tennis bat'], ballSoc: ['공','축구공','축구','football','soccer ball','ball'], ballBas: ['농구공','농구','basketball'], ballTen: ['테니스공','tennis ball'], ballShu: ['셔틀콕','배드민턴','shuttlecock','badminton'], ballGolf: ['골프공','golf ball'], ballPing: ['탁구공','ping pong ball','table tennis ball'], ballBowl: ['볼링공','볼링','bowling ball'], bowlane: ['볼링 레인','볼링장','볼링 레이스','볼링핀','bowling lane','bowling alley','bowling pins'], barre: ['발레','발레바','바','barre','ballet'], vault: ['뜀틀','도마','vaulting box','vault'], hjump: ['높이뛰기','높이뛰기대','high jump'], pullup: ['턱걸이','철봉','풀업','치닝디핑','pull up','pull-up','chin up'], bow: ['활','양궁','리커브','bow','archery'], atarget: ['과녁','양궁 과녁','target','archery'], pistol: ['권총','사격','공기권총','pistol','shooting'], rifle50: ['소총','사격','라이플','rifle','shooting'], rifle300: ['소총','장거리','저격','라이플','rifle','long range'], cutter9: ['커터칼','칼','문구용 칼','utility knife','cutter'], cutter18: ['커터칼','칼','cutter'], cutterP: ['커터칼','고급 커터칼','cutter'], tapeRD: ['다꾸','마스킹테이프','테이프','washi'], tapeRS: ['테이프','스카치테이프','tape'], tapeRL: ['테이프','tape'], tapeRP: ['박스테이프','택배테이프','테이프','packing tape'], glueL: ['풀','물풀','glue'], glueS: ['딱풀','풀','glue stick'], glueW: ['목공풀','풀','wood glue'], glueC: ['순간접착제','강력접착제','본드','풀','super glue','instant glue','cyanoacrylate'], glueGun: ['글루건','핫멜트','풀','glue gun','hot melt','hot glue'], ruler10: ['자','ruler'], ruler15: ['자','ruler'], ruler30: ['자','ruler'], rulerSq: ['자','모눈자','ruler'], tmeas: ['줄자','tape measure'], magnif: ['돋보기','확대경','루페','magnifier','magnifying glass'], conveyor: ['컨베이어','컨베이어 벨트','벨트 컨베이어','공장','라인','conveyor','belt'], yacht: ['요트','보트','배','yacht','boat'], pslide: ['미끄럼틀','놀이터','slide','playground'], jetski: ['제트스키','수상스키','수상 오토바이','jet ski','pwc'], sushi: ['회전초밥','초밥','스시','컨베이어','sushi','conveyor'], sbedD: ['수납 침대','서랍 침대','수납침대','storage bed'], sbedH: ['수납 침대','높은 침대','계단 침대','storage bed'], sbedB: ['수납 침대','책장 침대','storage bed','bookcase bed'], pbed: ['플랫폼 침대','저상형 침대','데크 침대','platform bed'], banquet: ['원탁','회전원탁','회전 테이블','중식 테이블','lazy susan','round table'], banquetL: ['원탁','회전원탁','연회 테이블','lazy susan','banquet table'], crutchF: ['목발','팔꿈치 목발','크러치','crutch','crutches'], crutchU: ['목발','겨드랑이 목발','crutch','crutches'], castArm: ['깁스','기브스','팔 깁스','cast'], castLeg: ['깁스','기브스','다리 깁스','cast'], castHead: ['붕대','머리 붕대','깁스','bandage'], syringe: ['주사기','주사','syringe'], dental: ['치과','치과의자','dental chair'], optable: ['수술대','수술실','operating table'], archC: ['아치','아치문','arch'], archW: ['아치','아치벽','arch'], hfan: ['부채','접이식 부채','fan','hand fan'], streetlight: ['가로등','streetlight','street lamp'], ledstrip: ['LED','엘이디','간접조명','led strip'], stagelight: ['무대조명','조명','stage light','par'], traffic: ['신호등','traffic light','횡단보도'], signB: ['간판','sign','상가'], signP: ['돌출간판','간판','blade sign'], banL: ['현수막','banner'], banW: ['현수막','banner'], banT: ['현수막','banner'], giftS: ['선물','선물상자','gift'], giftM: ['선물','선물상자','gift'], giftL: ['선물','선물상자','gift'], rboxS: ['제품박스','패키지','box','package'], rboxM: ['제품박스','패키지','package'], rboxL: ['제품박스','패키지','package'], swheel: ['핸들','운전대','레이싱','steering wheel','racing'], pentabS: ['타블렛','태블릿','와콤','pen tablet'], pentabM: ['타블렛','태블릿','pen tablet'], pentabD: ['액정타블렛','타블렛','pen display'], rtub: ['원형욕조','월풀','자쿠지','jacuzzi'], fspa: ['족욕','족욕기','foot spa'], hsauna: ['반신욕','사우나','sauna'], sauna1: ['사우나','적외선 사우나','건식 사우나','sauna'], sauna2: ['사우나','적외선 사우나','가정용 사우나','sauna'], steamer: ['찜기','찜솥','steamer'], booth: ['부스','폰부스','스터디부스','booth','pod'], prtL: ['프린터','레이저 프린터','printer','laser printer'], prtI: ['잉크젯','프린터','inkjet'], mfpD: ['복합기','스캐너','복사기','scanner','copier','mfp'], mfpF: ['복사기','사무용 복합기','대형 복합기','copier'], teapotE: ['티팟','찻주전자','홍차','teapot'], teapotK: ['다관','다도','녹차','찻주전자'], dripM: ['커피메이커','드립 커피','커피머신','coffee maker'], moka: ['모카포트','에스프레소 포트','moka pot'], dripbag: ['드립백','커피','drip bag','스탠딩 파우치','지퍼백','지퍼 파우치','stand-up pouch','zip bag'], radio: ['라디오','radio'], pcup: ['종이컵','컵','paper cup'], cupdisp: ['종이컵 디스펜서','컵 디스펜서','정수기 컵','cup dispenser'], ustandR: ['우산꽂이','우산 꽂이','umbrella stand'], tapeG: ['테이프건','테이프 커터','박스테이프 커터','택배 테이프','tape gun','packing tape'], penholdR: ['펜꽂이','연필꽂이','펜통','pen holder','pen cup'], cardhold: ['명함꽂이','명함 홀더','card holder'], nameplate: ['명패','네임플레이트','nameplate'], calc: ['계산기','calculator'], pbankF: ['보조배터리','배터리','파워뱅크','power bank'], pbankP: ['도킹 보조배터리','일체형 보조배터리','직결형 보조배터리'], spice: ['양념통','회전 양념통','스파이스랙','spice rack'], phoneRot: ['전화기','다이얼 전화기','옛날 전화기','유선전화','telephone','rotary phone'], phonePush: ['버튼 전화기','유선 전화기','desk phone'], wb120: ['화이트보드','칠판','whiteboard'], scr100: ['스크린','프로젝터 스크린','빔 스크린','빔스크린','projector screen'], vitM: ['진열장','유리 진열장','쇼케이스','박물관','전시대','vitrine','showcase'], dhBar: ['문걸이','도어 후크','문 후크','문걸이 후크','over door hook'], winac: ['창문형 에어컨','창문 에어컨','window ac'], sbar: ['사운드바','soundbar'], hifiB: ['스피커','하이파이','북쉘프 스피커','오디오','hifi','speaker'], hifiT: ['톨보이','톨보이 스피커','floor speaker'], hifiL: ['고급 스피커','렌즈 스피커','콘 스피커'], bookcase: ['책장','책꽂이','bookcase','bookshelf'], magS: ['매거진랙','잡지꽂이','magazine rack'], magC: ['책 진열장','잡지 진열장'], wclockR: ['벽시계','시계','wall clock','clock'], extg: ['소화기','fire extinguisher'], cctvH: ['홈캠','홈카메라','펫캠','가정용 CCTV','cctv','home cam','pet camera','indoor camera'], retropcD: ['컴퓨터','레트로','일체형 컴퓨터','아이맥','imac','imac g4','반구','dome','all-in-one'], timp: ['팀파니','북','큰북','오케스트라','타악기','timpani','timpano','kettledrum'], timpP: ['팀파니','팀파니 세트','북','오케스트라','타악기','timpani','kettledrums'], mstand: ['악보대','보면대','악보','music stand','sheet music'], cctvB: ['cctv','씨씨티비','감시카메라','방범카메라'], chime: ['도어벨','풍경','문종','door chime'], rose1: ['장미','꽃','장미 한송이','rose','flower'], rose100: ['장미 100송이','꽃다발','bouquet'], tapeS: ['테이프','테이프 커터기','tape'], aispeakerC: ['AI 스피커','스마트 스피커','원통 스피커'], coolerM: ['아이스박스','쿨러','아이스 박스','cooler','ice box','icebox'], safeM: ['금고','safe'], bbqK: ['바베큐','바베큐 그릴','바비큐','그릴','캠핑 그릴','bbq','grill','barbecue'], bbqG: ['가스그릴','가스 그릴','gas grill'], tankS: ['어항','수조','fish tank'], tankBowl: ['원형어항','어항 원형','fish bowl'], tankL: ['수족관','대형어항','aquarium'], calDesk: ['달력','탁상달력','캘린더','calendar'], calWall: ['벽걸이달력','벽달력','wall calendar'], lboxM: ['리빙박스','수납박스','정리함','플라스틱 박스','수납함','storage box','storage bin'], massage: ['안마의자','마사지 의자','안마기','바디프랜드','massage chair'], hamsterS: ['햄스터','햄스터 케이지','햄스터 집','케이지','hamster cage'], hamsterL: ['햄스터','햄스터 케이지','대형 케이지','hamster cage'], birdS: ['새장','앵무새','새 케이지','버드케이지','bird cage','parrot'], birdL: ['새장','앵무새','새장 스탠드','bird cage','parrot'], dogstairs: ['강아지 계단','반려견 계단','펫 계단','pet stairs','dog stairs','강아지'], dogramp: ['강아지 슬로프','펫 슬로프','경사로','pet ramp','dog ramp','강아지'], petstroller: ['개모차','강아지 유모차','펫 유모차','반려동물 유모차','pet stroller','강아지','고양이'], cattowerS: ['캣타워','캣트리','스크래처','고양이','cat tree','cat tower'], cattowerM: ['캣타워','캣트리','고양이','cat tree'], cattowerL: ['캣타워','캣트리','고양이','cat tree'], litterH: ['고양이 화장실','화장실','모래','리터박스','litter box','고양이'], litterO: ['고양이 화장실','평판 화장실','모래','litter tray','고양이'], cratew24: ['켄넬','철장','크레이트','강아지 집','케이지','crate','kennel','강아지'], cratew30: ['켄넬','철장','크레이트','케이지','crate','강아지'], cratew36: ['켄넬','철장','크레이트','케이지','crate','강아지'], cratew42: ['켄넬','철장','크레이트','케이지','대형견','crate','강아지'], feeder: ['자동급식기','급식기','사료','자동 사료','feeder','강아지','고양이'], ordertab: ['티오더','테이블오더','주문 태블릿','태블릿 메뉴판','고깃집','식당 태블릿','order tablet'], ordertab8: ['티오더','테이블오더','주문 태블릿'], pager: ['진동벨','호출벨','카페 벨','식당 벨','buzzer','pager'], shadow1: ['아이섀도우','섀도우','섀도','eyeshadow','팔레트'], shadow4: ['아이섀도우','팔레트'], shadow10: ['아이섀도우','팔레트'], shadow12: ['아이섀도우','팔레트'], ringA: ['튜브','물놀이','swim ring'], ringK: ['튜브','물놀이'], buoy: ['구명튜브','구명환','구조','lifebuoy','튜브'], carton: ['단상자','화장품 박스','패키지','carton'], cartonW: ['단상자'], rail: ['난간','테라스','발코니','railing','balcony'], shampoo: ['샴푸의자','샴푸대','미용실','salon'], salon: ['미용의자','미용실 의자','이발소','barber','salon chair'], tailcomb: ['빗','꼬리빗','comb','tail comb'], roundbrush: ['빗','롤빗','롤브러시','드라이빗','round brush'], paddleR: ['빗','일반빗','쿠션브러시','패들브러시','hair brush','paddle brush'], paddleS: ['빗','일반빗','쿠션브러시','패들브러시','hair brush','paddle brush'], ventR: ['빗','벤트브러시','벤트빗','vent brush'], ventS: ['빗','벤트브러시','벤트빗','vent brush'], hmirrorR: ['거울','손거울','hand mirror','mirror'], hmirrorS: ['거울','손거울','hand mirror','mirror'], treadmill: ['러닝머신','런닝머신','트레드밀','헬스','운동','treadmill','running machine'], stairs: ['계단','반층','층계','층계참','stairs','staircase','steps'], stickvacR: ['청소기','원형 스테이션','올인원타워','코드제로','스테이션','vacuum station','cordzero','round'], squeegee: ['스퀴지','물기','물기제거','유리닦이','창문닦이','욕실','샤워부스','squeegee','window'], squeegeeL: ['스퀴지','물밀대','바닥 스퀴지','물기','욕실','squeegee','floor squeegee'], toaster: ['토스터','토스트','토스터기','팝업 토스터','toaster','toast','smeg'], toasterO: ['토스터','발뮤다','오븐토스터','미니오븐','balmuda','oven toaster','toaster oven'], stickvac: ['청소기','무선청소기','다이슨','스틱청소기','vacuum','stick vacuum','dyson'], stickvacH: ['청소기','핸디','핸디청소기','다이슨','handheld vacuum','dyson'], stickvacS: ['청소기','청정스테이션','올인원타워','비스포크 제트','코드제로','스테이션','vacuum station','bespoke jet','cordzero'], broom: ['빗자루','비','쓸기','broom','sweep'], mop: ['대걸레','걸레','마대','mop'], mopF: ['밀대','대걸레','걸레','물걸레','flat mop','mop'], recycle: ['분리수거','분리수거함','재활용','쓰레기','아파트','recycling','recycle bin','trash'], foodrfid: ['음식물','종량기','음식물 쓰레기','rfid','food waste','쓰레기'], binchute: ['빈슈트','크린넷','쓰레기 투입구','자동집하','쓰레기','bin chute','waste chute','envac'], kick: ['킥보드','전동킥보드','공유킥보드','킥고잉','씽씽','라임','e-scooter','kick scooter','lime'], scooter: ['스쿠터','오토바이','이륜차','바이크','vespa','motor scooter','moped'], bikeK: ['어린이 자전거','아동 자전거','두발자전거','kids bike'], bikeT: ['보조바퀴','네발자전거','어린이 자전거','training wheels'], trike: ['세발자전거','세발','유아 자전거','tricycle','trike'], fwasteM: ['미닉스','플렌더','음식물','음식물처리기','음처기','minix','plender'], fwasteMini: ['미닉스 미니','미닉스','플렌더 미니','음식물','minix mini'], robotS: ['로봇청소기','스테이션','로보락','올인원','물걸레','robot vacuum','dock','roborock','station'], bathtub: ['욕조','목욕','반신욕','사각 욕조','bathtub','bath','tub'], bathtubJ: ['욕조','월풀','자쿠지','스파','버블','호텔 욕조','whirlpool','jacuzzi','spa','hot tub','bathtub'], yogamat: ['요가','요가매트','요가 매트','매트','필라테스','운동 매트','명상','yoga','yoga mat','mat','pilates'], washerT: ['통돌이','세탁기','일반 세탁기','top load','washer','washing machine'], cdryer: ['건조기','빨래 건조기','dryer','tumble dryer'], shoecab: ['신발장','신발','현관','신발 선반','shoe','shoe rack','shoe cabinet'], ebench: ['현관 벤치','현관의자','신발 의자','벤치','entry bench','shoe bench'], babybath: ['아기욕조','유아 욕조','목욕','baby bath','bathtub'], babybathS: ['아기욕조','목욕','baby bath'], changer: ['기저귀','교환대','기저귀 갈이대','changing table','diaper'], changerW: ['기저귀','교환대','화장실','공공','changing station','diaper','koala'], strap: ['손잡이','지하철','전철','버스 손잡이','hand strap','subway','strap'], busbell: ['하차벨','버스','벨','정차','stop bell','bus'], tissue: ['티슈','휴지','갑티슈','tissue','kleenex'], tissueC: ['티슈','휴지','tissue'], trollW: ['휴지','휴지걸이','화장지','두루마리','toilet paper','toilet roll'], troll: ['휴지','화장지','두루마리','toilet paper'], remoteTV: ['리모컨','리모콘','tv','remote','티비'], remoteAC: ['리모컨','리모콘','에어컨','remote','ac'], remoteP: ['리모컨','펜던트','크레인','호이스트','산업','pendant','crane','hoist'], eshaver: ['면도기','전기면도기','쉐이버','셰이버','shaver','electric shaver','razor'], razor: ['면도기','수동면도기','면도날','razor','shaver'], camcorder: ['캠코더','비디오카메라','핸디캠','동영상','camcorder','video camera','handycam'], watchA: ['손목시계','시계','아날로그','롤렉스','watch','wristwatch','analog'], clipboard: ['메뉴판','메뉴','클립보드','클립 보드','결재판','집게판','카페','식당','menu','clipboard'], p3dO: ['3D','3d프린터','쓰리디','프린터','printer','3d printer','ender','prusa'], p3dC: ['3D','3d프린터','쓰리디','프린터','printer','3d printer','bambu','뱀부'], cdP: ['CD','시디','씨디','CD플레이어','시디플레이어','discman','cd player'], cdD: ['CD','시디','오디오','CD플레이어','cd player','hifi'], cdW: ['CD','벽걸이 CD','무지','CD플레이어','cd player'], turntable: ['LP','엘피','턴테이블','레코드','전축','record player','turntable','vinyl'], binder: ['바인더','파일','링바인더','서류','binder','file'], dispM: ['진열대','진열장','매대','선반','display','shelf'], dispW: ['진열대','진열장','매대','선반','display','shelf'], dispC: ['진열대','잡지','매거진','잡지꽂이','display','magazine'], dispE: ['진열대','잡지','매거진','잡지꽂이','display','magazine'], dispA: ['진열대','아크릴','엽서','카드','벽걸이','display','postcard'], vanity: ['화장대','드레스룸','거울','메이크업','vanity','dressing table','makeup'], rollator: ['보행기','보행보조기','보조기','실버카','어르신','노인','워커','롤레이터','rollator','walker'], foldchair: ['접이식','접이식 의자','폴딩체어','철제 의자','행사 의자','의자','folding chair','chair'], overbed: ['베드오버','오버베드','오버테이블','환자 테이블','병원 테이블','overbed','over bed table'], floordesk: ['좌식','좌식 테이블','앉은뱅이','교자상','floor table','low table','floor desk'], rack2: ['행거','옷걸이','2단 행거','시스템 행거','드레스룸','clothes rack','garment rack'], rackS: ['시스템 옷장','행거','옷걸이','2단 행거','시스템 행거','드레스룸','clothes rack','garment rack'], espresso3: ['커피머신','에스프레소','라마르조꼬','카페','espresso','coffee machine','barista'], mbed: ['모션베드','전동침대','환자 침대','환자용 침대','병원 침대','간병 침대','리클라이너 침대','motion bed','adjustable bed','hospital bed','care bed'], mbedQ: ['모션베드','전동침대','환자 침대','환자용 침대','병원 침대','간병 침대','리클라이너 침대','motion bed','adjustable bed','hospital bed','care bed'], mbed2: ['모션베드','전동침대','환자 침대','환자용 침대','병원 침대','간병 침대','리클라이너 침대','motion bed','adjustable bed','hospital bed','care bed'], mbedC: ['모션베드','전동침대','환자 침대','환자용 침대','병원 침대','간병 침대','리클라이너 침대','motion bed','adjustable bed','hospital bed','care bed'], digicam: ['카메라','디카','디지털카메라','똑딱이','컴팩트','camera','digicam'], dslr: ['카메라','전문가용 카메라','전문가 카메라','미러리스','dslr','디에스엘알','캐논','니콘','camera'], instphoto: ['폴라로이드','폴라로이드 사진','즉석 사진','인스탁스','사진','polaroid','instax','photo'], blender: ['블렌더','믹서','믹서기','과일','주스','blender'], espresso: ['커피머신','에스프레소','라마르조꼬','카페','espresso','coffee machine','barista'], night: ['협탁','침대 협탁','사이드테이블','사이드 테이블','나이트스탠드','nightstand','side table','bedside'], bathshelf: ['욕실 선반','욕실선반','화장실 선반','선반','bathroom shelf'], wshelf: ['벽선반','벽 선반','선반','월선반','wall shelf','floating shelf'], instphotoW: ['폴라로이드','폴라로이드 사진','즉석 사진','인스탁스','사진','polaroid','instax','photo'], instphotoSq: ['폴라로이드','폴라로이드 사진','즉석 사진','인스탁스','사진','polaroid','instax','photo'], bathshelfC: ['욕실 선반','욕실선반','화장실 선반','선반','bathroom shelf'], airfryB: ['에어프라이어','에어 프라이어','airfryer','air fryer'], airfryO: ['에어프라이어','오븐형 에어프라이어','에어프라이어 오븐','airfryer','air fryer oven'], oven: ['오븐','빌트인 오븐','전기오븐','oven'], pctower: ['본체','컴퓨터','데스크톱','데스크탑','pc','컴퓨터 본체','tower','desktop'], mixer: ['믹서','스탠드 믹서','반죽기','키친에이드','mixer','stand mixer'], hairironF: ['고데기','판고데기','매직기','스트레이트너','straightener','flat iron'], hairironC: ['고데기','봉고데기','컬링기','curling iron'], tape: ['테이프','디스펜서','테이프 커터','스카치테이프','tape','dispenser'], scissors: ['가위','scissors'], lockboxS: ['밀폐용기','락앤락','반찬통','용기','container','lock'], induct1: ['인덕션','휴대용 인덕션','더 플레이트','하이라이트','induction','cooktop'], board: ['도마','cutting board','chopping board'], bedtable: ['베드테이블','베드 테이블','침대 테이블','좌식 테이블','랩데스크','lap desk','bed table','tray'], petcarrier: ['이동장','캐리어','강아지 이동장','고양이 이동장','켄넬','pet carrier','kennel','강아지','고양이'], petbowl: ['밥그릇','강아지 밥그릇','고양이 밥그릇','식기','pet bowl','강아지','고양이'], campchair: ['캠핑의자','캠핑 의자','접이식 의자','릴렉스체어','camping chair','folding chair'], lockboxM: ['밀폐용기','락앤락','반찬통','용기','container','lock'], lockboxL: ['밀폐용기','락앤락','반찬통','용기','container','lock'], induct2: ['인덕션','휴대용 인덕션','더 플레이트','하이라이트','induction','cooktop'], inductR: ['인덕션','휴대용 인덕션','더 플레이트','하이라이트','induction','cooktop'], petbowl2: ['밥그릇','강아지 밥그릇','고양이 밥그릇','식기','pet bowl','강아지','고양이'], stylerS: ['의류관리기', '스타일러', '에어드레서', '옷 관리기', '스팀', 'styler', 'airdresser'], stylerL: ['의류관리기', '스타일러', '에어드레서', '옷 관리기', '스팀', 'styler', 'airdresser'], projectorB: ['빔', '빔프로젝터', '프로젝터', '시네빔', 'projector', 'beam'], projectorR: ['빔', '빔프로젝터', '프로젝터', '프리스타일', 'projector', 'beam'], aispeakerM: ['AI 스피커', '인공지능 스피커', '스마트 스피커', '구글', '네스트', '알렉사', 'smart speaker', 'nest'], aispeakerT: ['AI 스피커', '스마트 스피커', '네스트 오디오', 'smart speaker'], aispeakerB: ['AI 스피커', '스마트 스피커', '에코닷', 'smart speaker', 'echo'], lightswitch: ['스위치', '전등 스위치', '사각 스위치', '평판 스위치', '조명', 'switch'], tent: ['텐트', '캠핑', '돔텐트', '야외', 'camping', 'dome'], loft: ['2층침대', '이층침대', '벙커침대', '로프트', '침대', '책상', '아래 책상', '벙크', 'bunk', 'loft', 'bunk bed'], locker: ['락커', '사물함', '캐비닛', '캐비넷', '철제', '탈의실', '학교', 'locker', 'cabinet'],  showerbooth: ['샤워', '샤워부스', '샤워실', '욕실', 'shower'], showerH: ['샤워', '샤워기', '슬라이드바', 'shower'], showerR: ['샤워', '해바라기', '레인샤워', '샤워기', 'rain shower'], bidet: ['비데', '변기', '화장실'], ebrush: ['칫솔', '전동칫솔', 'toothbrush'], patio: ['파라솔', '야외', '테이블', '의자', '정원', '캠핑', 'parasol', 'outdoor'], sunbed: ['선베드', '썬베드', '라운저', '수영장', '야외', 'lounger'], chargerF: ['충전기', '무선충전', '맥세이프', '3in1', '올인원', 'magsafe', 'charger'], chargerS: ['충전기', '무선충전', '맥세이프', '3in1', '올인원', '거치대', 'magsafe', 'charger'], tray: ['트레이', '쟁반', '오브제', '인센스', '향', 'tray'], plantS: ['화분', '식물', '선인장', '몬스테라', '올리브', '산세베리아', '플랜트', 'plant'], plantM: ['화분', '식물', '몬스테라', '올리브', '산세베리아', '떡갈고무나무', '야자', 'plant'], plantL: ['화분', '식물', '나무', '올리브나무', '몬스테라', '떡갈고무나무', '아레카야자', 'plant'], perfume: ['향수', '퍼퓸', '향', 'perfume', 'fragrance'], candle: ['향초', '캔들', '초', '양초', 'candle'], petri: ['샬레', '페트리', '실험', '배양', 'petri'], flask: ['플라스크', '삼각플라스크', '실험', 'flask'], beaker: ['비커', '실험', 'beaker', '실험도구', '실험기구', 'lab', 'labware', 'glassware'], rack: ['행거', '옷걸이', '옷', '스탠드 행거', 'rack', 'hanger'], fwaste: ['음식물', '음처기', '음식물 쓰레기', '미생물', '분쇄건조', '음식물처리기', 'food waste'], tocup: ['테이크아웃', '커피', '일회용 컵', '종이컵', '아이스컵', '컵홀더', '슬리브'], boneph: ['골전도', '이어폰', '헤드폰', '샥즈'], earhook: ['이어폰', '귀걸이', '스포츠 이어폰', '이어후크'], earbud: ['이어폰', '줄이어폰', '유선 이어폰', '이어버드'], racket: ['라켓', '테니스', '배드민턴'], bugzap: ['모기채', '파리채', '전기 모기채', '라켓'], crate: ['우유박스', '우유 상자', '플라스틱 박스', '박스', '상자'], phonebooth: ['공중전화', '전화부스', '전화기', '부스'], evcharger: ['충전기', '전기차', 'EV', '충전소'], fuelpump: ['주유기', '주유소', '기름', '주유'], podium: ['단상', '강연대', '연단', '포디움', '교탁', '발표'], pingpong: ['탁구', '탁구대'], tennis: ['테니스', '코트'], hoop: ['농구', '골대', '농구대'], goal: ['축구', '골대', '골문'], skateboard: ['스케이트보드', '보드', '스케보'], umbrella: ['우산', '양산', '3단우산', 'umbrella'], umbrellaL: ['우산', '장우산', 'umbrella'], cane: ['지팡이', '스틱', '보행', 'cane', 'walking stick'], epiano: ['피아노', '디지털피아노', '키보드', '건반', 'piano'], djctrl: ['DJ', '디제이', '디제잉', '턴테이블', '믹서'], padctrl: ['패드', '미디', 'MIDI', '작곡', '런치패드', '드럼패드'], retropc: ['컴퓨터', '레트로', '옛날 컴퓨터', 'CRT', '모니터', '데스크탑', 'PC'], gameboy: ['게임기', '레트로', '휴대용 게임기', '게임', 'handheld'], gameswitch: ['게임기', '휴대용 게임기', '게임', 'console'], wagon: ['웨건', '캠핑웨건', '카트', '수레', 'wagon'], boxcart: ['박스카트', '폴딩카트', '접이식 카트', '장바구니 카트', '카트'], handtruck: ['대차', '핸드카', '구루마', '평판카트', '카트', 'dolly'], powerstripF: ['멀티탭', '콘센트'], ladderS: ['사다리', '발판', '발받침', '스텝스툴'], ladderM: ['사다리', 'A형 사다리'], ladderL: ['사다리', '큰 사다리'], pos: ['포스', 'POS', '계산대', '포스기'], cardterm: ['카드결제기', '단말기', '카드 단말기', 'NFC', '결제기'], beer: ['맥주', '병맥주', '술', '소주'], beercan: ['맥주캔', '캔맥주', '캔'], beercanS: ['맥주캔', '캔맥주', '캔', '음료캔'], cola: ['콜라', '콜라캔', '캔', '음료캔', '탄산음료', 'coke', 'soda can'], colaS: ['콜라', '콜라캔', '캔', '음료캔', '슬림캔', '탄산음료', 'soda can'], pet: ['페트병', '생수', '물병', '음료'], pinmic: ['핀마이크', '라발리에', '바디팩', '방송용 마이크', '유튜버', 'lavalier', 'lav mic'], clipmic: ['무선마이크', '무선 마이크', '클립 마이크', '핀마이크', '유튜버', 'wireless mic'], headset: ['이어마이크', '헤드셋 마이크', '헤드마이크', '아이돌', '가수', 'headset mic', 'headworn'], cart: ['카트', '마트', '장보기', '쇼핑카트', '웨건', 'wagon', 'trolley'], shoptrolley: ['시장', '바퀴 가방', '바퀴가방', '장바구니', '캐리어', '시장가방', 'granny cart'], servebot: ['서빙', '로봇', '식당', 'robot'], dishwasher: ['식세기', '식기세척기', '빌트인', 'dishwasher'], powerstrip: ['멀티탭', '콘센트', '전원', 'power strip', 'socket'], mic: ['마이크', '노래방', '보컬', 'microphone', 'karaoke'], spray: ['스프레이', '미스트', '향수', '분무기', 'mist', 'perfume'], shopbag: ['쇼핑백', '종이가방', '종이 가방', 'paper bag', 'shopping bag'], trophy: ['트로피', '우승컵', '상패', 'cup'], medal: ['메달', '금메달', 'gold medal'], watchSq: ['워치', '시계', '손목시계', '스마트워치', 'watch', 'smartwatch'], watchR: ['워치', '시계', '손목시계', '스마트워치', 'watch', 'smartwatch'], atm: ['현금인출기', '현금 인출기', '은행', '자동화기기', 'cash machine'], vending: ['자판기', '음료 자판기', '자동판매기', 'vending'], elevcall: ['엘리베이터', '승강기', '호출 버튼', 'elevator', 'lift'], doorlock: ['디지털 도어락', '번호키', '현관', 'door lock', 'keypad'], dryerS: ['드라이어', '헤어드라이어', '헤어 드라이기', '미용실', '살롱', 'dryer', 'hair dryer', 'blow dryer'], dryerR: ['드라이어', '헤어드라이어', '헤어 드라이기', '링', '고속', 'dryer', 'hair dryer', 'blow dryer'], bench: ['의자', '공원', '공원 의자', '야외', 'park'], kiosk: ['무인주문기', '무인 주문기', '셀프 주문', '주문기', '계산대', 'self order', 'pos'], cube: ['네모', '사각', '박스', 'box', 'square'], cyl: ['실린더', '원기둥', 'cylinder'], cone: ['콘'], disc: ['디스크', 'disk'], sphere: ['원', '공', 'ball'], airbuds: ['버드', '버즈', 'buds', '이어폰'], airmax: ['헤드셋'], trap: ['트라페조이드'], plinthp: ['좌대', '받침대'] };
ALIAS.mug = [...(ALIAS.mug || []), '컵', 'cup', '머그']; // a plain 'cup' means a mug, not a trophy cup
const PRESET_GROUPS = [
  [['오브젝트', 'Objects'], ['cube', 'cyl', 'sphere', 'snowman', 'cone', 'trap', 'plate', 'disc', 'plinthp']],
  [['목업', 'Mockups'], ['fam:paper', 'card', 'photocard', 'fam:instphoto', 'fam:brochure', 'clipboard', 'fam:book', 'binder', 'fam:pillow', 'frame', 'aboard', 'signstand', 'banner', 'fam:sign', 'fam:wbanner', 'tube', 'pump', 'cream', 'cushion', 'fam:shadow', 'fam:carton', 'fam:rbox', 'fam:packpouch', 'fam:snackF', 'tocup', 'lipstick', 'spray', 'shopbag']],
  [['전자', 'Electronics'], ['fam:phone', 'fam:fold', 'flip', 'folderph', 'slidephone', 'fam:tablet', 'fam:laptop', 'fam:monitor', 'fam:tv', 'fam:keyboard', 'fam:mouse', 'fam:dialctl', 'fam:pentab', 'armrest', 'pctower', 'fam:printer3d', 'fam:wchgF', 'fam:charger', 'fam:pbank', 'pstation', 'fam:travadp', 'fam:strip', 'fam:usbhub', 'fam:remote', 'fam:gadget', 'fam:aispeaker', 'projFilm', 'fam:projector', 'fam:pscreen', 'fam:cinscr', 'digicam', 'camcorder', 'dslr', 'gimbal']],
  [['음악게임', 'Play'], ['fam:retropcF', 'gameboy', 'gameswitch', 'fam:pianoF', 'fam:guitarF', 'fam:bowF', 'fam:windF', 'fam:drumF', 'mstand', 'fam:micH', 'fam:dmic', 'fam:djF', 'turntable', 'fam:cdplayer', 'fam:cdmedia', 'fam:oldmedia', 'fam:speaker', 'fam:hifi', 'fam:sbar', 'radio', 'walkie', 'fam:deskphone', 'lightstick']],
  [['생활가전', 'Appliances'], ['fam:air', 'humidifier', 'dehum', 'fam:heater', 'fam:robot', 'fam:stickvac', 'fam:washer', 'washerT', 'fam:iron', 'fam:safe', 'fridge', 'fam:styler', 'fam:dryrack', 'ironbd', 'standac', 'wallac', 'winac', 'fam:efan', 'fam:hhfan', 'bugzap', 'fam:eblF', 'fam:fireF']],
  [['식기', 'Tableware'], ['tumbler', 'fam:qtumb', 'beer', 'wine', 'fam:beercan', 'pet', 'fam:waterF', 'fam:mugs', 'glass', 'fam:dglass', 'fam:cakedome', 'dish', 'bowl', 'fam:cutl', 'fam:cupn', 'fam:pcupF', 'jar', 'fam:lockbox', 'mealtray', 'lunchbox3']],
  [['주방', 'Kitchen'], ['fam:induct', 'fam:pan', 'fam:sauce', 'fam:potF', 'steamer', 'spice', 'board', 'fam:knife', 'fam:ktools', 'kettle', 'fam:coffeeF', 'fam:teaF', 'fam:blendF', 'fam:espresso', 'coffee', 'fam:whtr', 'fam:purifierF', 'fam:airfry', 'microwave', 'fam:toaster', 'oven', 'ricecooker', 'fam:dishwash', 'sink', 'fam:fwaste']],
  [['욕실', 'Bathroom'], ['fam:wc', 'fam:basinF', 'fam:shower', 'showerbooth', 'fam:tub', 'fspa', 'fam:sauna', 'fam:bathshelf', 'fam:ebrush', 'fam:oral', 'fam:shaver', 'fam:hdry', 'fam:bdryF', 'fam:dryer', 'fam:hairiron', 'fam:troll', 'fam:mop', 'fam:squeegee', 'fam:babybath', 'fam:thermoF']],
  [['가구', 'Furniture'], ['dining', 'fam:coffeeT', 'floordesk', 'fam:cafeT', 'fam:tvstand', 'bar', 'stool', 'chair', 'foldchair', 'pstool', 'fam:sofa', 'lounge', 'beanbag', 'bed', 'pbed', 'fam:sbed', 'fam:mbed', 'overbed', 'bedtable', 'loft', 'crib', 'night', 'drawer', 'vanity', 'wardrobe', 'fam:changer', 'rackS', 'fam:rack', 'coatstand', 'fam:doorhook', 'shoecab', 'ebench', 'shelf', 'wshelf', 'desk', 'standing', 'office', 'fam:bookcase', 'locker', 'fam:magrack', 'fam:display', 'fmirror', 'fam:wmirH', 'fam:proftF']],
  [['조명', 'Lighting'], ['floorlamp', 'armlamp', 'tablelamp', 'tasklamp', 'mushroom', 'pendant', 'fam:chandF', 'ledstrip', 'stagelight', 'fam:softbox']],
  [['소품', 'Home'], ['tray', 'fam:livingbox', 'fam:cooler', 'fam:jerry', 'fam:plant', 'fam:xtree', 'fam:giftbox', 'fam:rose', 'fam:aclock', 'fam:calendar', 'fam:towel', 'fam:tissue', 'fam:trash', 'fam:comb', 'fam:mbrush', 'fam:hmirror', 'dmirror', 'fam:nailF', 'perfume', 'trophy', 'fam:lighter', 'fam:vape', 'fam:incF', 'candle', 'hfan', 'fam:bell', 'teddy', 'chime', 'easel', 'fam:colorF', 'fam:paintF', 'fam:abrushF', 'fam:hpaintF', 'chip', 'fam:balloonF', 'fam:cards', 'fam:gchip', 'fam:dice', 'fam:bdgame', 'fam:bgame']],
  [['사무', 'Office'], ['fam:notebook', 'pencase', 'fam:postit', 'fam:wpenF', 'fam:penhold', 'cardhold', 'nameplate', 'calc', 'bookstand', 'magnif', 'fam:tapeR', 'fam:tapeF', 'fam:glue', 'tmeas', 'fam:ruler', 'scissors', 'fam:cutter', 'fam:tool', 'fam:toolbox', 'fam:printer', 'fam:wboard', 'podium']],
  [['가방', 'Bags'], ['fam:walletF', 'fam:pouch', 'ecobag', 'fam:crossH', 'fam:handbag', 'fam:brief', 'backpack', 'fam:luggage', 'shoptrolley', 'cart', 'wagon', 'boxcart', 'handtruck', 'trolley', 'crate', 'fam:parcel', 'fam:moveF', 'fam:contF']],
  [['웨어러블', 'Wearables'], ['glasses', 'sunglasses', 'smartgl', 'vr', 'cap', 'fam:helmetF', 'fam:earF', 'fam:case', 'airmax', 'fam:micF', 'ring', 'fam:watch', 'medal', 'tshirt']],
  [['의료', 'Medical'], ['fam:massageF', 'fam:carebed', 'fam:stretch', 'ivpole', 'fam:cast', 'fam:crutch', 'ecart', 'rollator', 'cane', 'fam:syringe', 'fam:thermo', 'fam:bpF', 'fam:maskF', 'goggles', 'steth', 'eyechart', 'pillbox', 'dental', 'optable', 'fam:lab', 'fam:bscale', 'fam:firstaidF', 'aed']],
  [['건축', 'Architecture'], ['door', 'adoor', 'rdoor', 'fam:arch', 'fam:colF', 'window', 'fam:balcF', 'fam:pergF', 'stairs', 'spiral', 'fam:elevF', 'escal', 'mwalk', 'rail', 'fam:fenceF', 'doorlock', 'lightswitch', 'outlet', 'fam:mfacF2', 'fam:shopF']],
  [['상업', 'Commercial'], ['kiosk', 'pos', 'fam:cardterm', 'fam:ordertab', 'pager', 'fam:atmF', 'vending', 'checkout', 'fam:vitrine', 'fam:showcase', 'fam:showcaseL', 'stageR', 'fam:stageF', 'fam:queueF', 'booth', 'phonebooth', 'pbooth', 'theatre', 'fam:salonch', 'fam:banquet', 'sushi', 'conveyor', 'fam:scart', 'servebot', 'delivbot', 'robarm']],
  [['공공', 'Public'], ['parkpay', 'fam:tcone', 'evcharger', 'fuelpump', 'mailbox', 'fam:cctv', 'extg', 'fam:subway', 'fam:bus', 'streetlight', 'fam:traffic', 'fam:tact', 'fam:wliftF', 'fam:rmirF', 'fam:rsignF', 'fam:pbayF', 'brack', 'fam:coverF']],
  [['아웃도어', 'Outdoor'], ['patio', 'sunbed', 'campchair', 'tent', 'fam:sbagF', 'fam:bbq', 'fam:campfire', 'fam:benchF', 'fam:awning', 'fam:tbag', 'fam:pubbin', 'fam:binchute', 'fam:streetbin', 'fam:wheelie', 'fam:umb', 'fam:ustand', 'fam:ladder', 'fam:broom', 'fam:shovel', 'fam:mower']],
  [['이동', 'Transport'], ['fam:bike', 'kick', 'fam:motoF', 'jetski', 'yacht', 'skateboard', 'hoverboard', 'fam:stroller', 'fam:carseat', 'fam:trunkF', 'swheel', 'fam:plane', 'fam:trainF']],
  [['스포츠', 'Sports'], ['fam:sSoccer', 'fam:sBasket', 'fam:sTennis', 'fam:sBadm', 'fam:sPing', 'fam:sGolf', 'fam:sBowl', 'fam:sHockey', 'fam:sBox', 'track', 'fam:sBase', 'fam:cheer', 'yogamat', 'fam:pilates', 'fam:froll', 'climb', 'jumprope', 'fam:hula', 'trekpole', 'fam:dbell', 'fam:gymM', 'mgun', 'barre', 'vault', 'hjump', 'pslide', 'fam:tramp', 'ski', 'fam:sledF', 'fam:archery', 'fam:shoot', 'fishrod', 'fam:swimring', 'fam:pool', 'fam:diveF', 'mpodium']],
  [['펫', 'Pets'], ['petcarrier', 'fam:pethouse', 'fam:doghouse', 'fam:petbowl', 'kibble', 'fam:cattower', 'fam:scratch', 'fam:litter', 'fam:cratew', 'feeder', 'petfount', 'fam:hamster', 'fam:birdcage', 'fam:dogstep', 'fam:fishtank']],
];
/* ring sizes (Korean 호 = Japanese 号): inner diameter 13.0 mm at size 1, +1/3 mm per size */
const ringD = (n) => 13 + (n - 1) / 3;
const ringSizeFor = (circ) => Math.round(3 * (circ / Math.PI - 13) + 1);
/* ring-finger girth at the base, from hand length (about 52 mm for an average adult woman, 59 mm for a man) */
const fingerCirc = (A, p) => (p.sex === 'F' ? 0.298 : p.sex === 'M' ? 0.316 : 0.305) * A.hand * 1000 * Math.pow(A.g, 0.5);
const presetName = (k) => L(PRESETS[k].name, PRESETS[k].en);
/* the person's own seat at a table: office chair, dining chair, bar stool or sofa (H = seat height, mm) */
const PROPS = {
  office: { h: 430, w: 0.5, d: 0.48, ko: '사무용 의자', en: 'office chair' },
  chair: { h: 450, w: 0.44, d: 0.42, ko: '의자', en: 'chair' },
  stool: { h: 750, w: 0.38, d: 0.38, ko: '바 의자', en: 'bar stool' },
  sofa: { h: 420, w: 1.7, d: 0.56, ko: '소파', en: 'sofa' },
  pbench: { h: 480, w: 0.56, d: 0.3, ko: '피아노 의자', en: 'keyboard bench' }, // the padded bench on X legs a digital piano comes with
};
const LIFT = { L: 0.23, phi: deg(62) }; // lift-up coffee table: parallel arms swing the top up and toward the sofa
const LIFT_RISE = LIFT.L * Math.sin(LIFT.phi), LIFT_FWD = LIFT.L * (1 - Math.cos(LIFT.phi));
const SURF = { floor: 0, table: 0.72, desk: 0.74, counter: 0.85, vanity: 1.0, hand: 0, head: 0, back: 0, plinth: 0.9, air: 1, wall: 1.3 };
const placeLabel = (k) => ({ floor: L('바닥', 'floor'), table: L('테이블', 'table'), desk: L('책상', 'desk'), counter: L('조리대', 'counter'), vanity: L('젠다이', 'vanity ledge'), hand: L('손', 'hand'), head: L('머리', 'head'), back: L('등', 'back'), plinth: L('단상', 'plinth'), wall: L('벽', 'wall'), air: L('공중', 'midair') })[k];
const PLACES = ['floor', 'table', 'desk', 'counter', 'hand'];
const lvText = (k) => ({ good: L('편안', 'Good'), info: L('참고', 'Note'), warn: L('주의', 'Caution'), bad: L('문제', 'Problem') })[k];
/* the check level as an icon (thumbs up, warning triangle, no, info; a bulb for an AI idea), its word kept as the label for screen readers and on hover */
const LV_ICON = {
  good: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  bad: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  idea: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
};
function setLv(el, level, label = lvText(level), icon = level) {
  el.className = `lv ${level} ico`;
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LV_ICON[icon] || LV_ICON.info}</svg>`;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', label); el.title = label;
}
const RANK = { good: 0, info: 0, warn: 1, bad: 2 };
let EDGE = 0.05; // front edge of a table or counter (product front face sits at z = 0): 5 cm in front of it, more when the product is set back (prodBack, set in refresh)

const S = {
  mode: 'use', view: 'third', guides: true, lens: 35, lensFP: 24, posture: 'stand',
  ceil: { on: false, std: 'ko', h: 2300, w: 4000, d: 4000, t: 9.5 }, // t: the slab's thickness (mm), its underside at h // a ceiling over the scene, kept from product to product
  persona: 'adultF', height: PERSONAS.adultF.h, bmi: PERSONAS.adultF.bmi, stoop: null, bow: 0, // bow: the head bowed further, in degrees; stoop: the back's bend in degrees (null: the person's own)
  source: 'box', preset: 'cube', pkey: 'cube', name: '큐브', shape: 'box', style: null, w: 80, d: 80, h: 80, scale: 1, base: { w: 80, d: 80, h: 80 }, screen: false, det: {},
  seatMode: 'fixed', seatH: 450, lift: 0, look: null, ringSize: 11, rr: 60, noHand: false, noCtrl: true, ghost: true,
  place: 'plinth', face: 'front', ctrl: 40, action: 'press',
  model: null, unit: 0.001, zup: false,
  A: null, E: null, plan: null, handRest: null, pressLocal: null, cupLocal: null,
};
const isFurniture = () => S.source === 'box' && (S.shape === 'desk' || S.shape === 'chair');
const ROUND_COFFEE = /^(coffeeR|coffeeD|cafeL)/; // the round low coffee tables: a fixed top, no lift-up
const liftTop = () => furn() === 'coffee' && !ROUND_COFFEE.test(S.pkey || '');
const furn = () => (isFurniture() ? S.style || (S.shape === 'desk' ? 'desk' : 'chair') : null); // which kind of furniture
const propKind = () => (S.source === 'box' && S.look === 'pillow' ? 'sofa' : S.source === 'box' && S.look === 'piano' ? 'pbench' : null) || ({ desk: 'office', standing: 'office', dining: 'chair', bar: 'stool', coffee: 'sofa' })[furn()] || (S.place === 'desk' && !isFurniture() ? 'office' : 'chair');
const atDesk = () => S.place === 'desk' && !isFurniture(); // a product on the computer desk, its person seated at the keyboard
const deskLike = (st) => st === 'desk' || st === 'standing';
const prodName = () => (S.source === 'model' ? S.name : S.pkey === 'box' ? L('박스 목업', 'Box mockup') : S.pkey && PRESETS[S.pkey] ? presetName(S.pkey) : S.name);
/* persona with the posture this scene actually puts them in */
function PP() {
  let p = PERSONAS[S.persona];
  if (S.stoop != null && S.stoop !== (p.stoop || 0)) p = { ...p, stoop: S.stoop }; // the back's stoop as set (the older people have one of their own)
  return S.A && S.A.seated && !p.seated ? { ...p, seated: true, maxFlex: p.maxFlex ?? 25 } : p;
}

/* a child's or teen's head height (crown to chin, m) by stature (cm): the head grows far more slowly than the body, so a taller child gets
   more heads, not a bigger head. Fitted to Domljan, Iliev & Jurčević Lulić 2024 (Applied Sciences 14:7185; 1307 children): 5.6-5.7 heads
   at 2, 18.6 cm at 5, 19.4 cm at 6 (122.7 cm tall), about 4 cm of growth from 2 to 8, 7.5-7.6 heads at 15 */
const KID_HEAD = [[85, 0.154], [100, 0.17], [115, 0.186], [122.7, 0.1935], [128, 0.1965], [140, 0.202], [152, 0.208], [165, 0.217], [180, 0.229], [195, 0.243]];
const kidHead = (hcm) => { const T = KID_HEAD; if (hcm <= T[0][0]) return (T[0][1] * hcm) / T[0][0]; for (let i = 1; i < T.length; i++) if (hcm <= T[i][0]) { const [a, ha] = T[i - 1], [b, hb] = T[i]; return ha + ((hcm - a) / (b - a)) * (hb - ha); } const [a, ha] = T[T.length - 1]; return (ha * hcm) / a; };
/* ---------- body proportions (fractions of stature) ---------- */
/* how a wheelchair user with a spinal cord injury sits, measured seated: sitting height about 80 cm (Size Korea 2024: men 83.6, women 76.5;
   Das and Kozey 1999 via DINBelg: men 84.8, women 75.2), some 10 cm under an upright adult of the same stature. Stature, arm and leg
   lengths stay; the height goes in the posture: the pelvis tips back and slides forward on the seat (sacral sitting), the spine rounds
   in a C (the trunk mesh bows back between pelvis and neck), the cushion gives, and the head comes forward. tilt, bend and neck in degrees
   (tilt back, bend = the arc of the rounded spine, neck forward of upright, chin = how far the head tips back up on it to look ahead), sink in metres. Tuned so the seated body of a
   165 cm adult measures 80 cm from the seat to the top of the head. */
const WHEEL_SLUMP = { tilt: -27, bend: 56, neck: 30, chin: 18, sink: 0.03, slide: [0.114, 0.097], back: 17 }; // slide: k * stature - c, so the rounded back meets the backrest at any size; back: the wheelchair's backrest recline set for it (7 upright)
const wheelSlide = (A) => (A.slump ? Math.max(0.03, A.slump.slide[0] * A.H - A.slump.slide[1]) : 0); // how far the slumped pelvis sits forward of the seat back's foot
function anthro(p, hcm, bmi) {
  const H = hcm / 100;
  const g = Math.sqrt(clamp(bmi, 12, 80) / 22); // girth scales with the square root of BMI (the shape stops changing past BMI 12 and 80: a weight beyond those is taken, not drawn more extreme)
  const headH = p.kind === 'child' || p.kind === 'teen' ? kidHead(hcm) : H / p.heads; // adults: the 7.25-head canon
  const shoulderY = H - headH - 0.042 * H;
  const shJY = shoulderY - 0.02 * H;
  const hipY = p.leg * H + 0.05 * H;
  const kneeY = 0.564 * hipY;
  const ankleY = 0.077 * hipY;
  const upperArm = 0.186 * H * (p.arm || 1), forearm = 0.146 * H * (p.arm || 1), hand = 0.108 * H * (p.hnd || 1); // short limbs (short stature): the arms shorter for the height
  const bi = p.sex === 'M' ? 0.229 : p.sex === 'F' ? 0.219 : 0.222;
  const reachK = 0.7;
  const thigh = hipY - kneeY, shank = kneeY - ankleY;
  const HL = hand, palmLen = 0.46 * HL, palmW = 0.47 * HL, palmT = 0.165 * HL * Math.sqrt(g), fl = HL - palmLen;
  return {
    H, g, headH, shoulderY, shJY, hipY, kneeY, ankleY,
    torso: shJY - hipY, neckLen: H - headH - shJY,
    thigh, shank, upperArm, forearm, hand, reachK,
    reach: upperArm + forearm + reachK * hand,
    armLen: upperArm + forearm + hand,
    span: 1.15 * hand,
    popliteal: ankleY + shank - 0.045 * H, // seat height that puts the feet flat on the floor
    buttockKnee: 0.28 * H, // buttock to back of the knee
    shJX: (bi / 2 - 0.015) * H * (1 + 0.5 * Math.max(0, g - 1.2)), shoulderHalf: (bi / 2) * H * (1 + 0.5 * Math.max(0, g - 1.2)), // a very heavy build: the arms set out past the broader chest
    hipX: (p.sex === 'F' ? 0.052 : 0.049) * H,
    headW: headH * 0.72, headD: headH * 0.88,
    neckR: 0.027 * H * Math.sqrt(g),
    chestW: (p.sex === 'M' ? 0.19 : 0.178) * H * g, chestD: (p.sex === 'F' ? 0.122 : 0.128) * H * g,
    waistW: (p.sex === 'M' ? 0.145 : p.sex === 'F' ? 0.128 : 0.138) * H * g, waistD: (p.sex === 'F' ? 0.098 : 0.106) * H * g, // slim, model-like waist
    hipW: (p.sex === 'F' ? 0.205 : 0.19) * H * Math.pow(g, 0.9), hipD: 0.128 * H * g,
    upperArmR: 0.022 * H * g, forearmR: 0.0185 * H * g,
    thighR: 0.043 * H * g, calfR: 0.029 * H * g,
    footL: 0.152 * H, footW: 0.056 * H,
    seated: !!p.seated, chair: p.seated ? 'wheel' : null, seatTop: 0.48, slump: p.kind === 'wheel' && p.seated ? WHEEL_SLUMP : null, // only the wheelchair user sits slumped
    hd: {
      HL, palmLen, palmW, palmT,
      // index, middle, ring, little: knuckle height and spread, length vs middle, radius
      fingers: [[0.96, -0.36, 0.92, 0.054], [1, -0.12, 1, 0.056], [0.97, 0.12, 0.95, 0.052], [0.89, 0.35, 0.76, 0.045]].map(([y, z, l, r]) => ({
        y: y * palmLen, z: z * palmW, L: [0.45, 0.3, 0.25].map((k) => k * l * fl), r: [r, r * 0.93, r * 0.86].map((v) => v * HL),
      })),
      thumb: { base: new V3(0.3 * palmT, 0.38 * palmLen, -0.5 * palmW), L: [0.2, 0.165].map((k) => k * HL), r: [0.055, 0.05].map((k) => k * HL) }, // two segments from the knuckle at the palm's edge, slim like a finger (a mannequin hand's proportions)
    },
  };
}

/* two-bone IK: root S0 -> target T, segment lengths a and b, middle joint bends toward pole */
function ik2(S0, T, a, b, pole) {
  const v = new V3().subVectors(T, S0);
  const d = v.length();
  const dc = clamp(d, Math.abs(a - b) + 1e-4, (a + b) * 0.9995);
  const u = d > 1e-6 ? v.multiplyScalar(1 / d) : new V3(0, -1, 0);
  const ang = Math.acos(clamp((a * a + dc * dc - b * b) / (2 * a * dc), -1, 1));
  let w = pole.clone().normalize();
  w.addScaledVector(u, -w.dot(u));
  if (w.lengthSq() < 1e-8) { w = Math.abs(u.x) < 0.9 ? new V3(1, 0, 0) : new V3(0, 0, 1); w.addScaledVector(u, -w.dot(u)); }
  w.normalize();
  const E = S0.clone().addScaledVector(u, Math.cos(ang) * a).addScaledVector(w, Math.sin(ang) * a);
  const W = S0.clone().addScaledVector(u, dc);
  return { E, W, d };
}

/* skeleton in the body's own frame: feet on y = 0, facing +Z, right side = -X */
const FOOT = { on: false, at: null, k: 0 };
const SQUAT = { d: 0 }; // standing, the hips let down this far (m) on bent knees: for something low on the floor, a crouch rather than a stiff-legged bow
SQUAT.kn = 0; SQUAT.kz = 0; SQUAT.kf = null; // 0..1: down on one knee (the right, under the reaching hand's side), the left foot planted ahead: for something on the floor (a pet's bowl)
const KNEEL = { kr: 0.039, ay: 0.8, fa: 55, fx: 1.9, fz: 0.95 }; // the knee's height on the floor (share of the stature), the raised heel's ankle height (share of the foot), the tucked foot's tilt (°), the planted foot out and ahead (share of hip width, of the thigh: its shin about upright)
function kneelLegs(A, P, k) { // the pelvis lowered from standing to the kneeling knee's height; the legs follow, each knee bent forward
  const e = k * k * (3 - 2 * k), dz = (SQUAT.kz || 0) * e, pz = P.pelvis.z + (SQUAT.kz || 0), kr = KNEEL.kr * A.H, py1 = kr + A.thigh * Math.cos(deg(6)), dy = (py1 - P.pelvis.y) * e; // kz: shuffled this far nearer on the knees
  P.pelvis.y += dy; P.pelvis.z += dz;
  P.legs.forEach((l, i) => {
    const s = i ? 1 : -1; l.hip.y += dy; l.hip.z += dz;
    let K1, An1, fa = 0;
    if (s < 0 || SQUAT.kf === 'both') { K1 = new V3(l.hip.x, kr, pz + A.thigh * Math.sin(deg(6))); const ay = KNEEL.ay * A.footL, h = ay - kr; An1 = new V3(l.ankle.x, ay, K1.z - Math.sqrt(Math.max(A.shank * A.shank - h * h, 0))); fa = deg(KNEEL.fa); }
    else { const [fx, fz] = Array.isArray(SQUAT.kf) ? SQUAT.kf : [KNEEL.fx, KNEEL.fz]; An1 = new V3(A.hipX * fx, A.ankleY, pz + A.thigh * fz); }
    const an = l.ankle.clone().lerp(An1, e), pole = K1 ? new V3(0, -0.15, 1) : new V3(0, 0.35, 1);
    l.ankle = an; l.knee = ik2(l.hip, an, A.thigh, A.shank, pole).E; l.footA = fa * e;
  });
}
const STANCE = { w: 0 }; // standing with the feet apart (human frame, m out from the middle to each ankle): a skateboard's stance, over its trucks // the right foot onto a pedal (human frame), k: how far
const LIE_LEG = 0.036, LIE_HEAD = 20; // in bed: how far back the ankles go (a share of the height), how far the head bows forward onto the pillow (°)
const LIE_BED = () => typeof lyingOnBed === 'function' && S.mode === 'use' && !!S.A && !S.A.seated && lyingOnBed();
function basePose(A, p, flex, nodK = 0) { // nodK: how far into the action (the head bows only then)
  const H = A.H;
  const RL = A.seated && typeof rifleSit === 'function' && rifleSit() ? RIFLE : null; // at the shooting bench: leant into the stock, the cheek down on it
  const stp = typeof HUG !== 'undefined' && HUG ? HUG.th : RL ? RL.th : A.seated || (S.mode === 'use' && typeof lyingFlat === 'function' && lyingFlat()) ? S.stoop || 0 : p.stoop || 0; // seated, or flat on the back: only a bend that is set (an older person sits up); hugging the desk mirror: the lean that puts the chin on it
  let th = deg(flex + stp);
  const P = { legs: [] };
  if (!A.seated) {
    const leg = A.thigh + A.shank;
    const sq = SQUAT.d > 0 ? Math.min(SQUAT.d, 0.62 * (A.thigh + A.shank)) : 0, back = 0.2 * A.torso * Math.sin(deg(flex)) + 0.3 * sq; // hips move back when bending forward (and when crouching, over the heels)
    const spread = STANCE.w > A.hipX ? STANCE.w - A.hipX : 0; // feet apart: the legs splay out, the hips drop a little and the knees give
    const wk = typeof RIDE !== 'undefined' && RIDE.t != null && RIDE.w > 0.01 ? [walkLeg(A, -1), walkLeg(A, 1)] : null; // walking into the elevator
    const py = wk ? Math.min(...wk.map((f) => f.y + Math.sqrt(Math.max(leg * leg - f.z * f.z, 0)) * 0.995)) : A.ankleY + Math.sqrt(Math.max(leg * leg - back * back - spread * spread, 0)) * (p.stoop ? 0.997 - 0.012 * Math.min(1, p.stoop / 10) : 0.997) - (spread ? 0.03 : 0) - sq;
    P.pelvis = new V3(0, py, -back);
    for (const s of [-1, 1]) {
      const hip = new V3(s * A.hipX, py, -back);
      let ankle = new V3(spread ? s * STANCE.w : s * A.hipX * 1.06, A.ankleY, LIE_BED() ? -LIE_LEG * A.H : 0), footA; // lying in bed: the legs a little back from the hips (down onto the mattress), the calves and heels on it as the buttocks are
      if (wk) { const f = wk[s < 0 ? 0 : 1]; ankle.y = f.y; ankle.z = f.z; footA = f.footA; }
      if (s < 0 && FOOT.on && FOOT.at && FOOT.k > 0) { const e = FOOT.k * FOOT.k * (3 - 2 * FOOT.k), lift = Math.sin(Math.PI * Math.min(1, FOOT.k * 1.2)) * 0.05; ankle = ankle.lerp(new V3(FOOT.at.x, FOOT.at.y + A.ankleY + lift - 0.015 * e, FOOT.at.z - 0.6 * A.footL), e); footA = deg(8) * e; }
      P.legs.push({ hip, knee: ik2(hip, ankle, A.thigh, A.shank, new V3(0, 0, 1)).E, ankle, toe: 0, footA });
    }
    if (SQUAT.kn > 0) kneelLegs(A, P, SQUAT.kn);
  } else {
    const SL = A.chair === 'wheel' && A.slump, py = A.seatTop + 0.055 * H - (SL ? SL.sink : 0), pz = SL ? wheelSlide(A) : 0; // slumped: down into the cushion, the pelvis slid forward
    P.pelvis = new V3(0, py, pz);
    for (const s of [-1, 1]) {
      const hip = new V3(s * A.hipX, py, pz);
      if (A.chair === 'wheel') {
        const knee = new V3(s * A.hipX * 1.15, py + 0.012, pz + A.thigh);
        P.legs.push({ hip, knee, ankle: new V3(s * A.hipX * 1.15, knee.y - A.shank, pz + A.thigh + 0.03), toe: 0 });
      } else P.legs.push(seatedLeg(A, hip, s));
    }
  }
  const SLP = A.seated && A.chair === 'wheel' && A.slump && !RL ? A.slump : null; // the wheelchair user's own slump (the chord of the rounded trunk leans back)
  const up = SLP ? clamp(flex / 25, 0, 1) : 0, snk = SLP ? SLP.neck * (1 - 0.45 * up) : 0; // reaching out, the trunk comes up out of the slump and forward: at a full lean it is as far over as anyone sitting
  if (SLP) th += deg(SLP.tilt * (1 - up));
  P.spine = new V3(0, Math.cos(th), Math.sin(th));
  P.neckBase = P.pelvis.clone().addScaledVector(P.spine, A.torso);
  const nth = SLP ? deg(snk - SLP.chin * (1 - 0.45 * up) + flex * 0.55) + (S.nod || 0) * nodK + deg(S.bow || 0) : LIE_BED() ? deg(LIE_HEAD) : A.headRecline != null && th < 0 ? th + A.headRecline : (th < 0 ? th * 0.3 : th * 0.55) + (stp ? deg(8) * Math.min(1, stp / 10) : 0) + (S.nod || 0) * nodK + deg(typeof HUG !== 'undefined' && HUG ? HUG.bow : RL ? RL.bow + (S.bow || 0) : S.bow || 0); // S.bow: the head bowed as set // leaning back, the head stays more upright; S.nod: bowed to look down at something, while acting
  P.neckDir = new V3(0, Math.cos(nth), Math.sin(nth));
  P.headFwd = new V3(0, -Math.sin(nth), Math.cos(nth));
  P.neckTop = P.neckBase.clone().addScaledVector(SLP ? new V3(0, Math.cos(deg(snk + flex * 0.55)), Math.sin(deg(snk + flex * 0.55))) : P.neckDir, A.neckLen); // slumped: the neck juts forward, the head tipped back up on it to look ahead
  P.headCenter = P.neckTop.clone().addScaledVector(P.neckDir, A.headH * 0.5);
  P.eye = P.headCenter.clone().addScaledVector(P.neckDir, HEAD_MESH.eye[0] * A.headH).addScaledVector(P.headFwd, (HEAD_MESH.eye[1] + 0.01) * A.headH); // at the closed eyes of the head sculpt
  P.shR = P.neckBase.clone().add(new V3(-A.shJX, 0, 0));
  P.shL = P.neckBase.clone().add(new V3(A.shJX, 0, 0));
  return P;
}

/* thigh radius along its length (fraction 0 at the hip, 1 at the knee), from the thigh's lathe profile */
function thighProfile(f) {
  const pts = [[0.12, 1], [0.34, 0.96], [0.64, 0.83], [0.9, 0.67], [0.98, 0.58]];
  if (f <= pts[0][0]) return 1;
  for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) { const [a, ra] = pts[i - 1], [b, rb] = pts[i]; return ra + ((f - a) / (b - a)) * (rb - ra); }
  return 0.58;
}
/* seated leg: the thigh lies on the seat and may tip down only as far as the seat's front edge lets it.
   Feet go on a footrest (bar stool), flat on the floor, or hang with the toes pointing down when the seat is too high. */
function seatedLeg(A, hip, s) {
  const x = s * A.hipX * 1.1;
  if (A.thighA != null) { // a lounge chair: the thigh lies along the tipped-back seat; the heel on the ottoman, the foot stood up (toes up, its top toward the person), or down to the floor
    const a = A.thighA, knee = new V3(s * A.hipX * 1.05, hip.y + A.thigh * Math.sin(a), A.thigh * Math.cos(a)), fr = A.footrest;
    let short = !fr;
    if (fr) { const ty = fr.y + A.ankleY, dy = ty - knee.y, az = Math.abs(dy) < A.shank * 0.98 ? knee.z + Math.sqrt(A.shank * A.shank - dy * dy) : -1; if (az >= fr.zMin && az <= fr.zMax) return { hip, knee, ankle: new V3(x, ty, az), toe: 0, footA: -deg(78) }; short = az < fr.zMin; } // too far off: the legs hang; too close: the knees rise (below)
    if (short) { const c = (knee.y - A.ankleY) / A.shank, sf = A.seatFrontRel, bc = sf ? Math.atan2(sf.z + 0.05 - knee.z, knee.y - (sf.y - 0.14)) : 0, b = Math.max(bc, c < 1 ? Math.max(deg(6), Math.acos(c)) : deg(6)), /* the shin forward past the seat's front edge */ ankle = new V3(x, knee.y - A.shank * Math.cos(b), knee.z + A.shank * Math.sin(b)); return { hip, knee, ankle, toe: clamp((ankle.y - A.ankleY) / (0.55 * A.footL), 0, 1) }; }
  }
  if (A.footrest) {
    const fr = A.footrest.side ? A.footrest.side(s) : A.footrest; // a bicycle: each foot on its own pedal
    const r = ik2(hip, new V3(fr.x ?? x, fr.y + A.ankleY + 0.002, fr.z + 0.03), A.thigh, A.shank, fr.pole || new V3(0, 1, 1)); // fr.pole: the knees turned out (a cellist's, round the instrument) // the heel flat on the front of the ring, on it (not through it) and clear of the legs behind
    return { hip, knee: r.E, ankle: r.W, toe: 0, ...(fr.footA != null ? { footA: fr.footA } : {}) };
  }
  if (A.seatEdge != null && !A.seatRound && !A.lounge && A.seatEdge > A.thigh - 0.03 && !['plane', 'planeF', 'theatre', 'carseat', 'booth', 'bike'].includes(S.look)) { // the seat deeper than the thigh (a child on a bench): the thighs along it, the knees on it, the shins out over the front edge, dropping only as far as they clear it
    const knee = new V3(s * A.hipX * 1.05, hip.y - A.thigh * Math.sin(deg(2)), A.thigh), e = Math.max(0.02, A.seatEdge - A.thigh), cr = 0.05 * A.H / 1.725;
    const b = clamp(Math.atan2(knee.y - A.seatTop - cr, e), deg(4), deg(80)), ankle = new V3(x, knee.y - A.shank * Math.sin(b), knee.z + A.shank * Math.cos(b));
    if (ankle.y < A.ankleY) { ankle.y = A.ankleY; ankle.z = knee.z + Math.sqrt(Math.max(0, A.shank ** 2 - (knee.y - A.ankleY) ** 2)); }
    return { hip, knee, ankle, toe: 0 };
  }
  const zf = clamp(A.seatEdge ?? A.thigh * 0.75, 0.04, A.thigh * 0.96);
  const under = A.thighR * thighProfile(zf / A.thigh) + 0.002; // the thigh's underside at the edge, soft tissue pressed in
  const aMax = Math.max(deg(3), Math.atan2(hip.y - A.seatTop - under, zf));
  const cafe = !A.lounge && A.chair !== 'wheel' && S.source === 'box' && /^cafe[RS]$/.test(S.pkey || ''); // a cafe table's foot in the middle of the floor: the feet drawn back under the chair, clear of it
  const r = ik2(hip, new V3(x * (A.lounge ? 1.25 : 1), A.ankleY, A.lounge ? A.thigh + 0.5 * A.shank : A.thigh * 0.92 + 0.02), A.thigh, A.shank, new V3(0, 1, 1)); // a lounger stretches the legs out
  const td = new V3().subVectors(r.E, hip), down = Math.atan2(-td.y, Math.hypot(td.x, td.z));
  if (!cafe && r.d <= (A.thigh + A.shank) * 0.999 && down <= aMax) return { hip, knee: r.E, ankle: r.W, toe: 0 };
  const knee = new V3(s * A.hipX * 1.05, hip.y - A.thigh * Math.sin(aMax), A.thigh * Math.cos(aMax));
  const c = (knee.y - A.ankleY) / A.shank;
  const b = c < 1 ? Math.max(deg(6), Math.acos(c)) : deg(6); // reach forward to the floor, or hang
  if (cafe) { const bk = Math.max(deg(26), Math.acos(Math.min(1, c))), an = new V3(x, knee.y - A.shank * Math.cos(bk), knee.z - A.shank * Math.sin(bk)); return { hip, knee, ankle: an, toe: clamp((an.y - A.ankleY) / (0.55 * A.footL), 0, 1) }; }
  const ankle = new V3(x, knee.y - A.shank * Math.cos(b), knee.z + A.shank * Math.sin(b));
  return { hip, knee, ankle, toe: clamp((ankle.y - A.ankleY) / (0.55 * A.footL), 0, 1) };
}

const armIK = (sh, T, A, pole) => { const r = ik2(sh, T, A.upperArm, A.forearm, pole); return { sh, el: r.E, wr: r.W }; };
const loungeWide = (A) => Math.max(A.hipX + 0.19, Math.max(A.hipW, A.waistW) / 2 + 0.1) > 0.25; // too broad for the hands to lie on the beanbag beside the hips: on the thighs instead
/* hold: something is held there (a bag, a can, a pouch): over the lap, not down at the wheel */
function restWrist(A, P, s, hold = false, back = 0) { // back: the arm swung back from the shoulder by so much (m), clear of a table's front edge
  if (A.lounge && !loungeWide(A)) { const x = s * Math.max(A.hipX + 0.19, Math.max(A.hipW, A.waistW) / 2 + 0.1), z = -0.04, tys = typeof loungeTop === 'function' ? [-0.02, 0.04, 0.09, 0.14, 0.18].flatMap((dz) => [-0.035, 0, 0.035, -s * 0.06].map((dx) => loungeTop(x + dx, z + dz))).filter((v) => v != null) : [], ty = tys.length ? Math.max(...tys) : null; return new V3(x, ty != null ? Math.max(ty, P.pelvis.y - 0.05) + A.hd.palmT / 2 + 0.006 : P.pelvis.y + 0.03, z); } // sunk in a beanbag: arms lie on it beside the hips, the hands on its surface
  if (A.seated) return seatedRest(A, P, s, hold).W; // on top of the thigh, the palm resting on it
  const sh = s < 0 ? P.shR : P.shL, zo = 0.03 - back, y = sh.y - Math.sqrt(Math.max(0.01, ((A.upperArm + A.forearm) * 0.985) ** 2 - (back ? zo * zo : 0)));
  const pr = limbProfiles(A, PERSONAS[S.persona]), bp = S.place === 'back' && S.look === 'backpack', pole = new V3(s * 0.25, -0.3, -1);
  if (typeof RIDE !== 'undefined' && RIDE.t != null && RIDE.w > 0.01) { const a = deg(20) * RIDE.w * Math.cos(Math.PI * RIDE.ph) * s, L = (A.upperArm + A.forearm) * (0.975 - 0.02 * RIDE.w); return sh.clone().add(new V3(s * 0.075, -L * Math.cos(a), 0.02 + L * Math.sin(a))); } // walking: each arm swings with the opposite leg
  let out = bp ? 0.085 : 0.052; // a backpack's straps under the arms hold them a little further out
  for (let it = 0; it < 3; it++) { // clear of the hip and thigh beside it (wider on a heavier body), the hand as the arm actually holds it
    const W = sh.clone().add(new V3(s * out, y - sh.y, zo)), rc = armIK(sh, W, A, pole), F = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el));
    let need = 0; for (const [p, r] of hangingHand(A, W, F, s)) need = Math.max(need, bodySideAt(A, P, s, p.y, pr, p.z) + r + 0.003 - s * p.x);
    if (need <= 0.0005) break; out += need;
  }
  if (bp && typeof WORN_STRAPS !== 'undefined' && WORN_STRAPS) { // and the arm clear of the straps where they run round the side under it
    const st = WORN_STRAPS.find((w) => w.s === s), Ly = sh.y - y;
    if (st) for (const p of st.P) { const dy = sh.y - p.y; if (dy < 0.12 || dy > Ly * 0.8) continue; const r = dy < A.upperArm ? profAt(pr.arm[0], dy / A.upperArm) : profAt(pr.arm[1], (dy - A.upperArm) / A.forearm); out = Math.max(out, ((s * p.x + st.t / 2 + 0.006 + r - Math.abs(sh.x)) * Ly) / dy); }
  }
  return sh.clone().add(new V3(s * out, y - sh.y, zo));
}
/* a hand hanging relaxed that would go down through a table or worktop (its front edge comes in under the forearm): the palm laid on the top beside the product if the arm reaches it, or else the arm hung a little further back, in front of the edge. null: it hangs clear */
function edgeRest(A, P, s, sh, W0, F0) {
  const ms = []; for (const g of [typeof surface !== 'undefined' && surface, S.place === 'floor' && product, isFurniture() && product]) if (g && g.visible) g.traverse((o) => { if (o.isMesh && o.visible && !ms.includes(o)) ms.push(o); }); if (!ms.length) return null;
  scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(), DN = new V3(0, -1, 0), y0 = human.localToWorld(sh.clone()).y, topAt = (p) => { const w = human.localToWorld(p.clone()); rc.set(new V3(w.x, y0, w.z), DN); rc.far = 3; const h = rc.intersectObjects(ms, false)[0]; return h ? h.point.y - w.y + p.y : -9; }; // the highest thing under the shoulder's height over this spot
  const thru = (W, F) => { const el = armIK(sh, W, A, new V3(s * 0.25, -0.3, -1)).el; return [[W, 0.02], [W.clone().lerp(el, 0.4), 0.03], ...hangingHand(A, W, F, s).filter((_, i) => i < 12 ? i % 3 !== 1 : i % 2)].some(([p, r]) => [0, r + 0.004].some((dz) => topAt(p.clone().add(new V3(0, 0, dz))) > p.y - r)); };
  if (!thru(W0, F0)) return null;
  const L = (A.upperArm + A.forearm) * 0.97, hd = handDepth(A.hd, flatPose()) + 0.002, HL = A.hd.palmLen + A.hd.fingers[2].L.reduce((a, b) => a + b, 0), F = handFrame(new V3(0, -1, 0), new V3(-s * 0.12, 0, 1));
  for (let dx = 0.03; dx <= 0.16; dx += 0.03) for (let z = Math.max(sh.z, 0) - 0.02; z < sh.z + 0.4; z += 0.02) { const p = new V3(sh.x + s * dx, 0, z), t = topAt(p); if (t < sh.y - A.upperArm - A.forearm) continue; // just in from the edge, all of the hand on one level
    const W = p.setY(t + hd); if (W.distanceTo(sh) > L) break; let ok = true; for (const v of [0, 0.35, 0.7, 1]) for (const u of [-0.6, 0, 0.6]) if (Math.abs(topAt(W.clone().addScaledVector(F.y, v * HL).addScaledVector(F.z, u * A.hd.palmW)) - t) > 0.004) ok = false; if (ok) return { W, F, hp: flatPose(), pole: new V3(s * 0.5, 0, -1) }; }
  for (let b = 0.03; b <= 0.33; b += 0.03) { const W = restWrist(A, P, s, false, b), r = armIK(sh, W, A, new V3(s * 0.25, -0.3, -1)), Fb = handFrame(new V3(-s, 0, 0), new V3().subVectors(r.wr, r.el)); if (!thru(W, Fb) || b > 0.31) return { W, F: Fb, hp: S.handRest, pole: new V3(s * 0.25, -0.3, -1) }; }
  return null;
}
/* a hand hanging relaxed at wrist W in frame F (body frame), side s: points on its palm face and its finger joints, each with its thickness */
function hangingHand(A, W, F, s) {
  const HD = A.hd, mz = s < 0 ? 1 : -1, pts = [0, 0.33, 0.67, 1].flatMap((k) => [-0.4, 0, 0.4].map((w) => [new V3(HD.palmT / 2, k * HD.palmLen, w * HD.palmW), 0])); // the left hand is the mirror image
  if (S.handRest) fingerPts(HD, S.handRest).forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r; d.forEach((q, j) => pts.push([q, r[Math.min(j, r.length - 1)]])); }); // the relaxed fingers curl in, toward the palm's side
  return pts.map(([q, r]) => [W.clone().addScaledVector(F.x, q.x).addScaledVector(F.y, q.y).addScaledVector(F.z, q.z * mz), r]);
}
/* how far out from the middle the body reaches on side s at height y and depth z, standing: the hips (the torso's lowest sections as
   buildBody makes them, taken as ovals) and the thigh (its round limb piece, hip to knee). pr: limbProfiles */
function bodySideAt(A, P, s, y, pr, z) {
  const l = P.legs[s < 0 ? 0 : 1], f = (y - P.pelvis.y) / A.torso;
  let m = f <= 0.45 ? torsoHalfAt(A, P, y, z) : 0; // the hips and the waist beside the hand (wider on a heavier body)
  if (l) { const t = (l.hip.y - y) / Math.max(1e-6, l.hip.y - l.knee.y); if (t >= 0 && t <= 1) { const r = profAt(pr.leg[0], t), dz = z - (l.hip.z + (l.knee.z - l.hip.z) * t); if (Math.abs(dz) < r) m = Math.max(m, s * (l.hip.x + (l.knee.x - l.hip.x) * t) + Math.sqrt(r * r - dz * dz)); } }
  return m;
}
/* seated, the hand at rest: on top of the thigh halfway to the knee, the palm down on it and the fingers along it (so they follow it down
   toward the knee, under a table's edge), turned in a little. Returns the wrist and the hand's frame */
/* an overhand grip round a bar of radius r running across the body, in hand frame F: the fingers closed round it, the thumb round its near side.
   Returns the finger pose and the bar's middle in hand space (as the trolley bars do); axis: the bar's direction, across the body by default */
function barGripHp(HD, r, F, axis = new V3(1, 0, 0)) {
  const Zh = new V3().crossVectors(F.x, F.y).normalize(), toH = (v) => new V3(v.dot(F.x), v.dot(F.y), v.dot(Zh)), ah = toH(axis).normalize(), vv = toH(UP.clone()), vh = vv.addScaledVector(ah, -vv.dot(ah)).normalize(), uh = new V3().crossVectors(ah, vh);
  const c = new V3(HD.palmT / 2 + r + 0.0015, 0.55 * HD.palmLen, 0), sdf = (x, y, z) => { const q = new V3(x, y, z).sub(c); q.addScaledVector(ah, -q.dot(ah)); return Math.hypot(q.dot(uh), q.dot(vh)) - r; };
  const f = HD.fingers.map((g) => solveClear({ sdf3: sdf }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
  return { hp: { f, ...thumbRest(HD, sdf, f, new V3(0.55, 0.45, -0.7), c.clone().add(new V3(0, -0.01, -0.03))) }, c };
}
const wheelRim = (A) => ({ x: Math.max(0.42, A.hipW + 0.07) / 2 + 0.078, y: 0.305, z: -0.06, R: 0.265, r: 0.006 }); // the push rim, as wheelchairGeo draws it
function wheelRimRest(A, s) { // in a wheelchair: each hand on its push rim just ahead of its top, the palm against the rim's outside and the fingers curled under it, the wrist out past the armrest
  const W = wheelRim(A), rl = typeof RIDE !== 'undefined' && RIDE.t != null && anim.phase === 'ride', th = deg(14) + (rl ? deg(20) * Math.sin(RIDE.ph * 2 * Math.PI / 0.55) : 0), rad = new V3(0, Math.cos(th), Math.sin(th)), tan = new V3(0, -Math.sin(th), Math.cos(th)), g = new V3(s * W.x, W.y, W.z).addScaledVector(rad, W.R);
  const F = handFrame(new V3(-s, 0, 0).addScaledVector(rad, -0.3), rad.clone().negate().addScaledVector(tan, 0.6)), bg = barGripHp(A.hd, W.r, F, tan); // the hand on the slant across the rim, carrying on the forearm's line: a straight wrist
  return { W: g.sub(inHand(F, bg.c)), F, hp: bg.hp };
}
const restFrame = (A, P, s, rc) => (A.chair === 'wheel' && A.slump ? seatedRest(A, P, s).F : handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el))); // the hand back at rest: hanging, or on the push rim
function seatedRest(A, P, s, hold = false) {
  if (A.chair === 'wheel' && A.slump && !hold) return wheelRimRest(A, s);
  const cw = A.chair === 'product' && S.look === 'car' && S.source === 'box' ? carHands(A, P, s) : null; if (cw) return cw; // at a car's wheel
  const bb = A.chair === 'product' && typeof holder !== 'undefined' && holder.userData.bikeBars; // on a bicycle: the hands on the grips, palms down, fingers over the bar
  if (bb) { const g = human.worldToLocal(holder.localToWorld(new V3(s * bb.x, bb.y, bb.z))), F = handFrame(new V3(0, -1, 0), new V3(-s * 0.05, -0.25, 1)), bg = barGripHp(A.hd, bb.r * (S.scale || 1), F); return { W: g.sub(inHand(F, bg.c)), F, hp: bg.hp }; } // the fingers wrapped round the grip, the thumb under it
  const dh = A.chair === 'product' && typeof holder !== 'undefined' && holder.userData.deskHands; // at a desk: both forearms forward, the hands flat on its top just in from the edge
  if (dh) { const W = human.worldToLocal(holder.localToWorld(new V3(-s * dh.x, dh.y, dh.z))).add(new V3(0, A.hd.palmT / 2 + 0.003, 0)); return { W, F: handFrame(new V3(0, -1, 0), new V3(-s * 0.25, 0, 1)) }; }
  const la = A.chair === 'product' && typeof holder !== 'undefined' && holder.userData.loungeArms; // a lounge chair: the hands on its armrests' front, if the arms reach
  if (la) for (let z = la.z; z >= la.z - 0.26; z -= 0.02) { const W = human.worldToLocal(holder.localToWorld(new V3(s * la.ax, la.y, z))).add(new V3(0, A.hd.palmT / 2 + 0.004, 0)); if (W.distanceTo(s < 0 ? P.shR : P.shL) < (A.upperArm + A.forearm) * 0.9) return { W, F: handFrame(new V3(0, -1, 0), new V3(-s * 0.1, 0, 1)) }; } // as far forward on the pad as the arm reaches, the elbow a little bent
  const l = P.legs[s < 0 ? 0 : 1], d = l.knee.clone().sub(l.hip).normalize(), up = new V3(0, 1, 0).addScaledVector(d, -d.y).normalize(), pr = limbProfiles(A, PERSONAS[S.persona]).leg[0];
  const at = (t) => l.hip.clone().lerp(l.knee, t).addScaledVector(up, profAt(pr, t) + A.hd.palmT / 2 + 0.004);
  const clear = (W) => { for (let y = W.y - 0.02; y <= W.y + 0.041; y += 0.015) for (const u of [-0.04, 0, 0.04]) if (W.z - 0.02 < torsoFrontAt(A, P, y, W.x + u)) return false; return true; };
  let t = 0.5; while (t < 0.72 && !clear(at(t))) t += 0.025; /* a heavy belly over the lap: the hand further down the thigh, clear of it */
  const sfm = []; if (typeof surface !== 'undefined' && surface.visible && !isFurniture()) { surface.traverse((o) => { if (o.isMesh && o.visible) sfm.push(o); }); for (const g of [typeof holder !== 'undefined' && holder, typeof product !== 'undefined' && product]) if (g) g.traverse((o) => { if (o.isMesh && o.visible && !sfm.includes(o)) sfm.push(o); }); }
  const rc = new THREE.Raycaster(), DN = new V3(0, -1, 0), HL = A.hd.palmLen + A.hd.fingers[2].L.reduce((a, b) => a + b, 0), pt = A.hd.palmT, hdp = Math.max(pt / 2, handDepth(A.hd, S.handRest || flatPose()));
  const pm = sfm.filter((o) => { let in_ = false; o.traverseAncestors((a) => { if ((typeof holder !== 'undefined' && a === holder) || (typeof product !== 'undefined' && a === product)) in_ = true; }); return in_; });
  const overProd = (W, dir) => { if (!pm.length) return false; const side = new V3().crossVectors(dir, new V3(0, 1, 0)).normalize(); for (let f = 0; f <= 1.0001; f += 0.125) for (const g of [-1.5, -0.75, 0, 0.75, 1.5]) { const w = human.localToWorld(W.clone().addScaledVector(dir, f * HL).addScaledVector(side, g * A.hd.palmW)); rc.set(w.clone().add(new V3(0, 1.5, 0)), DN); rc.far = 3; if (rc.intersectObjects(pm, false).length) return true; } return false; }; // any part of the hand over the thing on the table
  const hitsAt = (p) => { const w = human.localToWorld(p.clone()); rc.set(w.clone().add(new V3(0, 1.5, 0)), DN); rc.far = 3; return rc.intersectObjects(sfm, false).map((h) => h.point.y - w.y); }; // what lies over this spot, as heights over it
  const blocked = (W, dir) => { if (!sfm.length) return false; scene.updateMatrixWorld(true); const side = new V3().crossVectors(dir, new V3(0, 1, 0)).normalize(); for (const f of [0, 0.45, 0.9, 1]) for (const g of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) { const hs = hitsAt(W.clone().addScaledVector(dir, f * HL).addScaledVector(side, g * A.hd.palmW)); if (hs.some((y) => y > -hdp + 0.001 && y < pt / 2 + 0.05)) return true; } return false; }; // a top face over the hand's bottom but within a slab's thickness of its top: the hand inside the table or the thing on it, or against its underside (a surface it lies on, just under it, does not count)
  if (clear(at(t)) && blocked(at(t), d)) { /* a long-legged sitter: the thigh up under the table's top. The hand back toward the hip, or else up on the table beside the product */
    let u = t; while (u > 0.2 && blocked(at(u), d)) u -= 0.05;
    if (!blocked(at(u), d) && clear(at(u))) return { W: at(u), F: handFrame(up.clone().negate(), d.clone().add(new V3(-s * 0.15, 0, 0))) };
    const fw = new V3(d.x, 0, d.z).normalize(), base = at(t), ez = human.worldToLocal(holder.localToWorld(new V3(0, 0, EDGE))).z + 0.015; // the wrist just in from the table's front edge
    for (let dx = 0; dx <= 0.4; dx += 0.02) { const p = new V3(base.x + s * dx, base.y, ez), hs = hitsAt(p.clone().addScaledVector(fw, 0.3 * HL)).map((y) => y + base.y); if (!hs.length) continue; const W = new V3(p.x, Math.max(...hs) + handDepth(A.hd, flatPose()) + 0.003, ez); if (!blocked(W, fw) && !overProd(W, fw)) return { W, F: handFrame(new V3(0, -1, 0), fw.clone().add(new V3(-s * 0.15, 0, 0))) }; }
  }
  if (clear(at(t))) return { W: at(t), F: handFrame(up.clone().negate(), d.clone().add(new V3(-s * 0.15, 0, 0))) };
  /* still under it: the palm cupped over the knee instead, out past the belly */
  const kr = jointSizes(limbProfiles(A, PERSONAS[S.persona])).kn;
  const Wk = l.knee.clone().addScaledVector(up, kr + A.hd.palmT / 2 + 0.004).addScaledVector(d, -0.45 * A.hd.palmLen);
  if (clear(Wk) && !(S.bellyPush > 0)) return { W: Wk, F: handFrame(up.clone().negate(), d.clone().add(new V3(-s * 0.15, 0, 0))) }; // not under a table drawn back for the belly: its top would be on the hand
  const ar = A.chair === 'product' && typeof holder !== 'undefined' && holder.userData.armrests; // in an office chair: the hands on its armrests
  if (ar) { const top = human.worldToLocal(holder.localToWorld(new V3(s * ar.ax, ar.y, ar.z + ar.len * 0.3)));
    if (torsoHalfAt(A, P, top.y + 0.02, 0) > Math.abs(top.x) - 0.06) { const yb = P.pelvis.y + 0.56 * A.torso, gb = { W: new V3(s * 0.12, yb, torsoFrontAt(A, P, yb, s * 0.12)), F: handFrame(new V3(0, -0.3, -1), new V3(-s * 0.95, -0.15, 0)), hp: flatPose() }; clearOfTorso(gb, A, P, true); return gb; } // wider than the armrests: the hands rest on the belly instead
    return { W: top.add(new V3(0, A.hd.palmT / 2 + 0.004, -0.5 * A.hd.palmLen)), F: handFrame(new V3(0, -1, 0), new V3(-s * 0.1, 0, 1)) }; }
  const y = P.pelvis.y + 0.45 * A.torso, z = 0.15 * torsoFrontAt(A, P, y, 0), g = { W: new V3(s * 0.1, y + 0.06, z), F: handFrame(new V3(-s, -0.2, 0), new V3(0, -1, 0.05)), hp: flatPose() }; /* a belly out over the knees: the hands hang against its sides, clear of anything in front */
  clearOfTorso(g, A, P, true, new V3(s, 0, 0)); return g;
}
const holdWrist = (A, P, dn = A.chair === 'wheel' ? 0.68 : 0.76, fw = A.chair === 'wheel' ? 1.13 : 0.98) => /* low enough in front that the forearm is nearly level and the wrist stays straight */ (S.source === 'box' && S.look === 'rose' && (S.style === 'b5' || S.style === 'b10') ? new V3(P.shR.x + 0.06 * A.H, P.shR.y - A.upperArm, P.shR.z + 1.05 * A.forearm) /* a bouquet: held lower, its heads under the chin */ : new V3(P.shR.x + 0.044 * A.H, P.shR.y - dn * A.upperArm + (A.chair === 'wheel' && S.place === 'hand' && S.shape === 'box' && Math.min(S.w, S.d) > 75 ? 0.035 : 0) /* a big thing held over the lap: a little higher and further out, clear of the thighs and belly */, P.shR.z + fw * A.forearm + (A.chair === 'wheel' && S.place === 'hand' && S.shape === 'box' && Math.min(S.w, S.d) > 75 ? 0.035 : 0)));

/* ---------- hand: fingers curl until they touch the object ----------
   hand space: x = palm normal, y = toward the fingertips, z = toward the little finger (right hand) */
const FAX = new V3(0, 0, -1); // finger flex axis
function sdf2(sh, x, y) {
  if (sh.kind === 'c') return Math.hypot(x - sh.cx, y - sh.cy) - sh.r;
  const rc = sh.rc || 0, qx = Math.abs(x - sh.cx) - sh.ax + rc, qy = Math.abs(y - sh.cy) - sh.by + rc; // a box section, its corners rounded by rc
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc;
}
const segDist = (q, a, b) => { const ab = new V3().subVectors(b, a), t = clamp(new V3().subVectors(q, a).dot(ab) / Math.max(ab.lengthSq(), 1e-12), 0, 1); return q.distanceTo(a.clone().addScaledVector(ab, t)); };
function hits(sh, p, d, L, r, caps) {
  for (let i = 1; i <= 6; i++) {
    const t = (L * i) / 6, z = p.z + d.z * t;
    if (sh.sdf3 ? sh.sdf3(p.x + d.x * t, p.y + d.y * t, z) < r * 0.92 : z >= sh.z0 - 0.8 * r && z <= sh.z1 + 0.8 * r && sdf2(sh, p.x + d.x * t, p.y + d.y * t) < r * 0.92) return true; // a finger just past the end still has its thickness over it // sdf3: a real 3-D obstacle (a cup's handle and wall)
    if (caps) { const q = p.clone().addScaledVector(d, t); for (const [a, b, rc] of caps) if (segDist(q, a, b) < (r + rc) * 0.92) return true; } // the closed fingers are in the way too
  }
  return false;
}
function solve(sh, base, d0, axis, L, r, maxD, minD = [-10, -10, -10], caps = null) {
  const ang = [], p = base.clone();
  let phi = 0;
  for (let j = 0; j < L.length; j++) {
    let th = 0;
    const hit = (t) => hits(sh, p, d0.clone().applyAxisAngle(axis, phi + t), L[j], r[j], caps);
    let past = -1;
    if (hit(0) && sh.curlPast) for (let t = deg(3); t <= deg(maxD[j]) + 1e-6; t += deg(3)) if (!hit(t)) { past = t; break; } // a wall straight ahead (a cup beyond its handle): bend on past it, into the gap
    if (past >= 0) {
      th = past;
      for (let t = past + deg(3); t <= deg(maxD[j]) + 1e-6; t += deg(3)) { if (hit(t)) break; th = t; }
    } else if (hit(0)) {
      th = deg(minD[j]);
      for (let t = -deg(3); t >= deg(minD[j]) - 1e-6; t -= deg(3)) if (!hit(t)) { th = t; break; }
    } else {
      for (let t = deg(3); t <= deg(maxD[j]) + 1e-6; t += deg(3)) { if (hit(t)) break; th = t; }
    }
    ang.push(th);
    phi += th;
    p.addScaledVector(d0.clone().applyAxisAngle(axis, phi), L[j]);
  }
  return ang;
}
/* as solve, but a finger that cannot get round (a wall in the way) folds in less until no part of it is inside anything */
function solveClear(sh, base, d0, axis, L, r, maxD, caps = null) {
  const inside = (ang) => { const p = digitPts(base, d0, axis, L, ang); return p.slice(0, -1).some((q, j) => hits(sh, q, p[j + 1].clone().sub(q).normalize(), L[j], r[j], caps)); };
  const ang = solve(sh, base, d0, axis, L, r, maxD, undefined, caps);
  if (!inside(ang)) return ang;
  // all three joints curling together, as a hand closes, until the finger first touches
  let best = [0, 0, 0].map((v, j) => deg(j ? 2 : 0));
  for (let t = 3; t <= maxD[0] + 1e-6; t += 3) { const a = [t, 1.15 * t, 0.9 * t].map((v, j) => deg(Math.min(v, maxD[j]))); if (inside(a)) break; best = a; }
  return best;
}
const restPose = () => ({ f: [0, 1, 2, 3].map((i) => [deg(12 + 4 * i), deg(20 + 6 * i), deg(12 + 3 * i)]), tm: new V3(0.35, 0.8, -0.48).normalize(), tq: new V3(0.6, 0, 0.8).normalize(), t: [deg(10), deg(14)] });
const pointPose = () => ({ f: [[deg(4), deg(4), deg(3)], ...[1, 2, 3].map(() => [deg(80), deg(100), deg(62)])], tm: new V3(0.55, 0.62, 0.55).normalize(), tq: new V3(0, 1, 0), t: [deg(20), deg(25)] });
const showPose = () => ({ f: [0, 1, 2, 3].map((i) => [deg(6 + 3 * i), deg(10 + 4 * i), deg(6 + 2 * i)]), tm: new V3(0.3, 0.75, -0.6).normalize(), tq: new V3(0.6, 0, 0.8).normalize(), t: [deg(8), deg(10)] }); // relaxed open hand, for showing a ring
const typePose = () => ({ f: [0, 1, 2, 3].map((i) => [deg(22 + 3 * i), deg(42), deg(18)]), tm: new V3(0.55, 0.72, -0.42).normalize(), tq: new V3(0.6, 0.1, 0.8).normalize(), t: [deg(8), deg(12)] }); // curled onto the keys, thumb over the space bar
const carryPose = () => ({ f: [0, 1, 2, 3].map(() => [deg(2), deg(2), deg(2)]), tm: new V3(-0.04, 0.75, -0.66).normalize(), tq: new V3(0.5, 0, 0.86).normalize(), t: [deg(3), deg(3)] }); // a box carried on the palms: fingers and thumb laid out flat, the palm itself under it
const flatPose = () => ({ f: [0, 1, 2, 3].map((i) => [deg(4 + i), deg(6 + i), deg(4)]), tm: new V3(0.15, 0.7, -0.7).normalize(), tq: new V3(0.5, 0, 0.86).normalize(), t: [deg(6), deg(8)] });
/* a two-bone thumb reaching a spot: as a pose (direction, bend plane, joint angles) */
function thumbIK(HD, tip, pole) {
  const T = HD.thumb, ik = ik2(T.base, tip, T.L[0], T.L[1], pole);
  const u1 = ik.E.clone().sub(T.base).normalize(), u2 = ik.W.clone().sub(ik.E).normalize();
  let ax = new V3().crossVectors(u1, u2);
  const s = ax.length();
  if (s < 1e-5) ax = new V3().crossVectors(u1, pole);
  ax.normalize();
  return { tm: u1, tq: new V3().crossVectors(ax, u1).normalize(), t: [0, Math.atan2(s, u1.dot(u2))], E: ik.E, W: ik.W, reach: ik.d / (T.L[0] + T.L[1]) };
}
function gripPose(HD, sh) {
  const f = HD.fingers.map((F) => solveClear(sh, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [90, 105, 85]));
  const caps = [];
  HD.fingers.forEach((F, i) => { const q = digitPts(new V3(0, F.y, F.z), UP, FAX, F.L, f[i]); for (let j = 0; j + 1 < q.length; j++) caps.push([q[j], q[j + 1], F.r[j], i]); });
  // the thumb wraps the other way round from its root beside the palm, its pad coming to rest on the object, or, round a thin thing
  // the fingers have closed past, on the front of the closed fingers: never through either, never sticking out into the air
  const T = HD.thumb, rt = T.r[1], C = new V3(sh.cx, sh.cy, 0), inObj = (q, r) => q.z >= sh.z0 && q.z <= sh.z1 && sdf2(sh, q.x, q.y) < r * 0.92;
  const clearOf = (q, r) => !inObj(q, r) && caps.every(([a, b, rc]) => segDist(q, a, b) >= (r + rc) * 0.92);
  const collide = (hp) => {
    const pts = digitPts(T.base, hp.tm, new V3().crossVectors(hp.tm, hp.tq).normalize(), T.L, hp.t);
    for (let j = 0; j < 2; j++) for (let k = j ? 1 : 3; k <= 8; k++) {
      const q = pts[j].clone().lerp(pts[j + 1], k / 8), r = T.r[j];
      if (!clearOf(q, r)) return true;
      if (q.x < HD.palmT / 2 + r * 0.6 && q.y > 0.1 * HD.palmLen && q.y < HD.palmLen && Math.abs(q.z) < 0.45 * HD.palmW) return true; // into the palm
    }
    return false;
  };
  const a0 = Math.atan2(T.base.y - sh.cy, T.base.x - sh.cx);
  let best = null;
  for (const zt of [-0.036, -0.03, -0.042, -0.024].map((k) => k * HD.HL / 0.172)) {
    for (let da = 20; da <= 250; da += 6) {
      const th = a0 + deg(da), u = new V3(Math.cos(th), Math.sin(th), 0);
      // march outward from the axis until the pad is clear of the object and the fingers, then sit it there
      let rr = 0.004, tip = null;
      for (; rr < 0.09; rr += 0.0015) { const q = C.clone().addScaledVector(u, rr); q.z = zt; if (clearOf(q, rt * 0.9 + 0.0008)) { tip = q; break; } }
      if (!tip) continue;
      const dist = tip.distanceTo(T.base);
      if (dist > 0.985 * (T.L[0] + T.L[1]) || dist < 0.6 * (T.L[0] + T.L[1])) continue;
      const mid = T.base.clone().lerp(tip, 0.5), pole = new V3(mid.x - sh.cx, mid.y - sh.cy, 0).normalize().add(new V3(0, 0, -0.3)).normalize();
      const hp = thumbIK(HD, tip, pole);
      if (hp.t[1] > deg(75) || collide(hp)) continue;
      // the further round the better, a pad resting on the object better than on the fingers, the thumb near the index finger's level
      const onObj = sdf2(sh, tip.x, tip.y) < rt + 0.004 && tip.z >= sh.z0 && tip.z <= sh.z1;
      const gapE = Math.max(0, Math.min(sdf2(sh, hp.E.x, hp.E.y), ...caps.map(([a, b, rc]) => segDist(hp.E, a, b) - rc)) - T.r[0]); // the knuckle lying close along, not bowed out into the air
      const score = da + (onObj ? 40 : 0) - Math.abs(zt - HD.fingers[0].z + 0.006) * 1500 - Math.max(0, deg(10) - hp.t[1]) * 40 - gapE * 4000;
      if (!best || score > best.score) best = { score, hp };
    }
  }
  if (best) return { f, tm: best.hp.tm, tq: best.hp.tq, t: best.hp.t };
  const tm = new V3(-Math.sin(a0), Math.cos(a0), 0.2).normalize(), tq = new V3(-Math.cos(a0), -Math.sin(a0), 0);
  const t = solve(sh, T.base, tm, new V3().crossVectors(tm, tq).normalize(), T.L, T.r, [60, 75], [-5, -5], caps); // never bent back
  return { f, tm, tq, t };
}
function blendPose(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const mix = (x, y) => x + (y - x) * k;
  return { f: a.f.map((fa, i) => fa.map((v, j) => mix(v, b.f[i][j]))), tm: a.tm.clone().lerp(b.tm, k).normalize(), tq: a.tq.clone().lerp(b.tq, k).normalize(), t: a.t.map((v, j) => mix(v, b.t[j])), ...(a.sp || b.sp ? { sp: [0, 1, 2, 3].map((i) => mix((a.sp && a.sp[i]) || 0, (b.sp && b.sp[i]) || 0)) } : {}) };
}
function digitPts(base, d0, axis, L, ang) {
  const pts = [base.clone()];
  let phi = 0;
  for (let j = 0; j < L.length; j++) { phi += ang[j]; pts.push(pts[j].clone().addScaledVector(d0.clone().applyAxisAngle(axis, phi), L[j])); }
  return pts;
}
function fingerPts(HD, hp) {
  const out = HD.fingers.map((F, i) => { const o = new V3(0, F.y, F.z), q = digitPts(o, UP, FAX, F.L, hp.f[i]), a = hp.sp && hp.sp[i]; return a ? q.map((p, j) => (j ? p.clone().sub(o).applyAxisAngle(new V3(1, 0, 0), a).add(o) : p)) : q; }); // a finger spread sideways (hp.sp, radians): turned about the palm normal at its root
  const T = HD.thumb;
  out.push(digitPts(T.base, hp.tm, new V3().crossVectors(hp.tm, hp.tq).normalize(), T.L, hp.t));
  return out;
}
