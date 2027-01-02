
/* ---------- controls ---------- */
function segBind(id, key, fn) { for (const b of $(id).children) b.addEventListener('click', () => { if (!b.disabled) fn(b.dataset[key]); }); }
/* the person back to their defaults (height, build, stoop, bow, step, seat): who it is stays, and the product, the view and everything else */
const personIsDefault = () => { const p = PERSONAS[S.persona]; return Math.abs(S.height - p.h) < 0.05 && Math.abs(S.bmi - p.bmi) < 0.05 && S.stoop == null && !S.bow && !S.step && S.seatMode === 'fixed' && S.seatH === PROPS[propKind()].h; };
function resetPerson() { if (hist.timer) commit(); const p = PERSONAS[S.persona]; Object.assign(S, { height: p.h, bmi: p.bmi, stoop: null, bow: 0, step: 0, seatMode: 'fixed', seatH: PROPS[propKind()].h }); refresh({ refit: true }); commit(); }
function setPersona(k) { const p = PERSONAS[k]; S.persona = k; S.height = p.h; S.bmi = p.bmi; S.stoop = null; S.bow = 0; refresh({ refit: true }); }
function applyPreset(k) {
  try { if (familyOf(PRESETS[k] ? k : '') && FOLD.has('variantField2')) { FOLD.delete('variantField2'); syncFold(); } } catch {} // a product with types: its type row always opened, so the one picked is in view
  const carV = { carR: 'rear', trunkS: 'boot' }[k]; if (carV) k = 'carF'; // the seats and the boot were products of their own once: an old link still opens on that part
  if (!PRESETS[k]) k = k === 'instcam' ? 'digicam' : Object.keys(PRESETS)[0]; // a product since taken out (an old link or saved scene): the nearest one still here
  ovStash();
  if (S.cmp && familyOf(k) !== familyOf(S.pkey)) { S.cmp = false; S.cmpPrev = null; } // another family: sizes no longer side by side
  if (S.color && (familyOf(k) || k) !== (familyOf(S.pkey) || S.pkey)) { S.color = null; COL_HIST.list = [null]; COL_HIST.i = 0; } // a color picked belongs to that product: the next one starts in its own
  const pr = PRESETS[k], was = S.supOff ? S.supPrev : S.place, sup = !!S.supOff, supAir = S.supAir; // where the last one stood (under a hidden support too)
  Object.assign(S, { source: 'box', preset: k, pkey: k, name: pr.name, shape: pr.shape, style: pr.style || null, look: pr.look || null, noHand: !!pr.noHand, noCtrl: !!pr.noCtrl, w: pr.w, d: pr.d, h: pr.h, place: pr.place, face: pr.face, ctrl: pr.ctrl, action: pr.action, scale: 1, posture: pr.posture || 'stand', base: { w: pr.w, d: pr.d, h: pr.h }, screen: !!pr.screen, lift: 0, ringSize: pr.size || S.ringSize });
  S.mode = 'use'; S.itemMode = null; // every product starts in use
  ovLoad(); // this product's own outlines (each product keeps its list)
  S.supOff = false; S.supPrev = null;
  const keep = S.placeSet && S.placeGrp === groupOf(k) ? S.placeSet : null; if (!keep) { S.placeSet = null; S.placeGrp = null; } // a place picked by hand carries on through its own category; elsewhere each product starts where it belongs
  if (keep && keep !== S.place && !['floor', 'wall', 'head', 'back'].includes(pr.place) && placeOk(keep) && !isFurniture() && !['head', 'back'].includes(keep)) S.place = keep; // somewhere it can stand too: it goes there, in place of the last one; if not, where it usually goes
  if (sup && S.place === was && supportable()) { S.supPrev = was; S.supOff = true; S.place = 'air'; S.supAir = supAir; } // the support stays hidden
  else if (sup && S.surf) S.surf = { ...S.surf, air: supAir }; // or back to how the air height was
  S.seatMode = 'fixed'; S.seatH = PROPS[propKind()].h; S.preDesk = null; S.row = null; S.pick = 0; S.det = {}; S.ctrlWant = null; S.ctrlTop = null; S.parts = null; S.pbase = null; S.mineId = null; S.cup = false; if (pr.det) S.det = { ...pr.det }; if (carV) { S.det = { ...S.det, cview: carV }; carView(); } if (pr.persona && typeof setPersona === 'function') { setPersona(pr.persona); if (pr.ph) S.height = pr.ph; } // a preset can start with rows set (a bidet: the toilet with its seat)
  if (S.surf) { S.surf = { ...S.surf }; for (const a of ['wallD', 'wallX', 'viewD', 'gapD']) delete S.surf[a]; } // how far the person stands from it belongs to that product: a TV's 3 m viewing distance must not carry over to a door lock or a call button
  if (S.surf && S.surfAuto) { S.surf = { ...S.surf }; for (const a of S.surfAuto) delete S.surf[a]; } S.surfAuto = null; // a spacing the last product set for itself goes with it
  if (k === 'armlamp' || k === 'delivbot' || /^tvs[LMS]$/.test(k)) S.surfAuto = ['gapD']; else if (/^(hifi[BCL]|hifiLS|ordertab8?)$/.test(k)) S.surfAuto = ['back'];
  if (k === 'armlamp') S.surf = { ...(S.surf || {}), gapD: 350 }; else if (k === 'delivbot') S.surf = { ...(S.surf || {}), gapD: 250 }; else if (/^tvs[LMS]$/.test(k)) S.surf = { ...(S.surf || {}), gapD: 1200 }; // a TV stand: stood back to watch it, not up against it // a delivery robot: wide and boxy, the hanging hand kept off its side // an arc lamp: its arm crosses at chest height, so the person stands clear of it
  if (/^(hifi[BCL]|hifiLS)$/.test(k)) S.surf = { ...(S.surf || {}), back: 350 }; // a hi-fi speaker on a table: set back toward the far side, not under the listener's nose
  if (k === 'ordertab' || k === 'ordertab8') S.surf = { ...(S.surf || {}), back: 90 }; // a table-order tablet stands out past the diner's place, not at the near edge
  if (BUILT_IN.has(k)) S.surf = { ...(S.surf || {}), kit: 'built' }; else if (S.surf && S.surf.kit === 'built') { S.surf = { ...S.surf }; delete S.surf.kit; } // a built-in one: straight into its slot in a kitchen run
  if (S.look === 'armlamp' || S.look === 'shelf' || S.look === 'tv') detApply(); // its size follows from its parts
  S.lay = null; S.deskNoMon = false; S.vanLvl = 0; S.cookOff = false; S.dinLvl = 0; // stood or laid as it usually is; the desk with its monitor
  anim.lift = 0; anim.fill = 0;
  cmpPlace(); // sizes side by side: a held one stays set down
  refresh({ rebuild: true, refit: true });
}
let railOn = true, railG = -1; // the categories on top are the way to browse: the old whole-list switch is gone
const collapsedGroups = new Set(); // groups folded shut in this visit (none at the start)
function buildChips() {
  $('personaChips').replaceChildren(...ORDER.map((k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.persona = k; b.textContent = pLabel(PERSONAS[k]);
    b.addEventListener('click', () => setPersona(k));
    return b;
  }));
  const vf = $('variantField'); $('presetChips').after(vf); // kept aside while the groups are rebuilt
  $('presetChips').replaceChildren(...PRESET_GROUPS.map(([[ko, en], keys], gi) => {
    const g = document.createElement('div'), t = document.createElement('button'), row = document.createElement('div');
    g.className = 'pgroup'; g.dataset.pg = gi; t.type = 'button'; t.className = 'gname'; t.textContent = L(ko, en); row.className = 'chips';
    const open = !collapsedGroups.has(gi); g.classList.toggle('collapsed', !open); t.setAttribute('aria-expanded', String(open)); // every group starts open
    t.addEventListener('click', () => { const shut = !g.classList.contains('collapsed'); g.classList.toggle('collapsed', shut); t.setAttribute('aria-expanded', String(!shut)); if (shut) collapsedGroups.add(gi); else collapsedGroups.delete(gi); syncGrpToggle(); });
    row.append(...keys.flatMap((k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip';
      if (k.startsWith('fam:')) { const f = k.slice(4), F = FAMILIES[f]; b.dataset.family = f; chipFace(b, F.thumb || F.last || F.sizes[0][0], L(F.ko, F.en)); b.addEventListener('click', () => { applyPreset(F.last || F.sizes[0][0]); goDims(); }); }
      else { b.dataset.preset = k; chipFace(b, k, presetName(k)); b.addEventListener('click', () => { applyPreset(k); goDims(); }); } // picked: straight on to its dimensions (a family too: its sizes are at the top there)
      if (!GROUP_BREAK.has(k)) return [b];
      const r = document.createElement('i'); r.className = 'chipsep'; r.setAttribute('aria-hidden', 'true'); return [b, r];
    }));
    g.append(t, row);
    return g;
  }));
  $('pCats').replaceChildren((() => { const b = document.createElement('button'), c = document.createElement('small'); b.type = 'button'; b.dataset.pg = -1; b.append(L('전체', 'All')); c.textContent = PRESET_GROUPS.reduce((a, [, k]) => a + k.length, 0); b.append(c); b.addEventListener('click', () => { railG = -1; if ($('presetQ').value) { $('presetQ').value = ''; presetSearch(); } syncRail(); $('pBrowse').scrollIntoView({ block: 'nearest' }); }); return b; })(), ...PRESET_GROUPS.map(([[ko, en], keys], gi) => { const b = document.createElement('button'), c = document.createElement('small'); b.type = 'button'; b.dataset.pg = gi; b.append(L(ko, en)); c.textContent = keys.length; b.append(c); b.addEventListener('click', () => { railG = gi; collapsedGroups.delete(gi); const g = $('presetChips').querySelector(`.pgroup[data-pg="${gi}"]`); if (g) { g.classList.remove('collapsed'); g.querySelector('.gname').setAttribute('aria-expanded', 'true'); } if ($('presetQ').value) { $('presetQ').value = ''; presetSearch(); } syncRail(); $('pBrowse').scrollIntoView({ block: 'nearest' }); }); return b; }));
  { const n = PRESET_GROUPS.reduce((a, [, keys]) => a + keys.length, 0); $('presetCount').textContent = L(`예시 제품 ${n}개`, `${n} Examples`); }
  syncGrpToggle(); syncChipView(); syncRail(); if ($('presetQ').value) presetSearch();
  syncExamples();
}
/* a product that comes in sizes: its size picker sits right under its group's chips */
function syncExamples() {
  const vf = $('variantField'), f = S.source === 'box' ? familyOf(S.pkey) : null;
  const gi = f ? PRESET_GROUPS.findIndex(([, keys]) => keys.includes(`fam:${f}`)) : -1, g = gi >= 0 && $('presetChips').querySelector(`.pgroup[data-pg="${gi}"]`);
  if (g && vf.parentNode !== g) g.append(vf);
}
$('toProducts').addEventListener('click', () => $('tb-product').click());
{ // the views and lenses along the top: when they don't all fit, a fade shows there are more, and the wheel scrolls them sideways
  const v = $('views'), upd = () => { const o = v.scrollWidth > v.clientWidth + 1; v.classList.toggle('ovf-r', o && v.scrollLeft + v.clientWidth < v.scrollWidth - 2); v.classList.toggle('ovf-l', o && v.scrollLeft > 2); };
  v.addEventListener('scroll', upd, { passive: true }); if (window.ResizeObserver) new ResizeObserver(upd).observe(v); window.addEventListener('resize', upd); upd();
  v.addEventListener('wheel', (e) => { if (v.scrollWidth <= v.clientWidth + 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; v.scrollLeft += e.deltaY; e.preventDefault(); }, { passive: false });
}
function anyOpen() { return [...$('presetChips').querySelectorAll('.pgroup')].some((g) => !g.classList.contains('collapsed')); }
/* a product chip: its name, and a small picture of it shown when the list is set to pictures */
function chipFace(b, k, name) { const im = document.createElement('img'), n = document.createElement('span'); im.className = 'cth'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.dataset.k = k; n.className = 'cn'; n.textContent = name; b.append(im, n); b.title = name; }
let chipPics = (() => { try { return localStorage.getItem('hs-chip-pics') !== '0'; } catch { return true; } })();
function syncChipView() { // words or pictures: the list of examples
  $('presetChips').classList.toggle('pics', chipPics || railOn); if (chipPics) try { for (const im of $('presetChips').querySelectorAll('img.cth:not([src])')) { const src = THUMB(im.dataset.k); if (src) im.src = src; } } catch {} // the pictures load once they're wanted (and once they're defined)
  const b = $('chipView'), t = chipPics ? L('텍스트로 보기', 'Show as text') : L('이미지로 보기', 'Show as pictures');
  b.innerHTML = chipPics ? '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>' : '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>';
  b.setAttribute('aria-label', t); b.title = t; b.setAttribute('aria-pressed', String(chipPics));
}
function syncRail() { // categories down the left, one category's products at a time on the right, as pictures; a search still looks through all of them
  const on = railOn; $('pBrowse').classList.toggle('on', on); $('presetChips').classList.toggle('rail', on);
  if (on) $('presetChips').classList.add('pics'); else $('presetChips').classList.toggle('pics', chipPics);
  if (on) try { for (const im of $('presetChips').querySelectorAll('img.cth:not([src])')) { const src = THUMB(im.dataset.k); if (src) im.src = src; } } catch {}
  for (const g of $('presetChips').querySelectorAll('.pgroup')) g.classList.toggle('railhide', railG >= 0 && +g.dataset.pg !== railG); // 'All' (-1) shows every category
  for (const b of $('pCats').querySelectorAll('button')) b.setAttribute('aria-current', String(+b.dataset.pg === railG));
  $('chipView').classList.toggle('railoff', on); $('grpToggle').classList.toggle('railoff', on); // pictures and open/shut do nothing while one category shows at a time: put away
  const b = $('railView'), t = on ? L('전체 목록으로 보기', 'Show the whole list') : L('카테고리별로 보기', 'Browse by category');
  b.innerHTML = on ? '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>' : '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="5" height="16" rx="1"/><rect x="11" y="4" width="9.5" height="7" rx="1"/><rect x="11" y="13" width="9.5" height="7" rx="1"/></svg>';
  b.setAttribute('aria-label', t); b.title = t; b.setAttribute('aria-pressed', String(on));
}
{ const ps = document.querySelector('#popProduct .pstick'), upd = () => { if (!ps) return; const pb = $('pBrowse'), sc = pb.closest('.popbd') || ps.parentElement, h = ps.offsetHeight + (parseFloat(getComputedStyle(ps).top) || 0); pb.style.setProperty('--pstick-h', `${h}px`); if (sc && sc.clientHeight) pb.style.setProperty('--pcats-h', `${Math.max(240, sc.clientHeight - h - 34)}px`); }; if (ps && window.ResizeObserver) { const ro = new ResizeObserver(upd); ro.observe(ps); const sc = $('pBrowse').closest('.popbd'); if (sc) ro.observe(sc); } } // the categories stay just under the search while the products scroll
function fitCats() { // the category buttons: every row ends flush, the last one too. Where the last row would be left with only a few, the buttons' own sides give way a little (never under 3px) so they fit in fewer rows; a last row still short stretches only so far, then stays on the left
  const n = $('pCats'), bs = [...n.querySelectorAll('button')]; if (!bs.length || !n.offsetWidth || getComputedStyle(n).display !== 'flex') { for (const b of bs) { b.style.flex = ''; b.style.paddingInline = ''; } return; }
  const W = n.clientWidth, gap = parseFloat(getComputedStyle(n).columnGap) || 0, CAP = 36;
  for (const b of bs) { b.style.flex = '0 0 auto'; b.style.paddingInline = ''; b.style.fontWeight = '400'; } /* measured at the plain weight: the one chosen, in bold, must not push its row over */ const p0 = parseFloat(getComputedStyle(bs[0]).paddingLeft) || 8, w0 = bs.map((b) => b.getBoundingClientRect().width); for (const b of bs) b.style.fontWeight = '';
  const rowsAt = (p) => { const rows = []; let x = 1e9; bs.forEach((b, i) => { const w = w0[i] - 2 * (p0 - p); if (x + gap + w > W - 0.5) { rows.push([]); x = -gap; } rows[rows.length - 1].push(i); x += gap + w; }); return rows; };
  const spare = (rows, p) => { const l = rows[rows.length - 1]; return (W - l.reduce((a, i) => a + w0[i] - 2 * (p0 - p), 0) - gap * (l.length - 1)) / l.length; }; // how much wider each button of the last row would get to end flush
  let p = p0, rows = rowsAt(p); if (rows.length > 1 && spare(rows, p) > CAP) for (let q = p0 - 0.5; q >= 3; q -= 0.5) { const r = rowsAt(q); if (spare(r, q) <= CAP) { p = q; rows = r; break; } }
  rows.forEach((r, k) => { const g = spare([r], p), add = k === rows.length - 1 ? (rows.length > 1 ? Math.min(g, CAP) : 0) : g; for (const i of r) { bs[i].style.paddingInline = `${p}px`; bs[i].style.flex = `0 0 ${(w0[i] - 2 * (p0 - p) + add - 0.02).toFixed(2)}px`; } }); }
new ResizeObserver(() => fitCats()).observe($('pCats'));
for (const [id, d] of [['pcatPrev', -1], ['pcatNext', 1]]) $(id).addEventListener('click', () => { // « » step through the categories, < > through the products
  const bs = [...$('pCats').querySelectorAll('button')], i = bs.findIndex((b) => +b.dataset.pg === railG); bs[(i + d + bs.length) % bs.length].click(); });
$('railView').addEventListener('click', () => { railOn = !railOn; try { localStorage.setItem('hs-chip-rail', railOn ? '1' : '0'); } catch {} if (!railOn) syncChipView(); syncRail(); });
$('chipView').addEventListener('click', () => { chipPics = !chipPics; try { localStorage.setItem('hs-chip-pics', chipPics ? '1' : '0'); } catch {} syncChipView(); });
function syncGrpToggle() { // an icon: two chevrons closing in to shut every category, opening out to open them
  const o = anyOpen(), t = o ? L('전체 접기', 'Collapse all') : L('전체 펼치기', 'Expand all'), b = $('grpToggle');
  b.innerHTML = `<span class="gtl">${t}</span><svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="${o ? 'M7.5 4.5L12 9l4.5-4.5M7.5 19.5L12 15l4.5 4.5' : 'M7.5 9L12 4.5 16.5 9M7.5 15l4.5 4.5 4.5-4.5'}"/></svg>`;
  b.setAttribute('aria-label', t); b.title = t;
}
$('grpToggle').addEventListener('click', () => { const shut = anyOpen(); for (const g of $('presetChips').querySelectorAll('.pgroup')) { const gi = +g.dataset.pg; g.classList.toggle('collapsed', shut); g.querySelector('.gname').setAttribute('aria-expanded', String(!shut)); if (shut) collapsedGroups.add(gi); else collapsedGroups.delete(gi); } syncGrpToggle(); }); // one button: every category shut, or every one open
/* product search: by name in either language, the size names too, or a category's name for all of it; the matching chips stay, their groups open while searching */
/* a sentence in the search ("a wheelchair user at the microwave", "어린이가 세면대에서"): who, what and where read out of it, and set in one go */
const SC_WHO = [['short', ['저신장', '왜소증', '연골무형성증', '작은사람', 'shortstature', 'dwarfism', 'littleperson']], ['wheel', ['휠체어', '휠체어사용자', '휠체어탄', '휠체어를탄', 'wheelchair']], ['child', ['어린이', '아이', '아기', '유아', '초등학생', '키즈', 'child', 'kid', 'kids']], ['teen', ['청소년', '중학생', '고등학생', 'teen', 'teenager']], ['elderF', ['할머니', '노인여성', '여성노인', 'olderwoman', 'grandma', 'grandmother']], ['elderM', ['할아버지', '노인남성', '남성노인', 'olderman', 'grandpa', 'grandfather']], ['elderF', ['노인', '어르신', '시니어', 'elder', 'elderly', 'senior']], ['adultF', ['여자', '여성', '엄마', 'woman', 'women', 'female', 'mom']], ['adultM', ['남자', '남성', '아빠', 'man', 'men', 'male', 'dad']]];
const SC_WHERE = [['counter', ['조리대', '주방', '부엌', '카운터', 'counter', 'kitchen']], ['table', ['테이블', '식탁', 'table']], ['desk', ['책상', 'desk']], ['vanity', ['젠다이', '세면대위', 'vanity']], ['wall', ['벽', '벽에', 'wall']], ['floor', ['바닥', 'floor']], ['hand', ['손에', '들고', '손에들고', 'inhand', 'holding', 'held']], ['plinth', ['받침대', 'plinth', 'stand']]];
const SC_DROP = ['쓰기', '쓰는', '써보기', '사용', '사용하기', '사용하는', '하기', '하는', '씻기', '손씻기', '누르기', '열기', '앉기', '앉아서', '서서', '보기', '확인', '할때', '때', '키', 'use', 'using', 'uses', 'with', 'a', 'an', 'the', 'at', 'on', 'in', 'of', 'to', 'by', 'user', 'person', '사용자', '사람'];
const scNorm = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
function scenParse(raw) {
  const txt = String(raw || '').trim(); if (!txt || sceneIsCode(txt)) return null;
  let who = null, where = null, hcm = null; const left = [];
  const tall = /키\s*(?:가\s*)?(?:큰|크고|크다)|\btall\b/i.test(txt) ? 1 : /키\s*(?:가\s*)?(?:작은|작고|작다)|\bshort\b/i.test(txt) ? -1 : 0; // "a tall man", "키 작은 여자": the person's height up or down a little, not a product
  const act = /(올라가|올라서|올라타|타|앉|밀|누르|눌러|눌|쓰|써|사용|열|여|들|잡|걷|뛰|씻|눕|기대)[가-힣]*\s*$/.test(txt); // a verb at the end: the action is played once it is set
  const done = /[가-힣](면|때|며|고|서|요|다|기|니|면서)\s*$/.test(txt); // a finished sentence ("…올라가면"): set it without waiting for Enter
  raw = txt.replace(/키\s*(?:가\s*)?(?:큰|크고|크다|작은|작고|작다)|\b(?:tall|short)\b/ig, ' ');
  const hm = txt.match(/(?:키\s*)?(\d{2,3}(?:\.\d)?)\s*(?:cm|센티|㎝)/i); if (hm && (+hm[1] >= 60 || /키/.test(hm[0]))) hcm = +hm[1]; /* a small one is the product's own size (a 28 cm pan), not a person's height */
  const JOSA = ['에서는', '에서', '으로', '에게', '한테', '이랑', '랑', '하고', '께서', '가', '이', '는', '은', '을', '를', '에', '의', '로', '와', '과', '도'], vars = (n) => [n, ...JOSA.filter((j) => n.endsWith(j) && n.length > j.length).map((j) => n.slice(0, -j.length))];
  for (let w of raw.replace(/(?:키\s*)?\d{2,3}(?:\.\d)?\s*(?:cm|센티|㎝)/ig, ' ').split(/[\s,.·]+/).filter(Boolean)) {
    const V = vars(scNorm(w)); let hit = false;
    for (const [k, ws] of SC_WHO) if (!who && ws.some((x) => V.includes(x))) { who = k; hit = true; break; }
    if (!hit) for (const [k, ws] of SC_WHERE) if (!where && ws.some((x) => V.includes(x))) { where = k; hit = true; break; }
    if (!hit && V.some((v) => SC_DROP.includes(v))) hit = true;
    if (!hit) left.push(V);
  }
  if (tall && !hcm) { const p = PERSONAS[who || S.persona]; hcm = Math.round(clamp(p.h + tall * 12, p.hr[0], p.hr[1])); }
  if (!who && !where && !hcm) return null; // a plain product word: the list's own search
  let best = null, bs = 0; const cands = [...left.flat(), ...left.slice(1).map((V, i) => left[i][0] + V[0])]; // each word, its forms without a particle, and two words run together ("2층 침대")
  for (const o of PROD_ORDER) { const F = o.fam && FAMILIES[o.fam], keys = (F ? [F.ko, F.en, ...F.sizes.flatMap(([k, ko, en]) => [PRESETS[k].name, PRESETS[k].en, ...(ALIAS[k] || [])])] : [PRESETS[o.key].name, PRESETS[o.key].en, ...(ALIAS[o.key] || [])]).map(scNorm).filter(Boolean);
    for (const t of cands) { if (t.length < 2 && !/[가-힣]/.test(t)) continue; for (const k of keys) { const sc = k === t ? 100 + t.length : k.includes(t) ? 50 + t.length - (k.length - t.length) * 0.05 : t.length >= 2 && k.length >= 2 && t.includes(k) ? 40 + k.length : 0; if (sc > bs) { bs = sc; best = o; } } } }
  const key = best ? (best.fam ? FAMILIES[best.fam].last || FAMILIES[best.fam].sizes[0][0] : best.key) : where === 'desk' && PRESETS.office ? 'office' : null; // "책상에서 일하면": no product named, the desk is the scene (an office chair at its desk)
  return { who, where, hcm, key, act, done, rest: left.map((V) => V[V.length - 1]).join(''), ready: !!(key || who || hcm) };
}
function scenShow(sc) {
  const box = $('scenBox'), ex = $('scenEx'); if (!box) return;
  ex.hidden = !!$('presetQ').value.trim();
  box.hidden = !(sc && sc.ready); if (box.hidden) return;
  const P = sc.who && PERSONAS[sc.who], parts = [];
  if (P || sc.hcm) parts.push((P ? L(P.label, P.en) : L(PERSONAS[S.persona].label, PERSONAS[S.persona].en)) + (sc.hcm ? ` ${sc.hcm}${uSp()}cm` : ''));
  if (sc.key) parts.push(presetName(sc.key));
  if (sc.where) parts.push(L({ counter: '조리대', table: '테이블', desk: '책상', vanity: '젠다이', wall: '벽', floor: '바닥', hand: '손에 들고', plinth: '받침대' }[sc.where], { counter: 'counter', table: 'table', desk: 'desk', vanity: 'vanity', wall: 'wall', floor: 'floor', hand: 'in hand', plinth: 'plinth' }[sc.where]));
  $('scenTxt').textContent = parts.join(' · ');
}
function scenApply(sc) {
  if (sc.who) { const p = PERSONAS[sc.who]; S.persona = sc.who; S.height = p.h; S.bmi = p.bmi; S.stoop = null; S.bow = 0; }
  if (sc.hcm) { const p = PERSONAS[S.persona]; S.height = clamp(sc.hcm, p.hr[0], p.hr[1]); }
  if (sc.key) applyPreset(sc.key); else refresh({ refit: true });
  if (sc.where && S.source === 'box' && placeOk(sc.where)) { const b = $('placeSeg').querySelector(`[data-place="${sc.where}"]`); if (b && !b.disabled) b.click(); }
  refresh({ rebuild: true, refit: true }); commit();
  $('presetQ').value = ''; presetSearch(); $('presetQ').blur(); if (typeof closePop === 'function') closePop();
}
const SC_EX = [['칫솔', 'Toothbrush'], ['어린이가 런닝머신에 올라가면', 'A child steps on a treadmill']]; // a plain product word works too, first
function scenExBuild() { const ex = $('scenEx'); if (!ex) return; const c = ex.querySelector('.scenchips'); c.innerHTML = ''; for (const [ko, en] of SC_EX) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = L(ko, en); b.addEventListener('click', () => { $('presetQ').value = L(ko, en); presetSearch(); const sc = scenParse($('presetQ').value); if (sc && sc.ready) scenApply(sc); }); c.append(b); } }
function presetSearch() {
  const sc = scenParse($('presetQ').value); scenShow(sc);
  const q = (sc && sc.rest != null ? sc.rest : $('presetQ').value).trim().toLowerCase().replace(/[\s()]+/g, '').replace(/(\d+(?:\.\d+)?)(?:cm|센티|㎝)/g, (_, n) => `${Math.round(n * 10)}mm`), norm = (t) => String(t || '').toLowerCase().replace(/[\s()]+/g, '');
  let hits = 0;
  for (const g of $('presetChips').querySelectorAll('.pgroup')) {
    let n = 0; const gn = PRESET_GROUPS[+g.dataset.pg][0], inGroup = !!q && gn.some((t) => norm(t).includes(q)); // the category's own name: everything in it
    for (const b of g.querySelectorAll('.chips > .chip')) {
      const keys = b.dataset.family ? [FAMILIES[b.dataset.family].ko, FAMILIES[b.dataset.family].en, ...FAMILIES[b.dataset.family].sizes.flatMap(([k, ko, en]) => [ko, en, PRESETS[k].name, PRESETS[k].en])] : [PRESETS[b.dataset.preset].name, PRESETS[b.dataset.preset].en, ...(ALIAS[b.dataset.preset] || [])];
      const ok = !q || inGroup || keys.some((t) => norm(t).includes(q)); b.classList.toggle('nohit', !ok); if (ok) n++;
    }
    g.classList.toggle('nohit', !!q && !n); if (q && n) g.classList.remove('collapsed'); else if (!q) g.classList.toggle('collapsed', collapsedGroups.has(+g.dataset.pg)); hits += n;
  }
  $('presetChips').classList.toggle('searching', !!q); $('presetNone').hidden = !q || hits > 0; syncGrpToggle();
}
/* the preview over the list: a product pointed at (not yet picked) shown in the box under the search; off the list, the one in use */
const THUMB = (k) => { const T = typeof THUMBS !== 'undefined' ? THUMBS : {}, f = familyOf(k); const q = T[k] ? k : f && FAMILIES[f].sizes[0][0]; return q && T[q] ? `thumbs/${q}.webp?v=${T[q]}` : ''; }; // another size of a family: its first size's picture
function showPrev(k, name) {
  const pr = PRESETS[k]; if (!pr) return;
  const src = THUMB(k); $('pprevImg').src = src; $('pprevImg').hidden = !src; $('pprevName').textContent = name || presetName(k); $('pprevSize').textContent = `${pr.w} × ${pr.d} × ${pr.h} mm`; $('pprevHint').hidden = true; $('pprev').classList.remove('empty');
}
for (const [id, d] of [['pprevPrev', -1], ['pprevNext', 1]]) $(id).addEventListener('click', () => { stepProduct(d); showPrev(S.pkey); }); // picked straight from the preview, staying on this list
const chipKey = (b) => (b.dataset.family ? FAMILIES[b.dataset.family].sizes[0][0] : b.dataset.preset);
$('presetChips').addEventListener('pointerover', (e) => { const b = e.target.closest('.chip'); if (!b || e.pointerType !== 'mouse') return; showPrev(chipKey(b), b.textContent); const t = b.dataset.family && FAMILIES[b.dataset.family].thumb; if (t) $('pprevImg').src = THUMB(t); }); // the same picture as its card
$('presetChips').addEventListener('pointerleave', () => { if (S.source === 'box' && PRESETS[S.pkey]) showPrev(S.pkey, undefined, true); });
$('presetQ').addEventListener('input', () => { if (sceneIsCode($('presetQ').value)) { const v = $('presetQ').value; applyScene(v).then((ok) => { if (ok) { $('presetQ').value = ''; presetSearch(); $('presetQ').blur(); } }); return; } presetSearch(); }); // a scene code pasted in: that scene opens
$('presetQBtn').addEventListener('click', () => { presetSearch(); $('presetQ').focus(); });
/* a finished sentence ("어린이가 런닝머신에 올라가면") sets itself a moment after typing stops: the person, the product, and the action played if it names one */
{ let t = 0, ime = false; const q = $('presetQ');
  q.addEventListener('compositionstart', () => { ime = true; }); q.addEventListener('compositionend', () => { ime = false; q.dispatchEvent(new Event('input')); });
  q.addEventListener('input', () => { clearTimeout(t); const v = q.value; t = setTimeout(() => { if (ime || q.value !== v) return; const sc = scenParse(v); if (!(sc && sc.done && sc.key && (sc.who || sc.hcm))) return; scenApply(sc); if (sc.act) setTimeout(() => { const b = $('btnPlay'); if (b && !b.disabled && anim.phase === 'idle') b.click(); }, 900); }, 900); });
}
$('scenBox').addEventListener('click', () => { const sc = scenParse($('presetQ').value); if (sc && sc.ready) scenApply(sc); });
scenExBuild();
$('presetQ').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const sc = scenParse($('presetQ').value); if (sc && sc.ready) { scenApply(sc); return; } const b = $('presetChips').querySelector('.pgroup:not(.nohit) .chips > .chip:not(.nohit)'); if (b && $('presetQ').value.trim()) b.click(); } }); // Enter: the first match
/* the products in the order they are listed (a family as one, at its usual size): the one before or after this one, on into the next category at the end of one */
const PROD_ORDER = PRESET_GROUPS.flatMap(([, keys]) => keys.map((k) => (k.startsWith('fam:') ? { fam: k.slice(4) } : { key: k })));
function stepProduct(d) {
  const f = S.source === 'box' ? familyOf(S.pkey) : null, i = PROD_ORDER.findIndex((o) => (f ? o.fam === f : o.key === S.pkey)), n = PROD_ORDER.length;
  const o = PROD_ORDER[((i < 0 ? (d > 0 ? -1 : 0) : i) + d + n) % n], F = o.fam && FAMILIES[o.fam];
  applyPreset(F ? F.last || F.sizes[0][0] : o.key);
}
/* the dice: any other product, a family at one of its sizes picked at random */
function randomProduct() {
  const f = S.source === 'box' ? familyOf(S.pkey) : null, pool = PROD_ORDER.filter((o) => (o.fam ? o.fam !== f : o.key !== S.pkey) && (o.fam ? FAMILIES[o.fam] : PRESETS[o.key]));
  const o = pool[Math.floor(Math.random() * pool.length)], F = o.fam && FAMILIES[o.fam];
  applyPreset(F ? F.sizes[Math.floor(Math.random() * F.sizes.length)][0] : o.key);
}
$('btnRandom').addEventListener('click', randomProduct);
$('plistDice').addEventListener('click', () => { randomProduct(); const g = $('presetChips').querySelector('.chip[aria-pressed="true"]'); if (g) requestAnimationFrame(() => g.scrollIntoView({ block: 'center' })); }); // the same dice in the list: the one it lands on comes into view
$('prodPrev').addEventListener('click', () => stepProduct(-1));
$('prodNext').addEventListener('click', () => stepProduct(1));
/* the support (table, counter, plinth…) hidden: it floats where it stood, and comes back as it was */
$('btnPen').addEventListener('click', () => { penNext(); syncPenBtn(); });
$('btnSupport').addEventListener('click', () => {
  if (propSup()) { S.propOff = !S.propOff; refresh({ rebuild: true }); return; } // the props with it (a ball, a goalkeeper, a baby)
  if (chairTable()) { const k = chairTable(); setDet(k, dv(k) === 'off' ? 'on' : 'off'); return; } // an office chair or bar stool: its desk or bar table goes, then comes back
  if (dinTable()) { S.dinLvl = ((S.dinLvl || 0) + 1) % 3; refresh({ rebuild: true }); return; } // a dining table: first the plate goes, then the chair too, then both come back
  if (!S.supOff && S.place === 'vanity' && (S.vanLvl || 0) < 2) { S.vanLvl = (S.vanLvl || 0) + 1; refresh({ rebuild: true, refit: true }); return; } // the bathroom: first the mirror cabinet goes, then the basin, then the ledge too
  if (S.supOff && S.supPrev === 'vanity') S.vanLvl = 0;
  if (!S.supOff && cookOn() && !S.cookOff) { S.cookOff = true; refresh({ rebuild: true }); return; } // on the counter: first the hob goes, then the counter
  S.cookOff = false;
  if (!S.supOff && S.place === 'desk' && !S.deskNoMon && !typedOn() && !(S.source === 'box' && S.look === 'kiosk')) { S.deskNoMon = true; refresh({ rebuild: true }); return; } // on the desk: first the monitor goes, then the desk, then both come back
  S.deskNoMon = false;
  if (S.supOff) { const back = S.supPrev; S.supOff = false; S.supPrev = null; S.surf = { ...(S.surf || {}), air: S.supAir }; S.place = back || S.place; }
  else { if (!supportable()) return; const y = Math.round((S.place === 'wall' ? SURF.wall : SURF[S.place]) * 1000); S.supAir = S.surf ? S.surf.air : undefined; S.supPrev = S.place; S.supOff = true; S.surf = { ...(S.surf || {}), air: y }; S.place = 'air'; }
  refresh({ rebuild: true });
});
buildChips();
$('variantSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b) { applyPreset(b.dataset.size); goDims(); } });
$('variantSeg2').addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b) applyPreset(b.dataset.size); });
$('hIn').addEventListener('input', (e) => { S.height = +e.target.value; refresh(); });
$('hNum').addEventListener('change', (e) => { const p = PERSONAS[S.persona], v = parseFloat(e.target.value); if (isFinite(v)) S.height = clamp(Math.round(v * 10) / 10, p.hr[0], p.hr[1]); e.target.blur(); refresh(); }); // typed: kept within this person's range
$('wNum').addEventListener('change', (e) => { const v = parseFloat(e.target.value); if (isFinite(v) && v > 0) S.bmi = clamp(v / (S.height / 100) ** 2, bmiLo(PERSONAS[S.persona], S.height), bmiHi(PERSONAS[S.persona], S.height)); e.target.blur(); refresh(); });
for (const id of ['hNum', 'wNum']) $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
$('wIn').addEventListener('input', (e) => { S.bmi = clamp(+e.target.value / (S.height / 100) ** 2, bmiLo(PERSONAS[S.persona], S.height), bmiHi(PERSONAS[S.persona], S.height)); refresh(); });
const dimRound = (v) => (S.shape === 'ring' ? Math.round(v * 10) / 10 : Math.round(v)); // rings in 0.1 mm
const dimMin = (key) => (S.shape === 'ring' ? (key === 'h' ? 0 : 0.5) : 1);
for (const [id, key] of [['pW', 'w'], ['pD', 'd'], ['pH', 'h']]) {
  $(id).addEventListener('change', (e) => {
    setDimRaw(key, clamp(dimRound(+e.target.value || 0), dimMin(key), Math.max(S.w, S.d, S.h) > 30000 ? 150000 : Math.max(S.w, S.d, S.h) > 3000 ? 30000 : 3000));
    refresh({ rebuild: true });
  });
}
$('sIn').addEventListener('input', (e) => { S.scale = +e.target.value / 100; refresh({ rebuild: true }); });
$('cIn').addEventListener('input', (e) => { if (topCtrl()) { S.ctrlTop = +e.target.value; refresh({ rebuild: true }); return; } S.ctrl = +e.target.value; S.ctrlWant = null; refresh({ rebuild: S.source === 'box' && ['standac', 'washer'].includes(S.look) }); }); // a display or dial drawn at the control's height moves with it
$('ringIn').addEventListener('input', (e) => { S.ringSize = +e.target.value; refresh({ rebuild: true }); });
const rDet0 = () => (PRESETS[S.pkey] && PRESETS[S.pkey].det) || {}; // the corner as the product comes
function rMoved() { return (S.rr != null && S.rr !== 60) || R_KEYS.some((k) => S.det && S.det[k] != null && String(S.det[k]) !== String(rDet0()[k] ?? (detSpec().find((x) => x.k === k) || {}).def)); }
function rReset() { delete S.rr; for (const k of R_KEYS) if (S.det) { if (rDet0()[k] != null) S.det[k] = rDet0()[k]; else delete S.det[k]; } }
$('rrIn').addEventListener('input', (e) => { S.rr = rrOf(+e.target.value); refresh({ rebuild: true }); });
$('rrN').addEventListener('change', (e) => { if (e.target.value !== '') { S.rr = rrOf(clamp(+e.target.value, 0, rrMm(150) || 0)); refresh({ rebuild: true }); } });
$('gOpIn').addEventListener('input', (e) => { S.gOp = +e.target.value; refresh({ rebuild: true }); });
$('gFrIn').addEventListener('input', (e) => { S.gFr = +e.target.value; refresh({ rebuild: true }); });
for (const [n, k] of [['gOpN', 'gOp'], ['gFrN', 'gFr']]) $(n).addEventListener('change', (e) => { if (e.target.value !== '') { S[k] = clamp(Math.round(+e.target.value), 0, 100); refresh({ rebuild: true }); } });
/* 형태 changes only the form of a plain mockup (box, cylinder, sphere); furniture, cups and rings come from the examples */
segBind('shapeSeg', 'shape', (v) => {
  const own = S.source === 'box' && PRESETS[S.pkey] && PRESETS[S.pkey].forms; // an example's own forms keep its size: the same cube, solid or as a frame
  S.shape = v; S.style = null;
  if (!own && FORMS[v] && S.source === 'box') { [S.w, S.d, S.h] = FORMS[v]; S.base = { w: S.w, d: S.d, h: S.h }; S.ctrl = Math.round(S.h * 0.5); S.ctrlWant = null; } // the plain box mockup: each form at its own size
  if (roundBase(v)) S.d = S.w;
  S.screen = S.screen && v === 'box';
  if (!own) S.preset = null;
  refresh({ rebuild: true, refit: 'soft' }); // the person's own angle and zoom stay, unless the new form no longer fits the view
});
segBind('placeSeg', 'place', (v) => { const was = S.place; if (S.surf && S.surf.kit && kitPlace(S.surf.kit) !== v) { S.surf = { ...S.surf }; delete S.surf.kit; } /* another place: out of the kitchen */ S.placeSet = v; S.placeGrp = groupOf(S.pkey); if (S.supOff) { S.supOff = false; S.supPrev = null; if (S.surf) S.surf = { ...S.surf, air: S.supAir }; } S.place = v; if (S.source === 'box' && S.look === 'pillow') S.posture = v === 'hand' ? 'sit' : 'stand'; /* a cushion: hugged sitting on the sofa; set down on a stand or table, looked at standing (not sat behind it) */ if (v === 'desk') deskSeat(); else if (was === 'desk' && S.preDesk) { S.posture = S.preDesk; S.preDesk = null; } refresh({ refit: true }); }); // leaving the desk gives back the posture from before it
/* at the desk the person sits on an office chair: a seat height left at another seat's default becomes the office chair's */
function deskSeat() { if (!S.preDesk) S.preDesk = S.posture; S.posture = 'sit'; if (S.seatMode === 'fixed' && Object.values(PROPS).some((p) => p.h === S.seatH)) S.seatH = PROPS.office.h; }
segBind('faceSeg', 'face', (v) => { S.face = v; refresh(); });
segBind('liftSeg', 'lift', (v) => { S.lift = +v; refresh(); liftMoved(); });
segBind('seatSeg', 'seat', (v) => { if (v === 'fixed' && S.seatMode === 'fit' && S.A.chair === 'prop') S.seatH = mmi(S.A.seatTop); S.seatMode = v; refresh(); });
$('stoopIn').addEventListener('input', (e) => { S.stoop = +e.target.value; refresh(); });
$('stepIn').addEventListener('input', (e) => { S.step = +e.target.value; refresh({ refit: true }); });
$('stepIn').addEventListener('change', () => commit());
$('stepReset').addEventListener('click', () => { S.step = 0; refresh({ refit: true }); commit(); });
$('stepTicks').addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (!b) return; S.step = +b.dataset.step; refresh({ refit: true }); commit(); });
$('stoopReset').addEventListener('click', () => { S.stoop = null; refresh(); });
$('bowIn').addEventListener('input', (e) => { S.bow = +e.target.value; refresh(); });
$('bowReset').addEventListener('click', () => { S.bow = 0; refresh(); });
$('seatIn').addEventListener('input', (e) => { S.seatMode = 'fixed'; S.seatH = +e.target.value; refresh(); });
$('seatReset').addEventListener('click', () => { S.seatMode = 'fixed'; S.seatH = PROPS[propKind()].h; refresh(); });
segBind('langSeg', 'lang', (v) => setLang(v));
/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = LANG;
  for (const el of document.querySelectorAll('[data-en]')) { if (el.dataset.ko == null) el.dataset.ko = el.textContent; if (!el.dataset.dyn) el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.ko; }
  for (const [attr, key] of [['aria-label', 'enAria'], ['placeholder', 'enPh'], ['title', 'enTitle'], ['alt', 'enAlt']]) {
    for (const el of document.querySelectorAll(`[data-${key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}]`)) {
      const ko = 'ko' + key.slice(2);
      if (el.dataset[ko] == null) el.dataset[ko] = el.getAttribute(attr) || '';
      el.setAttribute(attr, LANG === 'en' ? el.dataset[key] : el.dataset[ko]);
    }
  }
  $('btnAI').textContent = L('AI 제안', 'AI ideas');
  document.title = L('Human Scale — 3D 인체 치수·유니버설 디자인 검증 도구', 'Human Scale — 3D body dimensions and universal design checks');
}
for (const b of $('ceilOn').querySelectorAll('button')) b.addEventListener('click', () => { S.ceil = { ...S.ceil, on: b.dataset.v === 'on' }; refresh({ rebuild: S.place === 'wall' }); });
$('ceilOn').querySelector('.roofic').addEventListener('click', () => $('ceilOn').querySelector('button[data-v="on"]').click()); // the roof icon is part of On
$('ceilReset').addEventListener('click', () => { S.ceil = { on: S.ceil.on, std: 'ko', h: 2300, w: 4000, d: 4000, t: 9.5, a: 0 }; refresh({ rebuild: S.place === 'wall' }); }); // back to the Korean apartment, 9.5 mm (a plasterboard)
$('ceilStd').addEventListener('click', (e) => { const b = e.target.closest('[data-std]'); if (!b) return; S.ceil = { ...S.ceil, std: b.dataset.std, h: CEIL_STDS[b.dataset.std][0] }; refresh({ rebuild: S.place === 'wall' }); });
for (const [id, k, lo, hi] of [['ceilH', 'h', 2000, 8000], ['ceilW', 'w', 1000, 12000], ['ceilD', 'd', 1000, 12000], ['ceilT', 't', 4, 400], ['ceilA', 'a', 0, 45]]) { const set = (v) => { if (!(v >= lo && v <= hi)) return; S.ceil = { ...S.ceil, [k]: k === 't' ? Math.round(v * 2) / 2 : Math.round(v) }; refresh({ rebuild: k === 'h' && S.place === 'wall' }); }; $(id).addEventListener('input', (e) => set(+e.target.value)); $(id + 'n').addEventListener('change', (e) => set(+e.target.value)); }
function setColor(hex, fromHist) { // the product's color: from a swatch, the picker, a code, CMYK or the eyedropper
  if (hex && !/^#[0-9a-f]{6}$/i.test(hex)) return;
  const v = hex ? hex.toLowerCase() : null; if (v === S.color) return;
  if (!fromHist) { const H = COL_HIST; H.list = H.list.slice(0, H.i + 1); if (H.list[H.i] !== v) { H.list.push(v); if (H.list.length > 40) H.list.shift(); } H.i = H.list.length - 1; }
  S.color = v; applyTheme(); refresh({ rebuild: true });
}
const colStep = (d) => { const H = COL_HIST, i = clamp(H.i + d, 0, H.list.length - 1); if (i === H.i) return; H.i = i; setColor(H.list[i], true); refresh(); };
$('colPrev').addEventListener('click', () => colStep(-1));
$('colNext').addEventListener('click', () => colStep(1));
$('colSw').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setColor(b.dataset.c || (whiteDef() ? foamHex() : null)); }); // on a white-by-default product the orange swatch means orange
$('colReset').addEventListener('click', () => setColor(null));
const hexIn = (v) => { v = v.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map((c) => c + c).join(''); setColor(v); };
$('colHex').addEventListener('change', (e) => hexIn(e.target.value));
$('colHex2').addEventListener('change', (e) => hexIn(e.target.value));
for (const id of ['colHex', 'colHex2']) { // hold the hex code to copy it
  const el = $(id); let t = 0, x0 = 0, y0 = 0, held = false, retry = false;
  const stop = () => clearTimeout(t);
  el.addEventListener('pointerdown', (e) => { held = retry = false; x0 = e.clientX; y0 = e.clientY; stop(); t = setTimeout(() => { held = true; copyHex(el).then((ok) => { retry = !ok; }); }, 500); });
  el.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) stop(); });
  el.addEventListener('pointerup', () => { stop(); if (retry) { retry = false; copyHex(el); } }); // a browser that only copies inside the gesture itself: copy on letting go
  for (const ev of ['pointercancel', 'pointerleave']) el.addEventListener(ev, stop);
  el.addEventListener('contextmenu', (e) => { if (held) e.preventDefault(); });
}
async function copyHex(el) {
  const v = el.value.trim().toUpperCase();
  let ok = false;
  try { await navigator.clipboard.writeText(v); ok = true; } catch { const s = [el.selectionStart, el.selectionEnd]; el.select(); try { ok = document.execCommand('copy'); } catch {} el.setSelectionRange(...s); }
  if (!ok) return false;
  const tip = document.createElement('div'), r = el.getBoundingClientRect(); tip.className = 'copytip'; tip.textContent = L(`${v} 복사했어요`, `${v} copied`);
  tip.style.left = `${r.left + r.width / 2}px`; tip.style.top = `${r.top - 6}px`; document.body.append(tip); setTimeout(() => tip.remove(), 1400);
  return true;
}
const hex2 = (n) => clamp(Math.round(+n || 0), 0, 255).toString(16).padStart(2, '0');
for (const id of ['colR', 'colG', 'colB']) $(id).addEventListener('input', () => setColor('#' + ['colR', 'colG', 'colB'].map((i) => hex2($(i).value)).join(''))); // RGB under CMYK
for (const id of ['colC', 'colM', 'colY', 'colK']) $(id).addEventListener('input', () => { const [c, m, y, k] = ['colC', 'colM', 'colY', 'colK'].map((i) => clamp(+$(i).value || 0, 0, 100) / 100); setColor('#' + hex2(255 * (1 - c) * (1 - k)) + hex2(255 * (1 - m) * (1 - k)) + hex2(255 * (1 - y) * (1 - k))); });
/* the detailed picker: a saturation-brightness field over the hue, the hue bar, the code and CMYK */
const HSV = { h: 0, s: 0, v: 0 };
const hsv2hex = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return '#' + hex2(f(5) * 255) + hex2(f(3) * 255) + hex2(f(1) * 255); };
function hex2hsv(hex) { const R = parseInt(hex.slice(1, 3), 16) / 255, G = parseInt(hex.slice(3, 5), 16) / 255, B = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(R, G, B), d = mx - Math.min(R, G, B); let h = 0; if (d) h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; return { h: (h * 60 + 360) % 360, s: mx ? d / mx : 0, v: mx }; }
function drawSV() { const cv = $('colSV').querySelector('canvas'), x = cv.getContext('2d'), w = cv.width, h = cv.height; x.fillStyle = hsv2hex(HSV.h, 1, 1); x.fillRect(0, 0, w, h); let g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); const k = $('colSV').querySelector('i'); k.style.left = `${HSV.s * 100}%`; k.style.top = `${(1 - HSV.v) * 100}%`; }
function syncColPop(hex) { if (hsv2hex(HSV.h, HSV.s, HSV.v) !== hex) { const o = hex2hsv(hex); HSV.s = o.s; HSV.v = o.v; if (o.s > 0 && o.v > 0) HSV.h = o.h; } if (document.activeElement !== $('colHue')) $('colHue').value = Math.round(HSV.h); for (const [id, v] of [['colHh', HSV.h], ['colSs', HSV.s * 100], ['colBb', HSV.v * 100]]) if (document.activeElement !== $(id)) $(id).value = Math.round(v) % (id === 'colHh' ? 360 : 101); drawSV(); } // a grey keeps the hue it had
for (const id of ['colHh', 'colSs', 'colBb']) $(id).addEventListener('input', () => { const n = (i, hi) => clamp(+$(i).value || 0, 0, hi); HSV.h = n('colHh', 360) % 360; HSV.s = n('colSs', 100) / 100; HSV.v = n('colBb', 100) / 100; $('colHue').value = Math.round(HSV.h); drawSV(); setColor(hsv2hex(HSV.h, HSV.s, HSV.v)); }); // hue, saturation and brightness as numbers, beside the square
const openColPop = (on) => { $('colPop').hidden = !on; $('colNow').setAttribute('aria-expanded', String(on)); if (on) syncColPop('#' + new THREE.Color(prodCol()).getHexString()); };
$('colNow').addEventListener('click', () => openColPop($('colPop').hidden));
$('colWheel').addEventListener('click', () => openColPop($('colPop').hidden)); // the rainbow after the eyedropper opens the same picker
$('colPopX').addEventListener('click', () => openColPop(false));
document.addEventListener('pointerdown', (e) => { if (!$('colPop').hidden && !e.target.closest('#colPop, #colNow, #colWheel')) openColPop(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('colPop').hidden) openColPop(false); });
{ let drag = false; const at = (e) => { const r = $('colSV').getBoundingClientRect(); HSV.s = clamp((e.clientX - r.left) / r.width, 0, 1); HSV.v = clamp(1 - (e.clientY - r.top) / r.height, 0, 1); drawSV(); setColor(hsv2hex(HSV.h, HSV.s, HSV.v)); };
  $('colSV').addEventListener('pointerdown', (e) => { drag = true; $('colSV').setPointerCapture(e.pointerId); at(e); }); $('colSV').addEventListener('pointermove', (e) => { if (drag) at(e); }); $('colSV').addEventListener('pointerup', () => { drag = false; });
  { const sv = $('colSV'); sv.tabIndex = 0; sv.setAttribute('role', 'slider'); sv.setAttribute('aria-valuemin', '0'); sv.setAttribute('aria-valuemax', '100'); // arrow keys: left/right the saturation, up/down the brightness (Shift: ten at a time)
    sv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); const n = e.shiftKey ? 0.1 : 0.01; HSV.s = clamp(HSV.s + d[0] * n, 0, 1); HSV.v = clamp(HSV.v + d[1] * n, 0, 1); drawSV(); setColor(hsv2hex(HSV.h, HSV.s, HSV.v)); }); } }
