
/* ---------- reach: lean forward in 2° steps until the hand gets there ---------- */
function reachSolve(A, p, tl, maxFlex) {
  const ratioAt = (f) => basePose(A, p, f).shR.distanceTo(tl) / A.reach;
  let best = { f: 0, r: Infinity };
  for (let f = 0; f <= maxFlex; f += 2) { const r = ratioAt(f); if (r < best.r) best = { f, r }; if (r <= 0.9) return { f, r, ok: true, comfy: true }; }
  for (let f = 0; f <= maxFlex; f += 2) { const r = ratioAt(f); if (r <= 0.985) return { f, r, ok: true, comfy: false }; }
  return { f: best.f, r: best.r, ok: false, comfy: false };
}
/* bending forward, the head and the chest stop short of the product: a door, a fridge's face or a tall cabinet stops the lean, and a control
   lower than that is one to crouch for. The largest forward bend (°, in 2° steps) that keeps them clear, up to maxFlex */
function bodyClearFlex(A, p, maxFlex) {
  if (S.mode !== 'use' || carried() || A.seated || !(maxFlex > 0)) return maxFlex;
  product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const wb = new THREE.Box3().setFromObject(holder); if (wb.isEmpty()) return maxFlex;
  const lb = new THREE.Box3(); for (const x of [wb.min.x, wb.max.x]) for (const y of [wb.min.y, wb.max.y]) for (const z of [wb.min.z, wb.max.z]) lb.expandByPoint(human.worldToLocal(new V3(x, y, z)));
  if (S.source === 'box' && S.look === 'washer' && S.style === 'top' && dv('wact') === 'load' && typeof washStep === 'function' && washStep() > 0) lb.max.y = Math.min(lb.max.y, human.worldToLocal(product.localToWorld(new V3(0, dims().H - 0.12 * S.scale, 0))).y + 0.01); // a top loader is leant over: only its body up to the deck is in the way (not the open lid's outline above it)
  const rh = 0.5 * A.headD + 0.035, rc = 0.5 * A.chestD + 0.015; // the face stands a little proud of the head's round
  for (let f = 0; f <= maxFlex; f += 2) {
    const P = basePose(A, p, f), chest = P.pelvis.clone().addScaledVector(P.spine, 0.8 * A.torso);
    if (lb.distanceToPoint(P.headCenter) < rh || lb.distanceToPoint(chest) < rc) return Math.max(0, f - 2);
  }
  return maxFlex;
}
/* a pot lifted by its side handles: lean on until each wrist is within the arm's reach of its own handle (the reach to the pot's middle
   isn't enough: the hands are out at the sides) */
function potFlex(f0) {
  const A = S.A, p = PP(), arm = (A.upperArm + A.forearm) * 0.985, two = S.plan.kind === 'pot2' || S.plan.kind === 'bar2' || S.plan.kind === 'inst', wr = two ? S.plan.side(-1).W : S.plan.W, wl = two ? S.plan.side(1).W : null, mf = p.maxFlex ?? 60, top = Math.min(mf, bodyClearFlex(A, p, mf));
  let f = f0;
  while (f < top) { const P = basePose(A, p, f); if (P.shR.distanceTo(wr) <= arm && (!wl || P.shL.distanceTo(wl) <= arm)) break; f += 2; }
  return f;
}
function reachText(rs, A, careful) {
  const warnF = careful ? 6 : 10, badF = careful ? 20 : 30;
  if (!rs.ok && rs.blocked) return [L('허리를 숙이면 몸이 제품에 닿아요 · 쪼그려 앉아야 손이 닿아요', 'Bending over, the body meets it · crouch to reach'), 'bad'];
  if (!rs.ok) { const c = Math.max(1, mmi((rs.r - 0.985) * A.reach)); return [L(`손이 ${c}mm 모자라요`, `The hand falls ${c} mm short`), 'bad']; }
  if (rs.f > warnF) return [L(`허리를 ${rs.f}° 숙여야 닿아요`, `Lean forward ${rs.f}° to reach`), rs.f > badF ? 'bad' : 'warn'];
  if (!rs.comfy) return [L('팔을 끝까지 뻗어야 닿아요', 'Reachable only at full stretch'), 'warn'];
  return [L('손이 편하게 닿아요', 'Within easy reach'), 'good'];
}

/* ---------- furniture as the product: tables, counters, drawers, seats ---------- */
function seatFootH(A) { // the top of a wheelchair's footrest; on a chair, how tall a footrest dangling feet need (0: they reach the floor)
  if (!A || !A.seated) return 0;
  if (A.chair === 'wheel') return Math.max(0.06, A.seatTop + 0.055 * A.H - (A.slump ? A.slump.sink : 0) + 0.012 - A.shank - A.ankleY - 0.01) + 0.006;
  if (A.chair !== 'prop') return 0; const d = A.seatTop - A.popliteal; return d > 0.035 ? d : 0; }
