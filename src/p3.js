
/* ---------- scene ---------- */
const canvas = $('c'), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setClearColor(0x000000, 0); // see-through where nothing is drawn: a saved picture keeps no background unless one is chosen
var BG_PEN = false; // the line drawing is on: clear by night too
var BG_CLEAR = true; // the view's background: none (the page shows behind it), or a color chosen with the BG button
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.debug.checkShaderErrors = false; // asking the graphics card for its error log stops everything until each shader is done: the first picture of a many-material product (a car) came a good deal later
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace('( softness_probability - 0.3 ) / ( 0.95 - 0.3 )', '( softness_probability - 0.6 ) / ( 0.98 - 0.6 )'); // a wide blur lets light leak in where parts lie above one another (a pale ring inside a car's shadow): cut more of it
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap; // blurred wide, as a big soft box throws it, not the hard edge of a bare lamp
const scene = new THREE.Scene();
const perspCam = new THREE.PerspectiveCamera(lensFov(35), 1, 0.02, 80);
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 60);
let cam = perspCam;
const controlsP = new OrbitControls(perspCam, canvas);
controlsP.enableDamping = true; controlsP.dampingFactor = 0.08;
controlsP.maxPolarAngle = deg(89); controlsP.minDistance = 0.2; controlsP.maxDistance = 20;
const controlsO = new OrbitControls(orthoCam, canvas);
controlsP.zoomToCursor = true; // the wheel or a pinch closes in on what is under it, not the middle between the person and the product
controlsO.zoomToCursor = true; controlsO.enableRotate = false; controlsO.enableDamping = true; controlsO.screenSpacePanning = true; controlsO.enabled = false;
controlsO.mouseButtons.LEFT = THREE.MOUSE.PAN; controlsO.touches.ONE = THREE.TOUCH.PAN;
/* a pinch in three.js 0.160 takes the fingers' point from pageX/Y against the canvas' place on screen, so on a scrolled page it closes in below the fingers
   (on a phone: the feet). A touch on a scrolled page zooms on the middle instead, as + does; the mouse wheel and an unscrolled page keep zooming to the point */
canvas.addEventListener('pointerdown', (e) => { const ok = e.pointerType !== 'touch' || (scrollX === 0 && scrollY === 0); controlsP.zoomToCursor = ok; controlsO.zoomToCursor = ok; }, true);

const hemi = new THREE.HemisphereLight(0xffffff, 0x80848a, 1.05); scene.add(hemi);
/* a soft room's light all round, faint: the shapes read rounder and the colors less flat than under the plain lights alone. Its strength is set by the light button (0-100, 50 at first);
   three 0.160 has no environment intensity, so the room itself is dimmed, and the sky light turned down as the room comes up */
