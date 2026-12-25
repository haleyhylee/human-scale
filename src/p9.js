
/* ---------- 2026-12 layout: the white sheet's own wiring. It runs last, so it leans on everything above:
   the old controls keep their ids and their code; this part adds the pop-ups, the person picker,
   the view cubes, the wire look, the guestbook and dropping a model file anywhere ---------- */
const APP = $('app');
/* the guestbook: comments live in GitHub Discussions through giscus (https://giscus.app). Fill in the two ids from giscus.app
   once Discussions is on for the repository and the giscus app is installed; until then the form opens a prefilled GitHub issue */
const BOARD = { repo: 'haleyhylee/human-scale', repoId: '', category: 'Guestbook', categoryId: '' };

/* the tips, told for this layout */
MANUAL.splice(0, MANUAL.length,
  ['오른쪽 위 제품의 ≡ 버튼이나 제품 이름을 누르면 카테고리별 제품이 떠요. 위 검색창으로 찾아도 돼요.', 'Press ≡ or the product name on the right for every product by category, or search at the top right.'],
  ["내 3D 모델은 오른쪽 위 '내 3D' 버튼을 누르거나, 파일을 화면 아무 곳에나 끌어다 놓으면 들어가요.", "Bring in your own 3D model with 'my 3D' at the top right, or drop the file anywhere on the page."],
  ['오른쪽 치수에서 크기·놓는 곳·색을 다듬어요. 아래로 스크롤하면 더 있어요.', 'Fine-tune the size, where it stands and its colour under Dimensions on the right. Scroll down for more.'],
  ['왼쪽 사람에서 실루엣이나 이름을 누르면 어린이·노인·휠체어 사용자 등 다른 사람을 고를 수 있어요.', 'Under Person, press the figure or the name to pick someone else: a child, an older person, a wheelchair user…'],
  ['왼쪽의 ▶ 동작을 누르면 사람이 쥐거나 눌러 보며 크기를 확인해요.', 'Press ▶ Play on the left: the person holds or presses it, so you can judge the size.'],
  ['왼쪽 위에서 아이소메트릭·3인칭·1인칭을, 큐브를 눌러 정면·측면·평면·후면을 봐요. 35mm를 누르면 렌즈가 바뀌어요.', 'Switch isometric, 3rd and 1st person at the top left; press a cube for the front, side, top or back. Tap 35 mm to change the lens.'],
  ['아래 실제 사이즈를 누르면 화면에 실제 크기로 보여요. 처음엔 톱니 버튼에서 자로 화면을 맞춰요.', 'Actual Size at the bottom shows it at its real size on screen. The first time, match the screen with a ruler under the gear.'],
  ['왼쪽 위 사용성 확인(엄지 아이콘)을 누르면 지금 이 사람이 쓰기 좋은지 항목별로 알려줘요.', 'Checks (the thumb, top left) tells you point by point whether it works for this person.'],
  ['다 됐으면 오른쪽 아래에서 이미지를 저장하거나 3D 파일(3DM·OBJ·STL)로 내보내요.', 'When it is right, save an image or export 3D files (3DM, OBJ, STL) at the bottom right.'],
);
for (const id of ['alGhost', 'alGuides', 'alPlay', 'hudText']) $(id).dataset.dyn = '1'; // set from the state, not by the language pass

/* ---------- the icons: one set on a 24 grid, drawn in thin lines; svg.ic in the page sets the weight ---------- */
const IC = {
  undo: '<path d="M9 13.5L4.5 9 9 4.5"/><path d="M4.5 9H15a5 5 0 0 1 0 10h-3.5"/>',
  thumb: '<path d="M7.5 10.5v10"/><path d="M7.5 10.5l3.6-7.6a2.3 2.3 0 0 1 2.4 2.3v3.6h5.1a2 2 0 0 1 2 2.3l-1.3 7.6a2 2 0 0 1-2 1.8H7.5"/><path d="M7.5 10.5H4.6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.9"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3l5 5"/>',
  bookmark: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  message: '<path d="M20.5 15.5a2 2 0 0 1-2 2H8l-4.5 4V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/>',
  iso: '<path d="M3.5 7.5L12 3l8.5 4.5"/><path d="M3.5 7.5v9M12 3v9M20.5 7.5v9"/><path d="M12 12l8.5 4.5L12 21l-8.5-4.5z"/>', // an open box from above: the back edges, the uprights and the floor
  orbit: '<text x="16" y="10.05" text-anchor="middle" font-size="10.2" font-weight="700" textLength="19.2" lengthAdjust="spacingAndGlyphs" font-family="Inter, sans-serif">360</text><circle cx="28.16" cy="2.01" r="1.28"/><path d="M4.4 8.63A15.36 6.43 0 1 0 27.6 8.63"/>', // traced from the Figma image (1200 px) at 1/37.5: the ring runs the full width and opens under the number, bold 360 sits on the ring's shoulders, the degree ring top right
  eye: '<path d="M4 13.6C5.9 9.4 8.7 7.1 12 7.1s6.1 2.3 8 6.5"/><circle cx="12" cy="13.9" r="3"/>', // ink centred on the box, like the cube and the 360
  moon: '<path d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  cam: '<rect x="2.5" y="6.5" width="12.5" height="11" rx="1"/><path d="M15 10.5l6.5-3.5v10L15 13.5"/>',
  wire: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M4.6 7.5h14.8M4.6 16.5h14.8"/>',
  pen: '<circle cx="12" cy="12" r="9"/><path d="M3.2 13.2c1.6 1.6 6.8 3.7 17.6 0"/><path d="M12 3c-1.9 4-4.4 13.4 0 18"/>',
  chevL: '<path d="M15 4.5L7.5 12l7.5 7.5"/>', chevLL: '<path d="M18.5 4.5L11 12l7.5 7.5M12 4.5L4.5 12l7.5 7.5"/>', chevRR: '<path d="M5.5 4.5L13 12l-7.5 7.5M12 4.5l7.5 7.5-7.5 7.5"/>', chevR: '<path d="M9 4.5l7.5 7.5L9 19.5"/>', chevD: '<path d="M4.5 8.5l7.5 7.5 7.5-7.5"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 10.8v6M12 7.3v.2"/>',
  full: '<path d="M3.5 9V3.5H9M15 3.5h5.5V9M20.5 15v5.5H15M9 20.5H3.5V15"/>',
  plus: '<path d="M12 3.5v17M3.5 12h17"/>', minus: '<path d="M3.5 12h17"/>',
  reset: '<path d="M4.2 13a8 8 0 1 0 1.9-6.4L3.5 9.2"/><path d="M3.5 4v5.2h5.2"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.5"/>',
  menu: '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.2" cy="8.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.8" cy="8.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.2" cy="15.8" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.8" cy="15.8" r="1.2" fill="currentColor" stroke="none"/>',
  upfile: '<path d="M14.5 20.5H4.5v-17h9l6 6v4" stroke-linejoin="miter" stroke-linecap="square"/><path d="M13.5 3.5v6h6" stroke-linejoin="miter"/><path d="M18.5 21.5v-7M16 17l2.5-2.5L21 17"/>', // square corners, like the rest of the sheet
  ruler: '<path d="M3.5 3.5h17v5.5H9v11.5H3.5z"/><path d="M7.5 3.5V6M11.5 3.5V6M15.5 3.5V6M3.5 12.5H6M3.5 16.5H6"/>',
  gear: '<path d="M9.25 22L8.85 18.8C8.63 18.72 8.43 18.62 8.24 18.5C8.05 18.38 7.86 18.26 7.68 18.13L4.7 19.38L1.95 14.63L4.53 12.68C4.51 12.56 4.5 12.45 4.5 12.34V11.66C4.5 11.55 4.51 11.44 4.53 11.33L1.95 9.38L4.7 4.63L7.68 5.88C7.86 5.74 8.05 5.62 8.25 5.5C8.45 5.38 8.65 5.28 8.85 5.2L9.25 2H14.75L15.15 5.2C15.37 5.28 15.57 5.38 15.76 5.5C15.95 5.62 16.14 5.74 16.33 5.88L19.3 4.63L22.05 9.38L19.48 11.33C19.49 11.44 19.5 11.55 19.5 11.66V12.34C19.5 12.45 19.48 12.56 19.45 12.68L22.03 14.63L19.28 19.38L16.33 18.13C16.14 18.26 15.95 18.38 15.75 18.5C15.55 18.62 15.35 18.72 15.15 18.8L14.75 22H9.25Z"/><circle cx="12" cy="12" r="3.5"/>',
  download: '<path d="M12 3.5v11.5M7.5 10.5L12 15l4.5-4.5"/><path d="M3.5 15v3.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V15"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M3.5 17l5-4.5 3.5 3 3-2.5 5.5 4.5"/>',
};
IC.close = '<path d="M6 6l12 12M18 6L6 18"/>';
for (const s of document.querySelectorAll('svg.ic[data-ic]')) s.innerHTML = IC[s.dataset.ic] || '';
/* one close mark and one pair of arrows everywhere: a button whose whole text is ×, ‹ or › gets the thin icon instead, now and
   whenever one is added later (the made-by-you chips, the guestbook) */
{
  const GLYPH = { '×': ['close', 'xmark'], '✕': ['close', 'xmark'], '‹': ['chevL', 'arrow'], '›': ['chevR', 'arrow'], '«': ['chevLL', 'arrow'], '»': ['chevRR', 'arrow'] };
  const swap = (b) => { const g = GLYPH[b.textContent.trim()]; if (!g || b.querySelector('svg')) return; b.innerHTML = `<svg class="ic ${g[1]}" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">${IC[g[0]]}</svg>`; };
  const scan = (n) => { if (!n || n.nodeType !== 1) return; if (n.tagName === 'BUTTON') swap(n); for (const b of n.querySelectorAll('button')) swap(b); };
  scan(document.body);
  new MutationObserver((ms) => { for (const m of ms) for (const a of m.addedNodes) scan(a.nodeType === 3 ? a.parentNode : a); }).observe(document.body, { subtree: true, childList: true });
}
/* the own-model row in the product list stays one line: its standing note shows only once a file has said something */
{
  const st = $('fileStatus'), sync = () => st.classList.toggle('quiet', /SolidWorks/.test(st.textContent)); // the standing note, in either language, names SolidWorks
  new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true });
  sync();
}
/* phones: tabs pick the panel under the 3D view. There the title stands in the middle of the bar, the thumb (checks) stays at the left beside undo,
   and the search is a magnifier on the right, between the bookmark and the guestbook */
APP.dataset.mtab = 'prod';
{
  const tl = document.querySelector('.hs2 > .tl'), tr = document.querySelector('.hs2 > .tr'), srch = tr.querySelector('.tsearch');
  const place = () => {
    if (window.matchMedia('(max-width: 860px)').matches) { tl.append($('btnChecks')); tr.insertBefore(srch, $('btnBoard')); } // the thumb stays at the left, beside undo, as on a desktop; the search, a magnifier between the bookmark and the guestbook, opens the product list with its box at the top
    else { tl.append($('btnChecks')); tr.insertBefore(srch, $('btnBoard')); }
  };
  window.matchMedia('(max-width: 860px)').addEventListener('change', place); place();
  /* the product list covers the whole phone screen, so while it is open the search box goes with it, at its top */
  const inList = (focus) => { if ($('popProduct').hidden) return; const ex = $('scenEx'), phone = window.matchMedia('(max-width: 860px)').matches;
    const bd = $('popProduct').querySelector('.popbd'); if (srch.parentNode !== bd) { bd.prepend(srch); if (ex) srch.after(ex); if (focus === true) $('presetQ').focus({ preventScroll: true }); } }; /* on a phone and a desktop alike: the search box at the top of the list, its example words right under it */ /* the product list always carries the search box, right above its example words */
  new MutationObserver(() => requestAnimationFrame(inList)).observe($('popProduct'), { attributes: true, attributeFilter: ['hidden'] });
  $('presetQ').addEventListener('focus', () => { if (!qHold) requestAnimationFrame(() => inList(true)); });
  $('presetQBtn').addEventListener('click', () => requestAnimationFrame(() => inList(true)));
  new MutationObserver(() => { if ($('pops').hidden) place(); }).observe($('pops'), { attributes: true, attributeFilter: ['hidden'] });
}
for (const b of document.querySelectorAll('.mtabs button')) b.addEventListener('click', () => {
  APP.dataset.mtab = b.dataset.mtab; for (const x of document.querySelectorAll('.mtabs button')) x.setAttribute('aria-pressed', String(x === b));
});
const PHONE = matchMedia('(max-width: 860px)');
$('presetQBtn').addEventListener('click', () => { if (PHONE.matches) openPop('product'); });
/* body data follows the site's language: Korean puts Korea first and picks it, English puts Global first and picks it */
function orderStd() {
  const seg = $('stdSeg'), [a, b] = LANG === 'ko' ? ['ko', 'intl'] : ['intl', 'ko'], first = seg.querySelector(`[data-std="${a}"]`);
  seg.prepend(first); first.after(seg.querySelector(`[data-std="${b}"]`));
}
{ const f = setLang; setLang = function (v) { const was = LANG; f(v); if (LANG !== was) setStd(LANG === 'ko' ? 'ko' : 'intl'); orderStd(); }; }
orderStd();
/* typesetting, on the page only (exports keep plain spaces): a number stays with its unit, a short aside in brackets moves as one
   piece, and a joining sign (· ≈ × ~ →) stays with what follows it, so no line ends on "(5% of" or a bare "mm" */
{
  const NB = ' ', UNIT = 'mm|cm|m|kg|N|g|°|%|spans?|px|뼘|번|개|초|분';
  const glue = (s) => s
    .replace(new RegExp(`(\\d)[ \\u00a0]+(${UNIT})(?![\\w가-힣])`, 'g'), `$1${NB}$2`)
    .replace(/\(([^()\n]{1,26})\)/g, (m, x) => `(${x.replace(/ /g, NB)})`)
    .replace(/ ([·≈×~→]) /g, ` $1${NB}`);
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|CANVAS|svg)$/i;
  const fix = (n) => {
    if (n.nodeType === 3) { if (n.parentNode && !SKIP.test(n.parentNode.nodeName) && !n.parentNode.isContentEditable) { const t = glue(n.data); if (t !== n.data) n.data = t; } }
    else if (n.nodeType === 1 && !SKIP.test(n.nodeName)) for (const c of n.childNodes) fix(c);
  };
  fix(document.body);
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') fix(m.target); else for (const a of m.addedNodes) fix(a); } })
    .observe(document.body, { subtree: true, childList: true, characterData: true });
}
LV_ICON.good = IC.thumb; // the checks' 'good' is the same thumb as the top bar's, in green line
/* the scene buttons' play and stop, in outline like the rest */
ICO.play = '<path d="M8 5.5l10.5 6.5L8 18.5z"/>'; ICO.rest = '<rect x="7" y="7" width="10" height="10"/>';
delete $('btnPlay').dataset.ico; syncPlay();