$('colHue').addEventListener('input', (e) => { HSV.h = +e.target.value; if (HSV.s === 0) HSV.s = 1; if (HSV.v === 0) HSV.v = 1; drawSV(); setColor(hsv2hex(HSV.h, HSV.s, HSV.v)); });
let picking = false;
const eyeDrop = async () => {
  if (window.EyeDropper) { try { const r = await new window.EyeDropper().open(); setColor(r.sRGBHex.length === 7 ? r.sRGBHex : '#' + new THREE.Color(r.sRGBHex).getHexString()); } catch { /* closed without picking */ } return; } // the browser's own: anywhere on the screen
  picking = !picking; $('colDrop').setAttribute('aria-pressed', String(picking)); $('colPickHint').hidden = !picking; if (picking) openColPop(false); // otherwise: the next tap on the 3D view
};
$('colDrop').addEventListener('click', eyeDrop); $('colDrop2').addEventListener('click', eyeDrop);
stage.addEventListener('pointerdown', (e) => {
  if (!picking) return; e.preventDefault(); e.stopPropagation();
  const cv = renderer.domElement, r = cv.getBoundingClientRect(), px = Math.round((e.clientX - r.left) * (cv.width / r.width)), py = Math.round((r.bottom - e.clientY) * (cv.height / r.height)), gl = renderer.getContext(), out = new Uint8Array(4);
  drawScene(); gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out);
  picking = false; $('colDrop').setAttribute('aria-pressed', 'false'); $('colPickHint').hidden = true;
  const over = (v) => Math.min(255, Math.round(v + 255 * (1 - out[3] / 255))); // a see-through background: as it looks, over the white behind it
  setColor('#' + hex2(over(out[0])) + hex2(over(out[1])) + hex2(over(out[2])));
}, true);
for (const b of $('laySeg').children) b.addEventListener('click', () => { S.lay = b.dataset.v; refresh({ rebuild: true, refit: true }); }); // a sheet, book, frame or screen: stood up or laid down
for (const b of $('imgFitSeg').children) b.addEventListener('click', () => { S.imgFit = b.dataset.v; refresh({ rebuild: true }); }); // the image filling the face, or all of it shown
function setStd(k, keep) { if (!STDS[k]) return; STD = k; if (!keep) { try { localStorage.setItem('hs.std', k); } catch {} } applyStd(); const p = PERSONAS[S.persona]; S.height = p.h; S.bmi = p.bmi; refresh({ refit: true, rebuild: S.source === 'box' && ['powerstrip', 'pstrip2', 'outlet'].includes(S.look) }); } // whose body data: every person takes that average
for (const b of $('stdSeg').children) b.addEventListener('click', () => setStd(b.dataset.std));
function setLang(v) {
  if (v !== 'ko' && v !== 'en') return;
  LANG = v;
  { let picked = null; try { picked = localStorage.getItem('hs.std'); } catch {} if (!STDS[picked]) setStd(v === 'ko' ? 'ko' : 'intl', true); } // not picked yet: it follows the language
  try { localStorage.setItem('hs-lang', v); } catch {}
  applyLang(); buildChips(); scenExBuild(); if (typeof syncExpFmt === 'function') syncExpFmt(); syncFold();
  $('hTicks').dataset.p = '';
  refresh();
}
const setMsg = (id, text) => { const el = $(id); el.textContent = text; el.dataset.dyn = '1'; }; // a status line that stays put when the language changes
segBind('actSeg', 'act', (v) => { S.action = v; refresh(); });
segBind('ctrlOnSeg', 'on', (v) => { S.noCtrl = v === '0'; refresh({ refit: true }); }); // off: no control point, the person simply stands beside it
const setMode = (v) => { if ($('btnMode').disabled || S.mode === v) return; S.mode = v; if (S.source === 'box' && S.look === 'parcel') { S.place = v === 'compare' ? 'floor' : 'hand'; refresh({ rebuild: true, refit: true }); return; } refresh({ refit: true }); }; // a parcel box: carried in use, set on the floor beside the person side by side
$('btnMode').addEventListener('click', () => setMode('use')); $('btnCmp').addEventListener('click', () => setMode('compare'));
for (const b of $('views').querySelectorAll('[data-view]')) b.addEventListener('click', () => { if (!b.disabled) pressView(b.dataset.view); });
function goDims() { $('tb-set').click(); const pn = document.querySelector('.panel'); if (pn) pn.scrollTop = 0; }
for (const t of document.querySelectorAll('[role="tab"][aria-controls]')) { // the panel tabs (the example tabs have their own)
  t.addEventListener('click', () => {
    for (const u of document.querySelectorAll('[role="tab"][aria-controls]')) {
      const on = u === t;
      u.setAttribute('aria-selected', String(on));
      $(u.getAttribute('aria-controls')).hidden = !on;
    }
  });
}
$('btnGuides').addEventListener('click', () => { S.guides = !S.guides; syncGuidesBtn(); });
$('btnPlay').addEventListener('click', () => (anim.played ? rest() : play()));
/* chest-of-drawers units: add one to the left or right (named B, then C, with the picked one's width), pick one to use, remove one */
function addUnit(left, top) {
  const prop = isProp(), r0 = S.row || [{ n: 'A', w: S.w, d: S.d, h: S.h }], m = prop ? Math.max(0, r0.findIndex((u) => u.n === 'A')) : S.pick || 0;
  const r = r0.map((u, i) => (i === m ? { ...u, w: S.w, d: S.d, h: S.h } : u)); // the main one is the product's own size
  if (r.length >= unitMax()) return;
  const from = r[S.pick || 0] || r[m], u = { n: ['A', 'B', 'C', 'D', 'E'].find((n) => !r.some((x) => x.n === n)), w: from.w, d: from.d, h: from.h, ...(prop ? { gap: ROW_GAP } : {}), ...(top ? { top: true } : {}) }; // a copy of the picked one (on top: stacked on the main one)
  S.row = left && !top ? [u, ...r] : [...r, u];
  S.pick = prop ? (left ? 0 : S.row.length - 1) : (S.pick || 0) + (left ? 1 : 0); // a mockup: the new one is picked, to size and space it; a chest: the person stays at theirs
  refresh({ rebuild: true, refit: true });
}
$('unitAddL').addEventListener('click', () => addUnit(true));
$('unitAddT').addEventListener('click', () => addUnit(false, true));
function setSurf(v, key) { if (key === 'wallD' && viewDistOn()) key = 'viewD'; else if (key === 'wallD' && S.place === 'floor') key = 'gapD'; const k = key || (kitSlot() ? 'counter' : S.place), lim = k === 'vanD' ? [80, 400] : k === 'vanGap' ? [100, 900] : k === 'vanSink' ? [500, 1400] : k === 'vanTap' ? [50, 400] : k === 'gapD' ? [0, 3000] : k === 'wallD' || k === 'viewD' ? [200, 3000] : k === 'wallX' ? [-1500, 1500] : k === 'plinthR' ? [0, 200] : k === 'back' ? backLim() : k === 'plinthW' || k === 'plinthD' ? [50, 1500] : (k === 'wall' && winLook() ? [0, 2000] : SURF_LIM[k]) || [400, 1200]; if (!['table', 'desk', 'counter', 'vanity', 'back', 'vanD', 'vanGap', 'vanSink', 'vanTap', 'plinth', 'air', 'wall', 'wallD', 'wallX', 'viewD', 'gapD', 'plinthW', 'plinthD', 'plinthR'].includes(k) || !(v >= lim[0] && v <= lim[1])) return; S.surf = { ...(S.surf || {}), [k === 'wall' && winLook() ? 'sill' : k]: Math.round(v) }; refresh({ rebuild: true, refit: 'soft' }); }
$('surfIn').addEventListener('input', (e) => setSurf(+e.target.value));
for (const [id, k] of [['plForm', 'plinthForm'], ['plMat', 'plinthMat']]) $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; S.surf = { ...(S.surf || {}), [k]: b.dataset.v }; refresh({ rebuild: true }); }); // the plinth: a cube or a cylinder, solid or glass
$('surfReset').addEventListener('click', () => { if (!S.surf) return; const n = { ...S.surf }; if (kitSlot()) for (const k of ['counter', 'kitUp', 'kitPrep', 'kitGap', 'kitSide', 'kitStack']) delete n[k]; delete n[S.place]; delete n.back; if (!$('toeRows').hidden) { delete n.toeH; delete n.toeIn; } if (S.place === 'plinth') { delete n.plinthW; delete n.plinthD; delete n.plinthR; delete n.plinthForm; delete n.plinthMat; } if (S.place === 'wall') { delete n.wallD; delete n.sill; delete n.wallX; } if (S.place === 'vanity') { delete n.vanD; delete n.vanGap; delete n.vanSink; delete n.vanTap; } delete n.viewD; if (S.place === 'floor') delete n.gapD; S.surf = n; refresh({ rebuild: true, refit: true }); }); // the table, desk, counter, plinth or height back to its default
$('surfNum').addEventListener('change', (e) => setSurf(+e.target.value));
for (const [id, k] of [['backD', 'back'], ['plW', 'plinthW'], ['plD', 'plinthD'], ['plR', 'plinthR'], ['wallD', 'wallD'], ['wallX', 'wallX'], ['vanD', 'vanD'], ['vanGap', 'vanGap'], ['vanSink', 'vanSink'], ['vanTap', 'vanTap']]) { $(id).addEventListener('input', (e) => setSurf(+e.target.value, k)); $(id + 'n').addEventListener('change', (e) => setSurf(+e.target.value, k)); }
/* detail sizes: a slider or a number sets one part; a button picks a material or armrests on/off */
$('detReset').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const lamp = ['lamp', 'lampS'].includes(detKind()); { const rk = {}; for (const k of R_KEYS) if (S.det && S.det[k] != null) rk[k] = S.det[k]; S.det = rk; } if (lamp && S.base) S.h = S.base.h; detApply(); S.preset = S.preset || null; refresh({ rebuild: true, refit: true }); }); // every detail back to its default (a cap's brim, a lamp's parts…)
function setDet(k, v) { const sp = detSpec().find((x) => x.k === k); if (!sp) return; if (sp.col) { v = String(v).trim(); if (!v.startsWith('#')) v = '#' + v; if (!/^#[0-9a-f]{6}$/i.test(v)) return; v = v.toLowerCase(); } else if (!sp.opts) v = clamp(Math.round(+v / sp.step) * sp.step, sp.min, sp.max); else v = sp.opts.find((o) => String(o[0]) === String(v))[0]; if (lampDet(k, v)) { refresh({ rebuild: true, refit: 'soft' }); return; } S.det = { ...(S.det || {}), [k]: v }; if (sp.onPick) { sp.onPick(v); refresh({ rebuild: true, refit: 'soft' }); return; } if (sp.apply) { detApply(); refresh({ rebuild: true, refit: 'soft' }); } else refresh({ rebuild: true }); }
for (const id of ['detRows', 'rRows', 'matRows']) $(id).addEventListener('input', (e) => { const el = e.target; if (el.dataset.det && (el.type === 'color' || el.classList.contains('dethex'))) { setDet(el.dataset.det, el.value); return; } if (el.dataset.det && el.value !== '' && (el.type === 'range' || !isNaN(+el.value))) { if (el.type === 'number' && (+el.value < +el.min || +el.value > +el.max)) return; setDet(el.dataset.det, el.value); } });
for (const id of ['detRows', 'rRows', 'matRows']) $(id).addEventListener('change', (e) => { const el = e.target; if (el.type === 'number' && el.dataset.det) setDet(el.dataset.det, el.value); });
for (const id of ['detRows', 'formRows', 'matRows', 'petRows', 'viewRows']) $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) setDet(b.parentElement.dataset.det, b.dataset.v); });
$('unitAddR').addEventListener('click', () => addUnit(false));
$('unitDel').addEventListener('click', () => {
  const r = S.row; if (!r || r.length < 2 || r[S.pick].n === 'A') return;
  const gone = r[S.pick].n; S.row = r.filter((_, i) => i !== S.pick);
  const rest = S.row.filter((u) => u.n !== 'A').sort((a, b) => a.n < b.n ? -1 : 1), nx = rest.filter((u) => u.n < gone).pop() || rest[0]; // the next one that can go too (C gone: B), so a second tap removes it; A only when it is alone
  S.pick = nx ? S.row.indexOf(nx) : S.row.findIndex((u) => u.n === 'A'); Object.assign(S, { w: S.row[S.pick].w, d: S.row[S.pick].d, h: S.row[S.pick].h });
  if (S.row.length === 1) S.row = null, S.pick = 0;
  refresh({ rebuild: true, refit: true });
});
$('unitSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-unit]'); if (!b || !S.row) return;
  const i = +b.dataset.unit; if (i === S.pick) return;
  if (isProp() || S.row[i].top) { S.pick = i; syncUI(); return; } // mockups: only which one W, D, H and the gap set; A stays the main one
  S.row = S.row.map((u, j) => (j === S.pick ? { ...u, w: S.w, d: S.d, h: S.h } : u)); S.pick = i; Object.assign(S, { w: S.row[i].w, d: S.row[i].d, h: S.row[i].h });
  refresh({ rebuild: true, refit: true });
});
function setGap(v) { const su = sizeUnit(); if (!su || !(v >= 0 && v <= 3000)) return; S.row = S.row.map((u, i) => (i === S.pick ? { ...u, gap: Math.round(v) } : u)); refresh({ rebuild: true, refit: 'soft' }); } // the picked mockup's gap to its neighbour toward A
$('gapIn').addEventListener('input', (e) => setGap(+e.target.value));
$('gapNum').addEventListener('change', (e) => setGap(+e.target.value));
$('btnGhost').addEventListener('click', () => { S.pv = { on: 'ghost', ghost: 'off', off: 'on' }[personVis()]; syncUI(); }); // person shown, see-through, hidden, in turn