/* the light button's settings: day or night, brightness, color (cool to warm) and the soft room light; kept for the next visit */
const LIGHT_DEF = { amb: 10, bri: 50, tone: 50, air: 10, night: false, sh: true };
const LT = Object.assign({}, LIGHT_DEF, (() => { try { const v = localStorage.getItem('hs-light'); if (v == null) return {}; const o = JSON.parse(v); if (o && !o.v && o.air === 50) delete o.air; /* saved while 50 was the default */ return typeof o === 'number' ? { amb: o } : o || {}; } catch { return {}; } })());
const DAY_BG = new THREE.Color(0xffffff); // no background: white on screen, see-through in a saved picture. The pale grey sweep it used to be is a color to pick (E6E6E3)
const NIGHT_BG = new THREE.Color(0x2b3141); // the view's background at night, unless a color was chosen with the BG button
let envKey = '';
/* the room the products are lit by: a product photographer's table. One big soft box above and in front, a tall strip at the side for the bright line along an edge, a black flag behind for its dark one, a pale floor */
function softBoxRoom(k, tint) {
  const room = new THREE.Scene(), col = (v) => tint.clone().multiplyScalar(v * k);
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: col(0.32), side: THREE.BackSide })));
  for (const [w, h, v, x, y, z] of [[9, 7, 5.5, -5, 8, 5], [3, 8, 2.2, 9, 3, 2], [6, 6, 0, 7, 1, -7], [18, 18, 0.38, 0, -8, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }
  return room;
}
function lampLevel(root) { const k = (LT.night ? 1 : 0.15) * (0.5 + LT.bri / 100); root.traverse((o) => { if (o.isLight && o.userData.lampLight) o.intensity = o.userData.lampLight * k; if (o.userData.lampPool) o.material.opacity = LT.night ? o.userData.lampPool : 0; const m = o.material; if (o.isMesh && m && m.userData && m.userData.glow0 !== undefined) m.emissiveIntensity = m.userData.glow0 * (LT.night ? 2.6 : 1); }); } // a lamp's own light: full at night, a touch by day
function applyLight() {
  for (const k of ['amb', 'bri', 'tone', 'air']) LT[k] = Math.max(0, Math.min(100, Math.round(+LT[k] || 0))); LT.night = !!LT.night; LT.sh = LT.sh !== false; sun.castShadow = LT.sh; // shadows: on, or off from the light window
  const b = 0.5 + LT.bri / 100, tn = (LT.tone - 50) / 50, a = LT.amb / 100;
  const tint = new THREE.Color(0xffffff).lerp(new THREE.Color(tn > 0 ? 0xffc184 : 0xbcd2ff), Math.abs(tn) * 0.75); // cool blue-white to a warm lamp
  const k = (LT.night ? 0.1 + 0.25 * a : 0.86 + 0.9 * (a - 0.1)) * b, key = [k.toFixed(3), LT.tone, LT.night].join();
  if (key !== envKey) { envKey = key; if (scene.environment) scene.environment.dispose(); const pm = new THREE.PMREMGenerator(renderer), room = softBoxRoom(k, LT.night ? tint.clone().multiply(new THREE.Color(0x8fa0d8)) : tint); scene.environment = pm.fromScene(room, 0.02).texture; pm.dispose(); room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
  if (LT.night) { // moonlight from above, a dim blue sky, the room much darker
    sun.color.set(0xa9b9ff).multiply(tint); sun.intensity = 0.7 * b; fill.color.copy(tint); fill.intensity = 0.2 * b;
    hemi.color.set(0x6e7fae).multiply(tint); hemi.groundColor.set(0x1c2029); hemi.intensity = 0.45 * b;
  } else { // most of the light is the soft boxes'; the lamp only gives the shadow its direction
    sun.color.copy(tint); sun.intensity = (0.9 - 0.4 * a) * b; fill.color.copy(tint); fill.intensity = 0.28 * b;
    hemi.color.copy(tint); hemi.groundColor.set(0x9a9a98); hemi.intensity = 0.3 * b;
  }
  try { near.color.copy(tint); near.userData.k = (LT.night ? 0.12 : 0.72 + 0.5 * a) * b; } catch (e) { /* made just below */ }
  try { applyTheme(); } catch (e) { /* the materials not made yet: the theme sets the background when they are */ }
  try { lampLevel(product); } catch (e) { /* no product yet */ }
  try { DRAW.dirty = true; if (!LT.sh) CS.plane.visible = false; } catch (e) { /* before the first frame */ } // the soft shadow under things follows the switch as well
}
/* air: aerial perspective, things fading into the background color with distance. Measured from where the view looks, so the product and the
   person stay clear and what lies past them (the far end of a room, a field, a street) softens; 100 is a thick haze */
const AIR_FOG = new THREE.Fog(0xffffff, 1, 10), AIR_R = { t: 0, r: 1, c: new THREE.Vector3() };
function airFog(cam, tgt) {
  if (!(LT.air > 0) || (typeof PEN !== 'undefined' && PEN.on)) { scene.fog = null; return; }
  const now = performance.now(); if (now - AIR_R.t > 400) { AIR_R.t = now; try { const b = new THREE.Box3().setFromObject(holder); if (human.visible) b.expandByObject(human); const sp = b.getBoundingSphere(new THREE.Sphere()); AIR_R.r = Math.max(0.3, sp.radius); AIR_R.c.copy(sp.center); } catch (e) { /* nothing built yet */ } } // the scene's size, looked at now and then, not every frame
  const a = LT.air / 100, r = AIR_R.r, d = cam.position.distanceTo(AIR_R.c);
  AIR_FOG.color.copy(MIR_BG); const c0 = 1 - Math.max(0, a - 0.4) / 0.6; AIR_FOG.near = Math.max(0.01, d + r * (1.05 * c0 - 0.6 * (1 - c0))); AIR_FOG.far = AIR_FOG.near + r * (0.6 + 9 * (1 - a) * (1 - a)); scene.fog = AIR_FOG; // the person and the product stay clear of it (it used to start in front of them and lay a white veil over the colors); only past 40 does it reach them
}
const lightIsDef = () => Object.keys(LIGHT_DEF).every((k) => LT[k] === LIGHT_DEF[k]);
function setLight(o, keep = true) { Object.assign(LT, o); applyLight(); if (keep) { try { localStorage.setItem('hs-light', JSON.stringify({ ...LT, v: 2 })); } catch {} } }
const sun = new THREE.DirectionalLight(0xffffff, 2.3);
sun.position.set(-2.2, 4.4, 2.8); // the big soft box's side
sun.castShadow = true;
{ const sm = matchMedia('(max-width: 860px)').matches; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = sm ? 9 : 16; sun.shadow.blurSamples = sm ? 10 : 20; }
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 12 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const SUN0 = { p: sun.position.clone(), r: sun.shadow.radius, k: 2.6, s: 1 };
const lightSide = () => (S.view === 'side' && !S.viewFlip ? -1 : 1); // seen from the right (Side R) the lights cross over to that side: the face looked at is the lit one, as it is from the left
/* a car, an aeroplane: the shadow's reach grows to take in the whole of it (small things keep the finer one); a sports field, flat and wide, keeps the person's own */
function sunFit() {
  const P = dims(), m = Math.max(P.W, P.D, P.H), big = S.source === 'box' && S.place === 'floor' && P.H > 1.2 && m > 2.6 && m <= 45, k = big ? Math.max(2.6, Math.hypot(P.W, P.D) / 2 + P.H * 0.45 + 0.4) : 2.6, c = big ? new THREE.Vector3(0, 0, product.position.z - P.D / 2) : new THREE.Vector3(), f = k / 2.6;
  matMesh.scale.set(k * 3.6, k * 3.6, 1); matMesh.position.set(c.x, 0, c.z);
  const sd = lightSide(); if (sd === SUN0.s && Math.abs(k - SUN0.k) < 1e-3 && sun.target.position.distanceTo(c) < 1e-3) return; SUN0.k = k; SUN0.s = sd; fill.position.x = -3 * sd;
  sun.target.position.copy(c); sun.target.updateMatrixWorld(); sun.position.copy(SUN0.p).multiplyScalar(f); sun.position.x *= sd; sun.position.add(c); Object.assign(sun.shadow.camera, { left: -k, right: k, top: k, bottom: -k, near: 0.5 * f, far: 12 * f }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.radius = Math.max(2, SUN0.r / Math.sqrt(f)); sun.shadow.normalBias = 0.02 * Math.sqrt(f);
}
scene.add(sun);
const fill = new THREE.DirectionalLight(0xffffff, 0.6);
fill.position.set(-3, 2, -2);
scene.add(fill);
/* the soft box stood close by: brighter on what is near it, falling away across a flat side, so no face comes out one even tone. Its place and strength follow the scene's size */
const near = new THREE.PointLight(0xffffff, 0, 0, 2); near.position.set(-1.4, 2.4, 2); scene.add(near);
const card = new THREE.PointLight(0xffffff, 0, 0, 2); scene.add(card); // a white card on the shadow side: the dark faces get a slope of light too, brighter towards the front
function nearFit() { if (!(CS.r > 0)) return; const r = clamp(CS.r, 0.35, 6), q = near.userData.k || 0, d2 = r * r * 4.2; const sd = lightSide(); near.position.set(CS.c.x - r * 1.05 * sd, r * 1.15 + 0.45, CS.c.z + r * 1.25); near.intensity = q * d2; card.position.set(CS.c.x + r * 1.5 * sd, r * 0.9 + 0.35, CS.c.z + r * 0.9); card.intensity = q * 0.42 * r * r * 2.4; card.color.copy(near.color); }
applyLight();

/* a studio for chrome to reflect: a dark ceiling, a pale floor, and tall soft-box strips (white) between dark flags all round */
function chromeEnv() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2b2c2e'); gr.addColorStop(0.45, '#6d6f72'); gr.addColorStop(0.55, '#b9bbbe'); gr.addColorStop(1, '#e6e7e8');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const strip = (x, w, col, blur) => { g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fillRect(x, 70, w, 330); g.filter = 'none'; };
  [[40, 70, '#050505', 2], [150, 34, '#ffffff', 3], [230, 110, '#0a0a0a', 2], [380, 22, '#ffffff', 2], [430, 60, '#f2f2f2', 6], [540, 90, '#060606', 2], [680, 40, '#ffffff', 3], [760, 26, '#101010', 1], [820, 120, '#f6f6f6', 8], [960, 50, '#080808', 2]].forEach(([x, w, col, b]) => strip(x, w, col, b));
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mats = {
  body: new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.25 }), // satin, like a display mannequin
  foam: new THREE.MeshStandardMaterial({ roughness: 0.52, name: 'foam' }), // named: its clones carry the name, so a wood or glass finish finds them too
  foamDS: new THREE.MeshStandardMaterial({ roughness: 0.52, side: THREE.DoubleSide }), // the product color seen from both sides (an open lamp shade)
  shadeMetal: new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.65, side: THREE.DoubleSide }), // a painted metal shade, the product color
  stemBlack: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.42, metalness: 0.15 }), // a black lamp stem
  pad: new THREE.MeshStandardMaterial({ roughness: 0.97 }), // a product's soft parts (ear cushions, headband pad, ear tips): the product color, deeper
  trim: new THREE.MeshStandardMaterial({ roughness: 0.5 }), // a product's hard small parts and face panels: the product color, a shade deeper and smoother
  surface: new THREE.MeshStandardMaterial({ roughness: 0.75 }),
  surfaceTop: new THREE.MeshStandardMaterial({ roughness: 0.6 }),
  frame: new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0xeaf2f4, roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false, clearcoat: 1 }), // a clear spectacle lens
  acetate: new THREE.MeshPhysicalMaterial({ color: 0x1c1d20, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }), // a black acetate frame
  shade: new THREE.MeshPhysicalMaterial({ color: 0x0b0c0d, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.9, envMap: chromeEnv(), envMapIntensity: 0.16, depthWrite: false }), // a smoky black glass lens: the eye shows faintly through, the room glints off it
  leather: new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35 }), // a bag in leather: the product color, deeper and with a sheen
  metal: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.035, envMap: chromeEnv(), envMapIntensity: 1 }), // mirror chrome: a studio of light and dark strips reflected in it, its own map so nothing else changes
  tire: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
  joint: new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 }), // the mannequin's joint balls: the body's white, a touch glossier
  band: new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, side: THREE.DoubleSide }), // the ring over its waist joint, white like the joint balls
  seat: new THREE.MeshStandardMaterial({ roughness: 0.9 }), // the person's own chair or wheelchair: see-through with them in the front view
  seatFrame: new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }),
  marker: new THREE.MeshBasicMaterial(),
  cup: new THREE.MeshStandardMaterial({ roughness: 0.35, color: 0xf4f4f1 }),
  glaze: new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }), // a glazed mug: the product color, glossy
  water: new THREE.MeshStandardMaterial({ userData: { noGlass: true }, color: 0x9fd0f5, transparent: true, opacity: 0.75, roughness: 0.1 }),
  pour: new THREE.MeshPhysicalMaterial({ color: 0x2f8fe8, transparent: true, opacity: 0.82, roughness: 0.05, clearcoat: 1 }), // water poured into a cup: plainly blue
  cupGlass: new THREE.MeshPhysicalMaterial({ color: 0xf2f7f8, transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), // a clear glass, so the water filling it shows
  coffee: new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.22 }),
  paper: new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.92 }),
  kraft: new THREE.MeshStandardMaterial({ color: 0xc9a26e, roughness: 0.9 }), tape: new THREE.MeshStandardMaterial({ color: 0xd8b27c, roughness: 0.35 }), seam: new THREE.MeshStandardMaterial({ color: 0x6b5233, roughness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xe8f1f4, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.38, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd6b46a, roughness: 0.22, metalness: 1 }),
  ringMetal: new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.55 }), // a ring's band: polished metal in the product color
  gem: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.9 }),
  mat: new THREE.MeshStandardMaterial({ roughness: 0.95 }),
};
const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888888';