/* ---------- pop-ups over the 3D view ---------- */
const POPS = { product: 'popProduct', person: 'popPerson', checks: 'popChecks', export: 'popExport', board: 'popBoard', scene: 'popScene' };
let popOpen = null, popBack = null;
function openPop(k) {
  if (popOpen !== k) {
    for (const id of Object.values(POPS)) $(id).hidden = true;
    if (!popOpen) popBack = document.activeElement;
    $(POPS[k]).hidden = false; $('pops').hidden = false; popOpen = k;
    if (k === 'person') buildPersonGrid();
    if (k === 'board') buildBoard();
    if (k === 'scene') buildScene();
    if (k === 'product') { const g = $('presetChips').querySelector('.chip[aria-pressed="true"]'); if (g) requestAnimationFrame(() => g.scrollIntoView({ block: 'center' })); }
  }
  if (document.activeElement !== $('presetQ')) requestAnimationFrame(() => $(POPS[k]).querySelector('.pclose').focus({ preventScroll: true }));
}
let qHold = false; // the search taking the focus back after Esc does not open the list again
function closePop() {
  $('ckFloat').hidden = true; if (!popOpen) return;
  $(POPS[popOpen]).hidden = true; $('pops').hidden = true; popOpen = null;
  const b = popBack; popBack = null;
  if (b && b !== $('presetQ') && b.focus && document.contains(b)) b.focus({ preventScroll: true });
}
for (const b of document.querySelectorAll('.pclose')) b.addEventListener('click', closePop);
document.addEventListener('keydown', (e) => { // Tab stays inside an open list or window, as a dialog should
  if (e.key !== 'Tab' || !popOpen) return; const pop = $(POPS[popOpen]); if (!pop || pop.hidden) return;
  const fs = [...pop.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.getClientRects().length && !x.closest('[hidden]'));
  if (!fs.length) return; const a = fs[0], z = fs[fs.length - 1], at = document.activeElement;
  if (!pop.contains(at)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } else if (e.shiftKey && at === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
});
$('pops').addEventListener('pointerdown', (e) => { if (e.target === $('pops')) closePop(); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !popOpen || !$('colPop').hidden || !$('welcome').hidden) return; const q = document.activeElement === $('presetQ'); closePop(); if (q) { $('presetQ').blur(); qHold = true; requestAnimationFrame(() => requestAnimationFrame(() => { $('presetQ').focus({ preventScroll: true }); qHold = false; })); } }); // Esc in the search closes the list and leaves the keyboard on the search in the bar