/* ---------- your own model ---------- */
const loaderOf = async (n) => new (await import(`three/addons/loaders/${n}.js`))[n](); // fetched only when a model file is opened
const BOX_KEYS = ['preset', 'pkey', 'name', 'shape', 'style', 'look', 'noHand', 'noCtrl', 'parts', 'pbase', 'cup', 'w', 'd', 'h', 'base', 'screen', 'lift', 'ringSize', 'place', 'face', 'ctrl', 'action', 'posture'];
let boxSaved = null;
function prepareModel() {
  const inner = new THREE.Group();
  const obj = modelRaw.clone(true);
  inner.add(obj);
  obj.rotation.set(S.zup ? -Math.PI / 2 : 0, 0, 0);
  obj.scale.setScalar(S.unit);
  inner.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(obj);
  const size = bb.getSize(new V3());
  obj.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -bb.max.z); // bottom on the surface, front face at z = 0
  modelInner = inner;
  S.model = { w: size.x * 1000, d: size.z * 1000, h: size.y * 1000 };
}
function guessUnit(obj) {
  obj.updateMatrixWorld(true);
  const s = new THREE.Box3().setFromObject(obj).getSize(new V3());
  const m = Math.max(s.x, s.y, s.z);
  return m > 40 ? 0.001 : m > 4 ? 0.01 : 1;
}
/* a file that would not open: a few facts about it (never the file) go to the owner's log, to find which files break */
const IMPORT_LOG_API = /\.vercel\.app$/.test(location.hostname) ? '/api/importlog' : 'https://human-scale.vercel.app/api/importlog';
function logImportErr(f, ext, err, buf) {
  try {
    const head = buf ? [...new Uint8Array(buf.slice(0, 16))].map((x) => x.toString(16).padStart(2, '0')).join(' ') : '';
    fetch(IMPORT_LOG_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ name: f.name, size: f.size, ext, err: String((err && (err.message || err)) || err).slice(0, 300), head, ua: navigator.userAgent, lang: LANG }) }).catch(() => {});
  } catch {}
}
$('fileIn').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const ext = f.name.split('.').pop().toLowerCase();
  setMsg('fileStatus', L(`${f.name} 불러오는 중…`, `Loading ${f.name}…`));
  let buf = null;
  try {
    buf = await f.arrayBuffer();
    let obj;
    if (ext === 'glb') obj = (await (await loaderOf('GLTFLoader')).parseAsync(buf, '')).scene;
    else if (ext === 'gltf') obj = (await (await loaderOf('GLTFLoader')).parseAsync(new TextDecoder().decode(buf), '')).scene;
    else if (ext === 'obj') obj = (await loaderOf('OBJLoader')).parse(new TextDecoder().decode(buf));
    else if (ext === 'stl') { const geo = (await loaderOf('STLLoader')).parse(buf); geo.computeVertexNormals(); obj = new THREE.Mesh(geo, mats.foam); }
    else throw new Error('format');
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      if (ext === 'obj') o.material = mats.foam;
    });
    { const sz = new THREE.Box3().setFromObject(obj).getSize(new V3()); if (!(sz.x + sz.y + sz.z > 0) || !isFinite(sz.x + sz.y + sz.z)) throw new Error('empty or broken geometry'); } // read, but nothing to show
    modelRaw = obj;
    S.unit = guessUnit(obj);
    $('unitSel').value = String(S.unit);
    S.zup = false; $('zupIn').checked = false;
    prepareModel();
    if (S.source === 'box') boxSaved = Object.fromEntries(BOX_KEYS.map((k) => [k, S[k]])); // so 박스 목업으로 brings back what was there
    Object.assign(S, { source: 'model', scale: 1, preset: null, pkey: null, name: f.name.replace(/\.[^.]+$/, '').slice(0, 20), ctrl: Math.round(S.model.h * 0.6), shape: 'box', style: null, look: null, noHand: false, screen: false, lift: 0 });
    if (S.place === 'head' || (S.place === 'hand' && S.model.h > 300)) S.place = S.model.h > 300 ? 'table' : 'hand';
    refresh({ rebuild: true, refit: true });
    const P = dims();
    setMsg('fileStatus', L(`${f.name} · ${mmi(P.W)} × ${mmi(P.D)} × ${mmi(P.H)} mm로 읽었어요. 크기가 이상하면 단위를 바꿔 보세요.`, `${f.name} read as ${mmi(P.W)} × ${mmi(P.D)} × ${mmi(P.H)} mm. If the size looks wrong, change the unit.`));
  } catch (err) {
    logImportErr(f, ext, err, buf);
    setMsg('fileStatus', ext === 'gltf'
      ? L('이 GLTF는 외부 파일을 참조해서 열 수 없어요. GLB 한 파일로 내보내 주세요.', "This GLTF refers to outside files, so it can't open. Export a single GLB instead.")
      : L('파일을 읽지 못했어요. GLB, OBJ, STL 파일인지 확인해 주세요.', "Couldn't read the file. Check that it's GLB, OBJ or STL."));
  }
  e.target.value = '';
});
$('unitSel').addEventListener('change', (e) => { if (!modelRaw) return; S.unit = +e.target.value; prepareModel(); S.ctrl = Math.round(S.model.h * 0.6); S.ctrlWant = null; refresh({ rebuild: true, refit: true }); });
$('zupIn').addEventListener('change', (e) => { if (!modelRaw) return; S.zup = e.target.checked; prepareModel(); S.ctrl = Math.round(S.model.h * 0.6); S.ctrlWant = null; refresh({ rebuild: true, refit: true }); });
$('backToBox').addEventListener('click', () => {
  S.source = 'box'; S.scale = 1;
  if (boxSaved) { Object.assign(S, boxSaved); boxSaved = null; anim.lift = S.lift; }
  else if (!S.preset) { S.pkey = 'box'; S.name = L('박스 목업', 'Box mockup'); } else S.pkey = S.preset;
  refresh({ rebuild: true, refit: true });
});

