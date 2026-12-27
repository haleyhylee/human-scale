
/* ---------- where the numbers come from, three example scenes, and the keyboard inside the cards ---------- */
/* the slim source line: names and years only; the window behind it has the ranges, links and limits */
const DATA_LINE = [['Size Korea 2021', 'Size Korea 2021'], ['CDC NHANES 2015–2018', 'CDC NHANES 2015–2018'], ['NCD-RisC 2019', 'NCD-RisC 2019'], ['일본 후생노동성 2019', 'Japan MHLW 2019'], ['중국 위생건강위 2020', 'China NHC 2020']];
function drawStrips() {
  for (const b of document.querySelectorAll('.srcstrip')) {
    b.replaceChildren(); const t = document.createElement('b'); t.textContent = L('신체 자료', 'Body data'); b.append(t, ' ');
    DATA_LINE.forEach(([ko, en], i) => { const s = document.createElement('span'); s.textContent = L(ko, en) + ' ·'; b.append(s, ' '); });
    const e = document.createElement('span'); e.textContent = L('그 외 치수는 추정치', 'other dimensions estimated'); const u = document.createElement('u'); u.textContent = L('자료와 한계', 'Data and limits'); b.append(e, ' ', u);
  }
}
/* the window: built from the same tables the figures use, so it cannot drift from them */
function buildData() {
  const box = $('dataInfo'), el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
  const link = (u, t) => { const a = el('a', t); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const list = (rows) => { const u = el('ul'); for (const r of rows) u.append(el('li', r)); return u; };
  const two = el('div', null, 'dtwo'), s1 = el('section'), s2 = el('section', null, 'est'), hd = (t, s) => { const h = el('h4', t); h.append(el('small', s)); return h; };
  s1.append(hd(L('통계·표준 기반 값', 'From statistics and published sizes'), L('출처를 확인할 수 있는 값', 'values with a source to check')), list([
    L('평균 키와 몸무게(BMI): 아래 표에서 통계로 적힌 사람', 'Mean height and weight (BMI) of the people listed under statistics below'),
    L('제품 기본 크기: 실제 판매 제품의 공개 치수. 제품마다 오른쪽 맨 아래에 출처가 있어요. 근사값인 제품은 그렇게 적었어요.', 'Default product sizes: published sizes of real products, the source at the foot of each product\'s panel. Approximate ones say so.')]));
  s2.append(hd(L('키 비율 기반 추정치', 'Estimates from height ratios'), L('실측 확인 권장', 'check against measurements')), list([
    L('다리 길이, 눈·어깨·팔꿈치·무릎 높이. 어린이와 저신장 성인은 팔·손 길이도 추정이에요.', 'Leg length; eye, shoulder, elbow and knee heights. For the child and the short-stature adult, arm and hand lengths too.'),
    L('손 닿는 범위, 앉은 자세, 휠체어에 앉은 높이', 'Reach range, seated posture, sitting height in the wheelchair'),
    L('사용성 확인의 좋음·주의 기준값. 방향을 잡기 위한 값이고, 출처가 있는 값으로 적은 것 말고는 표준의 조항이 아니에요.', 'The good / caution limits in Checks. They set direction; apart from the ones listed under sources, they are not clauses of any standard.')]));
  { const li = (s, ...x) => { const e = el('li'); e.append(...x); s.querySelector('ul').append(e); };
    li(s1, L('팔·손 길이: 키의 18.6%(위팔), 14.6%(아래팔), 10.8%(손), 성인 측정에서 나온 비율: ', 'Arm and hand lengths: 18.6% (upper arm), 14.6% (forearm) and 10.8% (hand) of height, ratios measured on adults: '), link('https://courses.grainger.illinois.edu/me481/sp2021/Anthro-Winter.pdf', L('Drillis·Contini 1966 (Winter 재수록)', 'Drillis & Contini 1966, in Winter')));
    li(s1, L('휠체어 사용자의 조작 높이 380~1220mm: ', 'Control height for the wheelchair user, 380–1220 mm: '), link('https://www.access-board.gov/ada/guides/chapter-3-operable-parts/', L('미국 ADA 기준 308', 'US ADA Standards, 308')));
    li(s2, L('허리 숙임은 10°부터 주의, 30°를 넘으면 나쁨(고령자와 앉은 사람은 6°, 20°). 우리가 정한 값이고, 비교할 구간은 0~20°, 20~60°, 60° 초과: ', 'Leaning: caution from 10°, poor past 30° (6° and 20° for older and seated people). Our own limits; the published bands to compare are 0–20°, 20–60° and over 60°: '), link('https://ergo.human.cornell.edu/ahREBA.html', 'REBA')); }
  two.append(s1, s2);
  const NM = { ko: ['한국', 'Korea'], intl: ['국제', 'Global'], us: ['미국', 'US'], eu: ['유럽', 'Europe'], cn: ['중국', 'China'], jp: ['일본', 'Japan'] };
  const PP2 = Object.keys(PERSONAS), names = (ks) => ks.map((k) => pLabel(PERSONAS[k])).join(', ') || L('없음', 'none');
  const tb = el('table'), th = el('thead'), tr0 = el('tr'), body = el('tbody');
  for (const t of [L('지역', 'Region'), L('통계 (출처)', 'Statistics (source)'), L('추정', 'Estimated')]) { const c = el('th', t); c.scope = 'col'; tr0.append(c); } th.append(tr0); tb.append(th, body);
  for (const k of Object.keys(NM)) {
    const est = STD_EST[k], r = el('tr'), h = el('th', L(...NM[k])); h.scope = 'row'; const c1 = el('td'), c2 = el('td', names(PP2.filter((p) => est.includes(p))));
    const by = new Map(); // the people sharing a source, on one line with its link
    for (const p of PP2) { if (est.includes(p)) continue; const own = STD_SRC_P[k] && STD_SRC_P[k][p], src = own || STD_SRC[k], u = (own && STD_URL_P[k] && STD_URL_P[k][p]) || STD_URL[k], id = src[0]; if (!by.has(id)) by.set(id, { src, u, ps: [] }); by.get(id).ps.push(p); }
    for (const { src, u, ps } of by.values()) { const p = el('p'); p.append(link(u, L(...src)), ' · ' + names(ps)); c1.append(p); }
    if (!by.size) { const p = el('p'); p.append(link(STD_URL[k], L(...STD_SRC[k]))); c1.append(p); }
    r.append(h, c1, c2); body.append(r);
  }
  const wh = el('p', null, 'dnote'); wh.append(L('휠체어 사용자는 모든 지역에서 추정이에요. 참고한 자료: ', 'The wheelchair user is an estimate in every region, informed by: '));
  Object.keys(NM).forEach((k, i) => { const s = STD_SRC_P[k] && STD_SRC_P[k].wheel, u = STD_URL_P[k] && STD_URL_P[k].wheel; if (!s || !u || (k === 'intl' && STD_SRC_P.ko.wheel[0] === s[0])) return; if (i) wh.append(' · '); wh.append(link(u, L(...s))); });
  const dl = el('dl'); for (const [a, b] of [
    [L('접근 공간', 'Approach space'), L('제품 앞까지 다가갈 수 있는지, 무릎과 발판이 들어가는지, 옮겨 앉을 수 있는지', 'whether the person can get close, the knees and footrests fit, a transfer is possible')],
    [L('자세 부담', 'Posture load'), L('손이 닿을 때까지 허리를 얼마나 숙이고 팔을 얼마나 드는지, 고개를 드는지', 'how far the back bends and the arm lifts to reach, whether the head tilts')],
    [L('조작 높이', 'Control height'), L('손이 일하는 곳이 팔꿈치와 어깨 사이에 있는지', 'whether the hand works between elbow and shoulder')]]) dl.append(el('dt', a), el('dd', b));
  box.replaceChildren(el('p', L('설계 단계에서 크기와 자세의 방향을 잡는 도구예요. 인증이나 법규 적합 판정에는 쓸 수 없어요. 최종 설계 전에는 실측과 실제 사용자 확인이 필요해요.', 'A tool for setting direction on size and posture at the design stage. It does not certify or prove compliance. Measure, and check with real users, before a final design.')),
    two, el('h4', L('지역별 신체 자료', 'Body data by region')), tb, wh, el('h4', L('확인하는 세 가지', 'What it checks')), dl,
    el('p', L('단위: 길이는 모두 mm로 적고, 사람의 키와 앉은키만 cm로 적어요.', 'Units: every length in mm; only a person’s height and sitting height in cm.'), 'dnote'));
}
for (const b of document.querySelectorAll('[data-open="data"]')) b.addEventListener('click', () => { if (!$('welcome').hidden) $('welcomeX').click(); openPop('data'); });

/* three example scenes: one press sets the person, the product and the place, and a card reads the result as access, posture and control height. ?ud=1…3 opens one from a link */
var UD_SCENES = [
  { who: 'wheel', key: 'microwave', where: 'counter', ko: '휠체어 사용자', en: 'Wheelchair user', ko2: '조리대 위 전자레인지', en2: 'Microwave on a kitchen counter' },
  { who: 'short', key: 'kiosk', ko: '저신장 성인', en: 'Short-stature adult', ko2: '공공 키오스크', en2: 'Public kiosk' },
  { who: 'elderF', key: 'kiosk', ko: '고령 여성', en: 'Older woman', ko2: '같은 키오스크', en2: 'The same kiosk' }];
var udNow = -1; // (var: the first draw asks before this line is reached)
const udClose = () => { udNow = -1; };
function udCard() {
  const s = UD_SCENES && UD_SCENES[udNow]; if (!s) return null;
  if (S.persona !== s.who || S.pkey !== s.key) { udNow = -1; return null; } // moved on to something else
  const line = ([g, ko, en]) => { const own = S.E.checks.filter((c) => udGroup(c.k) === g), rank = { bad: 0, warn: 1, info: 3, good: 2 }; if (!own.length) return null; const c = own.slice().sort((a, b) => (rank[a.level] ?? 3) - (rank[b.level] ?? 3))[0]; return `${L(ko, en)}: ${c.v}`; };
  return { key: 'ud', level: S.E.verdict || 'info', src: L(`대표 장면 ${udNow + 1}/3 · ${s.ko}, ${s.ko2}`, `Example ${udNow + 1}/3 · ${s.en}, ${s.en2.toLowerCase()}`), text: UD_GROUPS.slice(0, 3).map(line).filter(Boolean).join('\n'), label: L('다음 장면', 'Next example'), apply: () => udOpen((udNow + 1) % UD_SCENES.length) };
}
function udOpen(i) {
  const s = UD_SCENES[i]; if (!s) return; if (!$('welcome').hidden) $('welcomeX').click();
  S.scale = 1; S.supOff = false; if (typeof S.mode === 'string') S.mode = 'use'; scenApply({ who: s.who, key: s.key, where: s.where }); udNow = i; setView('third'); updateToast();
}
function udButtons(box) { box.replaceChildren(...UD_SCENES.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; const im = document.createElement('img'); im.src = `ud-${i + 1}.jpg`; im.alt = ''; im.width = im.height = 280; const t = document.createElement('b'); t.textContent = L(s.ko, s.en); b.setAttribute('aria-label', `${L(s.ko, s.en)}, ${L(s.ko2, s.en2)}`); b.append(im, t); b.addEventListener('click', () => udOpen(i)); return b; })); }
{ const f = applyLang; applyLang = function () { f(); drawStrips(); udButtons($('welcomeScen')); if (popOpen === 'data') buildData(); }; }
drawStrips(); udButtons($('welcomeScen'));
{ const n = +new URLSearchParams(location.search).get('ud'); if (n >= 1 && n <= UD_SCENES.length) udOpen(n - 1); }

/* Tab stays inside a card that covers the page (the welcome card, the support card, the ruler card) */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return; const d = ['tipPop', 'welcome', 'calib'].map($).find((x) => x && !x.hidden); if (!d) return;
  const fs = [...d.querySelectorAll('button, input, a[href]')].filter((x) => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length); if (!fs.length) return;
  const a = fs[0], z = fs[fs.length - 1], at = document.activeElement;
  if (!d.contains(at)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } else if (e.shiftKey && at === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
}, true);
{ // the ruler card: the focus goes in as it opens and back as it closes
  let back = null; new MutationObserver(() => { if (!$('calib').hidden) { back = document.activeElement; } else if (back) { const at = document.activeElement; if (!at || at === document.body || $('calib').contains(at)) back.focus({ preventScroll: true }); back = null; } }).observe($('calib'), { attributes: true, attributeFilter: ['hidden'] }); }