function seatFeet(A, add) { // the person's own chair, stool or sofa: do the feet reach the floor, and if not how tall a footrest would put them flat
  if (A && A.seated && A.chair === 'wheel') { // a wheelchair: its own heights, as drawn (wheelchairGeo)
    const sy = A.seatTop, foot = seatFootH(A);
    add(L('휠체어', 'Wheelchair'), L(`좌석 ${mmi(sy)}mm · 발받침 ${mmi(foot)}mm · 팔걸이 ${mmi(sy + 0.24)}mm · 미는 손잡이 ${mmi(sy + 0.46)}mm`, `Seat ${mmi(sy)} mm · footrest ${mmi(foot)} mm · armrests ${mmi(sy + 0.24)} mm · push handles ${mmi(sy + 0.46)} mm`), 'info');
    return; }
  if (!A || !A.seated || A.chair !== 'prop') return;
  const pr = PROPS[A.prop], nm = L(pr.ko, pr.en), d = A.seatTop - A.popliteal, fit = S.seatMode === 'fit' ? L(' · 사람에 맞춤', ' · fitted') : '';
  if (A.footrest) { add(L(`${pr.ko} 높이`, 'Seat'), L(`${mmi(A.seatTop)}mm${fit} · 발받침(${mmi(A.footrest.y)}mm)에 발을 올려요`, `${mmi(A.seatTop)} mm${fit} · feet on the footrest (${mmi(A.footrest.y)} mm)`), 'good'); return; }
  let lv = 'good', txt = L('발이 바닥에 닿아요', 'feet flat on the floor');
  if (d > 0.08) { lv = 'warn'; txt = L(`오금보다 ${mmi(d)}mm 높아 발이 떠요 · 편하게 디디려면 높이 ${mmi(d)}mm 발받침이 필요해요`, `${mmi(d)} mm above the knee crease, feet dangle · a ${mmi(d)} mm footrest puts them flat`); }
  else if (d > 0.035) { lv = 'info'; txt = L(`오금보다 ${mmi(d)}mm 높아 허벅지 뒤가 조금 눌려요 · ${mmi(d)}mm 발받침이면 편해요`, `${mmi(d)} mm above the knee crease, a little pressure under the thighs · a ${mmi(d)} mm footrest eases it`); }
  else if (d < -0.07) { lv = 'info'; txt = L(`오금보다 ${mmi(-d)}mm 낮아 무릎이 올라와요`, `${mmi(-d)} mm below the knee crease, knees rise`); }
  add(L(`${pr.ko} 높이`, 'Seat'), `${nm} ${mmi(A.seatTop)}${uSp()}mm${fit} · ${txt}`, lv);
}
function furnitureChecks(out, add, push, b0) {
  const A = S.A, p = PP(), P = dims(), Lm = out.land, who = pLabel(PERSONAS[S.persona]), whoEn = who.toLowerCase(), st = furn();
  const ok = L('적용', 'Apply'), careful = p.kind === 'elder' || p.seated;
  const above = (d) => (d >= 0 ? L(`${mmi(d)}mm 높아요`, `${mmi(d)} mm above`) : L(`${mmi(-d)}mm 낮아요`, `${mmi(-d)} mm below`));
  out.target = targetWorld();
  out.targetLocal = human.worldToLocal(out.target.clone());
  out.flex = 0;

  const elbowCheck = (top) => {
    const diff = top - Lm.elY, pre = A.seated ? L('앉은 ', 'seated ') : L('선 ', 'standing ');
    let lv, txt;
    if (diff > 0.08) { lv = 'bad'; txt = L(`팔꿈치보다 ${mmi(diff)}mm 높아 어깨가 들려요`, `${mmi(diff)} mm above the elbow, shoulders hunch up`); }
    else if (diff > 0.03) { lv = 'warn'; txt = L(`팔꿈치보다 ${mmi(diff)}mm 높아요`, `${mmi(diff)} mm above the elbow`); }
    else if (diff < -0.1) { lv = 'warn'; txt = L(`팔꿈치보다 ${mmi(-diff)}mm 낮아 등이 굽어요`, `${mmi(-diff)} mm below the elbow, the back rounds`); }
    else { lv = 'good'; txt = diff >= 0 ? L('팔꿈치 높이와 맞아요', 'level with the elbow') : L(`팔꿈치보다 ${mmi(-diff)}mm 아래 · 편한 높이예요`, `${mmi(-diff)} mm below the elbow, comfortable`); }
    add(L('작업 높이', 'Work height'), `${L('상판', 'Top')} ${mmi(top)}mm · ${pre}${L('팔꿈치', 'elbow')} ${mmi(Lm.elY)}mm · ${txt}`, lv);
    if (lv !== 'good') {
      const ideal = Lm.elY - 0.02;
      push(`desk-h:${S.persona}:${S.posture}:${mmi(top)}`, lv, L(`상판 높이를 ${mmi(top)}→${mmi(ideal)}mm로 바꾸면 ${who} ${A.seated ? '앉은' : '선'} 팔꿈치 높이에 맞아요.`, `A ${mmi(ideal)} mm top (now ${mmi(top)}) meets the ${A.seated ? 'seated' : 'standing'} elbow of this ${whoEn}.`), ok, () => setDimEffective('h', mmi(ideal)));
    }
  };
  const kneeCheck = (under) => {
    const thighTop = Math.max(b0.legs[0].knee.y, b0.pelvis.y) + A.thighR * 0.85, gap = under - thighTop;
    add(L('무릎 공간', 'Knee room'), gap < 0 ? L(`허벅지가 상판 아래에 ${mmi(-gap)}mm 걸려요`, `Thighs hit the underside by ${mmi(-gap)} mm`) : L(`허벅지 위로 ${mmi(gap)}mm 여유`, `${mmi(gap)} mm clear above the thighs`), gap < 0 ? 'bad' : gap < 0.03 ? 'warn' : 'good');
    if (gap < 0.02) { const h = P.H + 0.025 - gap; push(`knee:${S.persona}:${mmi(P.H)}`, 'bad', L(`허벅지가 걸려요. 높이를 ${mmi(h)}mm로 올려볼까요?`, `The thighs don't fit. Raise it to ${mmi(h)} mm?`), ok, () => setDimEffective('h', mmi(h))); }
  };
  const ownSeat = () => seatFeet(A, add);


  if (S.shape === 'desk') {
    const base = PERSONAS[S.persona], rs = reachSolve(A, p, out.targetLocal, base.seated ? 25 : base.maxFlex ?? (A.seated ? 42 : 60));
    out.flex = st === 'coffee' && A.seated && !(liftTop() && S.lift) ? 0 : rs.f;
    const [rt, rl] = reachText(rs, A, careful), top = tableTop();
    if (deskLike(st)) {
      elbowCheck(top);
      if (st === 'standing') { const lo = 0.62, hi = 1.27, fit = clamp(Lm.elY - 0.02, lo, hi); add(L('높이 조절', 'Height range'), L(`620~1270mm 전동 조절 · 이 사람은 ${A.seated ? '앉아서' : '서서'} ${mmi(fit)}mm가 맞아요`, `Motorized 620–1270 mm · ${mmi(fit)} mm suits this person ${A.seated ? 'seated' : 'standing'}`), 'info'); }
      if (A.seated) kneeCheck(top - (dv('topT') / 1000) * S.scale);
      else if (st === 'desk') add(L('자세', 'Posture'), L('서서 쓰는 높이로 확인했어요. 서서 일하려면 스탠딩 책상을 골라 보세요.', 'Checked standing. For standing work, try the standing desk.'), 'info');
      const md = top + 0.42 * S.scale - Lm.eyeY, mlv = md > 0.02 || md < -0.15 ? 'warn' : 'good';
      add(L('모니터', 'Monitor'), md > 0.02 ? L(`윗선이 눈보다 ${mmi(md)}mm 높아 고개를 들어요`, `Top edge ${mmi(md)} mm above the eyes, head tilts up`) : md < -0.15 ? L(`윗선이 눈보다 ${mmi(-md)}mm 낮아 고개를 숙여요`, `Top edge ${mmi(-md)} mm below the eyes, head tilts down`) : L(`24인치 윗선이 눈높이보다 ${mmi(-md)}mm 아래 · 보기 편해요`, `24-inch top edge ${mmi(-md)} mm below eye level, easy to view`), mlv);
      ownSeat();
      add(L('상판 깊이', 'Depth'), `${mmi(P.D)}mm · ${L('팔 길이', 'arm length')} ${mmi(A.armLen)}mm${P.D > A.armLen * 0.9 ? L(' · 안쪽 끝은 몸을 숙여야 닿아요', ', the far edge needs a lean') : ''}`, P.D > A.armLen * 0.9 ? 'info' : 'good');
    } else if (st === 'dining') {
      if (A.seated) {
        const sitH = b0.headCenter.y + 0.5 * A.headH - A.seatTop, ideal = sitH / 3, gap = top - A.seatTop, d = gap - ideal, lv = Math.abs(d) <= 0.03 ? 'good' : 'warn';
        add(L('식탁 높이', 'Table height'), L(`좌면~상판 ${mmi(gap)}mm · 앉은키의 1/3은 ${mmi(ideal)}mm`, `Seat to top ${mmi(gap)} mm · a third of sitting height is ${mmi(ideal)} mm`) + (lv === 'good' ? L(' · 알맞아요', ', about right') : ` · ${above(d)}`), lv);
        if (lv !== 'good') push(`dine-h:${S.persona}:${mmi(top)}`, 'warn', L(`상판을 ${mmi(A.seatTop + ideal)}mm로 하면 좌면과의 차이(차척)가 앉은키의 1/3이 돼요.`, `At ${mmi(A.seatTop + ideal)} mm the seat-to-top gap is a third of the sitting height.`), ok, () => setDimEffective('h', mmi(A.seatTop + ideal)));
        kneeCheck(top - (dv('topT') / 1000 + (profT() ? 0.045 : 0.08)) * S.scale);
        ownSeat();
      } else elbowCheck(top);
      const n = P.W >= 1.8 ? 6 : P.W >= 1.2 ? 4 : 2, per = P.W / (n / 2);
      add(L('인원', 'Seats'), L(`${n}인용 · 한 사람당 폭 ${mmi(per)}mm${per < 0.6 ? ' · 좁아요' : ''}`, `${n} people · ${mmi(per)} mm each${per < 0.6 ? ', tight' : ''}`), per < 0.6 ? 'warn' : 'good');
    } else if (st === 'bar') {
      const d = top - Lm.elY;
      if (A.seated) {
        add(L('상판 높이', 'Top height'), `${mmi(top)}mm · ${L('앉은 팔꿈치', 'seated elbow')} ${mmi(Lm.elY)}mm · ${above(d)}`, d > 0.08 ? 'bad' : d > 0.05 || d < -0.04 ? 'warn' : 'good');
        if (A.chair === 'prop') { const gap = top - A.seatTop; add(L('의자 차이', 'Stool gap'), L(`상판과 바 의자 차이 ${mmi(gap)}mm · 보통 250~350mm`, `Top to stool ${mmi(gap)} mm, usually 250–350 mm`), gap < 0.22 || gap > 0.38 ? 'warn' : 'good'); }
        kneeCheck(top - (dv('topT') / 1000) * S.scale);
        ownSeat();
      } else add(L('상판 높이', 'Top height'), `${mmi(top)}mm · ${L('선 팔꿈치', 'standing elbow')} ${mmi(Lm.elY)}mm · ${d <= 0.06 && d >= -0.12 ? L('서서 기대기 좋아요', 'good for leaning on') : above(d)}`, d <= 0.06 && d >= -0.12 ? 'good' : 'warn');
    } else if (st === 'coffee') {
      const closed = P.H, lifted = P.H + LIFT_RISE * S.scale;
      if (A.seated) {
        const d0 = closed - A.seatTop, d1 = lifted - Lm.elY;
        add(L('상판 높이', 'Top height'), L(`내린 상판 ${mmi(closed)}mm · 좌면 ${mmi(A.seatTop)}mm`, `Lowered ${mmi(closed)} mm · seat ${mmi(A.seatTop)} mm`) + (Math.abs(d0) <= 0.06 ? L(' · 비슷해 거실 테이블로 알맞아요', ', about level — right for a coffee table') : ` · ${above(d0)}`), Math.abs(d0) <= 0.08 ? 'good' : 'info');
        add(L('올린 상판', 'Lifted top'), L(`${mmi(lifted)}mm · 앉은 팔꿈치 ${mmi(Lm.elY)}mm`, `${mmi(lifted)} mm · seated elbow ${mmi(Lm.elY)} mm`) + (d1 <= 0.04 && d1 >= -0.09 ? L(' · 노트북·식사에 편해요', ', comfortable for a laptop or a meal') : ` · ${above(d1)}`), d1 <= 0.04 && d1 >= -0.09 ? 'good' : 'warn');
        ownSeat();
      } else add(L('상판 높이', 'Top height'), L(`${mmi(top)}mm · 서서 쓰기엔 낮아요`, `${mmi(top)} mm, low for standing use`), 'info');
      add(L('손 닿기', 'Reach'), `${rt}${S.lift ? '' : L(' · 내린 상판', ' · top lowered')}`, rl);
      if (!S.lift && rl !== 'good') push(`lift:${S.persona}`, rl, L('상판을 올리면 덜 숙이고 닿아요.', 'Lift the top to reach it without leaning.'), L('올리기', 'Lift'), () => { S.lift = 1; liftMoved(); });
    } else if (st === 'sink' && S.look === 'basin') { // a wall-hung basin: standing, a little below the elbow; seated, the knees go under it
      const k = S.scale, sk = SINK(S.w / 1000, S.d / 1000), under = P.H - ((sk.under || 0.17) + (['tp', 'vn'].includes(sk.k) ? 0 : 0.05)) * k; // the body and the trap under the bowl
      if (A.seated) { const lv = under >= 0.65 && P.H <= 0.85 ? 'good' : under >= 0.6 ? 'warn' : 'bad'; add(L('무릎 공간', 'Knee room'), L(`아래 ${mmi(under)}mm · 휠체어는 650mm 이상, 윗면은 850mm 이하가 알맞아요`, `${mmi(under)} mm clear under it · a wheelchair needs 650 mm, the top at most 850 mm`), lv); }
      else {
        const ideal = Lm.elY - 0.1, d = P.H - ideal, lv = Math.abs(d) <= 0.04 ? 'good' : Math.abs(d) <= 0.08 ? 'warn' : 'bad', mm5 = Math.round(ideal * 200) * 5;
        add(L('세면대 높이', 'Basin height'), L(`${mmi(P.H)}mm · 팔꿈치 ${mmi(Lm.elY)}mm − 100 = ${mmi(ideal)}mm가 알맞아요 · 보통 800~850mm`, `${mmi(P.H)} mm · elbow ${mmi(Lm.elY)} mm − 100 = ${mmi(ideal)} mm suits · usually 800–850 mm`), lv);
        if (lv !== 'good') push(`basin-h:${S.persona}:${mmi(P.H)}`, lv, L(`세면대 높이를 ${mmi(P.H)}→${mm5}mm로 바꾸면 ${who}에게 편해요.`, `A ${mm5} mm basin (now ${mmi(P.H)}) suits this ${whoEn}.`), ok, () => setDimEffective('h', mm5));
      }
      add(L('볼 바닥', 'Bowl bottom'), `${mmi(P.H - sk.depth * k)}${uSp()}mm · ${rt}`, rl);
    } else if (st === 'sink') {
      if (A.seated) add(L('접근', 'Access'), L('싱크대 아래에 무릎 공간이 없어 개수대까지 손이 멀어요', 'No knee space under the sink, so the bowl is far away'), 'bad');
      else {
        const ideal = Lm.elY - 0.12, d = P.H - ideal, lv = Math.abs(d) <= 0.035 ? 'good' : Math.abs(d) <= 0.07 ? 'warn' : 'bad', mm5 = Math.round(ideal * 200) * 5;
        add(L('조리대 높이', 'Counter height'), L(`${mmi(P.H)}mm · 팔꿈치 ${mmi(Lm.elY)}mm − 120 = ${mmi(ideal)}mm가 알맞아요 · 키÷2+50 = ${mmi(A.H / 2 + 0.05)}mm`, `${mmi(P.H)} mm · elbow ${mmi(Lm.elY)} mm − 120 = ${mmi(ideal)} mm suits · height÷2 + 50 = ${mmi(A.H / 2 + 0.05)} mm`), lv);
        if (lv !== 'good') push(`sink-h:${S.persona}:${mmi(P.H)}`, lv, L(`싱크대 높이를 ${mmi(P.H)}→${mm5}mm로 바꾸면 ${who}에게 편해요.`, `A ${mm5} mm counter (now ${mmi(P.H)}) suits this ${whoEn}.`), ok, () => setDimEffective('h', mm5));
      }
      add(L('개수대 바닥', 'Bowl bottom'), `${mmi(P.H - 0.2 * S.scale)}${uSp()}mm · ${rt}`, rl);
    } else if (st === 'drawer') {
      const n = drawerCount(S.h / 1000), topH = drawerHandle(n - 1), botH = drawerHandle(0);
      let lv, txt;
      if (topH > Lm.eyeY) { lv = 'warn'; txt = L(`눈보다 ${mmi(topH - Lm.eyeY)}mm 높아 안이 안 보여요`, `${mmi(topH - Lm.eyeY)} mm above the eyes, can't see inside`); }
      else if (topH > Lm.shY + 0.015) { lv = 'warn'; txt = L(`어깨보다 ${mmi(topH - Lm.shY)}mm 높아요`, `${mmi(topH - Lm.shY)} mm above the shoulder`); }
      else if (topH >= Lm.elY - 0.15) { lv = 'good'; txt = L('팔꿈치~어깨 사이라 편해요', 'between elbow and shoulder, comfortable'); }
      else { lv = 'info'; txt = L(`팔꿈치보다 ${mmi(Lm.elY - topH)}mm 낮아요`, `${mmi(Lm.elY - topH)} mm below the elbow`); }
      const cols = drawerCols(), what = cols ? L('여는 문', 'The door opened') : L('맨 위 서랍', 'Top drawer'), whatTxt = cols ? L('여는 문은', 'The door it opens:') : L('맨 위 서랍은', 'The top drawer:');
      add(what, `${whatTxt} ${L('손잡이', 'handle')} ${mmi(topH)}mm · ${txt}`, lv); // the one the person opens comes first
      out.drawerMain = `${whatTxt} ${L('손잡이', 'handle')} ${mmi(topH)}mm · ${txt}`; out.drawerLv = lv;
      if (!cols && n > 1) {
        const rb = reachSolve(A, p, human.worldToLocal(new V3(0.03, botH, 0.03)), p.maxFlex ?? 60), [bt, bl] = reachText(rb, A, careful), low = !rb.ok || rb.f > 44;
        add(L('맨 아랫칸', 'Bottom drawer'), `${L('맨 아랫칸은', 'The bottom one:')} ${L('손잡이', 'handle')} ${mmi(botH)}mm · ${low ? L('쪼그려 앉아야 열어요', 'you have to crouch to open it') : bt}`, low ? 'warn' : bl === 'bad' ? 'warn' : bl);
      }
      add(cols ? L('칸', 'Compartments') : L('서랍', 'Drawers'), cols ? L(`${n}칸 · 세로로 나눠 문으로 열어요 · 깊이 ${mmi(P.D)}mm`, `${n} side by side, opening as doors · ${mmi(P.D)} mm deep`) : L(`${n}단${drawerBase() !== 0.06 ? ' · 바퀴' : ''} · 한 칸 높이 ${mmi((S.h / 1000 - drawerBase() - 0.02) / n * S.scale)}mm · 깊이 ${mmi(P.D)}mm`, `${n} drawers, ${mmi((S.h / 1000 - 0.08) / n * S.scale)} mm each, ${mmi(P.D)} mm deep`), 'info');
    } else if (st === 'wardrobe') { // the rail and the shelf above it against the person's reach, the doors' swing
      const k = S.scale, rail = (S.h / 1000 - 0.12) * k, reach = Lm.shY + A.armLen * 0.95, d = rail - reach;
      add(L('옷봉', 'Hanging rail'), `${mmi(rail)}mm · ${L('손이 닿는 높이', 'reach')} ${mmi(reach)}mm · ` + (d > 0.05 ? L(`${mmi(d)}mm 높아 발돋움해야 걸어요`, `${mmi(d)} mm too high, on tiptoe to hang`) : d > -0.15 ? L('팔을 뻗어 걸 수 있어요', 'reachable with the arm up') : L('편하게 걸어요', 'easy to hang on')), d > 0.15 ? 'bad' : d > 0.05 ? 'warn' : 'good');
      if (d > 0.05) push(`rail:${S.persona}:${mmi(rail)}`, d > 0.15 ? 'bad' : 'warn', L(`옷장 높이를 ${S.h}→${Math.round(((reach + 0.12 * k) / k) * 200) * 5}mm로 낮추면 ${who} 손이 옷봉에 닿아요.`, `A ${Math.round(((reach + 0.12 * k) / k) * 200) * 5} mm wardrobe (now ${S.h}) puts the rail in this ${whoEn}'s reach.`), ok, () => setDimEffective('h', Math.round(((reach + 0.12 * k) / k) * 200) * 5));
      const hdl = Math.min(1.1, (S.h / 1000) * 0.5) * k;
      add(L('문 손잡이', 'Door handle'), `${mmi(hdl)}${uSp()}mm · ` + (hdl > Lm.shY ? L('어깨보다 높아요', 'above the shoulder') : hdl < Lm.elY - 0.25 ? L('낮아서 숙여 열어요', 'low, you bend to open') : L('편하게 열어요', 'easy to open')), hdl > Lm.shY || hdl < Lm.elY - 0.25 ? 'warn' : 'good');
      add(L('문 여는 공간', 'Door swing'), L(`문 한 짝 폭 ${mmi(P.W / 2)}mm · 앞에 ${mmi(P.W / 2)}mm 이상 비워야 해요`, `Each door ${mmi(P.W / 2)} mm wide · keep ${mmi(P.W / 2)} mm clear in front`), 'info');
    } else elbowCheck(top);
    if (st !== 'sink' && st !== 'coffee' && st !== 'drawer' && st !== 'wardrobe') add(L('손 닿기', 'Reach'), rt, rl === 'good' ? 'good' : 'info');
  } else {
    out.flex = (st === 'sofa' || st === 'armchair') && dv('srecl') === 'on' ? -SOFA_REC : { beanbag: -36, armchair: -6, sofa: -6 }[st] || 0; // lean back into a beanbag or an armchair
    const seat = P.H, pop = A.popliteal, d = seat - pop;
    if (st === 'bike') { // the saddle against the legs (pedal to saddle about 109% of the inseam), the feet on the ground when stopped, the reach to the bar
      const k = S.scale, b = bikeFrame(S.w / 1000, S.d / 1000, S.h / 1000), inseam = A.hipY - 0.07 * A.H, low = (b.bb.y - b.crank) * k, ideal = b.trike ? low + Math.sqrt(Math.max(0, (0.95 * inseam) ** 2 - ((b.saddle.z - b.bb.z) * k) ** 2)) : low + 1.09 * inseam * Math.sin(deg(73)) + 0.01, dv2 = seat - ideal;
      const lv = b.scooter || b.jet || b.cruiser ? 'good' : Math.abs(dv2) <= 0.025 ? 'good' : Math.abs(dv2) <= 0.06 ? 'warn' : 'bad';
      if (b.jet && p.kind === 'child') add(L('어린이', 'Child'), L('수상오토바이는 조종면허가 있어야 해요 · 어린이는 혼자 탈 수 없어요', 'a jet ski needs a licence · children cannot ride alone'), 'bad');
      if (b.scooter && p.kind === 'child') add(L('어린이', 'Child'), L('125cc 스쿠터는 원동기 면허가 있어야 탈 수 있어요 · 어린이는 탈 수 없어요', 'a 125 cc scooter needs a licence · not for children'), 'bad');
      if (b.cruiser && p.kind === 'child') add(L('어린이', 'Child'), L('125cc를 넘는 이륜차는 2종 소형 면허가 있어야 해요 · 어린이는 탈 수 없어요', 'a motorcycle over 125 cc needs a full motorcycle licence · not for children'), 'bad');
      if (b.cruiser) add(L('시트 높이', 'Seat height'), L(`${mmi(seat)}mm · 발은 앞쪽 포워드 발판에, 손은 높은 에이프 행어 핸들에`, `${mmi(seat)} mm · the feet forward on the pegs, the hands up on the ape hangers`), 'info'); else if (b.scooter || b.jet) add(L('시트 높이', 'Seat height'), (b.jet ? L(`${mmi(seat)}mm · 양쪽 발판에 발을 올리고 걸터앉아요`, `${mmi(seat)} mm · astride, the feet in the footwells`) : L(`${mmi(seat)}mm · 발판에 두 발을 올리고 앉아요`, `${mmi(seat)} mm · sat with both feet on the floorboard`)), 'info'); else add(L('안장 높이', 'Saddle height'), `${mmi(seat)}mm · ${L('가랑이 높이', 'inseam')} ${mmi(inseam)}mm · ` + (lv === 'good' ? L('페달이 아래일 때 무릎이 살짝 굽어 편하게 밟아요', 'the knee just bent with the pedal down, an easy stroke') : dv2 > 0 ? L(`${mmi(dv2)}mm 높아 페달이 아래로 갈 때 다리가 다 펴지고 골반이 흔들려요`, `${mmi(dv2)} mm high: the leg locks straight at the bottom and the hips rock`) : L(`${mmi(-dv2)}mm 낮아 무릎이 많이 굽어 힘이 들고 무릎에 무리가 가요`, `${mmi(-dv2)} mm low: the knees bend deep, hard work and hard on them`)), lv);
      if (lv !== 'good') push(`bike-h:${S.persona}:${S.h}`, lv, L(`안장 높이를 ${S.h}→${Math.round(((ideal / k) * 1000) / 5) * 5}mm로 맞추면 ${who}에게 알맞아요.`, `A ${Math.round(((ideal / k) * 1000) / 5) * 5} mm saddle suits ${whoEn}.`), ok, () => setDimEffective('h', Math.round(ideal * 200) * 5));
      if (!b.jet) {const toe = seat - inseam, tlv = toe <= 0.02 ? 'good' : toe <= 0.13 ? 'info' : p.kind === 'child' || careful ? 'warn' : 'info'; // tipped a little, the toes reach a hand's width further
      add(L('멈췄을 때', 'Stopping'), toe <= 0.02 ? L('앉은 채로 발바닥이 땅에 닿아요', 'both feet flat on the ground from the saddle') : toe <= 0.13 ? L('자전거를 살짝 기울이면 앉은 채로 발끝이 땅에 닿아요', 'tip it a little and the toes reach the ground from the saddle') : L(`앉은 채로는 발끝이 땅에서 ${mmi(toe - 0.13)}mm 떠요 · 멈출 땐 안장 앞으로 내려와야 해요`, `the toes stay ${mmi(toe - 0.13)} mm off the ground from the saddle; you slip forward off it to stop`), tlv); }
      if (PERSONAS[S.persona]?.kind === 'wheel') add(L('휠체어 사용자', 'Wheelchair user'), L('페달은 다리로 밟아야 해요 · 손으로 돌리는 핸드사이클이 맞아요', 'the pedals need the legs · a hand-cranked handcycle suits'), 'bad');
      const arm = (A.upperArm + A.forearm) * 0.97, g = human.worldToLocal(holder.localToWorld((holder.userData.bikeBars ? new V3(-holder.userData.bikeBars.x, holder.userData.bikeBars.y, holder.userData.bikeBars.z) : new V3(-((b.jet || b.scooter ? b.W * 1000 : S.w) / 2000 - 0.07), b.bar.y, b.bar.z))));
      let f = st === 'carseat' ? -Math.round(carseatFrame(P.W / S.scale, P.D / S.scale, P.H / S.scale).rec * 180 / Math.PI) : 0; while (f < 60 && basePose(A, p, f).shR.distanceTo(g) > arm) f += 2; out.flex = b.cruiser && f >= 60 ? 6 : f; // lean forward till the hands reach the grips (a scooter's rider starts with the back on the backrest)
      add(L('핸들', 'Handlebar'), L(`안장보다 ${mmi(Math.abs(b.bar.y - S.h / 1000) * k)}${uSp()}mm ${b.bar.y >= S.h / 1000 ? '높아요' : '낮아요'} · ${b.cruiser && f >= 60 ? '손잡이가 멀어 손이 닿지 않아요' : `상체를 ${f}° 숙여 잡아요`}`, `${mmi(Math.abs(b.bar.y - S.h / 1000) * k)} mm ${b.bar.y >= S.h / 1000 ? 'above' : 'below'} the saddle · ${b.cruiser && f >= 60 ? 'the grips are out of reach' : `leaning ${f}° to hold it`}`) , f >= 60 ? 'bad' : f > 45 ? 'warn' : 'good');
    } else if (st === 'carseat' || st === 'lounge') { // reclined: the backrest's angle, the headrest against the head, then the car seat's height (or the scooter's) or the lounge's arms and ottoman
      const k = S.scale, cs = st === 'carseat', f = cs ? carseatFrame(P.W / k, P.D / k, P.H / k) : loungeFrame(P.W / k, P.D / k, P.H / k), rec = Math.round((f.rec * 180) / Math.PI);
      out.flex = -rec; // the back against the backrest
      if (cs) {
        if (f.wheels) {
          const deck = 0.2 * k, dd = seat - deck - pop, lv = dd < -0.08 || dd > 0.04 ? 'warn' : 'good';
          add(L('좌면 높이', 'Seat height'), L(`${mmi(seat)}mm · 발판 위로 ${mmi(seat - deck)}mm · 오금 높이 ${mmi(pop)}mm · `, `${mmi(seat)} mm · ${mmi(seat - deck)} mm over the deck · knee crease ${mmi(pop)} mm · `) + (dd < -0.08 ? L('무릎이 많이 올라와요', 'the knees ride high') : dd > 0.04 ? L('발이 발판에 겨우 닿아요', 'the feet barely reach the deck') : L('발이 발판에 편하게 놓여요', 'the feet rest easily on the deck')), lv);
          const tlv = seat >= 0.45 && seat <= 0.56 ? 'good' : 'warn', tv = Math.round(((p.kind === 'elder' ? 0.5 : 0.5) / k) * 1000 / 5) * 5;
          add(L('타고 내리기', 'Getting on and off'), L(`좌면 ${mmi(seat)}mm · 450~560mm면 서서 옆으로 앉고 일어나기 쉬워요`, `seat ${mmi(seat)} mm · 450–560 mm is easy to sit onto and stand from`) + (tlv === 'good' ? '' : seat < 0.45 ? L(' · 낮아서 일어날 때 힘들어요', ' · low, hard to stand up from') : L(' · 높아서 걸터앉기 어려워요', ' · high, hard to sit onto')), tlv === 'warn' && careful ? 'bad' : tlv);
          if (tlv !== 'good') push(`cs-h:${S.persona}:${S.h}`, 'warn', L(`좌면을 ${S.h}→${tv}mm로 하면 타고 내리기 쉬워요.`, `A ${tv} mm seat (now ${S.h}) is easy to get on and off.`), ok, () => setDimEffective('h', tv));
        } else add(L('좌면 높이', 'Seat height'), (pop - seat >= 0.02 ? L(`${mmi(seat)}mm · 차 좌석 높이 · 오금(${mmi(pop)}mm)보다 ${mmi(pop - seat)}mm 낮아 다리를 앞으로 뻗고 앉아요`, `${mmi(seat)} mm, a car's · ${mmi(pop - seat)} mm under the knee crease (${mmi(pop)} mm), legs out ahead`) : L(`${mmi(seat)}mm · 차 좌석 높이 · 오금(${mmi(pop)}mm)과 비슷해 발이 바닥에 닿아요`, `${mmi(seat)} mm, a car's · about the knee crease (${mmi(pop)} mm), feet on the floor`)) + (careful ? L(' · 내릴 때 손잡이를 짚어야 해요', ' · needs a grab handle to get out') : ''), careful ? 'warn' : 'info');
        add(L('등받이', 'Backrest'), L(`${rec}° 뒤로 · `, `${rec}° back · `) + (rec < 15 ? L('곧게 서 있어 오래 앉으면 허리가 피곤해요', 'upright, tiring on a long ride') : rec > 30 ? L('많이 누워 앞을 보려면 고개를 숙여요', 'laid far back, the head bends forward to see ahead') : L('운전·이동에 알맞은 각도예요(15~28°)', 'a good angle for the road (15–28°)')), rec < 15 || rec > 30 ? 'warn' : 'good');
      } else {
        const tilt = Math.round((f.tilt * 180) / Math.PI), hip = 90 + rec - tilt;
        add(L('앉는 높이', 'Seat height'), L(`앞끝 ${mmi(seat)}mm · 오금 높이 ${mmi(pop)}mm · 뒤로 ${tilt}° 기울어 깊이 기대 앉아요${p.kind === 'elder' ? ' · 노인은 일어날 때 팔걸이를 짚어야 해요' : ''}`, `front ${mmi(seat)} mm · knee crease ${mmi(pop)} mm · tipped back ${tilt}°, a deep lounging seat${p.kind === 'elder' ? ' · older people push up on the arms to stand' : ''}`), p.kind === 'elder' ? 'warn' : 'info');
        add(L('등받이', 'Backrest'), L(`${rec}° 뒤로 · 좌면 ${tilt}° · 엉덩이 각도 ${hip}° · `, `${rec}° back · seat ${tilt}° · hip angle ${hip}° · `) + (hip < 100 ? L('곧게 앉아 쉬는 의자로는 덜 편해요', 'upright, less restful') : hip > 125 ? L('많이 누워 책을 보기 어려워요', 'laid far back, hard to read') : L('쉬기 좋은 각도예요(100~125°)', 'restful (100–125°)')), hip < 100 || hip > 125 ? 'warn' : 'good');
        if (!f.arms) add(L('팔걸이', 'Armrests'), L('없어요 · 팔은 허벅지 위에 놓여요 · 일어날 때 짚을 곳이 없어요', 'none · the arms lie on the thighs · nothing to push up on to stand'), p.kind === 'elder' ? 'warn' : 'info');
        else { const arm = f.arm * k, ad = arm - Lm.elY, alv = Math.abs(ad) <= 0.04 ? 'good' : Math.abs(ad) <= 0.08 ? 'warn' : 'bad';
        add(L('팔걸이 높이', 'Armrest height'), `${mmi(arm)}${uSp()}mm · ` + (alv === 'good' ? L('앉은 팔꿈치 높이와 맞아요', 'level with the seated elbow') : ad > 0 ? L(`앉은 팔꿈치보다 ${mmi(ad)}mm 높아 어깨가 들려요`, `${mmi(ad)} mm above the seated elbow, lifts the shoulders`) : L(`앉은 팔꿈치보다 ${mmi(-ad)}mm 낮아 팔이 안 닿아요`, `${mmi(-ad)} mm below the seated elbow, the arms don't rest on it`)), alv);
        if (alv !== 'good') { const v = clamp(Math.round((Lm.elY / k) * 200) * 5, 440, 620); push(`la-arm:${S.persona}:${dv('armH')}`, alv, L(`팔걸이를 ${dv('armH')}→${v}mm로 하면 팔꿈치가 편히 놓여요.`, `Armrests at ${v} mm (now ${dv('armH')}) rest the elbows.`), ok, () => { S.det = { ...S.det, armH: v }; }); } }
        if (f.ott) {
          const R = A.otReach || { horiz: 1, near: 0, far: 2 }, gap = +dv('otGap'), far = R.near - 0.04 > R.horiz, close = R.horiz > R.far, r = far ? 1 : close ? 0 : 0.9;
          const olv = far || close ? 'warn' : 'good', want = clamp(Math.round((gap + (((far ? R.horiz - R.near : R.horiz - 0.1 - R.far) / k) * 1000)) / 10) * 10, 0, 700);
          add(L('오토만', 'Ottoman'), L(`의자에서 ${mmi(gap / 1000 * k)}mm · 높이 ${mmi(f.oh * k)}mm · `, `${mmi(gap / 1000 * k)} mm from the chair · ${mmi(f.oh * k)} mm high · `) + (r > 0.99 ? L('멀어서 발꿈치가 닿지 않아요', 'too far: the heels don\'t reach it') : r < 0.78 ? L('가까워서 무릎이 들려요', 'close: the knees lift off the seat') : L('발꿈치를 올려 다리를 편하게 뻗어요', 'the heels rest on it, the legs easy')), olv);
          if (olv !== 'good') push(`la-ot:${S.persona}:${gap}`, 'warn', L(`오토만을 ${gap}→${want}mm 거리에 두면 ${who} 다리가 편해요.`, `The ottoman ${want} mm out (now ${gap}) suits this ${whoEn}'s legs.`), ok, () => { S.det = { ...S.det, otGap: want }; });
        }
      }
      { // the headrest's pad against the back of the head: the occiput (just under the head's middle) between the pad's top and bottom
        const bp0 = basePose(A, p, out.flex), oc = bp0.headCenter.clone().addScaledVector(bp0.neckDir, -0.18 * A.headH), loc = (v) => human.worldToLocal(holder.localToWorld(v.clone()));
        const top = loc(f.padT).y, bot = loc(f.padB).y + 0.02, dy = oc.y > top ? oc.y - top : oc.y < bot ? oc.y - bot : 0, lv = Math.abs(dy) < 0.01 ? 'good' : Math.abs(dy) <= 0.05 ? 'warn' : 'bad', ha = Math.round((f.ha * 180) / Math.PI);
        add(L('헤드레스트', 'Headrest'), L(`각도 ${ha}° · `, `angle ${ha}° · `) + (lv === 'good' ? L('뒤통수를 받쳐요', 'meets the back of the head') : dy > 0 ? L(`뒤통수가 ${mmi(dy)}mm 위로 넘어가 목에 걸려요`, `the back of the head is ${mmi(dy)} mm over it, it sits at the neck`) : L(`뒤통수보다 ${mmi(-dy)}mm 높아 정수리만 닿아요`, `${mmi(-dy)} mm above the back of the head, only the crown touches`)), lv);
        if (cs && lv !== 'good') { const v = clamp(Math.round((f.hh * 1000 + ((dy / k) * 1000) / Math.cos(f.rec)) / 5) * 5, 0, 140); if (v !== Math.round(f.hh * 1000)) push(`cs-hd:${S.persona}:${dv('headH')}`, lv, L(`헤드레스트 높이를 ${dv('headH')}→${v}mm로 하면 뒤통수를 받쳐요.`, `A headrest at ${v} mm (now ${dv('headH')}) meets the back of the head.`), ok, () => { S.det = { ...S.det, headH: v }; }); }
      }
    } else if (st === 'stool') {
      const ring = stoolRing(S.h / 1000, S.w / 1000, clamp(+dv('ringH') / 1000, 0.05, S.h / 1000 - 0.06)), ry = ring.y * S.scale, dd = seat - ry - pop;
      if (barTable()) { const top = +dv('btH') / 1000, g = top - seat, lv = g < 0.22 || g > 0.36 ? 'warn' : 'good'; add(L('바 테이블', 'Bar table'), L(`상판 ${mmi(top)}mm · 좌면과 ${mmi(g)}mm 차이 · 250~330mm가 알맞아요`, `top ${mmi(top)} mm · ${mmi(g)} mm over the seat · 250–330 mm suits`), lv); if (lv !== 'good') { const v = clamp(Math.round((seat + 0.29) * 200) * 5, 850, 1250); push(`btH:${S.persona}:${dv('btH')}`, lv, L(`바 테이블을 ${v}mm로 하면 좌면과 290mm 차이가 돼요.`, `A ${v} mm bar table sits 290 mm over the seat.`), ok, () => { S.det = { ...S.det, btH: v }; }); } } // the table and the seat, kept in step
      add(L('좌면 높이', 'Seat height'), L(`${mmi(seat)}mm · 바 테이블(1020~1070mm)엔 710~840mm, 아일랜드 식탁(860~910mm)엔 610~690mm가 맞아요`, `${mmi(seat)} mm · bar tables (1020–1070 mm) take 710–840 mm, counters (860–910 mm) 610–690 mm`), 'info');
      add(L('발받침', 'Footrest'), `${mmi(ry)}${uSp()}mm · ` + (dd > 0.06 ? L(`오금보다 ${mmi(dd)}mm 멀어 발끝만 닿아요`, `${mmi(dd)} mm too far down, only the toes reach`) : dd < -0.1 ? L('가까워서 무릎이 많이 굽어요', 'close, so the knees bend a lot') : L('발을 편하게 올려요', 'feet rest comfortably')), dd > 0.06 ? 'warn' : dd < -0.1 ? 'info' : 'good');
    } else if (st === 'office') { // the gas lift's range, the armrests and the backrest against this person
      const k = S.scale, lo = (dv('gasMin') / 1000) * k, hi = (Math.max(dv('gasMax'), dv('gasMin')) / 1000) * k, want = pop + 0.01;
      add(L('좌면 높이', 'Seat height'), L(`${mmi(seat)}mm (가스 실린더 ${mmi(lo)}~${mmi(hi)}mm) · 오금 높이 ${mmi(pop)}mm`, `${mmi(seat)} mm (gas lift ${mmi(lo)}–${mmi(hi)} mm) · knee crease ${mmi(pop)} mm`)
        + (want < lo - 0.005 ? L(` · 가장 낮춰도 ${mmi(lo - want)}mm 높아 발받침이 필요해요`, `, ${mmi(lo - want)} mm high even at its lowest — needs a footrest`) : want > hi + 0.005 ? L(` · 가장 높여도 ${mmi(want - hi)}mm 낮아요`, `, ${mmi(want - hi)} mm low even at its highest`) : L(' · 이 사람에게 맞춰 조절했어요', ' · set to suit this person')),
        want < lo - 0.005 ? (want < lo - 0.05 ? 'bad' : 'warn') : want > hi + 0.005 ? 'warn' : 'good');
      if (want < lo - 0.005) push(`gas-lo:${S.persona}:${dv('gasMin')}`, 'warn', L(`좌면 최저를 ${dv('gasMin')}→${Math.round((want / k) * 200) * 5}mm로 낮추면 ${who} 발이 바닥에 닿아요.`, `A ${Math.round((want / k) * 200) * 5} mm lowest seat (now ${dv('gasMin')}) puts this ${whoEn}'s feet on the floor.`), ok, () => { S.det = { ...S.det, gasMin: Math.round((want / k) * 200) * 5 }; });
      if (want > hi + 0.005) push(`gas-hi:${S.persona}:${dv('gasMax')}`, 'warn', L(`좌면 최고를 ${dv('gasMax')}→${Math.round((want / k) * 200) * 5}mm로 올리면 ${who}에게 맞아요.`, `A ${Math.round((want / k) * 200) * 5} mm highest seat (now ${dv('gasMax')}) suits this ${whoEn}.`), ok, () => { S.det = { ...S.det, gasMax: Math.round((want / k) * 200) * 5 }; });
      if (dv('arm')) {
        const arm = seat + (dv('armH') / 1000) * k, ad = arm - Lm.elY, alv = Math.abs(ad) <= 0.03 ? 'good' : Math.abs(ad) <= 0.06 ? 'warn' : 'bad';
        add(L('팔걸이 높이', 'Armrest height'), `${mmi(arm)}${uSp()}mm · ` + (alv === 'good' ? L('앉은 팔꿈치 높이와 맞아요', 'level with the seated elbow') : ad > 0 ? L(`앉은 팔꿈치보다 ${mmi(ad)}mm 높아 어깨가 들려요`, `${mmi(ad)} mm above the seated elbow, lifts the shoulders`) : L(`앉은 팔꿈치보다 ${mmi(-ad)}mm 낮아 팔이 안 닿아요`, `${mmi(-ad)} mm below the seated elbow, the arms don't rest on it`)), alv);
        if (alv !== 'good') { const v = clamp(Math.round(((Lm.elY - seat) / k) * 200) * 5, 120, 350); push(`arm-h:${S.persona}:${dv('armH')}`, alv, L(`팔걸이를 좌면 위 ${dv('armH')}→${v}mm로 하면 ${who} 팔꿈치가 편히 놓여요.`, `Armrests ${v} mm above the seat (now ${dv('armH')}) rest this ${whoEn}'s elbows.`), ok, () => { S.det = { ...S.det, armH: v }; }); }
        const gap = (dv('armGap') / 1000) * k, hipW = A.hipW * 1.1, gd = gap - hipW, glv = gd < 0 ? 'bad' : gd < 0.04 ? 'warn' : gap - A.shoulderHalf * 2 > 0.12 ? 'info' : 'good';
        add(L('팔걸이 간격', 'Between armrests'), `${mmi(gap)}${uSp()}mm · ` + (gd < 0 ? L(`앉은 엉덩이 폭(${mmi(hipW)}mm)보다 ${mmi(-gd)}mm 좁아 끼어요`, `${mmi(-gd)} mm narrower than the seated hips (${mmi(hipW)} mm), a squeeze`) : gd < 0.04 ? L(`엉덩이 폭에 꼭 맞아 빠듯해요`, 'a tight fit at the hips') : glv === 'info' ? L('넓어서 팔을 옆으로 벌려야 닿아요', 'wide, the arms reach out to it') : L('엉덩이 폭보다 넉넉하고 팔이 편하게 닿아요', 'clear of the hips, the arms rest easily')), glv);
      } else add(L('팔걸이', 'Armrests'), L('없음 · 책상에 가까이 붙일 수 있어요', 'none · slides close to a desk'), 'info');
      if (officeDesk()) { // at its desk: the desk against the seated elbow, the thighs under it, the monitor against the eyes
        const top = (+dv('deskH') / 1000), kb = top + 0.022, ed = kb - Lm.elY, elv = ed > 0.06 ? 'bad' : ed > 0.025 ? 'warn' : ed < -0.08 ? 'warn' : 'good';
        add(L('책상 높이', 'Desk height'), `${mmi(top)}mm · ${L('키보드', 'keys')} ${mmi(kb)}mm · ${L('앉은 팔꿈치', 'seated elbow')} ${mmi(Lm.elY)}mm · ` + (elv === 'good' ? L('타이핑하기 편해요', 'comfortable for typing') : ed > 0 ? L(`키보드가 ${mmi(ed)}mm 높아 어깨가 들려요`, `keys ${mmi(ed)} mm high, the shoulders lift`) : L(`키보드가 ${mmi(-ed)}mm 낮아 등이 굽어요`, `keys ${mmi(-ed)} mm low, the back rounds`)), elv);
        if (elv !== 'good') { const v = clamp(Math.round((Lm.elY - 0.03) * 200) * 5, 600, 900); push(`odesk-h:${S.persona}:${dv('deskH')}`, elv, L(`책상 높이를 ${dv('deskH')}→${v}mm로 하면 ${who} 팔꿈치 높이에서 타이핑해요.`, `A ${v} mm desk (now ${dv('deskH')}) puts the keys at this ${whoEn}'s elbow.`), ok, () => { S.det = { ...S.det, deskH: v }; }); }
        const thighTop = Math.max(b0.legs[0].knee.y, b0.pelvis.y) + A.thighR * 0.85, gap = top - 0.025 - thighTop;
        add(L('무릎 공간', 'Knee room'), gap < 0 ? L(`허벅지가 책상 아래에 ${mmi(-gap)}mm 걸려요`, `Thighs hit the desk by ${mmi(-gap)} mm`) : L(`허벅지 위로 ${mmi(gap)}mm 여유`, `${mmi(gap)} mm clear above the thighs`), gap < 0 ? 'bad' : gap < 0.03 ? 'warn' : 'good');
        const md = top + 0.42 - Lm.eyeY, mlv = md > 0.02 || md < -0.15 ? 'warn' : 'good';
        add(L('모니터 높이', 'Monitor height'), md > 0.02 ? L(`24인치 윗선이 눈보다 ${mmi(md)}mm 높아 고개를 들어요`, `24" top edge ${mmi(md)} mm above the eyes, head tilts up`) : md < -0.15 ? L(`24인치 윗선이 눈보다 ${mmi(-md)}mm 낮아 고개를 숙여요`, `24" top edge ${mmi(-md)} mm below the eyes, head tilts down`) : L(`24인치 윗선이 눈높이보다 ${mmi(-md)}mm 아래 · 보기 편해요`, `24" top edge ${mmi(-md)} mm below eye level, easy to see`), mlv);
        const eyeZ = human.localToWorld(b0.eye.clone()).z, monZ = surface.userData.desk ? surface.userData.desk.localToWorld(surface.userData.desk.userData.monitor.clone()).z : eyeZ + 0.6, dist = monZ - eyeZ;
        add(L('모니터 거리', 'Monitor distance'), L(`눈에서 ${mmi(dist)}mm · 24인치는 500~700mm가 알맞아요`, `${mmi(dist)} mm from the eyes · 500–700 mm suits a 24"`), dist < 0.45 || dist > 0.8 ? 'warn' : 'good');
      }
      const bt = deg(dv('backT')), backTop = seat + 0.11 * k + (dv('backH') / 1000) * k * Math.cos(bt), shY = Lm.shY, blade = shY - 0.08, bd = backTop - blade;
      add(L('등받이', 'Backrest'), `${L('윗끝', 'top')} ${mmi(backTop)}mm · ${L('기울기', 'tilt')} ${dv('backT')}° · ` + (bd < -0.12 ? L('허리만 받쳐요 · 날개뼈 아래에서 끝나요', 'supports the lower back only, ends below the shoulder blades') : bd > 0.12 ? L('어깨 위까지 올라와 머리받침 높이예요', 'rises past the shoulders, headrest height') : L('날개뼈까지 받쳐요', 'supports up to the shoulder blades')), bd < -0.12 ? 'warn' : 'good');
    } else if (st === 'beanbag') {
      add(L('앉는 높이', 'Seat height'), L(`${mmi(seat)}mm · 오금 높이 ${mmi(pop)}mm보다 낮아 무릎이 올라와요 · 기대 앉는 자세예요`, `${mmi(seat)} mm · below the knee crease (${mmi(pop)} mm), knees up — a lounging posture`), 'info');
      if (p.kind === 'elder') add(L('일어나기', 'Getting up'), L('낮고 푹 꺼져서 노인은 일어나기 어려워요', 'Low and soft — hard for older people to get up'), 'warn');
    } else {
      let lv, txt;
      if (d > 0.07) { lv = 'bad'; txt = L(`오금보다 ${mmi(d)}mm 높아 발이 떠요 · 편하게 디디려면 높이 ${mmi(d)}mm 발받침이 필요해요`, `${mmi(d)} mm above the knee crease, feet dangle · a ${mmi(d)} mm footrest puts them flat`); }
      else if (d > 0.03) { lv = 'warn'; txt = L(`오금보다 ${mmi(d)}mm 높아 허벅지 뒤가 눌려요`, `${mmi(d)} mm above the knee crease, presses the thighs`); }
      else if (d < -0.06) { lv = 'warn'; txt = L(`오금보다 ${mmi(-d)}mm 낮아 무릎이 올라와요`, `${mmi(-d)} mm below the knee crease, knees rise`); }
      else { lv = 'good'; txt = L('발이 바닥에 편하게 닿아요', 'feet rest flat on the floor'); }
      add(L('좌면 높이', 'Seat height'), `${mmi(seat)}mm · ${L('오금 높이', 'knee crease')} ${mmi(pop)}mm · ${txt}`, lv);
      if (lv !== 'good') push(`seat-h:${S.persona}:${mmi(seat)}`, lv, L(`좌면 높이를 ${mmi(seat)}→${mmi(pop + 0.01)}mm로 맞추면 ${who} 발이 바닥에 닿아요.`, `A ${mmi(pop + 0.01)} mm seat (now ${mmi(seat)}) puts this ${whoEn}'s feet on the floor.`), ok, () => setDimEffective('h', mmi(pop + 0.01)));
    }
    if (A.parked && st !== 'bike') { // a wheelchair user moving across: seats close to the wheelchair's 48 cm are easiest
      const d = P.H - 0.48, lv = st === 'beanbag' || st === 'stool' || Math.abs(d) > 0.12 ? 'bad' : Math.abs(d) > 0.05 ? 'warn' : 'good';
      add(L('옮겨 앉기', 'Transfer'), L(`휠체어 좌면(480mm)과 ${Math.abs(mmi(d))}mm ${d >= 0 ? '높아요' : '낮아요'}`, `${Math.abs(mmi(d))} mm ${d >= 0 ? 'above' : 'below'} the wheelchair seat (480 mm)`) + (lv === 'good' ? L(' · 옆으로 옮겨 앉기 쉬워요', ', an easy sideways transfer') : L(' · 옮겨 앉기 어려워요', ', a hard transfer')), lv);
    }
    if (st !== 'stool' && st !== 'pstool' && st !== 'beanbag' && st !== 'bike' && st !== 'toilet' && st !== 'carseat' && st !== 'lounge') {
      const bk = A.buttockKnee, over = P.D - (bk - 0.05);
      add(L('좌면 깊이', 'Seat depth'), over > 0 ? L(`${mmi(P.D)}mm · 무릎 뒤가 좌면 끝에 닿아 등받이에 기대기 어려워요`, `${mmi(P.D)} mm · the knees reach the edge before the back reaches the backrest`) : L(`${mmi(P.D)}mm · 엉덩이~오금 ${mmi(bk)}mm 안에 들어와요`, `${mmi(P.D)} mm · within the buttock-to-knee length (${mmi(bk)} mm)`), over > 0 ? 'warn' : 'good');
      if (over > 0) push(`seat-d:${S.persona}:${mmi(P.D)}`, 'warn', L(`좌면 깊이를 ${mmi(P.D)}→${mmi(bk - 0.06)}mm로 줄이면 등받이에 기댈 수 있어요.`, `A ${mmi(bk - 0.06)} mm deep seat (now ${mmi(P.D)}) lets the back reach the backrest.`), ok, () => setDimEffective('d', mmi(bk - 0.06)));
    }
    const hipW = A.hipW * 1.1, inner = st === 'armchair' || st === 'sofa' ? (P.W - 2 * Math.min(0.16, P.W * 0.18)) / (st === 'sofa' ? clamp(Math.round((P.W - 2 * Math.min(0.16, P.W * 0.18)) / 0.62), 1, 4) : 1) : P.W, dw = inner - hipW, perch = st === 'stool' || st === 'pstool'; // a stool is perched on
    const [wt, we, wl] = dw >= 0.04 ? ['보다 넉넉해요', ', roomy', 'good'] : dw >= 0 ? ['와 비슷해 꼭 맞아요', ', a snug fit', 'good'] : perch && dw >= -0.03 ? [`보다 ${mmi(-dw)}mm 좁지만 걸터앉는 스툴이라 괜찮아요`, `, ${mmi(-dw)} mm narrower but fine to perch on`, 'info'] : [`보다 ${mmi(-dw)}mm 좁아요`, `, ${mmi(-dw)} mm too narrow`, 'warn'];
    if (st !== 'bike' && st !== 'toilet' && st !== 'carseat' && st !== 'lounge') add(L('좌면 폭', 'Seat width'), L(`${mmi(inner)}mm · 앉은 엉덩이 폭 ${mmi(hipW)}mm${wt}`, `${mmi(inner)} mm · seated hip width ${mmi(hipW)} mm${we}`), wl);
  }
  add(L('크기 감각', 'Size'), `W ${mmi(P.W)} · D ${mmi(P.D)} · H ${mmi(P.H)}${uSp()}mm`, 'info');
  for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
  const first = out.checks.find((c) => RANK[c.level] > 0);
  if (out.drawerLv) out.verdict = out.drawerLv; // the icon follows the drawer or door actually opened
  out.summary = out.drawerMain || (first ? first.v : out.checks[0].v); // a drawer unit: lead with the one the person actually opens
  out.sug.sort((a, b) => RANK[b.level] - RANK[a.level]);
  return out;
}