/* ---------- AI (asks Claude on the viewer's account) ---------- */
let sample = null, aiBusy = false;
function hideAI() { sample = null; $('aiForm').hidden = true; $('btnAI').hidden = true; }
function aiErr(e) {
  const c = e && e.code;
  if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) { hideAI(); return L('AI 사용이 허용되지 않아 AI 기능을 껐어요.', "AI isn't allowed here, so the AI features are off."); }
  if (c === 'cancelled') return '';
  if (c === 'rate_limited') return L('요청이 많아요. 잠시 뒤에 다시 눌러 주세요.', 'Too many requests. Try again in a moment.');
  if (c === 'session_expired') return L('다시 로그인한 뒤 눌러 주세요.', 'Sign in again, then retry.');
  if (c === 'invalid_json') return L('답을 읽지 못했어요. 한 번 더 눌러 주세요.', "Couldn't read the answer. Try once more.");
  if (c === 'refused') return L('이 설명으로는 답할 수 없대요. 다르게 설명해 주세요.', "It couldn't answer that. Describe it differently.");
  return L('연결이 끊겼어요. 다시 눌러 주세요.', 'The connection dropped. Try again.');
}
let aiCtl = null, aiImg = null, aiDeepOk = false;
function setAiBusy(b) {
  aiBusy = b; $('btnAI').disabled = b;
  const m = $('aiMake'); m.dataset.ko = b ? '멈추기' : '만들기'; m.dataset.en = b ? 'Stop' : 'Make'; m.textContent = L(m.dataset.ko, m.dataset.en); // while it works, the button stops it
}
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : d; };
const numf = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? clamp(n, lo, hi) : d; };
function describePrompt(desc, spec, photo) {
  return [
    '너는 산업디자인 목업 도우미야. 아래 제품을 단순한 도형 몇 개로 나눠 실제 크기의 목업을 만든다.',
    `제품: "${desc.slice(0, 200)}"`,
    `치수·스펙(사용자가 붙여넣음): ${spec ? `"${spec.slice(0, 1500)}" — 여기 적힌 숫자(전체 높이·지름·폭 등)는 그대로 따라.` : '없음'}`,
    photo ? '첨부 사진: 이 제품 사진이야. 부품 구성, 형태, 비율을 사진에서 읽어. 치수는 붙여넣은 스펙 > 네가 확실히 아는 공개 치수 > 사진 비율로 추정 순서로 정해.' : '',
    '너는 웹 검색을 할 수 없어. 이 모델의 치수를 확실히 알 때만 known=true. 모르면 비슷한 제품군 기준으로 추정하고, 추정을 확인된 값처럼 말하지 마.',
    '가구(테이블·책상·식탁·싱크대·서랍장·옷장 / 의자·스툴·소파)면 kind를 "desk"(h는 상판 높이) 또는 "chair"(h는 좌면 높이)로, style을 desk|standing|dining|coffee|bar|sink|drawer 또는 chair|pstool|office|stool|armchair|beanbag 중에서 고르고, w·d·h만 주고 parts는 빈 배열.',
    '그 외에는 kind "object"와 parts 2~8개: 실루엣을 정하는 큰 덩어리만 (예: 스탠드 조명은 받침 원판·기둥·갓). 버튼·로고 같은 작은 디테일은 빼.',
    '도형 shape: box(각진 상자), rbox(모서리 둥근 상자, r=모서리 반경 mm), cyl(원기둥·원판, w=d가 지름), cone(원뿔·원뿔대, t=윗지름÷아랫지름 0~1, 램프 갓은 보통 0.6~0.9), ellip(구·납작한 구·타원체), dome(반구, 바닥 평평).',
    '좌표 mm: y=부품 밑면 높이(제품 바닥이 0), x=좌우 중심(오른쪽 +), z=앞뒤 중심(앞 +). 부품끼리 닿거나 살짝 겹치게 쌓아서 공중에 뜨지 않게.',
    '예(일반 테이블 조명): [{"name":"받침","shape":"cyl","w":140,"d":140,"h":12,"x":0,"y":0,"z":0,"metal":true},{"name":"기둥","shape":"cyl","w":14,"d":14,"h":150,"x":0,"y":12,"z":0,"metal":true},{"name":"갓","shape":"cone","t":0.7,"w":260,"d":260,"h":180,"x":0,"y":150,"z":0,"metal":false}]',
    'metal: 크롬·스틸·알루미늄처럼 금속으로 보이는 부분이면 true.',
    'place: 손에 들고 쓰면 hand, 책상 위 데스크용이면 desk, 식탁·테이블 위면 table, 주방 조리대면 counter, 바닥에 두면 floor.',
    'ctrl: 제품 밑면에서 주로 누르거나 만지는 곳까지 높이(mm). face: 버튼이 윗면이면 top, 아니면 front. 물·음료를 컵에 받는 제품이면 action "dispense", 아니면 "press".',
    'basis: 붙여넣은 스펙을 따랐으면 "spec", 확실히 아는 공개 치수면 "known", 사진 비율로 잡았으면 "photo", 그 외 추정이면 "estimate".',
    `name과 note, 부품 name은 ${LANG === 'en' ? '영어(English)' : '한국어'}로. note는 크기를 정한 근거 한 문장(40자 이내).`,
    '답은 JSON 하나만: {"name":"짧은 이름","kind":"object|desk|chair","style":"가구일 때만","known":true,"basis":"spec|known|photo|estimate","place":"floor|table|desk|counter|hand","face":"front|top","ctrl":mm,"action":"press|dispense","w":mm,"d":mm,"h":mm,"parts":[{"name":"부품","shape":"box|rbox|cyl|cone|ellip|dome","w":mm,"d":mm,"h":mm,"x":mm,"y":mm,"z":mm,"t":0~1,"r":mm,"metal":false}],"note":"..."}',
  ].filter(Boolean).join('\n');
}
/* parts as given (mm, front +z): tidied, set round the middle, the front at z 0, standing on y 0; the box round them is the product's size */
function normParts(list) {
  const ps = (Array.isArray(list) ? list : []).slice(0, 8).map((p) => p && typeof p === 'object' && {
    n: String(p.name || p.n || '').slice(0, 14), s: PART_SHAPES.includes(p.shape || p.s) ? (p.shape || p.s) : 'box',
    w: numf(p.w, 1, 3000, 0), d: numf(p.d ?? p.w, 1, 3000, 0), h: numf(p.h, 0.5, 3000, 0),
    x: numf(p.x, -3000, 3000, 0), y: numf(p.y, -3000, 3000, 0), z: numf(p.z, -3000, 3000, 0),
    t: numf(p.t, 0, 1, 0), r: numf(p.r, 0, 200, 8), m: p.metal === true || p.m === true,
  }).filter((p) => p && p.w > 0 && p.d > 0 && p.h > 0);
  if (!ps.length) return null;
  const x0 = Math.min(...ps.map((p) => p.x - p.w / 2)), x1 = Math.max(...ps.map((p) => p.x + p.w / 2));
  const z0 = Math.min(...ps.map((p) => p.z - p.d / 2)), z1 = Math.max(...ps.map((p) => p.z + p.d / 2));
  const y0 = Math.min(...ps.map((p) => p.y)), y1 = Math.max(...ps.map((p) => p.y + p.h)), cx = (x0 + x1) / 2;
  for (const p of ps) { p.x -= cx; p.y -= y0; p.z -= z1; }
  return { parts: ps, base: { w: x1 - x0, d: z1 - z0, h: y1 - y0 } };
}
/* the parts at the size shown now (the overall size may have been stretched since), front at z 0 */
function scaledParts() {
  const pb = S.pbase, sx = S.w / pb.w, sy = S.h / pb.h, sz = S.d / pb.d;
  return S.parts.map((p) => ({ ...p, w: p.w * sx, d: p.d * sz, h: p.h * sy, x: p.x * sx, y: p.y * sy, z: p.z * sz }));
}
function setParts(ps) {
  const n = normParts(ps.map((p) => ({ ...p, z: p.z + 0 }))); // already front at 0; normParts keeps that
  if (!n) return;
  S.parts = n.parts; S.pbase = n.base; S.w = Math.max(1, Math.round(n.base.w)); S.d = Math.max(1, Math.round(n.base.d)); S.h = Math.max(1, Math.round(n.base.h));
  S.ctrl = Math.min(S.ctrl, S.h); S.preset = null;
  refresh({ rebuild: true });
}
const ROUND_PARTS = ['cyl', 'cone', 'ellip', 'dome'];
function editPart(i, k, v) {
  if (!(v > 0)) return;
  const ps = scaledParts(), p = ps[i]; if (!p) return;
  if (k === 'h') { const mid = p.y + p.h / 2, dh = v - p.h; for (const q of ps) if (q !== p && q.y >= mid) q.y += dh; } // what sits on it (starting above its middle, even where they overlap) rises with it
  if (k === 'w' && ROUND_PARTS.includes(p.s) && Math.abs(p.w - p.d) < 0.5) p.d = v; // a round part stays round
  if (k === 'd' && ROUND_PARTS.includes(p.s) && Math.abs(p.w - p.d) < 0.5) p.w = v;
  p[k] = v;
  setParts(ps.map((q) => ({ name: q.n, shape: q.s, w: q.w, d: q.d, h: q.h, x: q.x, y: q.y, z: q.z, t: q.t, r: q.r, metal: q.m })));
}
let partsKey = null;
function syncParts() {
  const on = S.source === 'box' && S.shape === 'parts' && !!S.parts && !!S.pbase;
  $('partsField').hidden = !on;
  if (!on) { partsKey = null; return; }
  const ps = scaledParts();
  if (partsKey !== S.parts || $('partRows').dataset.lang !== LANG) {
    partsKey = S.parts; $('partRows').dataset.lang = LANG;
    const hd = document.createElement('div'); hd.className = 'prow hd';
    hd.append(...[L('부품', 'Part'), 'W', 'D', 'H', L('재질', 'Finish')].map((t) => { const e = document.createElement('span'); e.textContent = t; return e; }));
    $('partRows').replaceChildren(hd, ...ps.map((p, i) => {
      const row = document.createElement('div'); row.className = 'prow';
      const n = document.createElement('span'); n.className = 'pn'; n.textContent = p.n || `${L('부품', 'Part')} ${i + 1}`; n.title = n.textContent;
      const ins = ['w', 'd', 'h'].map((k) => { const el = document.createElement('input'); el.type = 'number'; el.inputMode = 'decimal'; el.min = 1; el.max = 3000; el.step = 1; el.dataset.part = i; el.dataset.k = k; el.setAttribute('aria-label', `${n.textContent} ${k.toUpperCase()}`); return el; });
      const m = document.createElement('button'); m.type = 'button'; m.className = 'pm'; m.dataset.part = i; m.textContent = L('금속', 'Metal'); m.setAttribute('aria-pressed', String(!!p.m));
      row.append(n, ...ins, m);
      return row;
    }));
  }
  for (const el of $('partRows').querySelectorAll('input[data-part]')) if (document.activeElement !== el) el.value = Math.round(ps[+el.dataset.part][el.dataset.k]);
}
/* your image for the sheet or the screen: made at most 2048 px, kept for this visit */
$('imgIn').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0], slot = imgSlot(); e.target.value = '';
  if (!f || !slot) return;
  try {
    const bmp = await createImageBitmap(f), k = Math.min(1, 2048 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    setUserImg(slot, { tex, w: c.width, h: c.height });
    refresh({ rebuild: true });
  } catch { setMsg('imgHint', L('이 이미지는 읽지 못했어요. JPG나 PNG로 넣어 주세요.', "Couldn't read that image. Try a JPG or PNG.")); }
});
$('matImgIn').addEventListener('change', async (e) => { // a picture of a material (a fabric, a stone): made at most 1024 px, repeated over the product
  const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const bmp = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; setMatImg(tex, f.name); refresh({ rebuild: true });
  } catch { setMsg('imgHint', L('이 이미지는 읽지 못했어요. JPG나 PNG로 넣어 주세요.', "Couldn't read that image. Try a JPG or PNG.")); }
});
$('matImgDel').addEventListener('click', () => { setMatImg(null); refresh({ rebuild: true }); });
$('imgDel').addEventListener('click', () => { const slot = imgSlot(); if (!slot) return; setUserImg(slot, null); refresh({ rebuild: true }); });
$('partRows').addEventListener('change', (e) => { const el = e.target; if (el.dataset && el.dataset.part != null && el.dataset.k) editPart(+el.dataset.part, el.dataset.k, +el.value); });
$('partRows').addEventListener('click', (e) => { const b = e.target.closest('.pm'); if (!b) return; const i = +b.dataset.part; S.parts = S.parts.map((p, j) => (j === i ? { ...p, m: !p.m } : p)); S.preset = null; refresh({ rebuild: true }); });