/* products: the list opens over the view; a pick closes it */
for (const id of ['toProducts', 'prodCard']) $(id).addEventListener('click', () => openPop('product'));
$('presetQ').addEventListener('focus', () => { if (!qHold) openPop('product'); });
$('presetQ').addEventListener('input', () => openPop('product'));
$('presetChips').addEventListener('click', (e) => { if (e.target.closest('.chips > .chip')) { $('paneR').scrollTop = 0; setTimeout(() => { const vf = $('variantField'); if (vf.hidden) closePop(); else requestAnimationFrame(() => { const bd = vf.closest('.popbd'); if (!bd) return; const over = vf.getBoundingClientRect().bottom - bd.getBoundingClientRect().bottom + 28; if (over > 0) bd.scrollBy({ top: over, behavior: 'smooth' }); }); }, 0); } }); // one that comes in sizes (paper: A4, A3 …): the list stays open for the size
$('variantSeg').addEventListener('click', (e) => { if (e.target.closest('[data-size]')) setTimeout(closePop, 0); }); // the size picked: done
{ // on a phone (no hover preview beside the list): the main view is the preview, so a pick shows the person using it at once
  const phone = matchMedia('(max-width: 860px), (hover: none)');
  const inUse = () => setTimeout(() => { if (!popOpen && phone.matches && S.source === 'box' && PRESETS[S.pkey]) play(); }, 60);
  $('presetChips').addEventListener('click', (e) => { if (!e.target.closest('.chips > .chip')) return; setTimeout(() => { if (popOpen === 'product' && PRESETS[S.pkey]) showPrev(S.pkey); }, 0); inUse(); }); // one with sizes keeps the list open: its card shows it meanwhile
  $('variantSeg').addEventListener('click', (e) => { if (e.target.closest('[data-size]')) inUse(); });
}
$('mineChips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c && !e.target.closest('.chip-x')) setTimeout(closePop, 0); });

/* a model file dropped anywhere on the page; an image onto a product that takes one */
{
  let n = 0; const files = (e) => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  window.addEventListener('dragenter', (e) => { if (!files(e)) return; e.preventDefault(); n++; $('dropzone').hidden = false; });
  window.addEventListener('dragover', (e) => { if (!files(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  window.addEventListener('dragleave', (e) => { if (!files(e)) return; if (--n <= 0) { n = 0; $('dropzone').hidden = true; } });
  window.addEventListener('drop', (e) => {
    if (!files(e)) return; e.preventDefault(); n = 0; $('dropzone').hidden = true;
    const f = e.dataTransfer.files[0]; if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase(), put = (id) => { const dt = new DataTransfer(); dt.items.add(f); $(id).files = dt.files; $(id).dispatchEvent(new Event('change', { bubbles: true })); };
    if (['glb', 'gltf', 'obj', 'stl'].includes(ext)) put('fileIn');
    else if (/^image\//.test(f.type) && !$('imgField').hidden) put('imgIn');
    else { openPop('product'); setMsg('fileStatus', L(`${f.name}: GLB, GLTF, OBJ, STL 파일만 넣을 수 있어요.`, `${f.name}: only GLB, GLTF, OBJ and STL files go in.`)); }
  });
}

/* ---------- people: silhouettes drawn to scale ---------- */
/* each figure in units of 1/100 of its standing height, feet at y = 100, after the reference figure: one smooth closed outline for
   the head, body and arms. Every shape is drawn twice, in ink a little fatter and then in white, so where
   shapes overlap (head and neck, hair, a skirt) one thin outline runs round the whole */
const SIL = {
  adultM: { heads: 7.4, leg: 0.465, sw: 12.6, aw: 3.6, wx: 6.9, hw: 7.9 },
  adultF: { heads: 7.4, leg: 0.47, sw: 11.8, aw: 3.2, wx: 6.4, hw: 8.4, hair: 'bob' },
  teen: { heads: 7.2, leg: 0.465, sw: 11.4, aw: 3.2, wx: 6.6, hw: 7.4 },
  child: { heads: 5.6, leg: 0.43, sw: 12.4, aw: 3.8, wx: 8, hw: 8.2 },
  elderF: { heads: 7.1, leg: 0.455, sw: 12.2, aw: 3.3, wx: 7.4, hw: 8.8, hair: 'short', skirt: true, cane: true },
  elderM: { heads: 7.1, leg: 0.455, sw: 12.2, aw: 3.6, wx: 8, hw: 8.2, cane: true },
  short: { heads: 5.2, leg: 0.37, sw: 13.4, aw: 3.9, wx: 8.2, hw: 8.6 },
  wheel: { heads: 7.25, leg: 0.455, seat: true },
};
const fx = (n) => +n.toFixed(2);
/* a closed path from cubic pieces [c1, c2, end] for the right half, starting and ending on the centre line; the left half is its mirror, run backwards */
function mirrorPath(start, segs) {
  const P = (p, s = 1) => `${fx(p[0] * s)} ${fx(p[1])}`, pts = [start, ...segs.map((g) => g[2])];
  let d = `M${P(start)}`;
  for (const [a, b, c] of segs) d += `C${P(a)} ${P(b)} ${P(c)}`;
  for (let i = segs.length - 1; i >= 0; i--) { const [a, b] = segs[i]; d += `C${P(b, -1)} ${P(a, -1)} ${P(pts[i], -1)}`; }
  return d + 'Z';
}
const LINE = (p, q) => [p, q, q]; // a straight piece, as a cubic
function silParts(k) {
  const o = SIL[k], hh = 100 / o.heads, sh = [], under = [], over = [];
  const D = (d) => sh.push({ t: 'd', d });
  if (o.seat) { // side on, in a wheelchair, facing right
    /* side on, facing right, in the same single outline as the standing figures: one line from the crown down the face, the chest
       and belly, along the top of the thigh, round the knee, down the shin and round the foot, back under the calf and thigh, up the
       back and round the head; the arm a second outline over it, resting the hand on the rim. The frame stays behind the person; the
       near wheel is drawn in front, filled white, so it hides the hip and lap. Wheel, caster and footplate stand on y = 100 */
    under.push({ t: 'l', pts: [[-15, 41.5], [-9.6, 41.5], [-9.6, 76.8], [21, 76.8], [24.4, 99.2], [34, 99.2]], w: 1.3 }, { t: 'l', pts: [[-16, 41.5], [-12.4, 41.5]], w: 3 }, { t: 'l', pts: [[18, 76.8], [15.6, 93]], w: 1.2 }, { t: 'c', cx: 15.6, cy: 96.5, r: 3.5, w: 1.2 });
    over.push({ t: 'c', cx: -1, cy: 79, r: 21, w: 1.3, fill: '#fff' }, { t: 'c', cx: -1, cy: 79, r: 2.2, w: 1.1 });
    D('M1.5 15.7C5.6 15.7 8 18.6 7.9 22.4C7.9 24 8.6 24.8 8.4 25.6C8.2 26.6 7.6 27.6 7.2 28.4C6.6 29.6 4.8 29.8 3.8 29.6'
      + 'C3.6 30.6 3.8 32 4.2 33.2C4.6 34.4 5.6 35 6 37C6.6 41 6.8 48 6.4 55C6.2 60 6.4 64 7.5 66.5'
      + 'C12 66.2 20 66 23.6 66.4C26.6 66.8 28.4 68.6 28.2 71.8C28 78 27.8 86 27.6 93.6'
      + 'C28.6 94.4 31.4 95.2 33 95.8C34.4 96.4 34.2 98.6 32.6 98.6L25.2 98.6C24 98.6 23.6 97.4 23.8 96'
      + 'C23.6 90 23.8 82 22.6 76.4C21.6 75.4 20 75.6 18 75.6C10 75.8 2 76 -3.6 75.4C-6.6 75 -7.6 72.6 -7.4 70'
      + 'C-7.2 64 -6.4 56 -6.2 50C-6 46 -7 40 -6.6 36.6C-6.2 33.8 -3.6 32.4 -1.4 31.6'
      + 'C-0.6 31 -0.8 29.6 -1.4 28.6C-4.6 27 -5.4 24 -5.2 21.8C-5 17.8 -2 15.7 1.5 15.7Z');
    over.push({ t: 'd', d: 'M-2.6 35.6C-2.4 33 2.8 33.2 2.6 37.4L-1.2 48.6L2.8 55.4C3.6 54.6 5.6 54.4 7 55.2C8.6 56 9 58.2 8.4 59.8'
      + 'C7.8 61.4 6.2 62 4.8 61.4C3.8 61 3 60.4 2.4 59.6L-5.8 52.8C-7.6 51.4 -7.8 49.4 -7 48.6Z' }); // the arm, elbow back and the hand closed over the top of the rim, ready to push
    return { sh, under, over, vb: [-26, 4, 62, 96] };
  }
  /* one outline from the crown round the head, down the neck, over the trapezius and shoulder, down the outside of the arm, round a hand
     with a thumb, back up the inside of the arm to the armpit, down the side, the waist and the hip, the thigh, knee and calf, round a
     small foot and up the inside of the leg to the crotch */
  const { sw, aw, wx, hw } = o, H = hh, hr = H * 0.4, cy = H * 0.47, nw = H * 0.22, hip = 100 * (1 - o.leg), cr = hip + 2.5;
  const shY = H * 1.5, wrist = hip - 1.5, tip = wrist + H * 0.58, elb = (shY + wrist) / 2 + 1, ap = Math.min(H * 2.05, elb - 4);
  const waist = ap + (hip - ap) * 0.48, knee = hip + (100 - hip) * 0.45, kx = hw * 0.74, axo = hw * 0.32 + 1.7, axi = 2.3, ci = 1.5, ki = 1.2;
  const wi = sw + 0.3 - aw * 0.72, ei = sw + 0.4 - aw, side = sw - aw - 1.9;
  if (o.hair === 'bob') D(mirrorPath([0, -0.7], [[[hr * 0.7, -0.7], [hr + 1, H * 0.12], [hr + 1, H * 0.5]], LINE([hr + 1, H * 0.5], [hr + 1.1, H * 1.02]), LINE([hr + 1.1, H * 1.02], [0, H * 1.02])]));
  if (o.hair === 'short') D(mirrorPath([0, 0], [[[hr * 0.6, 0], [hr + 1, H * 0.08], [hr + 1, H * 0.4]], [[hr + 1, H * 0.52], [hr + 0.6, H * 0.6], [hr * 0.6, H * 0.6]], LINE([hr * 0.6, H * 0.6], [0, H * 0.6])])); // short hair close round the head: no bun over the crown, so the outline's top is where the height is measured
  D(mirrorPath([0, 0], [
    [[hr * 0.56, 0], [hr, H * 0.17], [hr, cy]], // the head
    [[hr, H * 0.68], [hr * 0.78, H * 0.88], [hr * 0.52, H * 0.95]],
    [[hr * 0.4, H * 0.99], [nw, H * 1.0], [nw, H * 1.08]], // the chin into the neck
    [[nw, H * 1.2], [nw + 1.2, H * 1.3], [nw + 3, H * 1.36]], // the trapezius
    [[sw - 4.5, H * 1.4], [sw - 1.8, H * 1.42], [sw - 0.5, shY + 0.4]], // the shoulder
    [[sw + 0.3, shY + 1.4], [sw + 0.5, shY + 3], [sw + 0.5, shY + 5.5]],
    [[sw + 0.5, elb - 6], [sw + 0.2, elb - 2], [sw + 0.2, elb]], // the outside of the arm
    [[sw + 0.2, elb + 4], [sw + 0.6, wrist - 5], [sw + 0.4, wrist]],
    [[sw + 0.8, wrist + 2.5], [sw + 0.9, tip - 3], [sw + 0.2, tip - 0.9]], // the hand
    [[sw - 0.3, tip + 0.2], [sw - 1.4, tip + 0.2], [sw - 1.9, tip - 1.2]],
    [[sw - 2.4, tip - 3], [wi - 0.7, wrist + 4], [wi - 0.7, wrist + 2.6]], // the thumb
    [[wi - 0.7, wrist + 1.4], [wi, wrist + 0.6], [wi, wrist]],
    [[wi - 0.2, wrist - 5], [ei, elb + 4], [ei, elb]], // the inside of the arm, up to the armpit
    [[ei, elb - 5], [sw - aw + 0.2, ap + 2], [sw - aw, ap]],
    [[side + 0.1, ap + 1], [side, ap + 2], [side, ap + 4]], // the side, the waist and the hip
    [[side, waist - 5], [wx, waist - 3], [wx, waist]],
    [[wx, waist + 4], [hw, hip - 7], [hw, hip - 1]],
    [[hw, hip + 8], [kx + 0.6, knee - 9], [kx, knee]], // the thigh, the knee and the calf
    [[kx - 0.2, knee + 3], [kx + 0.6, knee + 6], [kx + 0.5, knee + 10]],
    [[kx + 0.4, knee + 16], [axo + 0.3, 90], [axo, 94]],
    [[axo + 0.1, 96.2], [axo + 1.6, 97.4], [axo + 1.7, 98.8]], // the foot
    [[axo + 1.8, 100], [axo + 0.6, 100], [axo - 0.2, 100]],
    LINE([axo - 0.2, 100], [axi - 0.2, 100]),
    [[axi - 0.7, 100], [axi - 0.6, 98.4], [axi - 0.3, 97.2]],
    [[axi, 94], [ci, 88], [ci, knee + 9]], // the inside of the leg, up to the crotch
    [[ci, knee + 3], [ki, knee + 1], [ki, knee]],
    [[ki, knee - 10], [0.6, cr + 5], [0, cr]],
  ]));
  if (o.skirt) D(mirrorPath([0, waist], [LINE([0, waist], [wx, waist]), [[wx, waist + 4], [hw, hip - 6], [hw, hip]], LINE([hw, hip], [hw + 2.2, knee - 4]), LINE([hw + 2.2, knee - 4], [0, knee - 4])]));
  if (o.cane) over.push({ t: 'l', pts: [[sw - 1.8, wrist + 1.4], [sw + 0.6, wrist + 0.4], [sw + 1.6, wrist + 2.4], [sw + 2.6, 100]], w: 1.3 });
  return { sh, under, over, vb: [-22, -4, 44, 104], lean: o.lean ? `rotate(${o.lean} 0 ${hip})` : '' };
}
function silSVG(k, unitPx, title) { // unitPx: pixels per 1/100 of the person's height
  const P = silParts(k), s = unitPx, ow = 1.3 / s, f = fx;
  const one = (x, fat, ink) => x.t === 'e' ? `<ellipse cx="${f(x.cx)}" cy="${f(x.cy)}" rx="${f(x.rx)}" ry="${f(x.ry)}" stroke-width="${fat ? f(ow * 2) : 0}"/>`
    : x.t === 'd' ? (ink ? `<path d="${x.d}" fill="#fff" stroke-width="${f(ow)}"/>` : `<path d="${x.d}" stroke-width="${fat ? f(ow * 2) : 0}"/>`)
    : x.t === 'p' ? `<polygon points="${x.pts.map((p) => p.map(f).join(',')).join(' ')}" stroke-width="${f(x.w + (fat ? ow * 2 : 0))}"/>`
    : x.t === 'c' ? `<circle cx="${x.cx}" cy="${x.cy}" r="${x.r}" fill="${x.fill || 'none'}" stroke-width="${f(x.w / s)}"/>`
    : `<polyline points="${x.pts.map((p) => p.map(f).join(',')).join(' ')}" fill="none" stroke-width="${f(ink ? x.w / s : x.w + (fat ? ow * 2 : 0))}"/>`;
  const [vx, vy, vw, vh] = P.vb, body = P.sh;
  return `<svg class="sil" width="${f(vw * s)}" height="${f(vh * s)}" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${title || ''}">`
    + `<g fill="none" stroke="currentColor">${P.under.map((x) => one(x, false, true)).join('')}</g>`
    + `<g transform="${P.lean || ''}"><g fill="currentColor" stroke="currentColor">${body.map((x) => one(x, true)).join('')}</g><g fill="#fff" stroke="#fff">${body.map((x) => one(x, false)).join('')}</g></g>`
    + `<g fill="none" stroke="currentColor">${P.over.map((x) => one(x, false, true)).join('')}</g></svg>`;
}
const PX_PANEL = 0.62, PX_GRID = 0.86; // pixels per cm: the panel figure and the picker figures, every one at its real height
function syncWho() {
  const p = PERSONAS[S.persona], k = S.persona + '|' + LANG + '|' + Math.round(S.height);
  $('whoName').textContent = pLabel(p);
  if ($('whoFig').dataset.k !== k) { $('whoFig').dataset.k = k; $('whoFig').innerHTML = silSVG(S.persona, (S.height * PX_PANEL) / 100, pLabel(p)); $('whoFig').firstElementChild.style.transform = SIL[S.persona].seat ? '' : 'translateX(-4px)'; } // every head on one line, midway between the two arrows (the wheelchair's reaches further to its front)
}
function buildPersonGrid() {
  $('personGrid').replaceChildren(...ORDER.map((k) => {
    const p = PERSONAS[k], b = document.createElement('button');
    b.type = 'button'; b.className = 'pcardp'; b.setAttribute('aria-pressed', String(k === S.persona));
    b.innerHTML = `<span class="fig">${silSVG(k, (p.h * PX_GRID) / 100)}</span><b></b><small></small>`;
    b.querySelector('b').textContent = pLabel(p); b.querySelector('small').textContent = L(`평균 키 ${p.h}cm`, `${p.h} cm average`);
    b.addEventListener('click', () => { if (k !== S.persona) setPersona(k); closePop(); });
    return b;
  }));
}
/* the welcome card's drawing: the same figure as the panel's, standing on its ground line (y 128) with the 170 cm mark from its head (y 21) */
{ const g = $('welcomeFig'), u = 107 / 100; g.innerHTML = silSVG('adultM', u); const s = g.firstElementChild;
  s.setAttribute('x', fx(104 - 22 * u)); s.setAttribute('y', fx(128 - 104 * u)); s.removeAttribute('role'); s.removeAttribute('aria-label'); s.setAttribute('aria-hidden', 'true'); }
for (const id of ['whoBtn', 'whoFig']) $(id).addEventListener('click', () => openPop('person'));
for (const [id, d] of [['whoPrev', -1], ['whoNext', 1]]) $(id).addEventListener('click', () => { const i = ORDER.indexOf(S.persona); setPersona(ORDER[(i + d + ORDER.length) % ORDER.length]); });

/* ---------- views: three cameras and the six faces of a cube ---------- */
{
  const FACE = { front: '2,9 18,9 18,26 2,26', back: '8,3 24,3 24,20 8,20', top: '2,9 8,3 24,3 18,9', bottom: '2,26 8,20 24,20 18,26', left: '2,9 8,3 8,20 2,26', right: '18,9 24,3 24,20 18,26' };
  const which = (b) => ({ top0: 'top', top1: 'bottom', side0: 'right', side1: 'left', front0: 'front', front1: 'back' })[b.dataset.ov + b.dataset.flip];
  for (const b of document.querySelectorAll('.cube')) {
    b.innerHTML = `<svg viewBox="0 0 26 28" aria-hidden="true"><polygon class="face" points="${FACE[which(b)]}"/><path class="wire back" d="M8 3H24V20H8Z"/><path class="wire" d="M2 9H18V26H2ZM2 9L8 3M18 9L24 3M18 26L24 20M2 26L8 20"/></svg>`;
    b.addEventListener('click', () => { const k = b.dataset.ov, fl = b.dataset.flip === '1'; if (S.view === k && !!S.viewFlip === fl) return; S.viewFlip = fl; setView(k, true); });
  }
  $('vIso').addEventListener('click', () => { if (S.view !== 'bird') setView('bird'); });
  $('vThird').addEventListener('click', () => { if (S.view !== 'third') setView('third'); });
  $('vFirst').addEventListener('click', () => { if (!$('vFirst').disabled) pressView('first'); });
}
function syncViews2() {
  const v = S.view, fl = !!S.viewFlip, fp = $('views').querySelector('[data-view="first"]');
  $('vIso').setAttribute('aria-pressed', String(v === 'bird')); $('vThird').setAttribute('aria-pressed', String(v === 'third')); $('vFirst').setAttribute('aria-pressed', String(v === 'first'));
  $('vFirst').disabled = fp.disabled; $('vFirst').title = fp.title || '';
  for (const b of document.querySelectorAll('.cube')) b.setAttribute('aria-pressed', String(b.dataset.ov === v && (b.dataset.flip === '1') === fl));
}
{ const f = syncViewBtns; syncViewBtns = function () { f(); syncViews2(); }; }

/* ---------- the look: wireframe, line drawing or render ---------- */
const WIRE = { on: false, mat: new THREE.MeshBasicMaterial({ color: 0x1a1a1a, wireframe: true, transparent: true, opacity: 0.5 }) };
/* the person in wire: every triangle drawn made a dense mesh that outshouted the product. Now only what shapes the figure is drawn firmly,
   its outline as seen from the camera and its sharp folds; the grid inside stays as a faint hint (its quad diagonals dropped). The lines
   share the mesh's positions, so a pose or body change moves them too */
WIRE.gmat = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.09 });
WIRE.cmat = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.5 });
WIRE.ps = new THREE.Scene(); WIRE.cache = new Map();
function wireTopo(g) {
  const P = g.attributes.position, n = P.count, I = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i), nt = Math.floor(I.length / 3);
  const weld = new Int32Array(n), keyOf = new Map(); // seams split vertices: weld them by place so neighbours are found
  for (let i = 0; i < n; i++) { const k = `${Math.round(P.getX(i) * 1e4)},${Math.round(P.getY(i) * 1e4)},${Math.round(P.getZ(i) * 1e4)}`; let w = keyOf.get(k); if (w === undefined) { w = i; keyOf.set(k, i); } weld[i] = w; }
  const d2 = (a, b) => (P.getX(a) - P.getX(b)) ** 2 + (P.getY(a) - P.getY(b)) ** 2 + (P.getZ(a) - P.getZ(b)) ** 2;
  const E = new Map(); // edge → [a, b, times it is a triangle's longest side, triangle 1, triangle 2]
  for (let t = 0; t < nt; t++) {
    const v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], L = [d2(v[0], v[1]), d2(v[1], v[2]), d2(v[2], v[0])], lg = L.indexOf(Math.max(...L));
    for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3], wa = weld[a], wb = weld[b], k = wa < wb ? wa * n + wb : wb * n + wa; let r = E.get(k); if (!r) E.set(k, r = [a, b, 0, t, -1]); else r[4] = t; if (e === lg) r[2]++; }
  }
  const grid = [], ea = [], eb = [], f1 = [], f2 = [];
  for (const r of E.values()) { const two = r[4] >= 0; if (!two || r[2] < 2) grid.push(r[0], r[1]); ea.push(r[0]); eb.push(r[1]); f1.push(r[3]); f2.push(r[4]); } // a diagonal is the longest side of both its triangles
  return { grid, I, nt, ea: Int32Array.from(ea), eb: Int32Array.from(eb), f1: Int32Array.from(f1), f2: Int32Array.from(f2), fn: new Float32Array(nt * 3), fc: new Float32Array(nt * 3), out: new Uint32Array(ea.length * 2) };
}
const _wv = new THREE.Vector3(), _wm = new THREE.Matrix4();
function contour(T, P, o) { // the outline from here: edges between a face turned to the camera and one turned away, plus folds over ~40°
  const p = P.array, I = T.I, fn = T.fn, fc = T.fc;
  for (let t = 0; t < T.nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
    fn[t * 3] = nx / l; fn[t * 3 + 1] = ny / l; fn[t * 3 + 2] = nz / l;
    fc[t * 3] = (p[a] + p[b] + p[c]) / 3; fc[t * 3 + 1] = (p[a + 1] + p[b + 1] + p[c + 1]) / 3; fc[t * 3 + 2] = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
  }
  _wm.copy(o.matrixWorld).invert(); const ortho = !!cam.isOrthographicCamera;
  if (ortho) _wv.set(0, 0, -1).transformDirection(cam.matrixWorld).transformDirection(_wm); else _wv.copy(cam.position).applyMatrix4(_wm);
  const face = (t) => ortho ? fn[t * 3] * _wv.x + fn[t * 3 + 1] * _wv.y + fn[t * 3 + 2] * _wv.z : fn[t * 3] * (fc[t * 3] - _wv.x) + fn[t * 3 + 1] * (fc[t * 3 + 1] - _wv.y) + fn[t * 3 + 2] * (fc[t * 3 + 2] - _wv.z);
  let k = 0; const out = T.out;
  for (let e = 0; e < T.ea.length; e++) {
    const t1 = T.f1[e], t2 = T.f2[e]; let on;
    if (t2 < 0) on = true; else { const s1 = face(t1) < 0, s2 = face(t2) < 0; on = s1 !== s2 || (fn[t1 * 3] * fn[t2 * 3] + fn[t1 * 3 + 1] * fn[t2 * 3 + 1] + fn[t1 * 3 + 2] * fn[t2 * 3 + 2]) < 0.76; }
    if (on) { out[k++] = T.ea[e]; out[k++] = T.eb[e]; }
  }
  return k;
}
function personLines() {
  const seen = new Set();
  human.traverseVisible((o) => {
    if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position; if (!P || !P.count) return;
    let c = WIRE.cache.get(o);
    if (!c || c.src !== g || c.pos !== P || c.ix !== (g.index && g.index.array) || c.n !== P.count) {
      if (c) { WIRE.ps.remove(c.grid, c.cont); c.grid.geometry.dispose(); c.cont.geometry.dispose(); }
      const T = wireTopo(g);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', P); gg.setIndex(T.grid);
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', P); cg.setIndex(new THREE.BufferAttribute(T.out, 1));
      const grid = new THREE.LineSegments(gg, WIRE.gmat), cont = new THREE.LineSegments(cg, WIRE.cmat);
      for (const l of [grid, cont]) { l.matrixAutoUpdate = false; l.frustumCulled = false; WIRE.ps.add(l); }
      c = { src: g, pos: P, ix: g.index && g.index.array, n: P.count, T, grid, cont }; WIRE.cache.set(o, c);
    }
    const k = contour(c.T, P, o); c.cont.geometry.setDrawRange(0, k); c.cont.geometry.index.needsUpdate = true;
    for (const l of [c.grid, c.cont]) { l.matrix.copy(o.matrixWorld); l.matrixWorld.copy(o.matrixWorld); l.visible = true; }
    seen.add(o);
  });
  for (const [o, c] of WIRE.cache) if (!seen.has(o)) c.grid.visible = c.cont.visible = false;
}
{ const f = drawScene; drawScene = function (live) {
  if (!WIRE.on) return f(live);
  const fv = matMesh.visible, gv = groundLine.visible, hv = human.visible; matMesh.visible = false; groundLine.visible = false;
  scene.updateMatrixWorld(); cam.updateMatrixWorld(); if (hv) personLines(); human.visible = false;
  const cv = ceiling.visible; ceiling.visible = false; // the ceiling as its outline only (drawn below), not its triangles
  scene.overrideMaterial = WIRE.mat; renderer.render(scene, cam); scene.overrideMaterial = null; ceiling.visible = cv; matMesh.visible = fv;
  if (cv) { if (!WIRE.cs) { WIRE.cs = new THREE.Scene(); WIRE.cl = new THREE.LineSegments(ceilLines.geometry, WIRE.cmat); WIRE.cl.matrixAutoUpdate = false; WIRE.cs.add(WIRE.cl); }
    WIRE.cl.geometry = ceilLines.geometry; WIRE.cl.matrix.copy(ceilLines.matrixWorld); const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(WIRE.cs, cam); renderer.autoClear = ac; } groundLine.visible = gv; human.visible = hv;
  if (hv) { const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(WIRE.ps, cam); renderer.autoClear = ac; }
}; }function syncLooks() { const k = WIRE.on ? 'wire' : PEN.on ? 'pen' : 'render'; for (const b of document.querySelectorAll('.look')) b.setAttribute('aria-pressed', String(b.dataset.look === k)); }
for (const b of document.querySelectorAll('.look')) b.addEventListener('click', () => { const pen = b.dataset.look === 'pen'; if (pen && PEN.on && !WIRE.on) PEN.blue = !PEN.blue; else PEN.blue = false; WIRE.on = b.dataset.look === 'wire'; PEN.on = pen; syncPenBtn(); });
{ const f = syncPenBtn; syncPenBtn = function () { f(); syncLooks(); }; }