/* cutting mat with a 10 cm grid and 1 cm rulers on two edges */
const floorShadow = new THREE.ShadowMaterial({ opacity: 0.15 }); // no grid: a floor that only takes the shadows, the background showing through
const matMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), floorShadow); // only as wide as the lamp's shadow reaches (sunFit): 60 m wide, its far end took the corner shading and stood behind the scene as a grey band
matMesh.rotation.x = -Math.PI / 2;
matMesh.position.set(0, 0, 0);
matMesh.receiveShadow = true;
scene.add(matMesh);

/* contact shadow: the scene seen from the floor up, each part darker the nearer it is to the floor, blurred and laid on the floor — the soft dark where a foot, a leg or a box bottom meets the ground */
const CS = { size: matchMedia('(max-width: 860px)').matches ? 256 : 512, H: 0.5, dark: 0.58, t: 0, c: new THREE.Vector3(), r: 1, on: true };
CS.rtA = new THREE.WebGLRenderTarget(CS.size, CS.size); CS.rtB = new THREE.WebGLRenderTarget(CS.size, CS.size); CS.rtA.texture.generateMipmaps = CS.rtB.texture.generateMipmaps = false;
CS.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.003, CS.H); CS.cam.rotation.x = Math.PI / 2; // looking straight up from the floor: what lies flat on the floor itself (the floor, a mat's underside) is nearer than the near plane, so it casts nothing
CS.mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, side: THREE.DoubleSide, forceSinglePass: true, fog: false, depthWrite: true }); // one pass: both sides are the same black, drawn twice it cost double
CS.mat.onBeforeCompile = (sh) => { sh.uniforms.uH = { value: CS.H }; sh.uniforms.uDark = { value: CS.dark }; CS.u = sh.uniforms;
  sh.vertexShader = 'varying float vWY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 csW = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n csW = instanceMatrix * csW;\n #endif\n vWY = (modelMatrix * csW).y;');
  sh.fragmentShader = 'uniform float uH; uniform float uDark; varying float vWY;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n float csK = 1.0 - clamp(vWY / uH, 0.0, 1.0); gl_FragColor = vec4(0.0, 0.0, 0.0, uDark * csK * csK);'); };