/* made by you: kept in this browser (it can come back empty) */
const MINE_KEY = 'human-scale-mine-v1';
let MINE = (() => { try { const v = JSON.parse(localStorage.getItem(MINE_KEY) || '[]'); return Array.isArray(v) ? v.slice(0, 12) : []; } catch { return []; } })();
function saveMine() { try { localStorage.setItem(MINE_KEY, JSON.stringify(MINE)); } catch {} }
const MINE_FIELDS = ['name', 'shape', 'style', 'parts', 'pbase', 'w', 'd', 'h', 'place', 'face', 'ctrl', 'action', 'cup'];
function rememberMade() { const it = { id: Date.now().toString(36), ...Object.fromEntries(MINE_FIELDS.map((k) => [k, S[k]])) }; MINE = [it, ...MINE].slice(0, 12); S.mineId = it.id; saveMine(); buildMine(); }
function applyMine(it) {
  Object.assign(S, { source: 'box', preset: null, pkey: null, scale: 1, look: null, lift: 0, screen: false, noHand: false, noCtrl: false, det: {}, row: null, pick: 0, posture: 'stand', ...Object.fromEntries(MINE_FIELDS.map((k) => [k, it[k] ?? null])) });
  S.base = { w: S.w, d: S.d, h: S.h }; S.mineId = it.id;
  if (S.place === 'desk') deskSeat();
  if (isFurniture()) { S.place = 'floor'; S.posture = S.shape === 'desk' && !['sink', 'drawer', 'standing', 'wardrobe'].includes(S.style) ? 'sit' : 'stand'; S.seatMode = 'fixed'; S.seatH = PROPS[propKind()].h; }
  refresh({ rebuild: true, refit: true });
}
function buildMine() {
  $('mineField').hidden = !MINE.length;
  $('mineChips').replaceChildren(...MINE.map((it) => {
    const w = document.createElement('span'), b = document.createElement('button'), x = document.createElement('button');
    w.className = 'mine'; b.type = 'button'; b.className = 'chip'; b.dataset.mine = it.id; b.textContent = it.name;
    x.type = 'button'; x.className = 'chip-x'; x.textContent = '×'; x.setAttribute('aria-label', L(`${it.name} 지우기`, `Remove ${it.name}`));
    b.addEventListener('click', () => applyMine(it));
    x.addEventListener('click', () => { MINE = MINE.filter((m) => m.id !== it.id); saveMine(); buildMine(); });
    w.append(b, x); return w;
  }));
  syncMine();
}
function syncMine() { for (const b of $('mineChips').querySelectorAll('[data-mine]')) b.setAttribute('aria-pressed', String(S.source === 'box' && !S.pkey && b.dataset.mine === S.mineId)); }
buildMine();