/* ---------- the scene buttons and their names ---------- */
function syncActs() {
  $('alGhost').textContent = { on: L('사람', 'Human'), ghost: L('반투명', 'See-through'), off: L('사람 숨김', 'Hidden') }[personVis()];
  $('alGuides').textContent = S.guides ? L('치수', 'Show') : L('치수 끔', 'Hide');
  $('alPlay').textContent = anim.played ? L('멈춤', 'Stop') : L('동작', 'Play');
}
for (const a of document.querySelectorAll('.act')) a.addEventListener('click', (e) => { const b = a.querySelector('.btn'); if (!e.target.closest('.btn') && !b.disabled) b.click(); });
for (const name of ['syncGhostBtn', 'syncGuidesBtn', 'syncPlay']) {
  const f = { syncGhostBtn, syncGuidesBtn, syncPlay }[name], g = function (...a) { const r = f.apply(this, a); syncActs(); return r; };
  if (name === 'syncGhostBtn') syncGhostBtn = g; else if (name === 'syncGuidesBtn') syncGuidesBtn = g; else syncPlay = g;
}

/* ---------- the stage's own buttons ---------- */
$('btnInfo').addEventListener('click', () => $('btnTip').click());
{ const f = updateToast; updateToast = function () { f(); const t = $('btnTip'), b = $('btnInfo'); b.setAttribute('aria-pressed', t.getAttribute('aria-pressed')); b.toggleAttribute('data-new', t.hasAttribute('data-new')); }; }
$('btnFull').addEventListener('click', () => { const on = !APP.classList.contains('focus'); APP.classList.toggle('focus', on); $('btnFull').setAttribute('aria-pressed', String(on)); if (on) scrollTo(0, 0); }); // on a phone the page may be scrolled down a panel: the full view starts at the top
document.addEventListener('keydown', (e) => { // F: the view alone, or the panels back; Esc: the panels back
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]') || !$('welcome').hidden) return;
  if ((e.key === 'f' || e.key === 'F') || (e.key === 'Escape' && APP.classList.contains('focus') && $('colPop').hidden)) { e.preventDefault(); $('btnFull').click(); }
});
/* the framing: room at the top for the stage buttons and the height tag, a little at the bottom */
$('tipdock').style.bottom = ''; // the old layout set it inline from the hud's position; the new one keeps the tip at the foot of the view
const insetsMeasured = overlayInsets; // the room the buttons on screen really take
overlayInsets = function () { const h = stage.getBoundingClientRect().height || 1;
  if (isOrtho()) return insetsMeasured(); // the flat views: the person and the floor centred between the corner buttons, the play button and the scale
  if (window.matchMedia('(max-width: 860px)').matches) return { h, top: 26 + (S.guides ? 16 : 0), bot: 8 }; // the phone's short view: only room for the height tag over the head; the corner buttons sit clear of the scene
  return { h, top: clamp(58 + (S.guides ? 22 : 0), 0, h * 0.3), bot: clamp(40, 0, h * 0.3) }; };
/* the line under the view: the hint until the view is first turned, then what the checks say */
canvas.addEventListener('pointerdown', () => { $('hint0').hidden = true; $('hudText').hidden = false; }, { once: true });

/* ---------- the bottom bar ---------- */
$('btnExpOpen').addEventListener('click', () => openPop('export'));
function syncLangBtn() { const b = $('btnLang'); b.textContent = LANG === 'en' ? 'KR' : 'EN'; b.lang = LANG === 'en' ? 'ko' : 'en'; b.title = LANG === 'en' ? '한국어로 보기' : 'View in English'; b.setAttribute('aria-label', b.textContent + ' · ' + b.title); }
$('btnLang').addEventListener('click', () => { setLang(LANG === 'en' ? 'ko' : 'en'); syncLangBtn(); if (popOpen === 'person') buildPersonGrid(); if (popOpen === 'board') buildBoard(true); });
$('btnChecks').addEventListener('click', () => { ckFloatHide(); openPop('checks'); requestAnimationFrame(ckInline); });
/* the checks' picture: a pointer that hovers gets it floating (under the button, or beside the list with the row's place picked out); a phone has it in the list */
const ckHover = () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 861px)').matches;
let ckWait = 0;
function ckInline() { if (popOpen !== 'checks') { $('ckSlot').replaceChildren(); return; } if ($('ckPrev').parentElement !== $('ckSlot')) $('ckSlot').append($('ckPrev')); ckPrevDraw(); }
function ckFloatAt(x, y, hi) {
  const f = $('ckFloat'); if (f.firstElementChild !== $('ckPrev')) f.append($('ckPrev'));
  ckPrevDraw(hi); f.hidden = false;
  const r = f.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  f.style.left = `${Math.round(clamp(typeof x === 'function' ? x(r.width) : x, 8, vw - r.width - 8))}px`; f.style.top = `${Math.round(clamp(y - (typeof x === 'function' ? r.height / 2 : 0), 8, vh - r.height - 8))}px`;
}
function ckFloatHide() { $('ckFloat').hidden = true; }
$('btnChecks').addEventListener('mouseenter', () => { if (!ckHover() || popOpen) return; clearTimeout(ckWait); ckWait = setTimeout(() => { const b = $('btnChecks').getBoundingClientRect(); ckFloatAt(b.left, b.bottom + 8, -1); }, 120); });
$('btnChecks').addEventListener('mouseleave', () => { clearTimeout(ckWait); ckFloatHide(); });
$('checks').addEventListener('mouseover', (e) => { // a pointer over a row picks its place out in the picture above the list
  const li = e.target.closest('li'); if (!li || !ckHover() || popOpen !== 'checks') return;
  const i = +li.dataset.i; if (i !== ckHiNow) ckPrevDraw(i);
});
$('checks').addEventListener('mouseleave', () => { if (ckHover() && popOpen === 'checks' && ckHiNow !== -1) ckPrevDraw(-1); });
{ // the picture in the list turns: a drag (mouse or finger) orbits the camera round what it looks at, and the picture follows
  const pic = document.querySelector('#ckPrev .ckpic'); let drag = null;
  pic.addEventListener('pointerdown', (e) => {
    if ($('ckPrev').parentElement !== $('ckSlot') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (S.view !== 'third' && S.view !== 'bird') setView('third'); // a flat or eye-level view has nothing to turn: the 3rd-person view is
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; pic.setPointerCapture(e.pointerId); pic.classList.add('turning'); camMoved = true; e.preventDefault();
  });
  pic.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, C = controlsP; drag.x = e.clientX; drag.y = e.clientY;
    const off = perspCam.position.clone().sub(C.target), sp = new THREE.Spherical().setFromVector3(off), k = (2 * Math.PI) / Math.max(240, pic.clientWidth * 1.4);
    sp.theta -= dx * k; sp.phi = clamp(sp.phi - dy * k, Math.max(0.05, C.minPolarAngle), Math.min(Math.PI - 0.05, C.maxPolarAngle)); sp.makeSafe();
    perspCam.position.copy(C.target).add(new V3().setFromSpherical(sp)); perspCam.lookAt(C.target);
    const dmp = C.enableDamping; C.enableDamping = false; C.update(); C.enableDamping = dmp;
    ckPrevDraw(ckHiNow);
  });
  const end = (e) => { if (!drag || e.pointerId !== drag.id) return; drag = null; pic.classList.remove('turning'); };
  pic.addEventListener('pointerup', end); pic.addEventListener('pointercancel', end);
}
$('checks').addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li || ckHover() || popOpen !== 'checks') return; ckPrevDraw(+li.dataset.i); $('ckSlot').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); // a phone: tapping a row picks its place out in the picture
addEventListener('resize', () => { ckFloatHide(); if (popOpen === 'checks') ckInline(); });
$('btnBoard').addEventListener('click', () => openPop('board'));
$('btnScene').addEventListener('click', () => openPop('scene'));
{ const t = $('brandTitle'); t.addEventListener('click', () => location.reload()); t.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.reload(); }); }