CS.blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec4 s = texture2D(t, vUv) * 0.2270270270; s += (texture2D(t, vUv + d * 1.3846153846) + texture2D(t, vUv - d * 1.3846153846)) * 0.3162162162; s += (texture2D(t, vUv + d * 3.2307692308) + texture2D(t, vUv - d * 3.2307692308)) * 0.0702702703; gl_FragColor = s; }' });
CS.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), CS.blur); CS.quad.frustumCulled = false; CS.qScene = new THREE.Scene(); CS.qScene.add(CS.quad); CS.qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
CS.plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: CS.rtA.texture, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }));
CS.plane.rotation.x = Math.PI / 2; CS.plane.position.y = 0.0008; CS.plane.renderOrder = 1; scene.add(CS.plane);

/* ambient occlusion: inside corners, seams and the gaps between parts a little darker, as they are in real light (desktop only: on a phone it costs too much) */
const AO = { on: !matchMedia('(max-width: 860px)').matches, comp: null, gtao: null, ortho: null, rad: 0, w: 0, h: 0, pr: 0 };
/* the last step, to screen colors. The picture is see-through round the scene, and an edge pixel holds the color already thinned by how much it covers: brightened as it stood, every outline shone white.
   So it is taken back to its full color first, turned to screen colors, then thinned again */