/* the photo, made small enough to send */
async function shrinkImage(file) {
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => r(b), 'image/jpeg', 0.85));
  } catch { return file.size < 4e6 ? file : null; }
}
$('aiPhoto').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  aiImg = await shrinkImage(f);
  if (!aiImg) { setMsg('aiStatus', L('이 사진은 읽지 못했어요. JPG나 PNG로 넣어 주세요.', "Couldn't read that photo. Try a JPG or PNG.")); return; }
  const t = $('aiThumb'); if (t.src) URL.revokeObjectURL(t.src); t.src = URL.createObjectURL(aiImg); t.hidden = false; $('aiPhotoDel').hidden = false;
});
$('aiPhotoDel').addEventListener('click', () => { aiImg = null; const t = $('aiThumb'); if (t.src) URL.revokeObjectURL(t.src); t.removeAttribute('src'); t.hidden = true; $('aiPhotoDel').hidden = true; });
$('aiDeep').addEventListener('change', () => { if (!$('aiDeep').checked) $('aiConfirm').hidden = true; });
$('aiGo').addEventListener('click', () => { aiDeepOk = true; $('aiConfirm').hidden = true; askFirst(); }); // asked once a visit
$('aiCancel').addEventListener('click', () => { $('aiConfirm').hidden = true; });
$('aiForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (aiBusy) { if (aiCtl) aiCtl.abort(); return; }
  if ($('aiDeep').checked && !aiDeepOk) { $('aiConfirm').hidden = false; return; }
  askFirst();
});
/* before modelling, AI lists what it can't tell from the words or the photo (2–4 choices each); your picks go along with the request */
let aiAnswers = null;
const askKey = () => [$('aiDesc').value.trim(), $('aiSpec').value.trim(), aiImg ? aiImg.length : 0].join('|');
let askedFor = '';
function askPrompt(desc, spec, photo) {
  return [`A product will be modelled as a few simple solids from this ${photo ? 'photo and ' : ''}description, for checking its size against a person.`,
    `Product: ${desc}`, spec ? `Notes: ${spec}` : '',
    'List at most 4 things about its VISIBLE SHAPE that you genuinely cannot tell and that would change the model (for example: is the top flat or domed, is there a handle and where, how many legs, is the base wider than the top, where the buttons are). Skip anything already clear.',
    `Write each question and its 2 to 4 short options in ${LANG === 'ko' ? 'Korean' : 'English'}.`,
    'Reply with JSON only: {"questions":[{"q":"...","options":["...","..."]}]}. If nothing is unclear, reply {"questions":[]}.'].filter(Boolean).join('\n');
}
async function askFirst() {
  const desc = $('aiDesc').value.trim(), spec = $('aiSpec').value.trim();
  if ((!desc && !spec && !aiImg) || !sample || aiBusy) return makeAI();
  if (askedFor === askKey() && aiAnswers !== null) return makeAI(aiAnswers);
  setAiBusy(true); aiCtl = new AbortController();
  setMsg('aiStatus', L('AI가 헷갈리는 부분을 먼저 확인하는 중이에요…', 'AI is checking what it is unsure about…'));
  let qs = [];
  try {
    const opts = { modelTier: 'default', signal: aiCtl.signal }; if (aiImg) opts.images = [aiImg];
    const r = await sample.json(askPrompt(desc || L('사진 속 제품', 'the product in the photo'), spec, !!aiImg), opts);
    qs = (r && Array.isArray(r.questions) ? r.questions : []).filter((x) => x && x.q && Array.isArray(x.options) && x.options.length >= 2).slice(0, 4).map((x) => ({ q: String(x.q).slice(0, 80), options: x.options.slice(0, 4).map((o) => String(o).slice(0, 40)) }));
  } catch (err) { setAiBusy(false); if (err && (err.name === 'AbortError' || err.code === 'cancelled')) { setMsg('aiStatus', L('멈췄어요.', 'Stopped.')); return; } return makeAI(); }
  setAiBusy(false);
  askedFor = askKey();
  if (!qs.length) { aiAnswers = ''; return makeAI(''); }
  const box = $('aiQs'); box.replaceChildren();
  qs.forEach((x, i) => {
    const d = document.createElement('div'); d.className = 'ai-q'; d.dataset.q = x.q;
    const t = document.createElement('div'); t.className = 'q'; t.textContent = `${i + 1}. ${x.q}`; d.appendChild(t);
    const c = document.createElement('div'); c.className = 'chips';
    for (const o of [...x.options, L('모르겠어요', "Don't know")]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = o; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { for (const z of c.children) z.setAttribute('aria-pressed', String(z === b)); }); c.appendChild(b); }
    d.appendChild(c); box.appendChild(d);
  });
  $('aiAsk').hidden = false;
  setMsg('aiStatus', L('확인할 게 있어요. 위에서 골라 주세요.', 'A few things to check above.'));
}
$('aiAskGo').addEventListener('click', () => {
  const dk = L('모르겠어요', "Don't know"), lines = [];
  for (const d of $('aiQs').children) { const b = d.querySelector('[aria-pressed="true"]'); if (b && b.textContent !== dk) lines.push(`${d.dataset.q} → ${b.textContent}`); }
  aiAnswers = lines.join('\n'); $('aiAsk').hidden = true; makeAI(aiAnswers);
});
$('aiAskSkip').addEventListener('click', () => { aiAnswers = ''; $('aiAsk').hidden = true; makeAI(''); });
const BASIS = { spec: ['붙여넣은 치수 기준', 'from the sizes you pasted'], known: ['AI가 아는 공개 치수 · 검색은 안 함', 'published sizes AI knows · no web search'], photo: ['사진 비율로 추정', 'proportions read from the photo'], estimate: ['AI 추정 · 검색 안 함 — 치수를 붙여넣으면 정확해져요', 'AI estimate, no web search — paste sizes to pin it down'] };
async function makeAI(answers = '') {
  const desc = $('aiDesc').value.trim(), spec = [$('aiSpec').value.trim(), answers ? `${L('사용자가 확인한 모양', 'Confirmed by the user')}:\n${answers}` : ''].filter(Boolean).join('\n'), deep = $('aiDeep').checked;
  if ((!desc && !spec && !aiImg) || !sample || aiBusy) { if (!desc && !spec && !aiImg) setMsg('aiStatus', L('제품 이름이나 설명을 적어 주세요.', 'Type a product name or a description.')); return; }
  setAiBusy(true); aiCtl = new AbortController();
  setMsg('aiStatus', deep ? L('AI가 정밀하게 부품을 나누는 중이에요… 1~2분 걸릴 수 있어요', 'AI is working it out in detail… this can take a minute or two') : L('AI가 부품과 크기를 잡는 중이에요…', 'AI is working out the parts and size…'));
  try {
    const opts = { modelTier: deep ? 'complex' : 'default', signal: aiCtl.signal };
    if (aiImg) opts.images = [aiImg];
    const r = await sample.json(describePrompt(desc || L('사진 속 제품', 'the product in the photo'), spec, !!aiImg), opts);
    if (!r || typeof r !== 'object') throw { code: 'invalid_json' };
    const kindR = ['desk', 'chair'].includes(r.kind) ? r.kind : ['desk', 'chair'].includes(r.shape) ? r.shape : 'object';
    const face = r.face === 'top' ? 'top' : 'front', name = String(r.name || desc || L('내 제품', 'My product')).slice(0, 20);
    const common = { source: 'box', preset: null, pkey: null, scale: 1, look: null, lift: 0, name, posture: 'stand', face, action: r.action === 'dispense' ? 'dispense' : 'press', cup: r.action === 'dispense', noHand: false, noCtrl: false, screen: false, det: {}, row: null, pick: 0 };
    if (kindR !== 'object') { // furniture: its own builder
      const styles = kindR === 'desk' ? ['desk', 'standing', 'dining', 'coffee', 'bar', 'sink', 'drawer', 'wardrobe'] : ['chair', 'pstool', 'office', 'stool', 'armchair', 'beanbag'];
      Object.assign(S, common, { shape: kindR, style: styles.includes(r.style) ? r.style : styles[0], parts: null, pbase: null, w: num(r.w, 5, 3000, 1200), d: num(r.d, 3, 3000, 600), h: num(r.h, 3, 3000, 720), place: 'floor' });
      S.posture = kindR === 'desk' && !['sink', 'drawer', 'standing', 'wardrobe'].includes(S.style) ? 'sit' : 'stand'; S.seatMode = 'fixed'; S.seatH = PROPS[propKind()].h;
    } else {
      let n = normParts(r.parts);
      if (!n) n = normParts([{ name, shape: 'rbox', w: num(r.w, 5, 3000, 200), d: num(r.d, 3, 3000, 200), h: num(r.h, 3, 3000, 300), x: 0, y: 0, z: 0 }]); // no parts came back: one rounded block
      Object.assign(S, common, { shape: 'parts', style: null, parts: n.parts, pbase: n.base, w: Math.max(1, Math.round(n.base.w)), d: Math.max(1, Math.round(n.base.d)), h: Math.max(1, Math.round(n.base.h)), place: PLACES.includes(r.place) ? r.place : 'desk' });
      if (S.place === 'desk') deskSeat();
    }
    S.ctrl = num(r.ctrl, 0, S.h, Math.round(S.h * 0.6)); S.ctrlWant = null;
    S.base = { w: S.w, d: S.d, h: S.h };
    rememberMade();
    refresh({ rebuild: true, refit: true });
    const basis = BASIS[r.basis] || BASIS[r.known === true ? 'known' : 'estimate'];
    setMsg('aiStatus', `AI: ${L(...basis)}${r.note ? ` · ${String(r.note).slice(0, 60)}` : ''}`);
  } catch (err) {
    setMsg('aiStatus', (err && (err.name === 'AbortError' || err.code === 'cancelled')) ? L('멈췄어요.', 'Stopped.') : aiErr(err) || L('멈췄어요.', 'Stopped.'));
  } finally { aiCtl = null; setAiBusy(false); }
}
function reviewPrompt() {
  const A = S.A, E = S.E, P = dims(), p = PERSONAS[S.persona];
  return [
    '너는 인간공학을 잘 아는 산업디자인 선배야. 아래 사람이 아래 제품을 쓰는 상황을 보고, 크기·높이·위치를 어떻게 바꾸면 더 편해질지 제안해.',
    `사람: ${p.label}, 키 ${fmtH(S.height)}cm, 몸무게 ${Math.round(weightKg())}kg${A.seated ? (A.chair === 'wheel' ? ', 휠체어에 앉은 자세' : `, ${A.chair === 'prop' ? PROPS[A.prop].ko : '제품'}에 앉은 자세(좌면 ${mmi(A.seatTop)}mm)`) : ''}`,
    `인체 치수(키 비례 추정): 눈높이 ${mmi(E.land.eyeY)}mm, 어깨 ${mmi(E.land.shY)}mm, 팔꿈치 ${mmi(E.land.elY)}mm, 손 길이 ${mmi(A.hand)}mm, 한 뼘 ${mmi(A.span)}mm`,
    `제품: ${prodName()}${furn() ? ` (가구: ${furn()})` : ''}, ${({ cyl: '원통', sphere: '구', cup: '컵', ring: '반지', desk: '상판 가구', chair: '앉는 가구', laptop: '노트북', headphone: '헤드폰(머리에 착용)', earbud: '이어폰(귀에 착용)', cone: '원뿔', parts: `부품 조립 목업(${(S.parts || []).map((p) => p.n).join('·')})` })[S.shape] || '박스'}, 폭 ${mmi(P.W)} × 깊이 ${mmi(P.D)} × 높이 ${mmi(P.H)} mm`,
    S.place === 'head' ? '착용: 머리·귀에 씀' : `놓는 곳: ${placeLabel(S.place)}${S.place === 'hand' ? '에 들고 사용' : ` (윗면 높이 ${mmi(SURF[S.place])}mm)`}`,
    carried() || isFurniture() ? '' : `조작부: ${S.face === 'top' ? '윗면' : `앞면, 제품 밑면에서 ${mmi(ctrlM())}mm`}, 동작: ${cupOnTray() ? '받침에 둔 컵에 받기' : cupInHand() ? '컵을 들고 받기' : '누르기'}`,
    `배치: ${carried() ? (S.place === 'hand' ? '손에 들고 봄' : '머리에 쓰고 있음') : atDesk() ? (S.mode === 'use' ? '컴퓨터 책상에 앉아 모니터 오른쪽에 놓인 제품에 손을 뻗음' : '컴퓨터 책상에 앉아 타이핑 중, 제품은 24인치 모니터 오른쪽에 놓여 있음') : S.mode === 'use' ? (A.seated ? '제품 앞에 앉아서 사용' : '제품 앞에 서서 사용') : '제품 옆에 나란히 서 있음'}`,
    `자동 확인 결과: ${E.checks.map((c) => `${c.k}: ${c.v}`).join(' / ')}`,
    '규칙: 최대 3개, 효과 큰 것부터. 숫자는 mm 단위 실제 값. 바꿀 값이 없으면 change는 null.',
    `title과 why는 ${LANG === 'en' ? '영어(English)' : '한국어'}로.`,
    '답은 JSON 하나만: {"suggestions":[{"title":"30자 이내 제안","why":"60자 이내 근거","change":{"field":"w|d|h|ctrl|place|face","value":숫자 또는 문자열(place면 floor|table|desk|counter|hand)}}]}',
  ].filter(Boolean).join('\n');
}
function toAiItem(s, i, n) {
  if (!s || typeof s !== 'object') return null;
  const ch = s.change;
  let apply = null;
  if (ch && typeof ch === 'object') {
    const f = ch.field, v = ch.value;
    if (['w', 'd', 'h', 'ctrl'].includes(f) && Number.isFinite(Number(v)) && Number(v) > 0) apply = () => setDimEffective(f, Number(v));
    else if (f === 'place' && PLACES.includes(v)) apply = () => { S.place = v; if (v === 'desk') deskSeat(); };
    else if (f === 'face' && ['front', 'top'].includes(v)) apply = () => { S.face = v; };
  }
  const text = [s.title, s.why].filter(Boolean).map((x) => String(x).slice(0, 90)).join('. ');
  if (!text) return null;
  return { key: `ai-${Date.now()}-${i}`, level: 'info', src: `AI ${L('제안', 'idea')} ${i + 1}/${n}`, text, apply, label: L('적용', 'Apply'), refit: ch && (ch.field === 'place') };
}
$('btnAI').addEventListener('click', async () => {
  if (!sample || aiBusy) return;
  setAiBusy(true);
  $('btnAI').textContent = L('검토 중…', 'Reviewing…');
  try {
    const r = await sample.json(reviewPrompt());
    const list = Array.isArray(r && r.suggestions) ? r.suggestions.slice(0, 3) : [];
    aiQueue = list.map((s, i) => toAiItem(s, i, list.length)).filter(Boolean);
    if (!aiQueue.length) aiQueue = [{ key: `ai-ok-${Date.now()}`, level: 'good', src: L('AI 제안', 'AI idea'), text: L('지금 크기와 높이로 괜찮다고 봤어요.', 'It found the current size and height fine.') }];
  } catch (err) {
    const m = aiErr(err);
    aiQueue = m ? [{ key: `ai-err-${Date.now()}`, level: 'info', src: L('AI 제안', 'AI idea'), text: m }] : [];
  } finally {
    setAiBusy(false);
    $('btnAI').textContent = L('AI 제안', 'AI ideas');
    if (aiQueue.length && tipsOff) setTipsOff(false); else updateToast(); // asked for: shown even with the tips tucked away
  }
});
(async () => {
  try { sample = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('sample') : null; } catch { sample = null; }
  if (sample) { $('aiForm').hidden = false; $('btnAI').hidden = false; try { const lim = await sample.limits(); if (lim && lim.images) $('aiPhotoRow').hidden = false; } catch {} } // a photo only where it can be sent
})();