/* ---------- the guestbook ---------- */
let boardKind = 'love'; // the first in the row, picked to start with
/* a note in the other language, machine-translated in the reader's browser (Google's, else MyMemory's), kept per note so each is asked once */
const HANGUL = /[\uac00-\ud7a3]/, needsTr = (t) => (LANG === 'en' ? HANGUL.test(t) : !HANGUL.test(t) && /[A-Za-z]{3}/.test(t));
const TR_CACHE = (() => { try { return JSON.parse(localStorage.getItem('hs-tr') || '{}'); } catch { return {}; } })();
async function translateNote(id, text) {
  const to = LANG === 'en' ? 'en' : 'ko', from = to === 'en' ? 'ko' : 'en', key = `${id}:${to}`;
  if (TR_CACHE[key]) return TR_CACHE[key];
  const get = async (url, pick) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 6000); try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) return ''; return pick(await r.json()) || ''; } catch { return ''; } finally { clearTimeout(t); } };
  const q = encodeURIComponent(text.slice(0, 1800));
  let out = await get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${q}`, (j) => (Array.isArray(j) && Array.isArray(j[0]) ? j[0].map((x) => x && x[0]).join('') : ''));
  if (!out) out = await get(`https://api.mymemory.translated.net/get?langpair=${from}|${to}&q=${encodeURIComponent(text.slice(0, 480))}`, (j) => (j && j.responseStatus === 200 && j.responseData ? j.responseData.translatedText : ''));
  out = out.trim(); if (!out || out === text.trim()) return '';
  TR_CACHE[key] = out; const ks = Object.keys(TR_CACHE); if (ks.length > 300) delete TR_CACHE[ks[0]];
  try { localStorage.setItem('hs-tr', JSON.stringify(TR_CACHE)); } catch {}
  return out;
}
function buildBoard(force) {
  const box = $('board');
  if (BOARD.repoId && BOARD.categoryId) { // giscus: comments kept in the repository's Discussions
    if (box.dataset.lang === LANG && !force) return; box.dataset.lang = LANG;
    const s = document.createElement('script'), a = { src: 'https://giscus.app/client.js', 'data-repo': BOARD.repo, 'data-repo-id': BOARD.repoId, 'data-category': BOARD.category, 'data-category-id': BOARD.categoryId, 'data-mapping': 'specific', 'data-term': 'Guestbook', 'data-strict': '1', 'data-reactions-enabled': '1', 'data-emit-metadata': '0', 'data-input-position': 'top', 'data-theme': 'light', 'data-lang': LANG === 'ko' ? 'ko' : 'en', crossorigin: 'anonymous', async: '' };
    for (const [k, v] of Object.entries(a)) s.setAttribute(k, v);
    box.replaceChildren(s); return;
  }
  if (box.dataset.lang === LANG && !force) { box.reload && box.reload(); return; } box.dataset.lang = LANG; // opened again: fetch the latest notes
  const KINDS = [['love', '잘 썼어요', 'Loved it', IC.thumb], ['bug', '버그 제보', 'Bug', '<path d="M12 3.8L21.2 19.8H2.8z"/><path d="M12 9.8v4.8M12 17.2v.2"/>'], ['idea', '아이디어', 'Idea', '<path d="M9.5 17.5h5M10.5 20.5h3"/><path d="M9 14.6A6 6 0 1 1 15 14.6V17.5H9z"/>']]; // thin line icons, like the rest
  const kindOf = (k) => KINDS.find((x) => x[0] === k) || KINDS[0], icon = (k, n) => `<svg class="ic" width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true">${kindOf(k)[3]}</svg>`;
  box.innerHTML = `<form class="bform"><div class="bkinds" role="group"></div><input type="text" name="who" maxlength="40" autocomplete="nickname"><textarea name="msg" maxlength="2000" required></textarea><input type="text" name="hp" class="bhp" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="bnote"></p><p class="berr" role="status" hidden></p><div class="bsendrow"><p class="bvis" hidden></p><button type="submit" class="bsend"></button></div></form><div class="blist" aria-live="polite"></div>`;
  const fm = box.querySelector('form'), kinds = fm.querySelector('.bkinds'), listEl = box.querySelector('.blist'), err = fm.querySelector('.berr');
  kinds.replaceChildren(...KINDS.map(([k, ko, en]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.innerHTML = `${icon(k, 16)}<span>${L(ko, en)}</span>`; b.setAttribute('aria-pressed', String(k === boardKind)); b.addEventListener('click', () => { boardKind = k; for (const c of kinds.children) c.setAttribute('aria-pressed', String(c.dataset.k === k)); }); return b; }));
  fm.who.placeholder = L('이름 (선택)', 'Name (optional)'); fm.msg.placeholder = L('어떤 점이 좋았는지, 어디서 문제가 생겼는지 적어 주세요. 버그라면 어떤 제품·사람·시점이었는지 함께 적어 주시면 빨리 고칠 수 있어요.', 'Tell us what worked or what went wrong. For a bug, say which product, person and view it was.');
  fm.querySelector('.bnote').textContent = L('로그인 없이 익명으로 남겨져요. 남긴 글은 아래 목록에 모두에게 보여요.', 'No sign-in needed: notes are anonymous and show in the list below for everyone.');
  const send = fm.querySelector('.bsend'); send.textContent = L('남기기', 'Post');
  const say = (t) => { err.textContent = t || ''; err.hidden = !t; };
  const when = (t) => { const d = new Date(t), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const row = (it) => {
    const li = document.createElement('article'); li.className = 'bitem'; li.dataset.id = it.id;
    const hd = document.createElement('div'); hd.className = 'bihd';
    const kd = document.createElement('span'); kd.className = 'bik'; kd.innerHTML = `${icon(it.kind, 14)}<span>${L(kindOf(it.kind)[1], kindOf(it.kind)[2])}</span>`;
    const who = document.createElement('b'); who.className = 'biw'; who.textContent = it.who || L('익명', 'Anonymous');
    const tm = document.createElement('time'); tm.className = 'bit'; tm.dateTime = new Date(it.t).toISOString(); tm.textContent = when(it.t);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'bix'; x.setAttribute('aria-label', L('삭제', 'Delete')); x.title = L('삭제 (비밀번호 필요)', 'Delete (password needed)'); x.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>';
    hd.append(kd, who, tm, x);
    const msg = document.createElement('p'); msg.className = 'bim'; msg.textContent = it.msg;
    li.append(hd, msg);
    if (needsTr(it.msg)) translateNote(it.id, it.msg).then((tr) => { // shown translated, the original a tap away
      if (!tr || !msg.isConnected) return;
      let orig = false; const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'bitr';
      const show = () => { msg.textContent = orig ? it.msg : tr; tg.textContent = orig ? L('번역 보기', 'Show translation') : L('자동 번역됨 · 원문 보기', 'Translated from Korean · Show original'); msg.lang = orig ? (HANGUL.test(it.msg) ? 'ko' : 'en') : LANG; };
      tg.addEventListener('click', () => { orig = !orig; show(); }); show(); msg.after(tg);
    });
    if (it.kind === 'bug' && it.ctx) { const c = document.createElement('p'); c.className = 'bic'; c.textContent = it.ctx; li.append(c); }
    x.addEventListener('click', () => askDelete(li, it.id, x));
    return li;
  };
  let pw = ''; // the right password, kept for this page only once it has worked
  async function del(id, p) { const r = await fetch(BOARD_API, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, pw: p }) }); return r.status; }
  function askDelete(li, id, x) {
    if (li.querySelector('.bdel')) return;
    if (pw) { del(id, pw).then((st) => { if (st === 200) li.remove(), empty(); else { pw = ''; askDelete(li, id, x); } }); return; }
    const f = document.createElement('form'); f.className = 'bdel';
    f.innerHTML = `<input type="password" name="pw" inputmode="numeric" autocomplete="off" maxlength="40" required><button type="submit" class="bdelgo"></button><button type="button" class="bdelno"></button><span class="bdelm" role="status"></span>`;
    f.pw.placeholder = L('비밀번호', 'Password'); f.pw.setAttribute('aria-label', L('삭제 비밀번호', 'Password to delete'));
    f.querySelector('.bdelgo').textContent = L('삭제', 'Delete'); f.querySelector('.bdelno').textContent = L('취소', 'Cancel');
    const m = f.querySelector('.bdelm');
    f.querySelector('.bdelno').addEventListener('click', () => { f.remove(); x.focus(); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const p = f.pw.value.trim(); if (!p) return; m.textContent = '';
      let st = 0; try { st = await del(id, p); } catch {}
      if (st === 200) { pw = p; li.remove(); empty(); return; }
      m.textContent = st === 403 ? L('비밀번호가 맞지 않아요', 'Wrong password') : st === 429 ? L('잠시 후 다시 해 주세요', 'Too many tries; wait a while') : L('지우지 못했어요', 'Could not delete');
      f.pw.select();
    });
    li.append(f); f.pw.focus();
  }
  const empty = () => { if (!listEl.querySelector('.bitem')) listEl.innerHTML = `<p class="bempty">${L('아직 남긴 글이 없어요. 첫 글을 남겨 주세요.', 'No notes yet. Be the first.')}</p>`; };
  const load = async () => {
    try { const r = await fetch(BOARD_API, { cache: 'no-store' }); if (r.status === 503) { listEl.innerHTML = `<p class="bempty">${L('글 목록은 준비 중이에요.', 'The list is coming soon.')}</p>`; return; } if (!r.ok) throw 0; const j = await r.json(); listEl.replaceChildren(...j.items.map(row)); empty(); }
    catch { listEl.innerHTML = `<p class="bempty">${L('글 목록을 불러오지 못했어요.', 'Could not load the notes.')}</p>`; }
  };
  load(); box.reload = load; showVisits();
  fm.addEventListener('submit', async (e) => {
    e.preventDefault(); const msg = fm.msg.value.trim(); if (!msg) return; say('');
    const P = dims(), ctx = `${prodName()} ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}mm · ${pLabel(PERSONAS[S.persona])} ${S.height}cm · ${S.view}`;
    send.disabled = true;
    try {
      const r = await fetch(BOARD_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: boardKind, who: fm.who.value.trim(), msg, ctx, hp: fm.hp.value }) });
      if (r.status === 503) { // the store isn't connected yet: hand the note to GitHub as before
        const K = kindOf(boardKind); window.open(`https://github.com/${BOARD.repo}/issues/new?title=${encodeURIComponent(`[${K[2]}] ${msg.split('\n')[0].slice(0, 60)}`)}&body=${encodeURIComponent(`${msg}\n\n— ${fm.who.value.trim() || 'anonymous'}\n\n<sub>${ctx}</sub>`)}`, '_blank', 'noopener'); send.disabled = false; return; }
      if (r.status === 429) throw L('잠시 후 다시 남겨 주세요.', 'Too many notes at once; try again in a few minutes.');
      if (!r.ok) throw L('남기지 못했어요. 잠시 후 다시 해 주세요.', 'Could not post. Please try again shortly.');
      const j = await r.json(); if (j.item) { listEl.querySelector('.bempty')?.remove(); listEl.prepend(row(j.item)); }
      fm.msg.value = ''; say(L('남겼어요. 고마워요!', 'Posted. Thank you!'));
    } catch (m) { say(typeof m === 'string' ? m : L('남기지 못했어요. 잠시 후 다시 해 주세요.', 'Could not post. Please try again shortly.')); }
    send.disabled = false;
  });
}
const ASK_API = /\.vercel\.app$/.test(location.hostname) ? '/api/ask' : 'https://human-scale.vercel.app/api/ask'; // the key stays on the server; GitHub Pages asks the Vercel one
function askScene() { const rows = [...$('checkSum').querySelectorAll('.row')].map((r) => r.children[0].textContent + ': ' + r.children[1].textContent);
  const checks = [...$('checks').querySelectorAll('li')].map((li) => [...li.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join(': ')).filter(Boolean);
  return [...rows, L('결과', 'Result') + ': ' + $('checkLead').textContent, ...checks.map((c) => '- ' + c)].join('\n'); }
/* asked in the visitor's own AI: the question and the scene go into a new chat there (nothing passes through this site, no key needed) */
document.querySelectorAll('#ckAsk .via').forEach((b) => b.addEventListener('click', async () => {
  const q = $('askQ').value.trim(), out = $('askA'); if (q.length < 2) { $('askQ').focus(); out.hidden = false; out.textContent = L('먼저 질문을 적어 주세요.', 'Type a question first.'); return; }
  const p = L('나는 제품 디자이너야. 아래는 인체 치수 비교 도구(Human Scale)에서 본 장면이야. 이 장면을 바탕으로 사용성 질문에 짧고 구체적으로 답해 줘. 치수는 mm, 확실하지 않으면 그렇다고 말해 줘.', 'I am a product designer. Below is a scene from a human-scale comparison tool (Human Scale). Answer the usability question briefly and concretely from it. Sizes in mm; say so when unsure.') + '\n\n[' + L('장면', 'Scene') + ']\n' + askScene().slice(0, 1800) + '\n\n[' + L('질문', 'Question') + ']\n' + q;
  const via = b.dataset.via;
  if (via === 'copy') { try { await navigator.clipboard.writeText(p); out.hidden = false; out.textContent = L('복사했어요. 쓰는 AI에 붙여넣어 물어보세요.', 'Copied. Paste it into the AI you use.'); } catch { out.hidden = false; out.textContent = p; } return; }
  if (via === 'gemini') { try { await navigator.clipboard.writeText(p); } catch {} out.hidden = false; out.textContent = L('질문을 복사했어요. 열린 Gemini 창에 붙여넣으세요.', 'Question copied. Paste it into the Gemini tab.'); window.open('https://gemini.google.com/app', '_blank', 'noopener'); return; } // Gemini takes no question in its link, so it goes on the clipboard
  window.open((via === 'claude' ? 'https://claude.ai/new?q=' : 'https://chatgpt.com/?q=') + encodeURIComponent(p), '_blank', 'noopener');
}));
$('ckAsk').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $('askQ').value.trim(), out = $('askA'); if (q.length < 2 || $('askGo').disabled) return;
  const scene = askScene();
  $('askGo').disabled = true; out.hidden = false; out.classList.add('wait'); out.textContent = L('생각하는 중…', 'Thinking…');
  try {
    const r = await fetch(ASK_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, scene, lang: LANG }) });
    const j = await r.json().catch(() => ({}));
    out.textContent = r.ok && j.a ? j.a : r.status === 429 ? L('질문이 많아요. 잠시 뒤에 다시 물어봐 주세요.', 'Too many questions. Please try again shortly.') : r.status === 503 && j.error === 'not-configured' ? L('이 사이트에서 바로 답하는 기능은 아직 꺼져 있어요. 위 "내 AI로 묻기"의 Claude·ChatGPT·Gemini 아이콘을 눌러 주세요.', 'Answers on this site are off for now. Use "Ask in your own AI" above (Claude or ChatGPT).') : j.refused ? L('이 질문에는 답하기 어려워요. 다르게 물어봐 주세요.', 'That one can\'t be answered. Try asking another way.') : L('답을 받지 못했어요. 다시 시도해 주세요.', 'No answer came back. Please try again.');
  } catch { out.textContent = L('연결이 안 돼요. 다시 시도해 주세요.', 'Could not connect. Please try again.'); }
  out.classList.remove('wait'); $('askGo').disabled = false;
});
const BOARD_API = /\.vercel\.app$/.test(location.hostname) ? '/api/guestbook' : 'https://human-scale.vercel.app/api/guestbook'; // GitHub Pages has no server: it asks the Vercel one

/* ---------- the product card, the checks and everything that follows the state ---------- */
let lastSource = S.source;
function sync2() {
  syncWho(); syncActs(); syncViews2(); syncLooks(); syncLangBtn();
  { const k = S.source === 'box' ? S.pkey : null, src = k ? THUMB(k) : '', im = $('prodThumb'); if (im.getAttribute('src') !== src) { if (src) im.src = src; else im.removeAttribute('src'); } im.parentElement.classList.toggle('none', !src); const P = dims(); $('prodSize').textContent = `${mmi(P.W)} × ${mmi(P.D)} × ${mmi(P.H)} mm`; }
  if (S.E) { $('verdictDot').dataset.lv = S.E.verdict; $('checkLead').textContent = S.E.summary; $('btnChecks').setAttribute('aria-description', S.E.summary); if (popOpen === 'checks') requestAnimationFrame(ckInline); }
  if (S.source !== lastSource) { if (S.source === 'model' && popOpen === 'product') closePop(); lastSource = S.source; }
  for (const m of document.querySelectorAll('.more')) m.upd && m.upd();
}
{ const f = syncUI; syncUI = function () { f(); sync2(); }; }