function clearOut() {
  const p = new OutputPass(); p.material.fragmentShader = p.material.fragmentShader.replace('gl_FragColor = texture2D( tDiffuse, vUv );', 'gl_FragColor = texture2D( tDiffuse, vUv ); float a0 = clamp(gl_FragColor.a, 0.0, 1.0); if (a0 > 0.0) gl_FragColor.rgb = min(gl_FragColor.rgb / a0, vec3(1.0));').replace(/}\s*$/, 'gl_FragColor.rgb *= a0; gl_FragColor.a = a0; }');
  p.material.needsUpdate = true; return p;
}
/* the corner shading reads the surfaces from a drawing of its own, made with one single-sided material: a thin sheet seen from behind was missing from it and came out with black slits.
   Each mesh now lends that material its own sidedness as it is drawn */
const aoSide = function (r, s, c, g, m) { if (m === AO.nm && this.material) m.side = (Array.isArray(this.material) ? this.material[0] : this.material).side; };
THREE.Object3D.prototype.onBeforeRender = aoSide;
function aoRender() {
  if (!AO.on || renderer.xr.isPresenting || !cam.isPerspectiveCamera) { renderer.render(scene, cam); return; } // the flat views (front, side, top) draw the person see-through: no AO there
  try {
    const sz = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio();
    if (!AO.comp || AO.ortho !== !!cam.isOrthographicCamera) { // a perspective or a flat camera: the pass is built for one kind
      if (AO.comp) { AO.comp.dispose(); AO.gtao.dispose(); }
      const rt = new THREE.WebGLRenderTarget(sz.x * pr, sz.y * pr, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true }); // the people compared are drawn with the stencil: without it their outlines filled them in solid
      AO.comp = new EffectComposer(renderer, rt); AO.rp = new RenderPass(scene, cam); AO.rp.clearAlpha = 0; AO.comp.addPass(AO.rp);
      AO.gtao = new GTAOPass(scene, cam, sz.x, sz.y); AO.gtao.blendIntensity = 1; { const b = AO.gtao.blendMaterial; b.fragmentShader = b.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', 'vec2 px = 0.75 / vec2(textureSize(tDiffuse, 0)); vec4 texel = 0.25 * (texture2D(tDiffuse, vUv + px) + texture2D(tDiffuse, vUv - px) + texture2D(tDiffuse, vUv + vec2(px.x, -px.y)) + texture2D(tDiffuse, vUv + vec2(-px.x, px.y)));'); b.needsUpdate = true; const q = AO.gtao.gtaoMaterial; q.fragmentShader = q.fragmentShader.replace('float sampleSceneDepth = getDepth(sampleUv);', 'sampleUv = (floor(sampleUv * resolution) + 0.5) / resolution; float sampleSceneDepth = getDepth(sampleUv);').replaceAll('if (abs(viewDelta.z) < thickness) {', 'if (abs(viewDelta.z) < thickness && length(viewDelta) > 1e-5 && dot(viewNormal, normalize(viewDelta)) > 0.05) {'); q.needsUpdate = true; } /* each sample is read at the middle of its own pixel, and one that only just clears the surface's own plane is passed over: a smooth curve made of flat facets otherwise shaded itself in rows of dots. And the shading is worked out pixel by pixel, with no in-between at an edge: softened by a pixel, or a rim breaks into dots that crawl as the view turns */ AO.nm = AO.gtao.normalMaterial; { const g = AO.gtao, ov = g.overrideVisibility.bind(g); g.overrideVisibility = () => { ov(); scene.traverse((o) => { if (o.isSprite || (o.isMesh && o.material && o.material.depthTest === false)) o.visible = false; }); }; } /* labels and see-through people cast no corner shading */
      AO.nm.onBeforeCompile = (sh) => { // each surface's direction is the one that faces the eye, judged from the surface itself: told by its side, the inside of a bowl or a drum read as pointing away and came out black
        sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vAoP;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n\tvAoP = mvPosition.xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vAoP;\nvoid main() {').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tif (dot(normal, normalize(vAoP)) > 0.12 && dot(normal, cross(dFdx(vAoP), dFdy(vAoP))) < 0.0) normal = -normal;'); }; AO.comp.addPass(AO.gtao); AO.comp.addPass(clearOut());
      AO.ortho = !!cam.isOrthographicCamera; AO.w = AO.h = AO.pr = AO.rad = 0;
    }
    if (sz.x !== AO.w || sz.y !== AO.h || pr !== AO.pr) { AO.w = sz.x; AO.h = sz.y; AO.pr = pr; AO.comp.setPixelRatio(pr); AO.comp.setSize(sz.x, sz.y); }
    AO.rp.camera = cam; AO.gtao.camera = cam;
    const rad = Math.round(clamp((CS.r || 1) * 0.12, 0.02, 0.6) * 100) / 100; // the reach of the darkening follows the scene's size: a pen's seams, a room's corners
    if (rad !== AO.rad) { AO.rad = rad; AO.gtao.updateGtaoMaterial({ radius: rad, distanceExponent: 1.5, thickness: rad * 2, scale: 1 }); }
    const bg = scene.background; AO.comp.render(); scene.background = bg;
  } catch (e) { console.warn('AO off', e); AO.on = false; renderer.render(scene, cam); }
}
function contactShadow() {
  const now = performance.now();
  if (now - CS.t > 400) { CS.t = now; try { const b = new THREE.Box3().setFromObject(holder); if (human.visible) b.expandByObject(human); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); CS.c.set(c.x, 0, c.z); CS.r = Math.max(z.x, z.z) / 2 + 0.25; nearFit(); } catch (e) { CS.r = 0; } }
  const on = CS.on && LT.sh && matMesh.visible && CS.r > 0 && CS.r < 6 && !(typeof PEN !== 'undefined' && PEN.on);
  CS.plane.visible = false; if (!on) return;
  const r = CS.r; Object.assign(CS.cam, { left: -r, right: r, top: r, bottom: -r }); CS.cam.position.copy(CS.c); CS.cam.updateProjectionMatrix(); CS.cam.updateMatrixWorld();
  const bg = scene.background, fg = scene.fog, ov = scene.overrideMaterial, mv = matMesh.visible, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), rt0 = renderer.getRenderTarget(), sm = renderer.shadowMap.autoUpdate;
  scene.background = null; scene.fog = null; scene.overrideMaterial = CS.mat; matMesh.visible = false; renderer.shadowMap.autoUpdate = false;
  const hid = []; scene.traverse((o) => { if (o.visible && (o.isLine || o.isPoints || o.isSprite || o.userData.noCS)) { hid.push(o); o.visible = false; } });
  renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(CS.rtA); renderer.clear(); renderer.render(scene, CS.cam);
  for (const o of hid) o.visible = true; scene.background = bg; scene.fog = fg; scene.overrideMaterial = ov; matMesh.visible = mv; renderer.shadowMap.autoUpdate = sm;
  const px = 1 / CS.size, k = (0.028 * CS.size) / (2 * r) / 3.23; // the soft edge about 3 cm wide on the floor, whatever the patch's size
  for (const [src, dst, dx, dy] of [[CS.rtA, CS.rtB, px * k, 0], [CS.rtB, CS.rtA, 0, px * k], [CS.rtA, CS.rtB, px * k * 0.5, 0], [CS.rtB, CS.rtA, 0, px * k * 0.5]]) { CS.blur.uniforms.t.value = src.texture; CS.blur.uniforms.d.value.set(dx, dy); renderer.setRenderTarget(dst); renderer.clear(); renderer.render(CS.qScene, CS.qCam); }
  renderer.setRenderTarget(rt0); renderer.setClearColor(cc, ca);
  CS.plane.scale.set(2 * r, 2 * r, 1); CS.plane.position.set(CS.c.x, 0.0008, CS.c.z); CS.plane.visible = true;
}
const groundLine = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-30, 0.0005, 0), new THREE.Vector3(30, 0.0005, 0), new THREE.Vector3(0, 0.0005, -30), new THREE.Vector3(0, 0.0005, 30)]), new THREE.LineBasicMaterial({ color: 0x4a4c50 })); // the floor's line, seen edge-on in the front, back and side views
groundLine.visible = false; scene.add(groundLine);
const distLine = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe0571c, depthTest: false, transparent: true })); // on the floor: from the wall (or the sign) to where the person stands
distLine.renderOrder = 4; distLine.visible = false; scene.add(distLine);
const CEIL_UNDER = new THREE.MeshBasicMaterial({ color: 0xc9c9c5 }), CEIL_EDGE = new THREE.MeshBasicMaterial({ color: 0xb2b2ae, side: THREE.DoubleSide }); // a light grey underside, its edges a shade darker; no top
const ceiling = new THREE.Mesh(new THREE.BufferGeometry(), [CEIL_EDGE, CEIL_UNDER]); // unlit (the lights are above it); seen from below only: from above only its edges and outline show, so it never hides the scene
const ceilLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x9c9c98 })); ceiling.add(ceilLines); // its outline (and the ridge): from above, the roof reads as a drawing
ceiling.visible = false; ceiling.userData.ceiling = true; scene.add(ceiling);
/* the ceiling as a board W (x) by D (z), T thick, its underside at 0 along both long edges; a pitch a (degrees) folds it up along the middle into a gable:
   the ridge runs along x, the way the camera first looks, so the gable stands face on, the two halves sloping down to the eaves at z = ±D/2 */