/* ---------- size sliders ---------- */
function setDimRaw(key, v) {
  const su = sizeUnit();
  if (su) { const o = roundBase() && (key === 'w' || key === 'd') ? { w: v, d: v } : { [key]: v }; S.row = S.row.map((u, i) => (i === S.pick ? { ...u, ...o } : u)); return; } // a mockup beside the main one: its own size
  if (key === 'h' && FURN_H[furn()]) v = clamp(v, ...FURN_H[furn()]);
  if (key === 'h' && S.source === 'box' && S.look === 'cushion') v = Math.max(10, v); // a compact no thinner than 10 mm
  if (key === 'h' && S.ceil.on && S.source === 'box' && S.look === 'pendant') S.ceil = { ...S.ceil, h: clamp(Math.round(v), 2000, 8000) }; // a pendant's H is the ceiling: moving one moves the other // a desk or table no lower or higher than one can be
  if (S.source === 'box' && S.look === 'bed') { const b = bedLay(), d = { ...(S.det || {}) }; // a bed's size is its mattress and frame: W, D and H set those, so the bed follows
    if (key === 'w') { d.bsize = 'C'; d.bmw = clamp(Math.round(v - (2 * b.fr + b.dl + b.dr) * 1000), 700, 2400); }
    else if (key === 'd') d.bml = clamp(Math.round(v - (2 * b.fr + b.ht) * 1000), 1600, 2400);
    else if (b.head) d.hh = clamp(Math.round(v), 600, 1500); else if (b.mat) d.mt = clamp(Math.round(v - (b.bed ? 150 : 0)), 100, 400); else d.fh = clamp(Math.round(v - b.mt * 1000 - (b.bed ? 150 : 0)), 50, 500);
    S.det = d; S.preset = null; detApply(); return; }
  S[key] = v;
  if (roundBase() && (key === 'w' || key === 'd')) { S.w = v; S.d = v; }
  if (key === 'h' && S.shape !== 'ring') { if (S.ctrlWant == null) S.ctrlWant = S.ctrl; S.ctrl = Math.min(S.ctrlWant, v); } // a lower product pulls its control down with it; taller again, the control goes back up to where it was
  S.preset = null;
}
for (const [id, key] of [['rW', 'w'], ['rD', 'd'], ['rH', 'h']]) $(id).addEventListener('input', (e) => { setDimRaw(key, dimRound(+e.target.value)); refresh({ rebuild: true }); });
$('dimReset').addEventListener('click', () => { if (!S.base) return; rReset(); if (sizeUnit()) { S.row = S.row.map((u, i) => (i === S.pick ? { ...u, w: S.base.w, d: roundBase() ? S.base.w : S.base.d, h: S.base.h } : u)); refresh({ rebuild: true }); return; } Object.assign(S, S.base); if (roundBase()) S.d = S.w; S.ctrl = Math.min(S.ctrlWant ?? S.ctrl, S.h); S.ctrlWant = null; refresh({ rebuild: true }); });

/* ---------- lens, posture, history, resets, 1-person look ---------- */
{ // the lens: each press steps on through 16 · 24 · 35 · 50 · 85 · 200 and round again; its icon goes back to the default
  const STOPS = LENSES, d = $('lensDial'), cur = () => (S.view === 'first' ? S.lensFP : S.lens);
  const set = (v) => { if (S.view === 'first') S.lensFP = v; else S.lens = v; syncLens(); perspCam.fov = lensFov(v); perspCam.updateProjectionMatrix(); };
  d.addEventListener('click', () => { if (d.disabled) return; const i = STOPS.indexOf(cur()); set(STOPS[(i < 0 ? 1 : i + 1) % STOPS.length]); });
  $('lensDef').addEventListener('click', () => { if (!d.disabled) set(S.view === 'first' ? 24 : 35); });
}
$('zoomIn').addEventListener('click', () => { camMoved = true; zoomView(0.8); });
$('zoomOut').addEventListener('click', () => { camMoved = true; zoomView(1.25); });
$('viewReset').addEventListener('click', () => { camMoved = false; refresh({ refit: true }); }); // only the view back to its start (turning, zoom, panning): every setting stays
canvas.addEventListener('wheel', (e) => { if (S.view !== 'first') return; e.preventDefault(); zoomView(e.deltaY > 0 ? 1.08 : 1 / 1.08); }, { passive: false });
segBind('postureSeg', 'posture', (v) => { S.posture = v; refresh({ refit: true }); });
segBind('reachSeg', 'reach', (v) => { S.reachOn = v === 'on'; refresh(); });
$('cmpSpread').addEventListener('input', (e) => { S.cmpSpread = +e.target.value; $('cmpSpreadOut').textContent = `${S.cmpSpread}%`; cmpTick(); eyeLinesBuild(); });
$('cmpSpread').addEventListener('change', () => commit());
$('cmpChips').addEventListener('click', (e) => { const b = e.target.closest('[data-cmp]'); if (!b) return; const k = b.dataset.cmp, cur = (S.cmps || []).filter((x) => x !== S.persona); S.cmps = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k].slice(-4); refresh(); commit(); }); // people to compare with, several at once, each toggled on and off
$('personReset').addEventListener('click', resetPerson);
$('hReset').addEventListener('click', () => { S.height = PERSONAS[S.persona].h; refresh(); });
$('wReset').addEventListener('click', () => { S.bmi = PERSONAS[S.persona].bmi; refresh(); });
$('sReset').addEventListener('click', () => { S.scale = 1; refresh({ rebuild: true }); });
$('cReset').addEventListener('click', () => { if (topCtrl()) { S.ctrlTop = null; refresh({ rebuild: true }); return; } S.ctrl = ctrlDefault(); S.ctrlWant = null; refresh(); });

const HKEYS = ['surf', 'gOp', 'gFr', 'ovText', 'ovAvg', 'ovOff', 'ovBy', 'ovHide', 'det', 'row', 'pick', 'cmp', 'cmps', 'cmpSpread', 'propOff', 'cmpPrev', 'persona', 'height', 'bmi', 'stoop', 'step', 'bow', 'posture', 'source', 'preset', 'pkey', 'name', 'shape', 'style', 'look', 'noHand', 'noCtrl', 'parts', 'pbase', 'cup', 'w', 'd', 'h', 'scale', 'place', 'face', 'ctrl', 'action', 'mode', 'base', 'screen', 'seatMode', 'seatH', 'lift', 'ringSize', 'rr'];
const hist = { list: [], i: -1, timer: 0 };
const snap = () => Object.fromEntries(HKEYS.map((k) => [k, S[k]]));
function commit() {
  clearTimeout(hist.timer); hist.timer = 0;
  const s = snap(), cur = hist.list[hist.i];
  if (cur && HKEYS.every((k) => cur[k] === s[k])) return;
  hist.list = hist.list.slice(0, hist.i + 1);
  hist.list.push(s);
  if (hist.list.length > 80) hist.list.shift();
  hist.i = hist.list.length - 1;
  syncHist();
}
function scheduleCommit() { clearTimeout(hist.timer); hist.timer = setTimeout(commit, 450); } // a slider drag becomes one step
function syncHist() { $('undoBtn').disabled = hist.i <= 0; $('redoBtn').disabled = hist.i >= hist.list.length - 1; }
function go(step) {
  if (hist.timer) commit();
  const j = hist.i + step;
  if (j < 0 || j >= hist.list.length) return;
  const prev = snap();
  hist.i = j;
  Object.assign(S, hist.list[j]);
  if (S.source === 'model' && !S.model) S.source = 'box';
  anim.lift = S.lift;
  refresh({ rebuild: true, refit: ['persona', 'place', 'mode', 'posture', 'shape', 'style'].some((k) => prev[k] !== S[k]) });
  clearTimeout(hist.timer); hist.timer = 0;
  syncHist();
}
$('undoBtn').addEventListener('click', () => go(-1));
$('redoBtn').addEventListener('click', () => go(1));
/* the arrow keys turn the view a step: round the product (left, right) and over or under it (up, down); from the eyes, the gaze */
document.addEventListener('keydown', (e) => {
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], el = document.activeElement;
  if (!dir || e.metaKey || e.ctrlKey || e.altKey || (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable))) return;
  e.preventDefault(); const st = deg(15);
  if (S.view === 'first') { fpLook.yaw -= dir[0] * st; fpLook.pitch = clamp(fpLook.pitch + dir[1] * st, -1.4, 1.4); return; }
  if (isOrtho() && S.view !== 'bird') return; // the flat views stay square on; the isometric turns as the 3rd-person view does
  const C = isOrtho() ? controlsO : controlsP, cm = C.object, t = C.target, v = cm.position.clone().sub(t), sp = new THREE.Spherical().setFromVector3(v);
  sp.theta -= dir[0] * st; sp.phi = clamp(sp.phi - dir[1] * st, Math.max(0.05, C.minPolarAngle), Math.min(Math.PI - 0.05, C.maxPolarAngle)); sp.makeSafe();
  cm.position.copy(t).add(new V3().setFromSpherical(sp)); C.update(); camMoved = true; // the person's own angle: kept when a setting changes, as after a drag
});
document.addEventListener('keydown', (e) => {
  const el = document.activeElement, typing = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== 'range' && el.type !== 'checkbox';
  if (!(e.metaKey || e.ctrlKey) || typing) return;
  const k = e.key.toLowerCase();
  if (k === 'z') { e.preventDefault(); go(e.shiftKey ? 1 : -1); }
  else if (k === 'y') { e.preventDefault(); go(1); }
});

/* the ruler */
function setMeasure(on) {
  meas.on = on; meas.a = meas.b = null; meas.pts = [];
  if (on && !isTrueScale()) setView('front');
  stage.classList.toggle('measuring', on);
  $('btnMeasure').setAttribute('aria-pressed', String(on));
  controlsO.enabled = isOrtho() && !on;
  drawMeasure(); syncLens();
}
$('btnMeasure').addEventListener('click', () => setMeasure(!meas.on));
{ // 1:1: measured once, then on and off
  const open = () => { const w = Math.round(Math.min(320, (stage.clientWidth || 600) - 120)); $('calibBar').style.width = `${w}px`; document.querySelector('.calib-say').style.width = `${w}px`; $('calibBar').dataset.px = w; $('calibMm').value = ''; $('calib').hidden = false; setTimeout(() => $('calibMm').focus(), 30); };
  const close = () => { $('calib').hidden = true; };
  $('btn11').addEventListener('click', () => { if (ONE.on) setOne(false); else if (ONE.ppmm > 0) setOne(true); else open(); }); // the first time, the screen is matched first
  $('btn11Set').addEventListener('click', open); // the gear: match the screen again
  $('calibNo').addEventListener('click', close);
  const ok = () => { const mm = +$('calibMm').value, px = +$('calibBar').dataset.px; if (!(mm >= 10 && mm <= 2000) || !(px > 0)) { $('calibMm').focus(); return; } ONE.ppmm = px / mm; try { localStorage.setItem('hs.ppmm', String(ONE.ppmm)); } catch {} $('calibMm').blur(); window.scrollTo(0, 0); close(); setOne(true); }; // the keyboard and any zoom it brought put away
  $('calibOk').addEventListener('click', ok);
  $('calibMm').addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); else if (e.key === 'Escape') close(); });
  controlsO.addEventListener('change', () => { if (ONE.on && ONE.zoom && Math.abs(orthoCam.zoom - ONE.zoom) > 1e-4) { ONE.on = false; syncOne(); } }); // the wheel zoomed it
}
const worldAt = (e) => { const r = canvas.getBoundingClientRect(); return new V3(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, 0).unproject(orthoCam); };
canvas.addEventListener('pointerdown', (e) => {
  if (!meas.on || !isTrueScale()) return;
  meas.down = { x: e.clientX, y: e.clientY, p: worldAt(e), id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  const d = meas.down;
  if (!d || d.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) { meas.a = d.p; meas.b = worldAt(e); meas.pts = []; drawMeasure(); }
});
canvas.addEventListener('pointerup', (e) => {
  const d = meas.down;
  if (!d || d.id !== e.pointerId) return;
  meas.down = null;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 4) { meas.a = meas.b = null; meas.pts = meas.pts.length >= 2 ? [d.p] : [...meas.pts, d.p]; } // clicks: a distance
  drawMeasure();
});
$('measureUnit').addEventListener('click', () => { meas.unit = meas.unit === 'cm' ? 'mm' : 'cm'; drawMeasure(); });
$('measureApply').addEventListener('click', () => { // the dragged box becomes the mockup's size (in this view's two directions)
  const b = meas.box;
  if (!b || S.source !== 'box') return;
  for (const [k, f] of [['x', 'w'], ['z', 'd'], ['y', 'h']]) if (b[k] != null) setDimRaw(f, Math.max(1, Math.round((b[k] * 1000) / S.scale)));
  refresh({ rebuild: true });
});

/* 1-person view: drag to look around */
canvas.addEventListener('pointerdown', (e) => {
  if (S.view !== 'first') return;
  fpLook.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  const d = fpLook.drag;
  if (!d || d.id !== e.pointerId) return;
  const k = deg(perspCam.fov) / (stage.clientHeight || 1);
  fpLook.yaw += (e.clientX - d.x) * k;
  fpLook.pitch += (e.clientY - d.y) * k;
  d.x = e.clientX; d.y = e.clientY;
});
const endLook = (e) => { if (fpLook.drag && fpLook.drag.id === e.pointerId) fpLook.drag = null; };
canvas.addEventListener('pointerup', endLook);
canvas.addEventListener('pointercancel', endLook);
canvas.addEventListener('dblclick', resetView);

/* ---------- start ---------- */
function resize() {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
  renderer.setSize(w, h, false);
  perspCam.aspect = w / h; perspCam.updateProjectionMatrix();
  const half = orthoCam.top;
  orthoCam.left = -half * (w / h); orthoCam.right = half * (w / h); orthoCam.updateProjectionMatrix();
}
let stageW = 0; new ResizeObserver(() => { resize(); const w = stage.clientWidth, turned = Math.abs(w - stageW) > 40; stageW = w; if (S.E && (!camMoved || turned)) fitView(); }).observe(stage); // a phone's address bar coming and going changes only the height: the person's own zoom stays
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(applyTheme);
applyTheme();
applyLang();
resize();
if (!/[?&]pv\b/.test(location.search)) { const p = PERSONAS.wheel; Object.assign(S, { persona: 'wheel', height: p.h, bmi: p.bmi }); VIEW0 = { k: 'microwave', a: -1.75 }; applyPreset('microwave'); } // a first visit: a wheelchair user at a microwave on the worktop (the list's preview page sets its own)
refresh({ rebuild: true });
commit();
setView('third');
renderer.setAnimationLoop(tick);
document.addEventListener('keydown', (e) => { const el = e.target; if (!e.shiftKey || !(el instanceof HTMLInputElement) || el.type !== 'number' || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); const st = +el.step || 1, v = (+el.value || 0) + (e.key === 'ArrowUp' ? 10 : -10) * st, lo = el.min !== '' ? +el.min : -Infinity, hi = el.max !== '' ? +el.max : Infinity; el.value = String(+clamp(v, lo, hi).toFixed(4)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, true); // Shift + up/down: ten steps at a time

{ // phones: the view small over the settings; a tap fills the screen with it, the bar under it brings the settings back
  const app = document.querySelector('.app');
  $('stageTap').addEventListener('click', () => app.classList.add('full'));
  $('stageBack').addEventListener('click', () => app.classList.remove('full'));
}
/* iPhone and iPad: no pinching or double-tapping the page itself bigger (the 3D view keeps its own zoom) */
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => { if (e.target && e.target.closest && e.target.closest('#c, .ckpic, .colpop .sv')) e.preventDefault(); }, { passive: false }); // a pinch on the 3D view zooms the view; anywhere else it zooms the page (WCAG 1.4.4)
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && !e.target.closest('canvas')) e.preventDefault(); }, { passive: false });

{ const wm = document.querySelector('.wm'); wm.addEventListener('click', () => location.reload()); wm.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.reload(); }); } // the wordmark: back to the start, as a fresh visit

/* the bottom bar: one row while it fits, else the check line above the tips and buttons (measured, whatever the text's length) */
{ const hud = document.querySelector('.hud'), tip = $('btnTip'), v = hud && hud.querySelector('.verdict'), a = hud && hud.querySelector('.hud-acts'), tx = $('hudText');
  const fit = () => { if (!hud || window.innerWidth <= 520 || !hud.offsetWidth) return; hud.classList.remove('stack'); const t = tip.getBoundingClientRect(), lh = parseFloat(getComputedStyle(tx).lineHeight) || 18;
    if (v.getBoundingClientRect().top >= t.bottom - 2 || a.getBoundingClientRect().top >= t.bottom - 2 || tx.getBoundingClientRect().height > lh * 1.5) hud.classList.add('stack'); };
  let lw = 0; if (hud) { new ResizeObserver(() => { if (hud.clientWidth !== lw) { lw = hud.clientWidth; fit(); } }).observe(hud); new MutationObserver(fit).observe(v, { childList: true, characterData: true, subtree: true }); fit(); setTimeout(fit, 600); } }

