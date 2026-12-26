/* architecture: a spiral staircase (round wedge treads on a centre column, a curved outer handrail on balusters) and an airport moving walkway (pallets at floor level between glass balustrades; the belt runs on Play, the person rides it) */
function spiralGeo(group, W, D, H) {
  const own = meshIn(group), m = mats.foam, st = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, metalness: 0.6, roughness: 0.45 }), R = W / 2, cz = -D / 2, cr = 0.06;
  const n = Math.max(8, Math.ceil(H / 0.18 - 1e-6)), rise = H / n, turn = Math.PI * 2 * (dv('sturn') === '270' ? 0.75 : 1), da = turn / n, tt = 0.04; // risers of 18 cm at most, one full turn (or three quarters)
  own(new THREE.CylinderGeometry(cr, cr, H + 0.9, 24).translate(0, (H + 0.9) / 2, cz), st); own(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 32).translate(0, 0.005, cz), st); // the centre column, its floor plate
  const rail = []; const a0 = Math.PI / 2; // the first step points at the walker
  for (let i = 0; i < n; i++) { const a = a0 + i * da, y = (i + 1) * rise, sh = new THREE.Shape(); sh.moveTo(cr * Math.cos(-da * 0.55), cr * Math.sin(-da * 0.55)); sh.absarc(0, 0, R, -da * 0.55, da * 0.55, false); sh.lineTo(cr * Math.cos(da * 0.55), cr * Math.sin(da * 0.55)); sh.closePath(); // a wedge tread, overlapping the next a little
    const g = new THREE.ExtrudeGeometry(sh, { depth: tt, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).rotateY(-a).translate(0, y - tt, cz); own(g, m);
    own(new THREE.CylinderGeometry(cr + 0.012, cr + 0.012, 0.08, 20).translate(0, y - tt - 0.03, cz), st); // the collar holding it on the column
    const bx = Math.cos(a) * (R - 0.04), bz = Math.sin(a) * (R - 0.04); own(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 8).translate(bx, y + 0.45, cz + bz), st); rail.push(new V3(bx, y + 0.9, cz + bz)); } // a baluster at each tread's outer end
  rail.unshift(rail[0].clone().setY(rail[0].y - rise)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), n * 8, 0.022, 10, false), m); // the handrail, spiralling up
  const la = a0 + (n - 1) * da + da * 0.55 + 0.5 / (R + 0.5); { const g = new THREE.BoxGeometry(1.0, 0.2, W + 0.6).translate(R + 0.5, H - 0.1, 0).rotateY(-la); own(g.translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xbdb9b2, roughness: 0.9 })); } // the upper floor's edge, beyond the last tread
}
NEWK.add('spiral'); NEWGEO.spiral = spiralGeo; DETAIL.spiral = [{ k: 'sturn', ko: '회전', en: 'Turn', opts: [['360', '한 바퀴', 'Full turn'], ['270', '3/4 바퀴', 'Three quarters']], def: '360', apply: true }];

function mwalkGeo(group, W, D, H) {
  const own = meshIn(group), m = mats.foam, pw = Math.min(1.4, W - 0.6), sx = pw / 2, ss = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.25 }), yel = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.6 });
  const cleat = texOnce('mwCleat', 64, 64, (x, w, h) => { x.fillStyle = '#9fa3a7'; x.fillRect(0, 0, w, h); x.fillStyle = '#5d6165'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h); x.fillStyle = '#41454a'; x.fillRect(0, 0, w, 3); }).clone(); cleat.needsUpdate = true; cleat.wrapS = cleat.wrapT = THREE.RepeatWrapping; cleat.repeat.set(pw / 0.05, (D - 2) / 0.4);
  const belt = new THREE.MeshStandardMaterial({ map: cleat, metalness: 0.6, roughness: 0.4 });
  own(new THREE.BoxGeometry(W + 2, 0.02, D + 1).translate(0, -0.01, -D / 2), new THREE.MeshStandardMaterial({ color: 0xd6d2cb, roughness: 0.6 })); // the terminal floor, the walkway set flush in it
  own(new THREE.PlaneGeometry(pw, D - 2).rotateX(-Math.PI / 2).translate(0, 0.002, -D / 2), belt); for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.04, 0.003, D - 2).translate(s * (sx - 0.02), 0.003, -D / 2), yel); // the pallets, their yellow edges
  for (const [z, sg] of [[-0.5, 1], [-D + 0.5, -1]]) { own(new THREE.BoxGeometry(pw + 0.3, 0.008, 1.0).translate(0, 0.004, z), ss); own(new THREE.BoxGeometry(pw, 0.012, 0.06).translate(0, 0.006, z - sg * 0.47), yel); } // the landing plates and comb plates
  const bh = 0.95, gx = sx + 0.08, glass = new THREE.MeshStandardMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), rail = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.55 });
  for (const s of [-1, 1]) { const x = s * gx;
    own(new THREE.BoxGeometry(0.12, 0.12, D - 1.4).translate(x + s * 0.02, 0.06, -D / 2), m); // the skirt deck along each side
    own(new THREE.BoxGeometry(0.012, bh - 0.2, D - 1.6).translate(x, 0.12 + (bh - 0.2) / 2, -D / 2), glass); // the glass balustrade
    const pts = [], r0 = (bh - 0.25) / 2; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI; pts.push(new V3(x, 0.25 + r0 + Math.sin(-a) * r0, -0.7 + Math.cos(a) * r0 * 0.9)); } pts.reverse(); pts.push(new V3(x, bh, -D / 2)); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI; pts.push(new V3(x, 0.25 + r0 - Math.sin(a) * r0, -D + 0.7 - Math.cos(a) * r0 * 0.9)); }
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.03, 8, false), rail); // the moving handrail, round the newel at each end
    for (const z of [-0.7, -D + 0.7]) own(new RoundedBoxGeometry(0.1, 0.3, 0.7, 2, 0.04).translate(x, 0.27, z + (z > -1 ? -0.1 : 0.1)), m); } // the newel ends
  { const bx = gx + 0.03, bz = -0.75; own(new RoundedBoxGeometry(0.03, 0.12, 0.08, 2, 0.008).translate(bx, 0.3, bz), yel); own(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 20).rotateZ(Math.PI / 2).translate(bx + 0.02, 0.3, bz), new THREE.MeshStandardMaterial({ color: 0xd8262c })); } // the emergency stop on the newel
  group.userData.standOn = { y: 0.004, z: -2.2, x: 0 };
  group.userData.canopy = { set: (e) => { cleat.offset.y = -e * 6; }, dur: 6 }; // the pallets run on Play
}
NEWK.add('mwalk'); NEWGEO.mwalk = mwalkGeo; DETAIL.mwalk = [];