function ceilShape(W, D, T, a) {
  const r = Math.tan((Math.min(Math.max(a, 0), 60) * Math.PI) / 180) * (D / 2), x0 = -D / 2, x1 = D / 2, z0 = -W / 2, z1 = W / 2; // worked out across (x here) and along (z here), then turned so: across is z, along is x
  const pos = [], edge = [], under = [], P = (u, y, v) => [v, y, u];
  const tri = (out, ...ps) => { for (const p of ps) out.push(...p); }, quad = (out, a1, b1, c1, d1) => { tri(out, a1, b1, c1); tri(out, a1, c1, d1); };
  const A0 = P(x0, 0, z0), A1 = P(x0, 0, z1), R0 = P(0, r, z0), R1 = P(0, r, z1), B0 = P(x1, 0, z0), B1 = P(x1, 0, z1), up = (p) => [p[0], p[1] + T, p[2]];
  tri(under, A1, R0, A0); tri(under, A1, R1, R0); tri(under, R1, B0, R0); tri(under, R1, B1, B0); // the two sloping undersides, facing down (the turn mirrors, so wound the other way)
  quad(edge, A0, A1, up(A1), up(A0)); quad(edge, B0, B1, up(B1), up(B0)); // the eaves
  for (const [a2, r2, b2] of [[A0, R0, B0], [A1, R1, B1]]) { quad(edge, a2, r2, up(r2), up(a2)); quad(edge, r2, b2, up(b2), up(r2)); } // the gable ends: a thin chevron each
  pos.push(...edge, ...under);
  const g = ceiling.geometry; g.dispose(); const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ng.computeVertexNormals();
  ng.addGroup(0, edge.length / 3, 0); ng.addGroup(edge.length / 3, under.length / 3, 1); ceiling.geometry = ng;
  const ln = [A0, A1, B0, B1, A0, R0, R0, B0, A1, R1, R1, B1].flat(); if (r > 0.0005) ln.push(...R0, ...R1); // eaves, gable ends, and the ridge (flat: just the board's outline)
  ceilLines.geometry.dispose(); ceilLines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ln, 3));
  return r;
}