{ // the welcome card: on every visit until "don't show this again" is ticked
  const W = $('welcome'), KEY = 'hs-welcome-off';
  let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch {}
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const close = () => { if (W.hidden) return; if ($('welcomeOff').checked) { try { localStorage.setItem(KEY, '1'); } catch {} } W.hidden = true; document.removeEventListener('keydown', esc, true); const at = document.activeElement; if (!at || at === document.body || W.contains(at)) $('brandTitle').focus({ preventScroll: true }); };
  $('welcomeGo').addEventListener('click', close);
  $('welcomeX').addEventListener('click', close);
  W.addEventListener('click', (e) => { if (e.target === W) close(); });
  if (!off) { W.hidden = false; document.addEventListener('keydown', esc, true); requestAnimationFrame(() => $('welcomeGo').focus({ preventScroll: true })); }
}

const VISITS = { d: null, t: null };
function showVisits() { const el = document.querySelector('#board .bvis'); if (!el) return; if (VISITS.t == null) { el.hidden = true; return; } const f = (n) => Number(n || 0).toLocaleString('en-US'); el.innerHTML = `${L('오늘', 'Today')} <b>${f(VISITS.d)}</b><i aria-hidden="true">/</i>${L('전체', 'Total')} <b>${f(VISITS.t)}</b>`; el.hidden = false; }
{ // visitors, today / all time: a free counter (no sign-up); each browser counts once a day, on the live site only
  const NS = 'https://abacus.jasoncameron.dev', SPACE = 'human-scale-site';
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ''); // the day in Korea
  let seen = ''; try { seen = localStorage.getItem('hs-visit-day') || ''; } catch {}
  const live = /(^|\.)human-scale\.vercel\.app$|\.github\.io$/.test(location.hostname), hit = live && seen !== day;
  const one = (k) => fetch(`${NS}/${hit ? 'hit' : 'get'}/${SPACE}/${k}`, { cache: 'no-store' }).then((r) => r.json()).then((j) => (Number.isFinite(j.value) ? j.value : 0)).catch(() => null);
  Promise.all([one('d' + day), one('total')]).then(([d, t]) => {
    if (t == null) return; // the counter is down: show nothing
    if (hit) { try { localStorage.setItem('hs-visit-day', day); } catch {} }
    VISITS.d = d || 0; VISITS.t = t; showVisits(); // shown in the guestbook, beside Post
  });
}

/* the kitchen round the product: where in it, and its sizes */
$('kitSeg').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (!b || b.disabled) return; const v = b.dataset.v, n = { ...(S.surf || {}) };
  if (v) n.kit = v; else delete n.kit; S.surf = n;
  const pl = v ? kitPlace(v) : null, pb = pl && $('placeSeg').querySelector(`[data-place="${pl}"]`);
  if (pb && S.place !== pl) pb.click(); else refresh({ refit: true }); });
for (const k of ['toeH', 'toeIn']) { const set = (v) => { const r = $(k); if (!Number.isFinite(v)) return; S.surf = { ...(S.surf || {}), [k]: Math.round(clamp(v, +r.min, +r.max)) }; refresh({ rebuild: true, refit: 'soft' }); }; // the counter's toe kick (걸레받이)
  $(k).addEventListener('input', (e) => set(+e.target.value)); $(k + 'n').addEventListener('change', (e) => set(+e.target.value)); }
for (const k of ['kitUp', 'kitPrep', 'kitGap', 'kitSide']) { const set = (v) => { const r = $(k), lo = +r.min, hi = +r.max; if (!(v >= lo && v <= hi)) return; S.surf = { ...(S.surf || {}), [k]: Math.round(v) }; refresh({ refit: 'soft' }); };
  $(k).addEventListener('input', (e) => set(+e.target.value)); $(k + 'n').addEventListener('change', (e) => set(+e.target.value)); }
$('kitStack').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (!b) return; S.surf = { ...(S.surf || {}), kitStack: b.dataset.v }; refresh({ refit: 'soft' }); });
/* other products' sizes outlined over this one */
$('ovIn').addEventListener('input', (e) => { S.ovText = e.target.value.slice(0, 3000); refresh(); });
$('cmpBtn').addEventListener('click', () => { S.cmp = !S.cmp; if (S.cmp) cmpPlace(); else if (S.cmpPrev) { S.place = S.cmpPrev; S.cmpPrev = null; } refresh({ rebuild: true, refit: true }); commit(); }); // the family's sizes side by side, or back to the one
$('ovHide').addEventListener('click', () => { S.ovHide = !S.ovHide; refresh({ refit: 'soft' }); commit(); }); // the whole thing off (the list kept) or back on
$('ovEx').addEventListener('click', () => { const ex = ovEx(); if (!ex) return; const cur = (S.ovText || '').trim(), have = new Set(cur.split(/\n/).map((x) => x.trim())), add = L(ex[0], ex[1]).split(/\n/).filter((x) => !have.has(x)); if (!add.length) return; S.ovText = (cur ? cur + '\n' : '') + add.join('\n'); refresh({ refit: 'soft' }); }); // the example once: pressed again it adds nothing
$('ovClr').addEventListener('click', () => { S.ovText = ''; S.ovOff = []; refresh(); });
$('ovAll').addEventListener('click', () => { const l = ovList(); S.ovOff = l.some(ovIsOn) ? l.map(ovKey) : []; S.ovAvg = !!l.length && !S.ovOff.length; refresh(); commit(); }); // every outline off (the average too), or all back on
$('ovLeg').addEventListener('click', (e) => { const b = e.target.closest('[data-ov]'); if (!b) return; if (b.dataset.ov === 'avg') S.ovAvg = S.ovAvg === false; else { const u = ovList()[+b.dataset.ov]; if (!u) return; const k = ovKey(u), off = new Set(S.ovOff || []); if (off.has(k)) off.delete(k); else off.add(k); S.ovOff = [...off]; } refresh(); commit(); }); // one outline on or off
$('ovAvg').addEventListener('change', (e) => { S.ovAvg = e.target.checked; refresh(); });
/* fold a section of the person or dimensions pane by its title (the orange dash turns to +); fold or unfold them all; kept between visits */
const FOLD = (() => { try { const f = new Set(JSON.parse(localStorage.getItem('hs-fold') || '[]')); if (!localStorage.getItem('hs-foldov')) { f.add('ovBox'); localStorage.setItem('hs-foldov', '1'); localStorage.setItem('hs-fold', JSON.stringify([...f])); } return f; /* 'outline other sizes' starts folded */ } catch { return new Set(); } })();
const foldKey = (f) => f.id || f.closest('section').id + ':' + [...f.parentElement.children].filter((x) => x.classList.contains('field')).indexOf(f);
const foldTitle = (f) => { const t = f.firstElementChild; return t && t.matches('.label, .lab, .lrow') ? t : null; };
const foldSecs = ['tab-person', 'tab-set'].map((id) => $(id));
const foldFields = (sec) => [...sec.querySelectorAll(':scope > .field')].filter(foldTitle);
if ($('pCats')) { new MutationObserver(() => requestAnimationFrame(fitCats)).observe($('pCats'), { childList: true, subtree: true, characterData: true }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitCats()); }
function syncFold() {
  for (const sec of foldSecs) { let any = false, all = true;
    for (const f of foldFields(sec)) { const t = foldTitle(f), on = FOLD.has(foldKey(f)); t.classList.add('ftl'); let k = t.querySelector(':scope > .ftlk'); if (!t.querySelector('button:not(.ftlk),input,select,a[href],[tabindex]:not(.ftlk)')) { t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-expanded', String(!on)); if (k) k.remove(); } else { t.removeAttribute('tabindex'); t.removeAttribute('role'); t.removeAttribute('aria-expanded'); if (!k) { k = document.createElement('button'); k.type = 'button'; k.className = 'ftlk'; t.prepend(k); } const nm = (t.querySelector('.lab, span, b') || t).textContent.trim().slice(0, 30); k.textContent = (on ? L('펼치기', 'Expand') : L('접기', 'Collapse')) + ' · ' + nm; k.setAttribute('aria-expanded', String(!on)); } /* a title that holds its own controls gets a small fold button of its own, seen when it has the keyboard focus */ f.classList.toggle('fold', on); if (!f.hidden) { any = any || on; all = all && on; } }
    const b = sec.querySelector('.foldall'), shut = all && foldFields(sec).some((f) => !f.hidden); b.setAttribute('aria-pressed', String(shut)); const t = shut ? L('전체 펼치기', 'Expand all') : L('전체 접기', 'Collapse all'); b.innerHTML = `<span class="gtl">${t}</span><svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="${shut ? 'M7.5 9L12 4.5 16.5 9M7.5 15l4.5 4.5 4.5-4.5' : 'M7.5 4.5L12 9l4.5-4.5M7.5 19.5L12 15l4.5 4.5'}"/></svg>`; b.setAttribute('aria-label', t); b.title = t; } // the words and chevrons of the product picker's collapse-all
  try { localStorage.setItem('hs-fold', JSON.stringify([...FOLD])); } catch {}
}
for (const sec of foldSecs) {
  sec.addEventListener('click', (e) => {
    const fa = e.target.closest('.foldall'); if (fa) { const fs = foldFields(sec), shut = fa.getAttribute('aria-pressed') === 'true'; for (const f of fs) FOLD[shut ? 'delete' : 'add'](foldKey(f)); syncFold(); return; }
    const kb = e.target.closest('.ftlk'); if (kb) { const k = foldKey(kb.parentElement.parentElement); FOLD.has(k) ? FOLD.delete(k) : FOLD.add(k); syncFold(); kb.focus(); return; }
    const t = e.target.closest('.ftl'); if (!t || t.parentElement.parentElement !== sec) return;
    if (e.target.closest('button, input, select, textarea, a, .seg, output, [role="group"]')) return; // the title's own controls still work
    e.preventDefault(); const k = foldKey(t.parentElement); FOLD.has(k) ? FOLD.delete(k) : FOLD.add(k); syncFold();
  });
  sec.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ftl')) { e.preventDefault(); e.target.click(); } });
}
syncFold();

/* VR: the scene at 1:1 in a headset (WebXR). You stand where the person stands, facing the way they face, your eyes at your own height;
   the person's body is hidden while you are in it. Without a headset browser the button says so */
renderer.xr.enabled = true;
const VR = { sess: null, dy: 0, view: 0, need: false, pads: new Map(), label: null, labelT: 0 };
/* whose eyes you look through: the person on the page, then a tall man, a wheelchair user, a child; or your own height */
const VR_VIEWS = [
  { ko: '지금 사람', en: 'This person' },
  { ko: '190cm 남성', en: '190 cm man', p: 'adultM', h: 190 },
  { ko: '휠체어 사용자', en: 'Wheelchair user', p: 'wheel' },
  { ko: '어린이', en: 'Child', p: 'child' },
  { ko: '내 키 그대로', en: 'My own height', me: true },
];
function vrView(i) { // switch whose eyes: the person changes on the page too, so what they can reach and see is theirs
  VR.view = (i + VR_VIEWS.length) % VR_VIEWS.length; const v = VR_VIEWS[VR.view];
  if (v.p) { setPersona(v.p); if (v.h) { S.height = v.h; refresh({ refit: false }); } }
  VR.need = true; vrSay();
}
function vrProducts() { // the product list in order, each family's sizes in turn
  const out = []; for (const b of document.querySelectorAll('#presetChips .chip')) { if (b.dataset.family && FAMILIES[b.dataset.family]) FAMILIES[b.dataset.family].sizes.forEach((z) => out.push(z[0])); else if (b.dataset.preset) out.push(b.dataset.preset); }
  return out;
}
function vrProduct(step) { const L0 = vrProducts(); if (!L0.length) return; const i = L0.indexOf(S.preset); applyPreset(L0[(i + step + L0.length) % L0.length]); VR.need = true; vrSay(); }
function vrSay() { // a card floating before the eyes for a moment: the product, whose eyes, the controls
  const v = VR_VIEWS[VR.view], c = document.createElement('canvas'); c.width = 1024; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.94)'; g.beginPath(); g.roundRect(0, 0, 1024, 300, 28); g.fill();
  g.fillStyle = '#1d1e20'; g.font = '700 58px Pretendard, Inter, sans-serif'; g.fillText((S.name || '').slice(0, 26), 44, 82);
  g.fillStyle = '#e8562a'; g.font = '600 46px Pretendard, Inter, sans-serif'; g.fillText(L('시점 · ', 'Eyes · ') + L(v.ko, v.en), 44, 150);
  g.fillStyle = '#6b6e72'; g.font = '400 34px Pretendard, Inter, sans-serif'; g.font = '400 30px Pretendard, Inter, sans-serif'; g.fillText(L('컨트롤러 · 스틱 ◀ ▶ 제품   A / X 다음 시점   B / Y 이전 시점', 'Controller · stick ◀ ▶ product   A / X next eyes   B / Y back'), 44, 226); g.fillText(L('손 · 오른손 집기 다음 제품   왼손 집기 다음 시점', 'Hands · right pinch next product   left pinch next eyes'), 44, 270);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (!VR.label) { VR.label = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 300 / 1024), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })); VR.label.renderOrder = 999; }
  if (VR.label.material.map) VR.label.material.map.dispose(); VR.label.material.map = t; VR.label.material.needsUpdate = true;
  VR.labelT = performance.now() + 3200; VR.labelPut = true;
}
function vrPlace() { // stand where the person stands, facing their way, the eyes at their eye height (or your own)
  const xc = renderer.xr.getCamera(), real = xc.position.y - VR.dy; if (!(real > 0.3) && !VR_VIEWS[VR.view].me) return false; // the headset not tracking yet
  human.updateMatrixWorld(true); const p = human.getWorldPosition(new V3()), q = human.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI)); // the person faces +z of their own frame; a headset looks down −z
  const eye = S.pose && S.pose.P ? human.localToWorld(S.pose.P.eye.clone()).y : real;
  VR.dy = VR_VIEWS[VR.view].me ? 0 : eye - real;
  renderer.xr.setReferenceSpace(VR.base.getOffsetReferenceSpace(new XRRigidTransform({ x: p.x, y: VR.dy, z: p.z }, { x: q.x, y: q.y, z: q.z, w: q.w }).inverse));
  return true;
}
function vrFrame() { // each frame in the headset: the controllers, the place, the card
  if (VR.need && vrPlace()) VR.need = false;
  for (const src of (VR.sess && VR.sess.inputSources) || []) { const gp = src.gamepad; if (!gp) continue; const was = VR.pads.get(src) || {}, now = { x: gp.axes.length > 2 ? gp.axes[2] : gp.axes[0] || 0, a: !!(gp.buttons[4] && gp.buttons[4].pressed), b: !!(gp.buttons[5] && gp.buttons[5].pressed) };
    if (now.x > 0.7 && !(was.x > 0.7)) vrProduct(1); if (now.x < -0.7 && !(was.x < -0.7)) vrProduct(-1);
    if (now.a && !was.a) vrView(VR.view + 1); if (now.b && !was.b) vrView(VR.view - 1);
    VR.pads.set(src, now); }
  const lb = VR.label; if (!lb) return;
  if (VR.labelPut) { const xc = renderer.xr.getCamera(), f = new V3(0, 0, -1).applyQuaternion(xc.quaternion); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize(); lb.position.copy(xc.position).addScaledVector(f, 0.9).add(new V3(0, -0.12, 0)); lb.lookAt(xc.position.x, lb.position.y, xc.position.z); if (!lb.parent) scene.add(lb); VR.labelPut = false; }
  if (lb.parent && performance.now() > VR.labelT) scene.remove(lb);
}
async function vrStart() {
  const b = $('btnVR'), sp = b.querySelector('span');
  if (VR.sess) { VR.sess.end(); return; }
  const ok = !!(navigator.xr && (await navigator.xr.isSessionSupported('immersive-vr').catch(() => false)));
  if (!ok) { sp.textContent = L('헤드셋 필요', 'Needs headset'); b.classList.add('nope'); setTimeout(() => { sp.textContent = 'VR'; b.classList.remove('nope'); }, 2600); return; }
  let s; try { s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); } catch (e) { sp.textContent = L('열 수 없음', 'Not available'); b.classList.add('nope'); setTimeout(() => { sp.textContent = 'VR'; b.classList.remove('nope'); }, 2600); return; }
  VR.sess = s; renderer.xr.setReferenceSpaceType('local-floor'); await renderer.xr.setSession(s);
  VR.base = renderer.xr.getReferenceSpace(); VR.dy = 0; VR.view = 0; VR.pads.clear(); VR.need = true; vrSay();
  s.addEventListener('select', (e) => { const src = e.inputSource; if (!src || !src.hand) return; if (src.handedness === 'left') vrView(VR.view + 1); else vrProduct(1); }); // bare hands (no controller): a pinch of the right fingers, the next product; of the left, the next eyes
  s.addEventListener('squeeze', (e) => { const src = e.inputSource; if (!src || !src.hand) return; if (src.handedness === 'left') vrView(VR.view - 1); else vrProduct(-1); }); // a fist, where the headset reports one: back a step
  VR.hv = human.visible; human.visible = false; b.setAttribute('aria-pressed', 'true');
  s.addEventListener('end', () => { VR.sess = null; if (VR.label && VR.label.parent) scene.remove(VR.label); human.visible = VR.hv !== false; b.setAttribute('aria-pressed', 'false'); refresh({ refit: false }); });
}
$('btnVR').addEventListener('click', vrStart);