/* the side panes: a chevron at the foot while there is more below; pressed, it scrolls on */
for (const m of document.querySelectorAll('.more')) {
  const p = $(m.dataset.for);
  m.upd = () => m.classList.toggle('end', p.scrollTop + p.clientHeight >= p.scrollHeight - 8);
  p.addEventListener('scroll', m.upd, { passive: true }); new ResizeObserver(m.upd).observe(p);
  m.addEventListener('click', () => p.scrollBy({ top: Math.max(120, p.clientHeight * 0.7), behavior: 'smooth' }));
}
{ // the product chooser: "bring in your own model" sits to the right of the product shown, not in a row of its own
  const card = $('myModelCard'), stick = document.querySelector('#popProduct .pstick');
  stick.append(card); // on phones too: products on the left, your own model on the right
}
{ // material: ‹ › step through the swatches, like the colour's
  const seg = () => $('matRows').querySelector('.seg.matsw'), btns = () => { const s = seg(); return s ? [...s.children].filter((b) => !b.hidden && !b.disabled) : []; };
  const at = () => btns().findIndex((b) => b.getAttribute('aria-pressed') === 'true');
  const sync = () => { const n = btns().length, i = at(); $('matPrev').disabled = n < 2 || i <= 0; $('matNext').disabled = n < 2 || i < 0 || i >= n - 1; };
  const step = (d) => { const b = btns()[at() + d]; if (b) b.click(); sync(); };
  $('matPrev').addEventListener('click', () => step(-1)); $('matNext').addEventListener('click', () => step(1));
  new MutationObserver(sync).observe($('matRows'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden', 'disabled'] });
}
{ // the places table: every word on one line; when one is too long for its box, all the words a little smaller together
  const seg = $('placeSeg');
  const fit = () => {
    seg.style.setProperty('--place-fs', '12px');
    let k = 1; for (const b of seg.querySelectorAll('button')) if (!b.hidden && b.clientWidth && b.scrollWidth > b.clientWidth) k = Math.min(k, (b.clientWidth - 1) / b.scrollWidth);
    if (k < 1) seg.style.setProperty('--place-fs', `${Math.max(9.5, Math.floor(12 * k * 4) / 4)}px`);
  };
  new ResizeObserver(fit).observe(seg);
  new MutationObserver(fit).observe(seg, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
}
{ // the view's background: none at first (a saved PNG comes out see-through), or any colour, picked in a small window by the button; kept for the next visit
  const BGS = ['', '#ffffff', '#f2f1ed', '#e6e8eb', '#efe7da', '#d2d4d6', '#1d1e1f'], root = document.documentElement, btn = $('bgBtn');
  const norm = (v) => { v = String(v || '').trim().replace(/^#?/, '#').toLowerCase(); if (/^#[0-9a-f]{3}$/.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); return /^#[0-9a-f]{6}$/.test(v) ? v : null; };
  let cur = (() => { try { return norm(localStorage.getItem('hs-bg')) || ''; } catch { return ''; } })(), pop = null;
  const sync = () => {
    if (!pop) return;
    for (const b of pop.querySelectorAll('[data-bg]')) b.setAttribute('aria-pressed', String(b.dataset.bg === cur));
    pop.querySelector('input[type=color]').value = cur || '#ffffff'; const hx = pop.querySelector('.bghex'); if (document.activeElement !== hx) hx.value = cur ? cur.slice(1).toUpperCase() : '';
    hx.placeholder = L('투명', 'NONE');
  };
  const set = (v, keep) => {
    cur = v; BG_CLEAR = !cur; if (cur) root.style.setProperty('--viewport', cur); else root.style.removeProperty('--viewport');
    $('bgDot').classList.toggle('clear', BG_CLEAR); btn.title = BG_CLEAR ? L('배경: 투명', 'Background: none') : L(`배경: ${cur.toUpperCase()}`, `Background: ${cur.toUpperCase()}`);
    if (keep !== false) { try { localStorage.setItem('hs-bg', cur); } catch {} }
    applyTheme(); refresh({}); sync();
  };
  const close = () => { if (!pop || pop.hidden) return; pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const place = () => {
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let x = r.right + 8, y = r.top - 8; if (x + w > innerWidth - 8) x = Math.max(8, r.left + r.width / 2 - w / 2); if (x + w > innerWidth - 8) x = innerWidth - 8 - w;
    if (x < r.right && x + w > r.left) y = r.bottom + 6; // no room beside it: under it
    if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - 8 - h);
    Object.assign(pop.style, { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` });
  };
  const open = () => {
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'colpop bgpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true;
      pop.innerHTML = `<div class="cphead"><b></b><button type="button" class="cpx">×</button></div><div class="bgsw">${BGS.map((c) => `<button type="button" data-bg="${c}" class="${c ? '' : 'clear'}" style="${c ? `background:${c}` : ''}"></button>`).join('')}</div><div class="bgrow"><label class="bgpick"><input type="color"><span></span></label><span class="bghash">#</span><input type="text" class="bghex" maxlength="7" spellcheck="false" autocomplete="off"></div>`;
      pop.addEventListener('click', (e) => { const b = e.target.closest('[data-bg]'); if (b) set(b.dataset.bg); if (e.target.closest('.cpx')) { close(); btn.focus(); } });
      const cp = pop.querySelector('input[type=color]'), hx = pop.querySelector('.bghex');
      cp.addEventListener('input', () => set(cp.value, false)); cp.addEventListener('change', () => set(cp.value));
      hx.addEventListener('input', () => { const v = norm(hx.value); if (v && hx.value.replace('#', '').length === 6) set(v); });
      hx.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const v = hx.value.trim() ? norm(hx.value) : ''; if (v !== null) set(v); hx.blur(); } });
      hx.addEventListener('blur', sync);
      document.body.append(pop);
      document.addEventListener('pointerdown', (e) => { if (pop && !pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(); }, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop && !pop.hidden) { close(); btn.focus(); } });
      addEventListener('resize', () => { if (pop && !pop.hidden) place(); });
      document.addEventListener('scroll', () => { if (pop && !pop.hidden) { const r = btn.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) close(); else place(); } }, true); // a scrolled panel: it goes along with the button, and shuts once that is out of sight
    }
    pop.querySelector('.cphead b').textContent = L('배경색', 'Background');
    pop.setAttribute('aria-label', L('배경색 고르기', 'Pick a background'));
    pop.querySelector('.cpx').setAttribute('aria-label', L('닫기', 'Close'));
    pop.querySelector('.bgpick span').textContent = L('직접 고르기', 'Custom');
    for (const b of pop.querySelectorAll('[data-bg]')) { const t = b.dataset.bg ? b.dataset.bg.toUpperCase() : L('투명', 'None'); b.title = t; b.setAttribute('aria-label', t); }
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); sync(); place();
  };
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  set(cur, false);
  btn.addEventListener('click', () => { if (pop && !pop.hidden) close(); else open(); });
}
{ // the light: day or night, brightness, colour and the soft room light round the scene, in a small window by the sun button left of the lens; kept for the next visit
  const btn = $('lightBtn'); let pop = null;
  const ROWS = [['bri', '밝기', 'Brightness'], ['tone', '색', 'Colour'], ['amb', '은은한 빛', 'Soft light'], ['air', '공기', 'Air']];
  const close = () => { if (!pop || pop.hidden) return; pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const toneTxt = (v) => (v === 50 ? L('기본', 'Neutral') : v > 50 ? L(`따뜻 ${v - 50}`, `Warm ${v - 50}`) : L(`차갑 ${50 - v}`, `Cool ${50 - v}`));
  const title = () => { btn.title = L(`조명 · ${LT.night ? '밤' : '낮'} · 밝기 ${LT.bri}%`, `Light · ${LT.night ? 'night' : 'day'} · ${LT.bri}%`); $('nightBtn').setAttribute('aria-pressed', String(LT.night)); };
  { const sl = setLight; setLight = function (...a) { const r = sl.apply(this, a); title(); return r; }; }
  const sync = () => { if (!pop) return;
    for (const [k] of ROWS) { const r = pop.querySelector(`input[data-k="${k}"]`); r.value = LT[k]; pop.querySelector(`.litval[data-k="${k}"]`).textContent = k === 'tone' ? toneTxt(LT.tone) : LT[k] + '%'; }
    for (const b of pop.querySelectorAll('.litseg button')) b.setAttribute('aria-pressed', String((b.dataset.n === '1') === LT.night));
    pop.querySelector('.reset').disabled = lightIsDef(); };
  const set = (o, keep) => { setLight(o, keep !== false); title(); refresh({}); sync(); };
  const place = () => { const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; let x = r.left + r.width / 2 - w / 2, y = r.top - h - 8; if (y < 8) y = r.bottom + 6; x = Math.max(8, Math.min(x, innerWidth - 8 - w)); if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - 8 - h); Object.assign(pop.style, { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` }); };
  const open = () => {
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'colpop litpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true;
      pop.innerHTML = '<div class="cphead"><b></b><button type="button" class="cpx">×</button></div><div class="litseg" role="group"><button type="button" data-n="0"></button><button type="button" data-n="1"></button></div>'
        + ROWS.map(([k]) => `<div class="litrow"><span class="litlab" data-k="${k}"></span><input type="range" min="0" max="100" step="1" data-k="${k}"${k === 'tone' ? ' class="tone"' : ''}><span class="litval" data-k="${k}"></span></div>`).join('')
        + '<div class="litfoot"><button type="button" class="reset btn"></button></div>';
      for (const r of pop.querySelectorAll('input')) { r.addEventListener('input', () => set({ [r.dataset.k]: +r.value }, false)); r.addEventListener('change', () => set({ [r.dataset.k]: +r.value })); }
      pop.addEventListener('click', (e) => { const sg = e.target.closest('.litseg button'); if (sg) set({ night: sg.dataset.n === '1' }); if (e.target.closest('.reset')) set(Object.assign({}, LIGHT_DEF)); if (e.target.closest('.cpx')) { close(); btn.focus(); } });
      document.body.append(pop);
      document.addEventListener('pointerdown', (e) => { if (pop && !pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close(); }, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop && !pop.hidden) { close(); btn.focus(); } });
      addEventListener('resize', () => { if (pop && !pop.hidden) place(); });
    }
    pop.querySelector('.cphead b').textContent = L('조명', 'Light'); pop.setAttribute('aria-label', L('조명', 'Light'));
    pop.querySelector('.cpx').setAttribute('aria-label', L('닫기', 'Close')); pop.querySelector('.litseg').setAttribute('aria-label', L('낮과 밤', 'Day or night'));
    const [d, n] = pop.querySelectorAll('.litseg button'); d.textContent = L('낮', 'Day'); n.textContent = L('밤', 'Night');
    for (const [k, ko, en] of ROWS) { pop.querySelector(`.litlab[data-k="${k}"]`).textContent = L(ko, en); pop.querySelector(`input[data-k="${k}"]`).setAttribute('aria-label', L(ko, en)); }
    pop.querySelector('.reset').textContent = L('기본값', 'Default');
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); sync(); place();
  };
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false'); title();
  btn.addEventListener('click', () => { if (pop && !pop.hidden) close(); else open(); });
  $('nightBtn').addEventListener('click', () => set({ night: !LT.night })); // day and night in one press
}
const PV = new URLSearchParams(location.search).has('pv'); // this page inside the product list's preview: the view alone
if (PV) {
  document.documentElement.classList.add('pv'); $('welcome').hidden = true;
  window.__pv = (o) => { // the person here as in the page, then the product pointed at, in use
    applyPreset(o.k);
    Object.assign(S, { persona: o.persona, height: o.height, bmi: o.bmi, posture: o.posture, view: 'third' });
    refresh({ rebuild: true, refit: true }); play();
  };
} else { // the list's preview: a copy of this page beside it, showing the person using the product pointed at; the page's own settings never touched
  let box = null, fr = null, want = null, ready = false, shown = null;
  const fine = () => matchMedia('(hover: hover) and (min-width: 861px)').matches;
  const send = () => { if (!ready || !want || !fr.contentWindow.__pv) return; const key = [want, S.persona, S.height, S.bmi, S.posture].join('|'); if (key === shown) return; shown = key; fr.contentWindow.__pv({ k: want, persona: S.persona, height: S.height, bmi: S.bmi, posture: S.posture }); };
  const place = () => {
    if (!box) return;
    const r = $('popProduct').getBoundingClientRect(), room = r.left - 24;
    if (popOpen !== 'product' || !fine() || room < 220 || !r.width) { box.hidden = true; return; }
    const w = Math.min(320, room), h = Math.min(Math.round(w * 1.3), r.height);
    Object.assign(box.style, { left: `${r.left - 12 - w}px`, top: `${r.top}px`, width: `${w}px`, height: `${h}px` }); box.hidden = false;
  };
  const open = () => {
    if (!fine()) return;
    if (!box) {
      box = document.createElement('div'); box.className = 'pvbox'; box.hidden = true;
      const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      box.innerHTML = `<div class="pvbar"><button type="button" data-step="-2">${ic('M7 6v12M17 6l-6 6 6 6')}</button><button type="button" data-step="-1">${ic('M15 6l-6 6 6 6')}</button><span class="pvname"></span><button type="button" data-step="1">${ic('M9 6l6 6-6 6')}</button><button type="button" data-step="2">${ic('M17 6v12M7 6l6 6-6 6')}</button></div>`;
      box.querySelector('.pvbar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) step(+b.dataset.step); });
      fr = document.createElement('iframe'); fr.tabIndex = -1; fr.title = 'preview'; fr.setAttribute('aria-hidden', 'true'); fr.src = `${location.pathname}?pv=1`;
      fr.addEventListener('load', () => { const t = setInterval(() => { if (fr.contentWindow && fr.contentWindow.__pv) { clearInterval(t); ready = true; send(); } }, 100); });
      box.prepend(fr); document.body.append(box); addEventListener('resize', place);
      $('popProduct').addEventListener('animationend', place); // the list rises into place as it opens: line up with where it ends, not where it was mid-way
    }
    if (!want && S.source === 'box' && PRESETS[S.pkey]) want = S.pkey;
    place(); label(); send();
  };
  // the list in its order, a family as its first size (as its chip shows it), each with its category: < > one product, |< >| one category
  const LIST = PRESET_GROUPS.flatMap(([, keys], g) => keys.map((k) => (k.startsWith('fam:') ? { k: FAMILIES[k.slice(4)].sizes[0][0], fam: k.slice(4), g } : { k, g })));
  const at = () => { const f = want && familyOf(want); return LIST.findIndex((o) => (f ? o.fam === f : o.k === want)); };
  const label = () => {
    if (!box) return; const o = LIST[at()], el = box.querySelector('.pvname');
    if (!o) { el.textContent = ''; return; }
    const F = o.fam && FAMILIES[o.fam], gn = PRESET_GROUPS[o.g][0];
    el.innerHTML = ''; el.append(F ? L(F.ko, F.en) : presetName(o.k)); const s = document.createElement('small'); s.textContent = L(gn[0], gn[1]); el.append(s);
    const t = [[-2, L('이전 카테고리', 'Previous category')], [-1, L('이전 제품', 'Previous product')], [1, L('다음 제품', 'Next product')], [2, L('다음 카테고리', 'Next category')]];
    for (const [d, s2] of t) { const b = box.querySelector(`[data-step="${d}"]`); b.title = s2; b.setAttribute('aria-label', s2); }
  };
  const step = (d) => {
    const n = LIST.length; let i = at(); if (i < 0) i = 0;
    if (Math.abs(d) === 1) i = (i + d + n) % n;
    else { const G = PRESET_GROUPS.length, g = (LIST[i].g + (d > 0 ? 1 : -1) + G) % G; i = LIST.findIndex((o) => o.g === g); } // the first product of the category before or after
    want = LIST[i].k; label(); send();
  };
  const sp = showPrev; showPrev = function (k, name, leaving) { sp(k, name); if (PRESETS[k] && !leaving) { want = k; if (box && !box.hidden) { label(); send(); } } }; // off the list: the preview keeps what was last pointed at, to step on from with the bar
  new MutationObserver(() => { if (popOpen === 'product') requestAnimationFrame(open); else if (box) box.hidden = true; }).observe($('pops'), { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (popOpen === 'product') requestAnimationFrame(open); else if (box) box.hidden = true; }).observe($('popProduct'), { attributes: true, attributeFilter: ['hidden'] });
}
{ // turntable: the 3D view turns slowly round the person and the product by itself, in the 3rd-person view; another view or a second press stops it
  const b = $('btnTurn');
  const set = (on) => { controlsP.autoRotate = on; controlsP.autoRotateSpeed = 2.4; b.setAttribute('aria-pressed', String(on)); }; // about 25 s a turn
  b.addEventListener('click', () => { const on = !controlsP.autoRotate; if (on && S.view !== 'third') setView('third'); set(on); });
  const sv = setView; setView = function (...a) { const r = sv.apply(this, a); if (S.view !== 'third' && controlsP.autoRotate) set(false); return r; };
  turnOff = () => { stop(); set(false); }; // a scene opened from a code: held still where it was
  // on opening the site: five seconds turning round the person and the product, out and back, then still; a touch or drag in the view stops it at once
  let intro = 0; const stop = () => { if (intro) { clearTimeout(intro); intro = 0; set(false); } };
  const start = () => { if (SCENE_HOLD || intro || PV || controlsP.autoRotate || S.view !== 'third' || matchMedia('(prefers-reduced-motion: reduce)').matches) return; set(true); controlsP.autoRotateSpeed = -2.4; intro = setTimeout(() => { controlsP.autoRotateSpeed = 2.4; intro = setTimeout(() => { intro = 0; set(false); }, 2500); }, 2500); }; // out a little and back: it settles where the view was framed, not past it (a turn the one way ended behind the person)
  canvas.addEventListener('pointerdown', stop); canvas.addEventListener('wheel', stop, { passive: true }); b.addEventListener('click', () => { clearTimeout(intro); intro = 0; }, true);
  const w = $('welcome'); if (w.hidden) setTimeout(start, 900); else new MutationObserver((_, mo) => { if (w.hidden) { mo.disconnect(); setTimeout(start, 400); } }).observe(w, { attributes: true, attributeFilter: ['hidden'] }); // after the welcome is closed
}
{ // a first visit: once the welcome is closed, short pointers shown once each, one after the other: where the products are, then that Play shows it in use
  const app = document.querySelector('.app');
  const TIPS = [
    { key: 'hs-hint-turn', mid: true, el: () => canvas, text: () => L('드래그해서 돌려볼 수 있어요', 'Drag to turn it round') },
    { key: 'hs-hint-list', el: () => $('toProducts'), text: () => L('제품 목록에서 골라 보세요', 'Pick a product from the list') },
    { key: 'hs-hint-scene', el: () => $('btnScene'), text: () => L('지금 설정을 코드로 저장하고, 다른 사람 장면도 구경해 보세요', 'Save your setup as a code, and see what others made') },
    { key: 'hs-hint-play', up: true, el: () => $('btnPlay').closest('.act') || $('btnPlay'), text: () => L('눌러서 사용하는 모습을 재생해 보세요', 'Press to watch it in use') },
  ];
  const seen = (t) => { try { return !!localStorage.getItem(t.key); } catch { return true; } };
  let tip = null, cur = null, timer = 0, io = null;
  let rs = 0; const onScroll = () => { hide(); clearTimeout(rs); rs = setTimeout(next, 1200); }; // a scroll puts it away for now; it comes back once the scrolling stops
  const off = () => { removeEventListener('resize', hide); document.removeEventListener('scroll', onScroll, true); clearTimeout(timer); };
  const hide = () => { if (!tip) return; tip.remove(); tip = null; off(); cur = null; }; // gone for now, to come back later (the layout changed under it)
  const done = () => { if (!tip) return; const t = cur; tip.remove(); tip = null; off(); cur = null; try { localStorage.setItem(t.key, '1'); } catch {} setTimeout(next, 700); }; // seen: the next one, a moment later
  const inView = (r) => r.width && r.bottom > 0 && r.top < innerHeight && r.left >= 0 && r.right <= innerWidth;
  const next = () => {
    if (PV || tip || !$('welcome').hidden || app.classList.contains('full') || app.classList.contains('focus') || popOpen) return; // not in the preview copy, over a pop-up or in the view alone
    const t = TIPS.find((x) => !seen(x)); if (!t) return;
    const btn = t.el(), r = btn.getBoundingClientRect();
    if (!inView(r)) { // its pane not on screen (a phone on another tab): when it comes into sight
      if (io) io.disconnect();
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); io = null; setTimeout(next, 300); } }, { threshold: 1 }); io.observe(btn); return;
    }
    cur = t; tip = document.createElement('div'); tip.className = 'coach'; tip.setAttribute('role', 'status');
    tip.innerHTML = `<span>${t.text()}</span><button type="button" aria-label="${L('닫기', 'Close')}">×</button>`;
    document.body.append(tip);
    const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
    let up = !!t.up; if (up && r.top - h - 10 < 8) up = false; else if (!up && !t.mid && r.bottom + 10 + h > innerHeight - 8) up = true; // above or below as asked, flipped where there is no room
    tip.style.top = `${t.mid ? r.top + r.height * 0.7 : up ? r.top - h - 10 : r.bottom + 10}px`;
    tip.classList.toggle('mid', !!t.mid); tip.classList.toggle('up', !t.mid && up); // the view itself: in it, low down, no pointer; above its button: the pointer under it, down to it
    tip.style.setProperty('--ax', `${r.left + r.width / 2 - parseFloat(tip.style.left)}px`);
    tip.addEventListener('click', done); btn.addEventListener(t.mid ? 'pointerdown' : 'click', () => { if (cur === t) done(); }, { once: true });
    addEventListener('resize', hide); document.addEventListener('scroll', onScroll, true); // it does not follow a scroll: it steps aside until the scrolling stops
    timer = setTimeout(done, 9000);
  };
  new MutationObserver(() => { if (app.classList.contains('full') || app.classList.contains('focus')) hide(); else setTimeout(next, 500); }).observe(app, { attributes: true, attributeFilter: ['class'] }); // the view alone: the pointers wait for the panels
  new MutationObserver(() => { if (popOpen) hide(); else setTimeout(next, 500); }).observe($('pops'), { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', () => setTimeout(next, 500));
  if ($('welcome').hidden) setTimeout(next, 900);
  else new MutationObserver((_, mo) => { if ($('welcome').hidden) { mo.disconnect(); setTimeout(next, 400); } }).observe($('welcome'), { attributes: true, attributeFilter: ['hidden'] });
}
applyLang(); updateToast(); refresh({ refit: true });
syncChipView(); // the example pictures are defined by now

let openCoffee = () => {}; // the coffee card: openCoffee(onDownload?) — with onDownload, it has a download button under the QR
{ // after an image download: once per visit, a small ask for a coffee; it goes by itself after a while (3D files ask before, in the card)
  const bar = $('coffee'); let asked = false, timer = 0;
  const hide = () => { bar.hidden = true; clearTimeout(timer); };
  bar.querySelector('.cfx').addEventListener('click', hide);
  bar.querySelector('.cfgo').addEventListener('click', hide);
  const f = saveBytes;
  saveBytes = async function (...a) { const r = await f(...a); if (r === 'saved' && !asked && a[2] === 'image/png') { asked = true; setTimeout(() => { bar.hidden = false; timer = setTimeout(hide, 12000); }, 700); } return r; };
}
{ // support: a QR to scan on a computer; on a phone the KakaoPay link itself
  const URL_TIP = 'https://qr.kakaopay.com/Ej8AGdTET', pop = $('tipPop'), dl = pop.querySelector('.tipdl');
  const phone = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
  let back = null, go = null;
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const close = () => { if (pop.hidden) return; pop.hidden = true; go = null; document.removeEventListener('keydown', esc, true); back && back.focus(); };
  openCoffee = (onDownload) => {
    back = document.activeElement; go = onDownload || null; dl.hidden = !go;
    const ph = phone(); pop.classList.toggle('phone', ph); pop.querySelector('.tipqra').tabIndex = ph ? 0 : -1; pop.hidden = false; document.addEventListener('keydown', esc, true);
    (go ? dl : pop.querySelector('.tipx')).focus();
  };
  dl.addEventListener('click', () => { const g = go; close(); g && g(); });
  for (const b of document.querySelectorAll('[data-tip]')) b.addEventListener('click', () => { if (phone()) { window.open(URL_TIP, '_blank', 'noopener'); return; } openCoffee(); });
  pop.querySelector('.tipx').addEventListener('click', close);
  pop.addEventListener('click', (e) => { if (e.target === pop) close(); });
  // the 3D and drawing downloads: the card comes first, its button downloads
  let pass = false;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#btnExport, #btnVector'); if (!b || pass || b.disabled) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const fx = typeof EXP_FMT === 'undefined' || EXP_FMT === 'zip' ? 'zip' : EXP_FMT.toUpperCase(); dl.textContent = b.id === 'btnVector' ? (() => { const v = typeof VEC_FMT === 'undefined' || VEC_FMT === 'zip' ? 'SVG · DXF' : VEC_FMT.toUpperCase(); return L(`이번에는 건너뛰고 도면 받기 (${v})`, `Skip this time, download the drawing (${v})`); })() : L(`이번에는 건너뛰고 3D 파일 받기 (${fx})`, `Skip this time, download the 3D file (${fx})`);
    openCoffee(() => { pass = true; b.click(); pass = false; });
  }, true);
}

{ // the drawing's note: real size only in the flat views
  const hint = () => { $('vecHint').textContent = isTrueScale() ? L(`지금 보기(${S.view === 'top' ? '평면' : S.view === 'side' ? '측면' : '정면'})는 1:1 실제 크기(mm)로 받아져요. 보이는 선만 담겨요.`, `This view (${S.view}) comes out 1:1, real size in mm. Only the lines you can see.`) : L('지금 보기는 화면 모양 그대로예요(실척 아님). 1:1 도면은 정면·측면·평면 보기에서 받아 주세요.', 'This view comes out as on screen (not to scale). For 1:1, use the front, side or top view.'); };
  $('btnExpOpen').addEventListener('click', hint); hint();
}

/* the owner's view of the import-error log: open the site with #importlog, give the guestbook password */
{
  const show = async () => {
    if (location.hash !== '#importlog') return;
    const pw = prompt(L('관리자 비밀번호', 'Owner password')); if (!pw) return;
    const api = /\.vercel\.app$/.test(location.hostname) ? '/api/importlog' : 'https://human-scale.vercel.app/api/importlog';
    const call = (b) => fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...b, pw }) }).then((r) => r.json().then((j) => ({ ok: r.ok, j })));
    let res; try { res = await call({ list: true }); } catch { alert(L('불러오지 못했어요', 'Could not load')); return; }
    if (!res.ok) { alert(res.j.error === 'wrong-password' ? L('비밀번호가 틀렸어요', 'Wrong password') : res.j.error === 'locked' ? L('잠시 후 다시 해 주세요', 'Try again later') : L('불러오지 못했어요', 'Could not load') + ' (' + res.j.error + ')'); return; }
    const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto;padding:20px;font:13px/1.45 var(--font-body,system-ui);color:#111';
    const rows = res.j.items.map((x) => `<tr><td>${esc(new Date(x.t).toLocaleString())}</td><td>${esc(x.name)}</td><td>${esc(x.ext)}</td><td style="text-align:right">${kb(x.size)}</td><td>${esc(x.err)}</td><td style="font-family:monospace;font-size:11px">${esc(x.head)}</td><td style="font-size:11px;color:#777">${esc(x.ua)}</td></tr>`).join('');
    box.innerHTML = `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><b style="font-size:16px">${L('모델 불러오기 오류', 'Model import errors')} · ${res.j.items.length}</b><span style="flex:1"></span><button type="button" data-a="clear">${L('모두 지우기', 'Clear all')}</button><button type="button" data-a="close">${L('닫기', 'Close')}</button></div>`
      + (rows ? `<table style="border-collapse:collapse;width:100%"><thead><tr style="text-align:left;border-bottom:1px solid #ccc"><th>${L('시간', 'Time')}</th><th>${L('파일', 'File')}</th><th>${L('형식', 'Type')}</th><th>${L('크기', 'Size')}</th><th>${L('오류', 'Error')}</th><th>${L('첫 바이트', 'First bytes')}</th><th>${L('브라우저', 'Browser')}</th></tr></thead><tbody>${rows}</tbody></table>` : `<p>${L('아직 기록된 오류가 없어요.', 'No errors logged yet.')}</p>`);
    box.querySelectorAll('th').forEach((c) => { c.style.whiteSpace = 'nowrap'; }); box.querySelectorAll('td,th').forEach((c) => { c.style.padding = '6px 8px'; c.style.borderBottom = '1px solid #eee'; c.style.verticalAlign = 'top'; });
    box.addEventListener('click', async (e) => { const a = e.target.dataset && e.target.dataset.a; if (a === 'close') { box.remove(); history.replaceState(null, '', location.pathname + location.search); } else if (a === 'clear' && confirm(L('기록을 모두 지울까요?', 'Clear the whole log?'))) { const r = await call({ clear: true }).catch(() => null); if (r && r.ok) { box.remove(); location.hash = ''; } } });
    document.body.appendChild(box);
  };
  addEventListener('hashchange', show); setTimeout(show, 800);
}

/* ---------- scenes: the whole setup as a code (product, size, colour, person, pose, place, view, camera) ----------
   The code pasted into the product search (or opened as ?scene=…) brings it all back; scenes can be kept here or shared in a gallery. */
var SCENE_HOLD, turnOff; // set by the turntable above (declared here, so not reset)
const SCENE_KEYS = [...HKEYS, 'color', 'lens', 'lensFP', 'guides', 'ceil', 'nod', 'vanLvl', 'dinLvl', 'ghost', 'deskNoMon', 'ctrlTop', 'ctrlWant', 'itemMode', 'cookOff', 'supOff'];
const SCENE_API = /\.vercel\.app$/.test(location.hostname) ? '/api/scenes' : 'https://human-scale.vercel.app/api/scenes';
const SCENE_RE = /HS1-[A-Za-z0-9_-]{16,}/;
const isShort = (t) => { const v = String(t || '').trim(); return /^[A-HJKMNP-Z2-9]{7}$/i.test(v) && /\d/.test(v) && /[a-z]/i.test(v); }; // a 7-character code: the scene kept on the server under it
const sceneIsCode = (t) => SCENE_RE.test(String(t || '')) || isShort(t);
const shortMemo = new Map();
async function shortCode(long) { // the same scene, the same short code; none if the server can't be reached (the long code still works)
  if (shortMemo.has(long)) return shortMemo.get(long);
  try { const r = await fetch(SCENE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ save: long }) }); if (!r.ok) return null; const { id } = await r.json(); if (id) shortMemo.set(long, id); return id || null; } catch { return null; }
}
const r4 = (v) => Math.round(v * 1e4) / 1e4, b64u = (u8) => { let t = ''; for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function squeeze(u8, how) { const cs = how === 'in' ? new DecompressionStream('deflate-raw') : new CompressionStream('deflate-raw'); return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer()); }
function sceneState() {
  const st = {}; for (const k of SCENE_KEYS) if (S[k] !== undefined && S[k] !== null) st[k] = S[k];
  if (S.source === 'model') { st.source = 'box'; st.preset = st.pkey = 'box'; } // an imported model file is not in the code: a box of its size stands in
  st.view = S.view; st.flip = !!S.viewFlip;
  st.cam = { p: perspCam.position.toArray().map(r4), t: controlsP.target.toArray().map(r4), op: orthoCam.position.toArray().map(r4), ot: controlsO.target.toArray().map(r4), oz: r4(orthoCam.zoom), fp: [r4(fpLook.yaw), r4(fpLook.pitch)] };
  return st;
}
const codeOf = async (st) => 'HS1-' + b64u(await squeeze(new TextEncoder().encode(JSON.stringify(st)))); // any state as a code (the default scene's, for its copy button)
async function sceneCode() { for (const C of [controlsO, controlsP]) { const d = C.enableDamping; C.enableDamping = false; C.update(); C.enableDamping = d; } // a turn still easing out: settled first
  return 'HS1-' + b64u(await squeeze(new TextEncoder().encode(JSON.stringify(sceneState())))); }
async function readScene(code) { try { if (isShort(code)) { const r = await fetch(`${SCENE_API}?c=${encodeURIComponent(String(code).trim().toUpperCase())}`); if (!r.ok) return null; code = (await r.json()).code; } const m = String(code).match(SCENE_RE); if (!m) return null; const st = JSON.parse(new TextDecoder().decode(await squeeze(unb64u(m[0].slice(4)), 'in'))); return st && typeof st === 'object' && st.pkey ? st : null; } catch { return null; } }
async function applyScene(code) { const st = await readScene(code); return st ? applyState(st) : false; }
function applyState(st) {
  if (hist.timer) commit();
  SCENE_HOLD = true; if (turnOff) turnOff();
  const keep = {}; for (const k of SCENE_KEYS) if (k in st) keep[k] = st[k];
  if (!keep.surf) keep.surf = {}; if (!keep.det) keep.det = {};
  for (const k of ['stoop', 'step', 'color', 'ctrlTop', 'ctrlWant']) if (!(k in st)) keep[k] = null;
  Object.assign(S, keep); S.model = null; if (S.source === 'model') S.source = 'box';
  anim.lift = S.lift || 0;
  closePop(); setView(st.view || 'third', true); S.viewFlip = !!st.flip;
  refresh({ rebuild: true, refit: true });
  const c = st.cam; if (c) { // the camera exactly where it was
    if (c.p && c.t) { perspCam.position.fromArray(c.p); controlsP.target.fromArray(c.t); }
    if (c.op && c.ot) { orthoCam.position.fromArray(c.op); controlsO.target.fromArray(c.ot); orthoCam.zoom = c.oz || 1; orthoCam.updateProjectionMatrix(); }
    if (c.fp) { fpLook.yaw = c.fp[0]; fpLook.pitch = c.fp[1]; }
    for (const C of [controlsO, controlsP]) { const d = C.enableDamping; C.enableDamping = false; C.update(); C.enableDamping = d; }
    camMoved = true;
  }
  commit(); syncLens();
  return true;
}
const sceneProd = () => `${prodName()} ${S.w}×${S.d}×${S.h}`;
const myScenes = () => { try { return JSON.parse(localStorage.getItem('hs-scenes') || '[]'); } catch { return []; } };
const setMyScenes = (a) => { try { localStorage.setItem('hs-scenes', JSON.stringify(a.slice(0, 60))); } catch {} };
let sceneSort = 'top', scenePw = '', sceneFresh = false; // sceneFresh: past the edge's 20 s copy, right after sharing // scenePw: the owner's delete password, once it has worked, for this page only
const sceneLiked = () => { try { return new Set(JSON.parse(localStorage.getItem('hs-scene-liked') || '[]')); } catch { return new Set(); } };
function sceneThumb(n = 240) { // the view as it is, a square from its middle, small (a JPEG data URL)
  const mk = marker.visible; marker.visible = false; drawScene();
  const gl = renderer.domElement, w = gl.width, h = gl.height, k = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, n, n); x.drawImage(gl, (w - k) / 2, (h - k) / 2, k, k, 0, 0, n, n);
  marker.visible = mk; drawScene();
  return c.toDataURL('image/jpeg', 0.78);
}
function sceneOg() { // the view as it is, wide (1.91:1) for chat-app link previews, with the site's name in a corner
  const mk = marker.visible; marker.visible = false; drawScene();
  const gl = renderer.domElement, w = gl.width, h = gl.height, W = 1000, H = 524, c = document.createElement('canvas'); c.width = W; c.height = H;
  let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; }
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.drawImage(gl, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, W, H);
  marker.visible = mk; drawScene();
  x.font = '700 26px Inter, Pretendard, sans-serif'; const t1 = 'Human', t2 = 'Scale', a = x.measureText(t1).width, g = 10, dash = 26, bw = a + g * 2 + dash + x.measureText(t2).width + 36;
  x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(24, H - 70, bw, 46); x.fillStyle = '#1a1a1a'; x.textBaseline = 'middle';
  x.fillText(t1, 42, H - 47); x.fillStyle = '#e0561a'; x.fillRect(42 + a + g, H - 49, dash, 4); x.fillStyle = '#1a1a1a'; x.fillText(t2, 42 + a + g * 2 + dash, H - 47);
  return c.toDataURL('image/jpeg', 0.8);
}
let sceneTab = 'all';
const sceneStars = () => { try { return JSON.parse(localStorage.getItem('hs-scene-stars') || '[]'); } catch { return []; } };
const setStars = (a) => { try { localStorage.setItem('hs-scene-stars', JSON.stringify(a.slice(0, 200))); } catch {} };
async function buildScene() {
  const box = $('scene'), long = await sceneCode(), thumb = sceneThumb(), ogPic = sceneOg(); let code = long, link = `${location.origin}${location.pathname}?scene=${long}`;
  box.innerHTML = `<div class="snow">
      <img class="sthumb" alt="" src="${thumb}">
      <div class="snowr"><div class="scoderow"><output class="scode" aria-label="${L('장면 코드', 'Scene code')}">·······</output><button type="button" class="sb dark" data-a="copy">${L('복사', 'Copy')}</button><button type="button" class="sb" data-a="link">${L('링크', 'Link')}</button></div>
      <p class="shint">${L('지금 설정이 이 코드에 담겨요 · 제품 검색창에 넣으면 그대로 열려요', 'Your setup in one code · type it in the product search to open it')}</p></div></div>
    <div class="ssave"><input type="text" name="title" maxlength="60" placeholder="${L('장면 이름 (선택)', 'Name (optional)')}" aria-label="${L('장면 이름', 'Scene name')}"><input type="text" name="hp" class="shp" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="button" class="sb" data-a="keep">${L('저장', 'Save')}</button><button type="button" class="sb dark" data-a="share">${L('공유', 'Share')}</button></div>
    <p class="smsg" aria-live="polite"></p>
    <div class="stabs" role="tablist"><button type="button" role="tab" data-t="all">${L('모두의 장면', 'Shared')}</button><button type="button" role="tab" data-t="star">${L('별표', 'Starred')}</button><button type="button" role="tab" data-t="mine">${L('내 장면', 'Mine')}</button><span class="ssort" hidden><button type="button" data-s="top">${L('인기순', 'Popular')}</button><button type="button" data-s="new">${L('최신순', 'New')}</button></span></div>
    <div class="sgrid"></div>`;
  const q = (x) => box.querySelector(x), grid = q('.sgrid'), say = (t) => { q('.smsg').textContent = t || ''; };
  shortCode(long).then((id) => { if (id) { code = id; link = `https://human-scale.vercel.app/s/${id}`; } q('.scode').textContent = id || L('코드를 못 만들었어요', 'No code'); q('.scode').classList.toggle('long', !id); });
  const keep = (wide) => { if (code !== long) fetch(SCENE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ keep: code, ...(wide ? { og: wide, prod: sceneProd() } : {}) }) }).catch(() => {}); }; // a link also sends its preview picture // used: the server keeps it for good
  const copy = async (t, ok) => { let done = false; try { await navigator.clipboard.writeText(t); done = true; } catch { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); try { done = document.execCommand('copy'); } catch {} ta.remove(); } say(done ? ok : L('복사가 안 됐어요', "Couldn't copy")); };
  const del = async (id, p) => { const r = await fetch(SCENE_API, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, pw: p }) }); return r.status; };
  const askDel = (card, id) => { // the owner's password (the guestbook's), asked once per page
    if (scenePw) { del(id, scenePw).then((st) => { if (st === 200) card.remove(); else { scenePw = ''; askDel(card, id); } }); return; }
    if (card.querySelector('.sdel')) return;
    const f = document.createElement('form'); f.className = 'sdel';
    f.innerHTML = `<input type="password" name="pw" autocomplete="off" maxlength="100" required><div><button type="submit" class="sb dark"></button><button type="button" class="sb"></button></div><span class="smsg2" role="status"></span>`;
    f.pw.placeholder = L('비밀번호', 'Password'); f.pw.setAttribute('aria-label', L('삭제 비밀번호', 'Password to delete'));
    const [go, no] = f.querySelectorAll('button'), m = f.querySelector('.smsg2'); go.textContent = L('삭제', 'Delete'); no.textContent = L('취소', 'Cancel');
    no.addEventListener('click', (e) => { e.stopPropagation(); f.remove(); });
    f.addEventListener('click', (e) => e.stopPropagation());
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const p = f.pw.value.trim(); if (!p) return; m.textContent = ''; go.disabled = true;
      let st = 0; try { st = await del(id, p); } catch {}
      go.disabled = false;
      if (st === 200) { scenePw = p; card.remove(); return; }
      m.textContent = st === 403 ? L('비밀번호가 맞지 않아요', 'Wrong password') : st === 429 ? L('잠시 후 다시 해 주세요', 'Wait a while') : L('지우지 못했어요', 'Could not delete');
      f.pw.select();
    });
    card.append(f); f.pw.focus(); };
  const copyBtn = (get) => { // a card's code, copied to paste in the product search (asked for from the server the first time, for an older card)
    const c = document.createElement('button'); c.type = 'button'; c.className = 'scopy'; c.textContent = L('복사', 'Copy'); c.title = L('이 장면의 코드를 복사해요', "Copy this scene's code");
    c.addEventListener('click', async (e) => { e.stopPropagation(); c.disabled = true; let id = null; try { id = await get(); } catch {} c.disabled = false;
      if (!id) { say(L('코드를 못 가져왔어요', "Couldn't get the code")); return; }
      fetch(SCENE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ keep: id }) }).catch(() => {}); // copied: kept for good
      copy(id, L(`${id} 복사했어요. 제품 검색창에 넣으면 이 장면이 열려요`, `Copied ${id}. Type it in the product search to open this scene`)); });
    c.addEventListener('keydown', (e) => e.stopPropagation()); return c; };
  const card = (it, mine) => { // a square picture of the scene, its name, its likes; a tap opens it
    const c = document.createElement('div'); c.className = 'scard'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.title = L('이 장면 열기', 'Open this scene');
    const im = document.createElement('div'); im.className = 'scimg';
    const src = mine === true ? it.thumb : it.th ? `${SCENE_API}?thumb=${encodeURIComponent(it.id)}` : '';
    if (src) { const i = document.createElement('img'); i.alt = ''; i.loading = 'lazy'; i.src = src; im.append(i); }
    const x = document.createElement('button'); x.type = 'button'; x.className = 'scx'; x.textContent = '×'; x.setAttribute('aria-label', L('삭제', 'Delete'));
    x.addEventListener('click', (e) => { e.stopPropagation(); if (mine === true) { setMyScenes(myScenes().filter((m) => m.id !== it.id)); c.remove(); if (!grid.children.length) draw(); } else askDel(c, it.id); });
    if (mine !== 'star') im.append(x);
    if (mine !== true) { // a star: kept in this browser to come back to
      const st = document.createElement('button'); st.type = 'button'; st.className = 'sstar'; const on = () => sceneStars().some((m) => m.id === it.id);
      const paint = () => { const v = on(); st.textContent = v ? '★' : '☆'; st.setAttribute('aria-pressed', String(v)); st.setAttribute('aria-label', v ? L('별표 빼기', 'Unstar') : L('별표', 'Star')); }; paint();
      st.addEventListener('click', (e) => { e.stopPropagation(); const a = sceneStars();
        if (on()) { setStars(a.filter((m) => m.id !== it.id)); if (mine === 'star') { c.remove(); if (!grid.children.length) draw(); return; } }
        else setStars([{ id: it.id, t: it.t, title: it.title, sc: it.sc, prod: it.prod, code: it.code, th: it.th, likes: it.likes }, ...a]);
        paint(); });
      im.append(st); }
    const t = document.createElement('div'); t.className = 'sctx'; const b = document.createElement('b'); b.textContent = it.title || (it.prod || '').split(' ')[0] || L('장면', 'Scene'); b.title = b.textContent; t.append(b); // the name, the heart at its right; the code and its copy button under them
    const cr = document.createElement('div'); cr.className = 'scrow'; const cd = document.createElement('span'); cd.className = 'scodet'; cd.textContent = it.sc || '·······';
    if (!it.sc && it.code) shortCode(it.code).then((id) => { if (id) { it.sc = id; cd.textContent = id; } }); cr.append(cd, copyBtn(() => it.sc || shortCode(it.code)));
    if (mine === false) { const lk = document.createElement('button'); lk.type = 'button'; lk.className = 'slike'; lk.title = L('추천', 'Like'); lk.setAttribute('aria-pressed', String(sceneLiked().has(it.id))); lk.textContent = `♥ ${it.likes || 0}`;
      lk.addEventListener('click', async (e) => { e.stopPropagation(); if (lk.getAttribute('aria-pressed') === 'true') return; lk.disabled = true;
        try { const r = await fetch(SCENE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ like: it.id }) }); const j = await r.json(); if (r.ok) { lk.textContent = `♥ ${j.likes}`; lk.setAttribute('aria-pressed', 'true'); const s2 = sceneLiked(); s2.add(it.id); localStorage.setItem('hs-scene-liked', JSON.stringify([...s2].slice(-300))); } } catch {}
        lk.disabled = false; });
      t.append(lk); }
    c.append(im, t, cr);
    const open = () => applyScene(it.code); c.addEventListener('click', open); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === c) open(); });
    return c;
  };
  const defCard = () => { // the scene a first visit opens with: always first, kept in the page, not on the server
    const c = document.createElement('div'); c.className = 'scard sdef'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.title = L('처음 화면으로', 'Back to the start');
    const im = document.createElement('div'); im.className = 'scimg'; const i = document.createElement('img'); i.alt = ''; i.loading = 'lazy'; i.src = 'scene-default.jpg'; im.append(i);
    const t = document.createElement('div'); t.className = 'sctx'; const b = document.createElement('b'); b.textContent = L('기본 장면', 'Default scene'); t.append(b);
    const cr = document.createElement('div'); cr.className = 'scrow'; const cd = document.createElement('span'); cd.className = 'scodet'; cd.textContent = '·······'; codeOf(DEF_ST()).then(shortCode).then((id) => { if (id) cd.textContent = id; }); cr.append(cd, copyBtn(async () => shortCode(await codeOf(DEF_ST()))));
    c.append(im, t, cr); const open = () => applyState(DEF_ST()); c.addEventListener('click', open); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === c) open(); });
    return c; };
  const note = (t) => { const p = document.createElement('p'); p.className = 'sempty'; p.textContent = t; return p; };
  let drawN = 0;
  const draw = async () => {
    const n = ++drawN;
    for (const b of q('.stabs').querySelectorAll('[data-t]')) b.setAttribute('aria-selected', String(b.dataset.t === sceneTab));
    for (const b of q('.ssort').children) b.setAttribute('aria-pressed', String(b.dataset.s === sceneSort));
    q('.ssort').hidden = true;
    if (sceneTab === 'star') { const a = sceneStars(); grid.replaceChildren(...(a.length ? a.map((it) => card(it, 'star')) : [note(L('모두의 장면에서 ☆를 누르면 여기 모여요', 'Star scenes in Shared to keep them here'))])); return; }
    if (sceneTab === 'mine') { const a = myScenes(); grid.replaceChildren(...(a.length ? a.map((it) => card(it, true)) : [note(L('저장한 장면이 여기 모여요 (이 브라우저에만 저장돼요)', 'Scenes you save show here (in this browser only)'))])); return; }
    grid.replaceChildren(note(L('불러오는 중…', 'Loading…')));
    try { const r = await fetch(`${SCENE_API}?sort=${sceneSort}${sceneFresh ? `&_=${Date.now()}` : ''}`); sceneFresh = false; if (!r.ok) throw 0; const j = await r.json(); if (sceneTab !== 'all' || n !== drawN || !grid.isConnected) return;
      const many = j.items.length >= 12; q('.ssort').hidden = !many; if (!many) j.items.sort((a, b) => b.t - a.t); /* a few: newest first, no choice of order until there are enough to sort */ grid.replaceChildren(defCard(), ...j.items.map((it) => card(it, false))); }
    catch { grid.replaceChildren(note(L('갤러리를 불러오지 못했어요', "Couldn't load the gallery"))); }
  };
  for (const b of q('.stabs').querySelectorAll('[data-t]')) b.addEventListener('click', () => { sceneTab = b.dataset.t; draw(); });
  for (const b of q('.ssort').children) b.addEventListener('click', () => { sceneSort = b.dataset.s; draw(); });
  draw();
  const title = () => q('[name="title"]').value.trim();
  box.onclick = async (e) => { // set, not added: the box is built again each time the pop-up opens
    const a = e.target.closest('button[data-a]'); if (!a) return; const k = a.dataset.a;
    if (k === 'copy' || k === 'keep' || k === 'share') keep(); else if (k === 'link') keep(ogPic);
    if (k === 'copy') copy(code, L('복사했어요. 제품 검색창에 넣으면 이 장면이 열려요', 'Copied. Type it in the product search to open this scene'));
    else if (k === 'link') copy(link, L('링크를 복사했어요', 'Link copied'));
    else if (k === 'keep') { setMyScenes([{ id: Date.now().toString(36), t: Date.now(), title: title(), sc: code !== long ? code : '', prod: sceneProd(), code: long, thumb: sceneThumb(160) }, ...myScenes()]); say(L('내 장면에 저장했어요', 'Saved to Mine')); sceneTab = 'mine'; draw(); }
    else if (k === 'share') {
      a.disabled = true; say(L('올리는 중…', 'Sharing…'));
      try { const r = await fetch(SCENE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: title(), sc: code !== long ? code : '', prod: sceneProd(), code: long, thumb, hp: q('[name="hp"]').value }) });
        say(r.ok ? L('모두의 장면에 올렸어요. 고마워요!', 'Shared. Thank you!') : r.status === 429 ? L('잠시 뒤에 다시 올려 주세요', 'Please wait a little') : L('올리지 못했어요', "Couldn't share it"));
        if (r.ok) { sceneTab = 'all'; sceneSort = 'new'; sceneFresh = true; draw(); } } catch { say(L('올리지 못했어요', "Couldn't share it")); }
      a.disabled = false;
    }
  };
}
const DEF0 = JSON.stringify((() => { const st = sceneState(); for (const k of SCENE_KEYS) if (!(k in st)) st[k] = null; return st; })()), DEF_ST = () => JSON.parse(DEF0); // the setup a first visit opens with (its camera too)
{ // the scene as it was left: kept on leaving or reloading the page, opened again next time (a shared link wins)
  const save = () => { try { localStorage.setItem('hs-last', JSON.stringify(sceneState())); } catch {} };
  addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  const u = new URLSearchParams(location.search).get('scene');
  if (u && sceneIsCode(u)) applyScene(u).then((ok) => { if (ok) history.replaceState(null, '', location.pathname); }); // a shared link: open its scene
  else { let st = null; try { st = JSON.parse(localStorage.getItem('hs-last') || 'null'); } catch {} if (st && st.pkey) { try { applyState(st); } catch { try { localStorage.removeItem('hs-last'); } catch {} } } }
}