/* things that are white unless you pick a color: glazed ceramics (cups, bowls, plates, sanitaryware) and a t-shirt. The orange swatch then means orange */
const whiteDef = () => typeof S !== 'undefined' && S.source !== 'model' && ((S.shape === 'cup' && (dv('mat') || { mug: 'solid', glass: 'glass' }[S.style] || 'ceramic') === 'ceramic') || (S.look === 'bowl' && (dv('mat') || 'ceramic') === 'ceramic') || S.look === 'tshirt' || (S.look === 'tocup' && dv('cupm') !== 'clear') || S.look === 'campfire' || S.style === 'toilet' || S.look === 'basin' || S.look === 'kiosk' || S.look === 'teapot');
const WHITE_GLAZE = '#f3f1ec';
/* products whose own body color is not the site orange until a color is picked (a black cane, a gold trophy): the swatch shows that color */
const NAT_COL = { ruler: '#c6c9cd', ball: () => (typeof ballCol === 'function' ? ballCol() : null), parcel: '#c9a26e', paper: '#f7f7f4', showerH: '#d9dadc', showerR: '#d9dadc', cakedome: () => (S.style === 'cloche' ? '#d9dadc' : null), instphoto: '#fbfbf8', remote: () => (S.style === 'pendant' ? '#f2c21b' : null), troll: () => ((S.style || 'wall') === 'wall' ? null : '#fbfaf6') }; // a sheet of paper and the chrome showers keep a color of their own (the default swatch shows it): everything else starts in the product color
const SHADE_COL = { fabric: '#f1e7d6', paper: '#fbf7ee', glass: '#f6f4f0' }; // a lamp's own shade, until a color is picked
const natDef = () => (typeof S !== 'undefined' && S.source !== 'model' && S.shape === 'cyl' && /^cola/.test(S.pkey || '') ? '#d01f26' : typeof S !== 'undefined' && S.source !== 'model' && S.shape === 'box' && !(S.look === 'racket' && S.style === 'bug') && ((typeof NAT_COL[S.look] === 'function' ? NAT_COL[S.look]() : NAT_COL[S.look]) || ((S.look === 'floorlamp' || S.look === 'tablelamp') && SHADE_COL[dv('smat')]))) || null;
const prodCol = () => (typeof S !== 'undefined' && S.color) || (whiteDef() ? WHITE_GLAZE : natDef() || tok('--foam')); // the product's color: chosen, or its own white, or the site orange
const foamHex = () => '#' + new THREE.Color(tok('--foam')).getHexString();
const MIR_BG = new THREE.Color('#ffffff'); // what a mirror shows where the room behind is empty
function applyTheme() {
  document.documentElement.classList.toggle('lt-night', BG_CLEAR && LT.night && !BG_PEN); document.documentElement.classList.toggle('lt-day', BG_CLEAR && (!LT.night || BG_PEN));
  scene.background = BG_CLEAR ? (LT.night && !BG_PEN ? NIGHT_BG.clone() : null) : new THREE.Color(tok('--viewport')); MIR_BG.set(BG_CLEAR ? (LT.night ? NIGHT_BG : DAY_BG) : new THREE.Color(tok('--viewport')));
  for (const m of [mats.body, mats.joint, mats.band]) m.color.set(tok('--body'));
  mats.leather.color.set(prodCol()).multiplyScalar(0.78);
  try { TOP_MAT.ceramic.color.set(prodCol()); } catch (e) { /* not made yet */ } // a glaze in the product's color: white unless one is picked
  mats.foam.color.set(prodCol()); mats.glaze.color.set(prodCol()); mats.foamDS.color.set(prodCol()); mats.shadeMetal.color.set(prodCol()); mats.ringMetal.color.set(prodCol());
  mats.pad.color.set(prodCol()).multiplyScalar(0.62);
  { const c = mats.trim.color.set(prodCol()); if (c.r + c.g + c.b < 0.12) c.lerp(new THREE.Color(0xffffff), 0.06); else c.multiplyScalar(0.8); } // the same color a shade deeper (white mixed into a strong color turned it pink); on black, a shade lighter
  mats.surface.color.set(tok('--surface'));
  mats.surfaceTop.color.set(tok('--surface')).multiplyScalar(0.93);
  mats.frame.color.set(tok('--ink-2'));
  mats.tire.color.set(tok('--tire')); mats.seat.color.set(tok('--tire')); mats.seatFrame.color.set(tok('--ink-2'));
  mats.marker.color.set(tok('--accent'));
}

/* ---------- geometry helpers ---------- */
function seg(m, a, b, r) {
  const d = new V3().subVectors(b, a);
  const len = d.length() || 1e-4;
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  m.scale.set(r, len, r);
}
function ball(m, c, r) { m.position.copy(c); m.scale.setScalar(r); }
function disposeGroup(g) {
  for (const ch of [...g.children]) {
    g.remove(ch);
    ch.traverse((o) => { if (o.isMesh && o.userData.own) o.geometry.dispose(); if (o.userData.dispose) o.userData.dispose(); }); // a mirror's own texture too
  }
}
function box(group, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new BoxG(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; m.userData.own = true;
  group.add(m);
  return m;
}
const tubeGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
function tube(group, a, b, r = 0.011) { const m = new THREE.Mesh(tubeGeo, mats.seatFrame); seg(m, a, b, r); m.castShadow = true; group.add(m); }
/* a closed tube through elliptical rings {y, a: half-width (x), b: half-depth (z), z: depth offset} */
function loftGeo(rings, segs = 36) {
  const pos = [], idx = [], n = rings.length;
  pos.push(0, rings[0].y - (rings[1].y - rings[0].y) * 0.3, rings[0].z);
  for (const r of rings) for (let i = 0; i < segs; i++) { const t = (i / segs) * Math.PI * 2; pos.push(Math.sin(t) * r.a, r.y, r.z + Math.cos(t) * r.b); }
  const top = pos.length / 3, last = rings[n - 1];
  pos.push(0, last.y + (last.y - rings[n - 2].y) * 0.15, last.z);
  const at = (ri, i) => 1 + ri * segs + (i % segs);
  for (let i = 0; i < segs; i++) idx.push(0, at(0, i + 1), at(0, i));
  for (let ri = 0; ri < n - 1; ri++) for (let i = 0; i < segs; i++) { const a = at(ri, i), b = at(ri, i + 1), c = at(ri + 1, i), d = at(ri + 1, i + 1); idx.push(a, b, d, a, d, c); }
  for (let i = 0; i < segs; i++) idx.push(top, at(n - 1, i), at(n - 1, i + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
