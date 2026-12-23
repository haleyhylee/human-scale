
/* ---------- product, surface, cup ---------- */
const product = new THREE.Group();
scene.add(product);
const holder = new THREE.Group();
product.add(holder);
const marker = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0035, 10, 36), mats.marker);
product.add(marker);
const steel = new THREE.MeshStandardMaterial({ color: 0xc3c7cb, roughness: 0.3, metalness: 0.7 }); // nozzles, grilles
const spout = new THREE.Group();
product.add(spout);
const spoutArm = new THREE.Group(), spoutLook = new THREE.Group(); // the plain outlet, or one shaped for the product's look (setSpoutLook)
spout.add(spoutArm, spoutLook);
{
  const arm = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.018, 0.048, 3, 0.007), mats.trim);
  arm.position.set(0, 0, 0.021); arm.castShadow = true;
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.006, 0.014, 20), steel);
  noz.position.set(0, -0.015, 0.035);
  spoutArm.add(arm, noz);
}
const button = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 24), mats.marker); // dispense button on top, pressed by the free hand
product.add(button);
const tray = new THREE.Group(); // drip tray under a coffee machine's outlet: a dark base with a steel grille (setTray)
product.add(tray);
const TRAY_TOP = 0.022, NOZZLE = 0.022; // drip tray height; the nozzle tip hangs this far below the outlet height
const surface = new THREE.Group();
scene.add(surface);
const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.031, 0.1, 32, 1, true), mats.cupGlass); // a clear glass under the outlet: open at the top, its thick base below
cup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.006, 32).translate(0, -0.047, 0), mats.cupGlass)); cup.renderOrder = 2;
cup.castShadow = false;
scene.add(cup);
const cupFill = new THREE.Mesh(new THREE.CylinderGeometry(0.0335, 0.03, 1, 28), mats.water); // what's in the cup
scene.add(cupFill);
const water = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 12), mats.water);
scene.add(water);
let modelInner = null, modelRaw = null;

const foldKind = () => (S.source === 'box' && PRESETS[S.pkey] && PRESETS[S.pkey].fold) || null; // a foldable phone: 'book' opens sideways, 'flip' opens upward
const unfolded = () => !!foldKind() && anim.played;
const bookInHand = () => S.source === 'box' && S.look === 'book' && S.place === 'hand' && !cardLike(); // a book held up: Play opens it in the hands
/* how far open a book is (0 shut, 1 flat): in the hands it swings open once the thumb is off its cover; on a table it goes over with the hand */
function bookOpenT() { if (!anim.played || S.mode !== 'use') return 0; if (bookInHand()) return smooth01(clamp((anim.open - 0.15) / 0.6, 0, 1)); return S.plan && S.plan.kind === 'bookTurn' ? smooth01(anim.open) : 0; }
function openDims() { const k = S.scale / 1000; return foldKind() === 'book' ? { W: (2 * S.w - 3) * k, D: S.d * 0.47 * k, H: S.h * k } : { W: S.w * k, D: S.d * 0.47 * k, H: (2 * S.h - 4) * k }; } // a foldable opened out
function dims() { // a book foldable keeps its folded size for the hold: it opens out of the same hand
  if (unfolded() && foldKind() === 'flip') return openDims();
  if (false) { const k = S.scale / 1000; return foldKind() === 'book' ? { W: (2 * S.w - 3) * k, D: S.d * 0.47 * k, H: S.h * k } : { W: S.w * k, D: S.d * 0.47 * k, H: (2 * S.h - 4) * k }; } // opened: twice as wide (or tall), half as thick
  if (S.source === 'model' && S.model) return { W: (S.model.w / 1000) * S.scale, D: (S.model.d / 1000) * S.scale, H: (S.model.h / 1000) * S.scale };
  if (S.shape === 'ring') { const o = (ringD(S.ringSize) + 2 * S.d) / 1000; return laidFlat() ? { W: o, D: o + S.h / 1000, H: S.w / 1000 } : { W: o, D: S.w / 1000, H: o + S.h / 1000 }; } // set down: lying flat
  const W = (S.w / 1000) * S.scale, D = ((roundBase() ? S.w : S.d) / 1000) * S.scale, H = ((S.h - sphereCut() - sphereCutTop()) / 1000) * S.scale; // a sphere cut flat underneath (or on top) stands that much lower
  return laidFlat() || plateUp() || plateHeld() ? { W, D: H, H: D } : { W, D, H }; // a sheet set down on the desk or a plinth lies flat; a plate on a wall hangs flat against it
}
const ctrlM = () => (S.ctrl / 1000) * S.scale;
const lampCtrl = () => { // a lamp's switch spot (product frame, scaled): on the front of the table lamp's base, or on the floor lamp's pole
  if (S.source !== 'box' || S.face !== 'front') return null; const k = S.scale, W = S.w / 1000, D = S.d / 1000;
  if (S.look === 'tablelamp') return new V3(0, Math.min(ctrlM(), (+dv('baseH') / 1000) * 0.73 * k), (-D / 2 + (+dv('baseD') / 2000) * 0.94) * k); // a button on the base's front
  if (S.look === 'floorlamp') return new V3(0, ctrlM(), (-D / 2 + +dv('stemD') / 2000 + 0.002) * k); // the pull switch on the pole
  if (S.look === 'microwave') return new V3((W / 2 - W * 0.12) * k, ctrlM(), -0.012 * k); // on the panel at the right
  return null;
};
/* filling a cup: held under the outlet when the control is on the front (water purifier),
   standing on the drip tray when the button is on top (coffee machine) */
/* what the box is: an example keeps its own use, so only places and controls that make sense for it are offered (a tablet is held or laid
   on the desk, a mug never fills a cup, an air purifier stands on the floor); your own box, cylinder or sphere, or a loaded model, can be anything */
const WALL_ONLY = ['dispwall', 'wshelf', 'wallac', 'elevcall', 'doorlock', 'lightswitch', 'showerH', 'showerR']; // fitted to a wall: no other place to put them
function kind() {
  if (S.source !== 'box') return 'free';
  if (['headphone', 'earbud', 'glasses', 'sunglasses', 'helmet', 'cap'].includes(S.shape)) return 'worn';
  if (S.look === 'window') return 'window';
  if (WALL_ONLY.includes(S.look)) return 'wallonly'; // fixed to a wall: nowhere else
  if (S.look === 'ledmask' || S.look === 'vr' || S.look === 'cross' || (['medal', 'pinmic', 'headset', 'boneph', 'earhook', 'earbud'].includes(S.look) && S.source === 'box')) return 'worn';
  if (S.look === 'mouse') return 'mouse';
  if (S.look === 'monitor') return 'monitor';
  if (S.look === 'tv') return 'tv';
  if (S.look === 'tote' || S.look === 'hobo' || S.look === 'shopbag') return 'bag';
  if (S.screen || S.look === 'paper' || S.shape === 'ring') return 'flat';
  if (S.look === 'backpack') return 'pack';
  if (S.look === 'rollator' || S.look === 'luggage' || S.look === 'trolley' || S.look === 'stroller' || S.look === 'cart' || S.look === 'shoptrolley' || S.look === 'wagon' || S.look === 'boxcart' || S.look === 'handtruck' || S.look === 'umbrellaL' || S.look === 'cane' || S.look === 'golfclub' || S.look === 'crutch' || POLE_LOOKS.includes(S.look)) return 'luggage';
  if (S.look === 'tablelamp' || S.look === 'mushroom' || S.look === 'tasklamp') return 'lamp';
  if (S.shape === 'laptop' || S.look === 'keyboard') return 'laptop'; // a laptop or a keyboard: typed on, on a table or the desk
  if (S.shape === 'cup' || S.look === 'tumbler' || S.look === 'beer' || S.look === 'pet' || S.look === 'tocup' || S.look === 'case' || S.look === 'pouch') return 'small';
  if (S.look === 'purifier' || S.look === 'coffee') return 'dispenser';
  if (S.look === 'fwaste') return 'fwaste'; // a big one on the floor, a small one on the worktop
  if (S.source === 'box' && S.look === 'kiosk') return dv('kstand') === 'off' ? 'lamp' : 'floor'; // on its own column and base, or set on a table
  if (S.source === 'box' && (S.look === 'banner' || S.look === 'aboard' || S.look === 'signstand' || S.look === 'fmirror')) return 'floor'; // signs stand on the floor (or a plinth): never on a table, a ledge or in the hand
  if (S.look === 'airpurifier' || S.look === 'bed' || S.look === 'bin' || S.look === 'floorlamp' || S.look === 'robot' || S.look === 'armlamp' || S.look === 'pendant' || S.look === 'shelf') return 'floor';
  return 'free';
}
const PLACE_OK = { wallonly: [], fwaste: ['floor', 'counter', 'table', 'plinth', 'air'], bag: ['back', 'hand', 'floor', 'plinth', 'air'], luggage: ['floor', 'plinth', 'air'], pack: ['back', 'floor', 'plinth', 'air'], lamp: ['desk', 'table', 'counter', 'vanity', 'plinth', 'air'], worn: ['head'], flat: ['hand', 'desk', 'plinth', 'air'], laptop: ['table', 'desk', 'plinth', 'air'], small: ['hand', 'desk', 'table', 'counter', 'vanity', 'plinth', 'air'], dispenser: ['counter', 'vanity', 'table', 'desk', 'plinth', 'air'], floor: ['floor', 'plinth', 'air'], window: [], mouse: ['desk', 'table', 'plinth', 'air'], monitor: ['desk', 'table', 'plinth', 'air'], tv: ['table', 'plinth', 'floor', 'air'] }; // plinth: a plain cube to stand it on; air: floating at a set height
const plateUp = () => S.source === 'box' && (S.shape === 'plate' || S.pkey === 'disc' || (isProp() && S.shape === 'cyl')) && S.place === 'wall'; // a cylinder on the wall: its round face out, its height the depth off the wall (a clock)
const plateHeld = () => S.source === 'box' && (S.shape === 'plate' || S.pkey === 'disc' || (S.look === 'cushion' && S.style === 'shadow' && +(dv('pans') ?? 4) >= 6)) && S.place === 'hand'; // (a big eyeshadow palette, too: held up like a book or a card, its shades toward the eyes) // held up like a sheet, its top face (the image) toward the eyes // a plate hangs flat on the wall, its thickness out from it
const NO_AIR = ['styler', 'fridge', 'standac', 'wallac', 'kiosk']; // big appliances never float
const wallOk = () => S.source === 'box' && ((S.look === 'shelf' && dv('mount') === 'wall') || S.look === 'tv' || S.look === 'paper' || S.look === 'window' || S.look === 'frame' || S.look === 'wallac' || (PRESETS[S.pkey] && PRESETS[S.pkey].place === 'wall') || S.shape === 'plate' || !!S.screen || isProp()); // a sheet, a plate or a screen can hang on a wall; so can a plain mockup solid (a thin cylinder: a wall clock)
const HOCKEY = { flex: 48, squat: 0.17 }; // the ready stance: the hips hinged about 40 deg, knees bent
const POLE_LOOKS = ['stickvac', 'broom', 'shovel', 'mop', 'squeegee', 'hstick'];
const umbOpenL = () => S.look === 'umbrellaL' && S.source === 'box' && anim.played; // a long umbrella opened: held upright by its crook's straight, like a pole
const poleHeld = () => (POLE_LOOKS.includes(S.look) || umbOpenL()) && S.source === 'box' && !!holder.userData.grip;
const heldKind = () => S.source === 'box' && kind() === 'luggage' && !ctrlOff() && S.place === 'floor'; // a thing one holds while it stands on the floor (a pole, a cane, a suitcase, a stroller): in the hand in every mode, never left standing beside the person
const FLOOR_ONLY = ['gbed', 'ivpole', 'parkpay', 'mailbox', 'stepmill', 'hover', 'bscale', 'rail', 'shampoo', 'massage', 'salon', 'treadmill', 'stairs', 'squeegee', 'stickvac', 'broom', 'shovel', 'mop', 'recycle', 'foodrfid', 'binchute', 'kick', 'robotst', 'tub', 'display', 'vanity', 'rollator', 'foldchair', 'styler', 'mbed', 'night', 'bathshelf', 'campchair', 'pctower', 'fridge', 'standac', 'door', 'atm', 'vending', 'kiosk', 'phonebooth', 'evcharger', 'fuelpump', 'podium', 'pingpong', 'tennis', 'hoop', 'goal', 'bed', 'loft', 'tent', 'patio', 'sunbed', 'showerbooth', 'showerH', 'showerR', 'locker', 'wardrobe', 'ladder', 'cart', 'shoptrolley', 'stroller', 'wheelchair', 'scooter', 'bike', 'servebot', 'pendant', 'banner', 'signstand', 'aboard', 'fmirror', 'rack', 'wagon', 'boxcart', 'handtruck', 'washer', 'dishwasher', 'carseat', 'yogamat']; // room-sized, lived-in or rolling things: they stand on the floor, never up on a plinth or in the air
const groundOnly = () => S.source === 'box' && (isFurniture() || FLOOR_ONLY.includes(S.look) || S.h * S.scale > 1500 || S.w * S.d * S.scale * S.scale > 1.2e6); // furniture someone sits at or in, and anything too big for a display plinth
const tooBigFor = (p) => { if ((p === 'plinth' || p === 'air') && groundOnly()) return true; if (S.source !== 'box' || isFurniture()) return false; const W = S.w * S.scale, D = S.d * S.scale, H = S.h * S.scale; // mm: a thing plainly too big for the place
  if (p === 'hand') return Math.max(W, D, H) > 1000;
  if (['table', 'desk', 'counter', 'vanity'].includes(p)) return H > 1200 || W > 2000 || (p === 'vanity' && (D > vanD() * 1000 + 60 || H > 700)); // a ledge: nothing much deeper than it
  return false; };
const placeOk = (p) => !tooBigFor(p) && placeOk0(p);
const placeOk0 = (p) => (p === 'desk' && S.source === 'box' && S.look === 'swheel' ? false : null) ?? (p === 'air' && S.source === 'box' && NO_AIR.includes(S.look) ? false : null) ?? ((p === 'air' && S.supOff) || (p === 'wall' ? wallOk() : (kind() === 'free' ? !(p === 'hand' && S.noHand) && p !== 'back' : PLACE_OK[kind()].includes(p)))); // with its support hidden, anything floats where it stood
const PL = () => (S.supOff && S.supPrev) || S.place; // where it stands for the person's sake: under a hidden support, where it stood
const OFOOT = { r0: 0.2, r1: 0.275 }; // the office chair's footrest ring: inner and outer radius (m), round the gas column
const chairTable = () => S.source === 'box' && isFurniture() && (furn() === 'office' ? 'desk' : furn() === 'stool' ? 'btable' : null); // a chair or stool set at its own desk or bar table: the support button takes that away
const dinTable = () => isFurniture() && S.style === 'dining' && S.source === 'box'; // a dining table: its support is the plate and the chair
const propSup = () => S.source === 'box' && (['goal', 'hoop', 'crib', 'theatre'].includes(S.look) || (S.look === 'ball' && ['soccer', 'basket'].includes(S.style)) || (S.look === 'racket' && ['tennis', 'bad', 'ping'].includes(S.style))); // props with it (a ball, a goalkeeper, a baby): the support button hides them
const supportable = () => propSup() || ['table', 'desk', 'counter', 'vanity', 'plinth', 'wall'].includes(S.place) && !atDesk() && !isFurniture() && !(S.source === 'box' && NO_AIR.includes(S.look)); // stood on (or hung on) something that can be hidden
const isProp = () => S.source === 'box' && !!(PRESETS[S.pkey] && PRESETS[S.pkey].prop); // a plain mockup solid: cube, cylinder, sphere, cone, plate
const SPHERE_CUT_DEF = () => Math.round(0.067 * Math.min(S.w, S.h)); // by default a ball is cut flat underneath to about half its width across, so it stands
const sphereCut = () => (S.source === 'box' && S.shape === 'sphere' && S.pkey === 'sphere' ? clamp(S.det && S.det.cut != null ? +S.det.cut : SPHERE_CUT_DEF(), 0, 0.45 * S.h) : 0); // mm cut off the bottom of the sphere (its H stays the ball's own height)
const sphereCutTop = () => (S.source === 'box' && S.shape === 'sphere' && S.pkey === 'sphere' ? clamp(S.det && S.det.cutTop != null ? +S.det.cutTop : 0, 0, 0.45 * S.h) : 0); // and off its top (0: round)
const canDispense = () => kind() === 'dispenser' || (kind() === 'free' && !isProp() && (S.source === 'model' || S.pkey === 'box' || !!S.cup)); // a mockup solid never fills a cup; an AI-made one only if AI said it dispenses
const ctrlKind = () => ['free', 'dispenser', 'floor', 'lamp', 'monitor', 'tv'].includes(kind()); // (a mouse is held, not pressed) // things with a button, a tap or a switch
const ctrlOff = () => ctrlKind() && !!S.noCtrl; // controls switched off: it is only looked at
const lookCtrl = () => S.source === 'box' && S.look === 'standac' && !ctrlOff(); // a display up top that is looked at, not touched (run from the remote)
const lookAtIt = () => lookOnly() && !carried() && !atDesk();
const grabbable = () => lookAtIt() && S.source === 'box' && !(S.look === 'fishtank' && S.style === 'big') && !['banner', 'aboard', 'signstand', 'fmirror', 'bed', 'gbed', 'ivpole', 'dbell', 'pot', 'pan', 'kettle', 'moka', 'snowman', 'teddy', 'ladder', 'crate', 'skateboard', 'ski', 'treadmill', 'stairs', 'pingpong', 'tennis', 'hoop', 'goal', 'tent', 'loft', 'yogamat', 'pslide', 'vault', 'hjump', 'pullup', 'yacht', 'sauna', 'hsauna'].includes(S.look) && (kind() === 'free' || kind() === 'mouse' || S.look === 'paper' || S.shape === 'ring') && S.place !== 'wall' && !(S.look === 'teapot' && holder.userData.handleAxis === 'y'); // a mockup with no controls on: Play takes hold of it where it lies
const GRAB_MAX = 0.11; // narrower than this (in its narrow direction) goes in one fist // set down only to be looked at (a sheet, a mug, controls off): in use, the person stands at it and looks at it
const hasControls = () => ctrlKind() && !ctrlOff(); // the others are simply held, worn, typed on or looked at
const TYPED_LOOKS = ['piano', 'djctrl', 'padctrl', 'retropc'];
const typedOn = () => S.source === 'box' && (S.shape === 'laptop' || S.look === 'keyboard' || TYPED_LOOKS.includes(S.look)); // typed on: a laptop or a computer keyboard
const lidClosed = () => S.source === 'box' && S.shape === 'laptop' && dv('lid') === 'closed';
const lookOnly = () => laidFlat() || ctrlOff() || lidClosed() || (S.place === 'wall' && !(S.source === 'box' && ['elevcall', 'doorlock', 'lightswitch'].includes(S.look))) || (kind() === 'small' && S.place !== 'hand') || (kind() === 'pack' && S.place !== 'back'); // set down just to be looked at: no reaching or pressing
const isDispense = () => S.action === 'dispense' && !isFurniture() && S.place !== 'hand' && canDispense();
const coffeeLook = () => S.source === 'box' && S.look === 'coffee'; // a coffee machine: the cup always on its tray, its buttons on the top or the front
const cupInHand = () => isDispense() && S.face === 'front' && !coffeeLook();
const cupOnTray = () => isDispense() && (S.face === 'top' || coffeeLook());
const isCoffee = () => /커피|coffee|espresso|에스프레소|라떼|latte|캡슐|capsule/i.test(`${S.name} ${S.pkey || ''}`);
const plinthFit = (k) => { if (S.place !== 'plinth' || isFurniture()) return 400; const E = rowExt(), round = S.surf && S.surf.plinthForm === 'cyl', v = (round ? Math.hypot(E.w, E.d) : k === 'w' ? E.w : E.d) * 1000 + 60; return Math.max(400, Math.ceil(v / 50) * 50); }; // big enough for what stands on it (a round one round its corners)
const plinthSize = () => ({ w: ((S.surf && S.surf.plinthW) || plinthFit('w')) / 1000, d: ((S.surf && S.surf.plinthD) || plinthFit('d')) / 1000, h: SURF.plinth });
const winLook = () => S.source === 'box' && S.look === 'window';
const winFull = () => winLook() && dv('wfull') === 'on'; // floor to ceiling
const winWallH = () => (S.ceil && S.ceil.on ? S.ceil.h : 2600); // mm: the ceiling, or the wall's own top
const winSill = () => (winFull() ? 0 : S.surf && S.surf.sill != null ? S.surf.sill : 900); // a window: from the floor to the bottom of its frame (mm)
const wallFace = () => (S.place === 'wall' && winLook() ? 0 : -dims().D); // the wall's face: a window sits in the wall, its frame flush with the face; the rest hang in front
const wallMid = () => (winLook() ? winSill() + S.h * S.scale / 2 : 0) || (S.surf && S.surf.wall) || (S.source === 'box' && S.look === 'tshirt' ? teeMid() : 0) || (S.source === 'box' && PRESETS[S.pkey] && PRESETS[S.pkey].mid) || (S.source === 'box' && S.look === 'wallac' ? 1950 : S.source === 'box' && S.look === 'tv' ? 1100 : 1450); // where its middle hangs (mm): a wall air conditioner high up, the rest at eye height
const SURF_NAME = { plinth: ['단상', 'plinth'], table: ['테이블', 'table'], desk: ['책상', 'desk'], counter: ['조리대', 'counter'], vanity: ['젠다이', 'vanity'], wall: ['벽', 'wall'] };
const backOk = () => ['table', 'counter', 'desk'].includes(S.place) && !isFurniture() && !(S.place === 'desk' && (S.shape === 'laptop' || ['keyboard', 'mouse', 'monitor', 'kiosk'].includes(S.look))); // a product that can be set further back on its table, counter or desk
const backLim = () => (hugOn() && ['table', 'counter'].includes(S.place) ? [-100, 2000] : [-50, 1000]); // round ends; forward of flush with the edge it simply stays flush // hugging the desk mirror: the person goes back with it, so it may go much further
const prodBack = () => (backOk() && S.surf && S.surf.back ? clamp(S.surf.back, -50, 1000) / 1000 : 0); // how far back (− forward, to flush with the edge) from the usual place 5 cm in from the front edge, m
const surfName = () => SURF_NAME[S.place] || (barTable() ? ['바 테이블', 'bar table'] : officeDesk() ? ['책상', 'desk'] : null); // what the product stands on, or the table or desk set by a stool or chair
function expSurfOk() { return !carried() && !!surfName() && surface.children.length > 0; } // something it stands on (or hangs on) to take along
const vanD = () => clamp(((S.surf && S.surf.vanD) || 200) / 1000, 0.08, 0.4); // the vanity ledge's depth (m)
const vanGap = () => clamp(((S.surf && S.surf.vanGap) || 350) / 1000, 0.1, 0.9); // from the ledge up to the mirror cabinet (m)
const vanTap = () => (S.surf && S.surf.vanTap ? Math.min(S.surf.vanTap / 1000, 0.4) : Math.max(0.04, SURF.vanity - vanSink() - 0.03)); // the tap's height over the basin counter: set, or by default its top 3 cm under the ledge's (its upper face stays clear)
const vanSink = () => (S.surf && S.surf.vanSink ? Math.min(S.surf.vanSink / 1000, SURF.vanity) : Math.max(0.62, SURF.vanity - 0.17)); // the basin's counter in front of the ledge: set (up to the ledge's own height, flush with it), or following it
const VAN_SINK_D = 0.48;
const cookOn = () => S.source === 'box' && ['pan', 'pot'].includes(S.look) && S.place === 'counter'; // a pan or pot on the counter: on an induction hob
const HOB = { w: 0.59, d: 0.52, inset: 0.03, zone: 0.21 }; // one hob for both: 60 x 52 cm glass, 3 cm in from the counter's edge, a 21 cm zone at its middle
const hobZ = () => EDGE - HOB.inset - HOB.d / 2; // the zone's centre
const cookDz = () => { if (!cookOn() || S.cookOff) return 0; const P = dims(), bz = S.look === 'pan' ? -P.D + P.W / 2 + (S.style === 'wok' ? WOK_HELP : 0) : -P.D / 2; return hobZ() - bz; }; // the product moved so its body sits on the zone (a pan forward, its handle over the edge; a pot back)
const viewDistOn = () => S.source === 'box' && ['aboard', 'signstand', 'fmirror', 'bed', 'banner', 'pendant'].includes(S.look) && S.place === 'floor' && !S.supOff; // a pendant: how far the person stands from under it // a sign stood on the floor: looked at from a set distance
let GAP_NOW = null; // on the floor: how far the person stands from the product's front (m), as last placed; null where it is not theirs to set
const PUSHED = ['rollator', 'luggage', 'trolley', 'stroller', 'cart', 'shoptrolley', 'wagon', 'boxcart', 'handtruck'];
const floorFront = () => { if (S.source !== 'box' || !PUSHED.includes(S.look)) return 0; // pushed by a handle at z = 0: how far behind it the wheels on the floor are (the cart's back casters, the stroller's wheels)
  const key = [holder.children.length, S.pkey, S.look, S.style, S.w, S.d, S.h, S.scale, JSON.stringify(S.det || {})].join('|'); if (holder.userData.ffKey === key) return holder.userData.ff;
  product.updateMatrixWorld(true); let zf = -Infinity; const v = new V3(), z0 = product.position.z;
  holder.traverseVisible((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 3000)); for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (v.y < 0.25 && v.z > zf) zf = v.z; } });
  const ff = Number.isFinite(zf) ? Math.min(0, Math.max(-0.6, zf - z0)) : 0; holder.userData.ffKey = key; holder.userData.ff = ff; return ff; };
const gapUse = (d) => { if (S.place !== 'floor' || viewDistOn() || isFurniture() || d < 0) return d; const ff = floorFront(), v = S.surf && S.surf.gapD != null ? S.surf.gapD / 1000 : Math.max(0, d - ff); GAP_NOW = v; return v + ff; }; // the distance shown and set is from the toes to what stands on the floor // a set distance, or the usual one
const viewDist = () => (S.surf && S.surf.viewD ? S.surf.viewD / 1000 : APPLIANCE_GAP[S.look] || 1);
const wallDist = () => (S.surf && S.surf.wallD ? S.surf.wallD / 1000 : S.source === 'box' && ['elevcall', 'doorlock', 'lightswitch'].includes(S.look) ? 0.3 : S.source === 'box' && ['showerH', 'showerR'].includes(S.look) ? 0.5 : S.source === 'box' && S.look === 'changer' ? dims().D + 0.05 : S.source === 'box' && S.look === 'troll' ? 0.3 : S.source === 'box' && S.look === 'shelf' ? dims().D + 0.35 : S.source === 'box' && S.look === 'frame' ? 1 : S.source === 'box' && S.look === 'tv' ? Math.max(1.2, ((PRESETS[S.pkey] && PRESETS[S.pkey].diag) || 65) * 0.0254 * 1.2) : Math.max(0.45, 1.1 * Math.max(rowExt().w, dims().H))); // from the wall to the person's toes (m)
let VRX = -1, PALX = -1, BGL_PUNCH = 0, TBX = -1; // BGL_PUNCH: how far out a boxing glove's straight right is (0 to 1 and back on Play)
const vrCtl = () => S.source === 'box' && S.look === 'vr' && S.place === 'head' && dv('vrctl') !== 'off'; // a VR headset worn, its two controllers held
const carried = () => S.place === 'hand' || S.place === 'head' || S.place === 'back'; // held in the hands, or worn on the head or the back
const setDown = () => S.source === 'box' && (S.shape === 'ring' || S.look === 'paper' || S.screen); // things that are held, or laid flat on the desk: a ring, a sheet, a phone, a tablet
const deskItem = () => atDesk() && setDown();
const bookFlat = () => S.source === 'box' && S.look === 'book' && ['table', 'desk', 'counter'].includes(S.place); // a book set down on a table, desk or counter lies on its back cover
const layable = () => S.source === 'box' && (S.look === 'paper' || S.look === 'book' || S.look === 'frame' || !!S.screen) && ['plinth', 'table', 'desk', 'counter'].includes(S.place) && !rowUnits(); // can be stood up or laid down where it is
const laidFlat = () => (layable() && S.lay ? S.lay === 'flat' : (setDown() && (atDesk() || S.place === 'plinth')) || bookFlat()); // a sheet, a ring, a phone or a tablet lies flat on the desk or a plinth
const tableTop = () => dims().H + (furn() === 'coffee' ? S.lift * LIFT_RISE * S.scale : 0); // a lift-up top counts where it is
/* the computer desk a product can sit on (place 'desk'): the person sits at the keyboard in front of a 24-inch monitor and the product
   stands to the right of the monitor, past the mouse (a laptop goes in front of them instead, below the monitor). Desk frame: centred
   on the person, front edge at z = 0. xc and zf locate the product's front-centre in it, so the desk group sits at (-xc, 0, -zf) */
function deskLayout() {
  const P = dims(), lap = S.shape === 'laptop' && S.source === 'box', kbd = S.look === 'keyboard' && S.source === 'box';
  const D = Math.max(0.6, P.D + (lap || kbd ? 0.4 : 0.2)), zm = -Math.max(0.26, D - 0.15);
  if (lap) return { W: 1.2, D, xc: 0, zf: -0.06, zm, lap };
  if (S.source === 'box' && S.look === 'monitor') { const Dm = Math.max(0.65, P.D + 0.45), zmm = -Math.max(0.26, Dm - 0.15); return { W: Math.max(1.2, P.W * (monCount() === 3 && dv('mcount') !== '3u' ? 2.8 : monCount() >= 2 ? 1.9 : 1) + 0.5), D: Dm, xc: 0, zf: zmm + P.D / 2, zm: zmm, mon: true }; } // a monitor takes the desk monitor's place
  if (S.source === 'box' && S.look === 'armrest') return { W: 1.2, D, xc: 0.27, zf: 0, zm, mouse: true }; // a desk-clamp arm rest: its clamp on the front edge, off to the right where the mouse arm lies; the cradle out over the edge toward the person
  if (S.source === 'box' && S.look === 'notebook') return { W: 1.2, D: Math.max(0.6, P.D + 0.3), xc: 0.06, zf: -0.07, zm, nb: true, pdisp: true }; // a notebook open in front, a little to the writing hand's side
  if (S.source === 'box' && S.look === 'pentab') { if (S.style === 'display') { const Dd = Math.max(0.7, P.D + 0.45), zmd = -Math.max(0.26, Dd - 0.15); return { W: 1.2, D: Dd, xc: 0, zf: -0.06, zm: zmd, pdisp: true }; } return { W: 1.2, D, xc: 0.27 + P.W / 2, zf: -0.02, zm, mouse: true }; } // a pen display takes the keyboard's place, under the monitor; a pen tablet the mouse's, out to the right of the keyboard
  if (S.source === 'box' && S.look === 'mouse') return { W: 1.2, D, xc: S.style === 'vertical' ? 0.36 : 0.3, zf: -0.15 + P.D / 2, zm, mouse: true }; /* a vertical mouse a little further out, in line with the forearm, so the wrist stays straight */ // a mouse takes the desk mouse's place
  if (kbd) { const xc = -keyboardLayout(P.W, P.D).home.x, mouseX = Math.max(0.3, xc + P.W / 2 + 0.075); return { W: Math.max(1.2, 2 * (mouseX + 0.12)), D, xc, zf: -0.07, zm, kbd, mouseX }; } // a keyboard takes the desk keyboard's place, the person in front of its letters (not the number pad), the mouse moved out past it
  const xc = Math.max(0.42, 0.36 + P.W / 2), W = Math.max(1.2, 2 * (xc + P.W / 2 + 0.06)), bk = prodBack(); // clear of the monitor (to 0.27) and the mouse (to 0.33); bk: set further back, as asked
  const zc = clamp(deskItem() ? -(0.1 + P.D / 2) : P.H > 0.3 || P.D > 0.25 ? zm : -0.3, -(D - 0.03) + P.D / 2, -0.06 - P.D / 2); // tall or deep things line up with the monitor; a ring or a sheet lies near the front
  if (bk) { const z = Math.min(zc - bk, -P.D / 2); return { W, D: Math.max(D, -z + P.D / 2 + 0.06), xc, zf: z + P.D / 2, zm, lap }; } // that much further back than usual, the desk deeper to hold it
  return { W, D, xc, zf: zc + P.D / 2, zm, lap };
}

/* parts for furniture: everything is built with its front edge at z = 0, standing on y = 0 */
function kit(group, mat) {
  const own = (m) => { m.castShadow = true; m.receiveShadow = true; m.userData.own = true; if (PART) m.userData.part = PART; group.add(m); return m; };
  return {
    box(w, h, d, x, y, z, rx = 0, r = 0) {
      const rr = Math.min(r, w / 2, h / 2, d / 2) * 0.98;
      const m = own(new THREE.Mesh(rr > 0.0005 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d), mat));
      m.position.set(x, y, z); m.rotation.x = rx; return m;
    },
    cyl(rt, rb, h, x, y, z, n = 28) { const m = own(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, n), mat)); m.position.set(x, y, z); return m; },
    rod(a, b, r) { const m = new THREE.Mesh(tubeGeo, mat); seg(m, a, b, r); m.castShadow = true; group.add(m); return m; },
    mesh(geo, x, y, z) { const m = own(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); return m; },
  };
}
function stoolRing(H, W, y) {
  const R = W / 2, ry = y ?? Math.max(0.18, H - 0.31), k = clamp(ry / Math.max(H - 0.05, 0.1), 0, 1);
  return { y: ry, r: 0.95 * R + (0.6 * R - 0.95 * R) * k + 0.014 };
}
/* seats: H is the top of the seat */
/* ---------- detail sizes: each part of a chair, a table or headphones set on its own (mm, tilt in degrees) ----------
   The H field stays the overall height (for an office chair: its seat, set by the gas lift between lowest and highest to suit the person).
   Only the product being checked takes them; a desk under someone's laptop keeps the defaults. */
// ceramic: a white glaze with no clear coat (a clear coat with no surroundings to reflect goes black round every rim and edge)
const TOP_MAT = { ceramic: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.3, metalness: 0 }), wood: new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.72 }), glass: new THREE.MeshStandardMaterial({ color: 0xcfe2e4, roughness: 0.06, transparent: true, opacity: 0.4, depthWrite: false }), metal: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.12, envMap: mats.metal.envMap, envMapIntensity: 1 }) }; TOP_MAT.metal.color = mats.foam.color; TOP_MAT.leather = new THREE.MeshPhysicalMaterial({ roughness: 0.5, sheen: 0.6, sheenRoughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.5 }); TOP_MAT.leather.color = mats.foam.color; TOP_MAT.glaze = new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15 }); TOP_MAT.glaze.color = mats.foam.color; TOP_MAT.gloss = new THREE.MeshStandardMaterial({ roughness: 0.22 }); TOP_MAT.gloss.color = mats.foam.color; // a glazed ceramic and a glossy plastic, in the product's colour // leather in the product's colour: a soft sheen // polished metal in the product's colour (white: chrome)
/* a frame's own material (legs, bases, stands), apart from the body: 'same' follows the body's material where there is one */
const FMAT_OPTS = [['solid', '제품색', 'Product colour'], ['black', '블랙 메탈', 'Black metal'], ['white', '화이트', 'White'], ['chrome', '크롬', 'Chrome'], ['alu', '알루미늄', 'Aluminium'], ['wood', '나무', 'Wood'], ['custom', '직접 고르기', 'Custom']];
const FRAME_ROW = (def = 'solid', same = false) => ({ k: 'fmat', ko: '프레임 재질', en: 'Frame material', opts: same ? [same === 'def' ? ['same', '기본', 'Default'] : ['same', '본체와 같게', 'Same as body'], ...FMAT_OPTS] : FMAT_OPTS, def });
let FMATS = null, CUSTOM_M = null;
const customMat = () => { CUSTOM_M = CUSTOM_M || new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.15 }); CUSTOM_M.color.set(dv('fhex') || '#2b2b2b'); return CUSTOM_M; }; // a frame, stem or rail painted in a colour picked for it
function frameMatOf(v, body) {
  FMATS = FMATS || { black: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.45, metalness: 0.35 }), white: new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.45, metalness: 0.05 }), chrome: new THREE.MeshStandardMaterial({ color: 0xdcdee0, metalness: 1, roughness: 0.12, envMapIntensity: 1 }), alu: new THREE.MeshStandardMaterial({ color: 0xc3c7cb, roughness: 0.32, metalness: 0.75 }) };
  if (!FMATS.chrome.envMap && mats.metal.envMap) { FMATS.chrome.envMap = mats.metal.envMap; FMATS.alu.envMap = mats.metal.envMap; FMATS.chrome.needsUpdate = FMATS.alu.needsUpdate = true; }
  if (v === 'custom') return customMat();
  return v === 'same' || v == null ? body : v === 'solid' ? mats.foam : v === 'wood' ? TOP_MAT.wood : FMATS[v] || body;
}
let BUILD_P = false; // set while buildProduct runs: any product's own frame takes the frame material picked, not only furniture's
const frameMat = (body) => (DET_ON || BUILD_P ? frameMatOf(dv('fmat'), body) : body); // the product's frame, as chosen (a sitter's own chair keeps its own)
const MAT_ROW = { k: 'mat', ko: '재질', en: 'Material', opts: [['solid', '솔리드', 'Solid'], ['gloss', '유광', 'Gloss'], ['wood', '나무', 'Wood'], ['glass', '유리', 'Glass'], ['metal', '크롬', 'Chrome'], ['anod', '무광 메탈', 'Anodized'], ['leather', '가죽', 'Leather'], ['glaze', '세라믹', 'Ceramic'], ['cloth', '패브릭', 'Fabric'], ['mesh', '메쉬', 'Mesh'], ['img', '내 이미지', 'Your image']], def: 'solid' };
{ // wood: a faint grain drawn once on a small canvas (a few wavy darker lines on the brown), just enough to tell it from a brown paint
  const W = 256, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d');
  x.fillStyle = '#a5734a'; x.fillRect(0, 0, W, W); let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 34; i++) { const x0 = rnd() * W, a = 2 + rnd() * 5, f = 1 + Math.floor(rnd() * 3), ph = rnd() * 6.3; x.strokeStyle = `rgba(${rnd() < 0.5 ? '92,56,30' : '196,150,108'},${0.18 + rnd() * 0.28})`; x.lineWidth = 0.6 + rnd() * 1.8; x.beginPath();
    for (let y = 0; y <= W; y += 4) { const xx = x0 + a * Math.sin((y / W) * Math.PI * 2 * f + ph); if (y) x.lineTo(xx, y); else x.moveTo(xx, y); } x.stroke(); } // the lines wrap at the edges, so the picture tiles: f whole waves down its height
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  TOP_MAT.wood.map = t; TOP_MAT.wood.color.set(0xffffff); TOP_MAT.wood.needsUpdate = true;
}
/* a picture of a material put in by the person (kept for this visit): repeated over the product at the tile size */
const MESH_U = { value: 1 }; // the mesh's cells: 1 is ~2.4 mm across, more is finer
const MAT_IMG = { name: '', u: { tex: { value: null }, tile: { value: 0.15 }, on: { value: 0 } } };
function setMatImg(tex, name = '') { if (MAT_IMG.u.tex.value) MAT_IMG.u.tex.value.dispose(); MAT_IMG.u.tex.value = tex; MAT_IMG.u.on.value = tex ? 1 : 0; MAT_IMG.name = tex ? name : ''; }
{ // leather and ceramic you can tell at a glance: drawn in the shader from where each point sits in the world (mm-scale, so the same on a ring and a sofa), with no UVs to need
  const NZ = `varying vec3 vWP; varying vec3 vWN;
vec2 tp2(vec3 p, vec3 n){ vec3 a = abs(n); return a.x > a.y && a.x > a.z ? p.zy : a.y > a.z ? p.xz : p.xy; }
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 h33(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec2 vor(vec3 p, out float id){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; id = 0.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 g = vec3(x, y, z), o = h33(i + g); vec3 r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = h31(i + g + 7.0); } else if (d < d2) d2 = d; }
  return vec2(sqrt(d1), sqrt(d2)); }
vec3 bumpN(vec3 sp, vec3 sn, vec2 dh, float fd){ vec3 sx = dFdx(sp), sy = dFdy(sp), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd; vec3 g = sign(det) * (dh.x * r1 + dh.y * r2); return normalize(abs(det) * sn - g); }
`;
  const PROG = {
    // leather: a pebble grain (cells ~1.6 mm with creases between), a slow mottle in the colour, rougher in the creases
    leather: { col: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0006, 0.0025, fw); float idc; vec2 v = vor(vWP * 620.0, idc); float cr = (1.0 - smoothstep(0.0, 0.16, v.y - v.x)) * k; float mot = vn(vWP * 22.0) * 0.6 + vn(vWP * 70.0) * 0.4;
        diffuseColor.rgb *= (0.88 + 0.2 * mot) * (1.0 - 0.14 * cr) * (1.0 + 0.05 * (idc - 0.5) * k); }`,
      rough: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0006, 0.0025, fw); float idc; vec2 v = vor(vWP * 620.0, idc); roughnessFactor = clamp(roughnessFactor + 0.2 * (1.0 - smoothstep(0.0, 0.16, v.y - v.x)) * k + 0.1 * (1.0 - k) + 0.1 * vn(vWP * 50.0), 0.0, 1.0); }`,
      nrm: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0006, 0.0025, fw); float idc; vec2 v = vor(vWP * 620.0, idc); float h = (smoothstep(0.0, 0.2, v.y - v.x) * 0.00012 + vn(vWP * 160.0) * 0.00006) * k + (vn(vWP * 28.0) * 0.6 + vn(vWP * 9.0)) * 0.0007;
        normal = bumpN(-vViewPosition, normal, vec2(dFdx(h), dFdy(h)), faceDirection); }` },
    // ceramic: specks of iron and grey in the glaze (cells of 2.5 mm, over half holding a speck of 0.25–0.9 mm), as in a speckled stoneware
    glaze: { col: `{ vec3 c = floor(vWP * 400.0); vec3 f = fract(vWP * 400.0); float sp = 0.0; vec3 sc = vec3(0.0);
        for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 g = vec3(x, y, z); vec3 o = h33(c + g); float hh = h31(c + g + 3.0); if (hh > 0.62) continue;
          float rad = 0.1 + 0.26 * h31(c + g + 9.0); vec3 rr = (g + o - f) * vec3(1.0, 1.0 + 0.6 * o.x, 1.0); float d = length(rr) + (vn((vWP + o) * 2900.0) - 0.5) * 0.12; float a = 1.0 - smoothstep(rad - 0.05, rad + 0.05, d);
          vec3 k = hh < 0.3 ? vec3(0.36, 0.18, 0.12) : hh < 0.45 ? vec3(0.55, 0.42, 0.36) : vec3(0.62, 0.6, 0.58); if (a > sp) { sp = a; sc = k; } }
        float fw = length(fwidth(vWP)); float k = 1.0 - smoothstep(0.0012, 0.004, fw); // far off, the specks blend into a faint tint instead of shimmering
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * sc * 1.05, sp * k) * (1.0 - 0.04 * (1.0 - k)) * (0.985 + 0.03 * vn(vWP * 60.0)); }` } };
  // fabric: a fine herringbone twill (threads ~0.7 mm, the chevron turning every ~6 mm), heathered with lighter flecks, matte with a soft sheen
  PROG.cloth = { col: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0012, 0.005, fw); vec2 q = tp2(vWP, vWN) * vec2(560.0, 420.0); float zig = abs(fract(q.y / 6.0) - 0.5) * 6.0; float th = 0.5 + 0.5 * sin((q.x + zig) * 3.14159 * 1.0); float fl = smoothstep(0.7, 0.92, vn(vWP * 900.0)), mot = vn(vWP * 260.0) * 0.6 + vn(vWP * 40.0) * 0.4;
        diffuseColor.rgb *= (0.92 + 0.14 * mot) * mix(0.97, 0.82 + 0.3 * th, k) + 0.2 * fl * mix(0.4, 1.0, k); }`,
    rough: `{ roughnessFactor = 0.95; }`,
    nrm: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0012, 0.005, fw); vec2 q = tp2(vWP, vWN) * vec2(560.0, 420.0); float zig = abs(fract(q.y / 6.0) - 0.5) * 6.0; float h = (0.5 + 0.5 * sin((q.x + zig) * 3.14159)) * 0.00025 * k + vn(vWP * 40.0) * 0.0004; normal = bumpN(-vViewPosition, normal, vec2(dFdx(h), dFdy(h)), faceDirection); }` };
  // mesh: an open weave of strands (cells of ~2.5 mm), the gaps dark as you look into them
  PROG.mesh = { col: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0005 / uMeshD, 0.002 / uMeshD, fw); vec2 f = abs(fract(tp2(vWP, vWN) * vec2(420.0, 300.0) * uMeshD) - 0.5); float hole = smoothstep(0.26, 0.32, min(f.x, f.y)); diffuseColor.rgb *= mix(0.62, mix(1.0, 0.2, hole), k); }`,
    mu: true, rough: `{ roughnessFactor = 0.7; }`,
    nrm: `{ float fw = length(fwidth(vWP)), k = 1.0 - smoothstep(0.0005 / uMeshD, 0.002 / uMeshD, fw); vec2 f = abs(fract(tp2(vWP, vWN) * vec2(420.0, 300.0) * uMeshD) - 0.5); float h = (1.0 - smoothstep(0.2, 0.34, min(f.x, f.y))) * 0.00015 * k; normal = bumpN(-vViewPosition, normal, vec2(dFdx(h), dFdy(h)), faceDirection); }` };
  // your image: put on every face from the side it faces most (blended at the turns), repeated at the tile size
  PROG.img = { uni: true, col: `{ if (uImgOn > 0.5) { vec3 w = pow(abs(normalize(vWN)), vec3(4.0)); w /= (w.x + w.y + w.z); vec3 p = vWP / uImgT;
        vec3 c = texture2D(uImg, fract(p.zy)).rgb * w.x + texture2D(uImg, fract(p.xz)).rgb * w.y + texture2D(uImg, fract(p.xy)).rgb * w.z; diffuseColor.rgb = c; } }`, rough: `{ roughnessFactor = 0.85; }` };
  const texify = (m, kind) => { const P = PROG[kind];
    m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      if (P.mu) s.uniforms.uMeshD = MESH_U;
      if (P.uni) { s.uniforms.uImg = MAT_IMG.u.tex; s.uniforms.uImgT = MAT_IMG.u.tile; s.uniforms.uImgOn = MAT_IMG.u.on; }
      s.fragmentShader = (P.uni ? 'uniform sampler2D uImg; uniform float uImgT; uniform float uImgOn;\n' : '') + (P.mu ? 'uniform float uMeshD;\n' : '') + NZ + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + P.col);
      if (P.rough) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + P.rough);
      if (P.nrm) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + P.nrm); };
    m.customProgramCacheKey = () => 'hs-' + kind;
    m.clone = function () { const c = THREE.Material.prototype.clone.call(this); texify(c, kind); return c; }; // a copy (a two-sided part) keeps the pattern
    m.needsUpdate = true; return m; };
  TOP_MAT.cloth = new THREE.MeshPhysicalMaterial({ roughness: 0.95, sheen: 0.5, sheenRoughness: 0.6 }); TOP_MAT.cloth.color = mats.foam.color;
  TOP_MAT.mesh = new THREE.MeshStandardMaterial({ roughness: 0.7 }); TOP_MAT.mesh.color = mats.foam.color;
  TOP_MAT.img = new THREE.MeshStandardMaterial({ roughness: 0.85 }); TOP_MAT.img.color = mats.foam.color; // the product colour till a picture is put in
  texify(TOP_MAT.leather, 'leather'); texify(TOP_MAT.glaze, 'glaze'); texify(TOP_MAT.cloth, 'cloth'); texify(TOP_MAT.mesh, 'mesh'); texify(TOP_MAT.img, 'img');
}
const ANOD_MATS = new Map();
function anodMat() { const k = clamp(+(dv('anodR') ?? 60), 0, 100) / 100, key = k.toFixed(2); if (!ANOD_MATS.has(key)) { const m = new THREE.MeshStandardMaterial({ roughness: 0.22 + 0.7 * k, metalness: 0.75 - 0.25 * k, envMap: mats.metal.envMap, envMapIntensity: 0.9 }); m.color = mats.foam.color; ANOD_MATS.set(key, m); } return ANOD_MATS.get(key); } // anodized: the product's colour, as matte as set
const matOf = (k) => (k === 'anod' ? anodMat() : TOP_MAT[k]);
/* a lamp's shade: what it is made of, and pleated or plain */
const SHADE_ROW = (def) => ({ k: 'smat', ko: '갓 재질', en: 'Shade material', opts: [['solid', '솔리드', 'Solid'], ['fabric', '패브릭', 'Fabric'], ['paper', '종이(한지)', 'Paper'], ['glass', '유리(우윳빛)', 'Opal glass'], ['metal', '크롬', 'Chrome'], ['anod', '무광 메탈', 'Anodized']], def });
const PLEAT_ROW = { k: 'pleat', ko: '갓 주름', en: 'Pleats', opts: [['off', '없음', 'Plain'], ['on', '있음', 'Pleated']], def: 'off' };
const pleatStep = () => clamp((+dv('pleatMm') || 25) / 1000, 0.006, 0.08);
const LAMP_FORM_ROW = (def, apply) => ({ k: 'hform', ko: '갓 모양', en: 'Shade shape', opts: [['taper', '원통사다리꼴', 'Tapered drum'], ['taperInv', '역사다리꼴', 'Inverted taper'], ['dome', '반원구(버섯)', 'Dome (mushroom)'], ['cyl', '원통', 'Cylinder'], ['cube', '큐브', 'Cube'], ['sphere', '구', 'Sphere']], def, apply });
const OPEN_SHADE = (f) => f === 'taper' || f === 'taperInv' || f === 'cyl'; // open top and bottom, the bulb inside; the rest are closed and glow through a diffuser
const lampForm = () => (S.det && S.det.hform) || (S.look === 'floorlamp' ? 'cyl' : 'taper');
const lampShadeMm = () => (lampForm() === 'sphere' ? Math.min(S.w, S.d) : +dv('shadeH')); // a ball shade is as tall as it is wide
/* a floor or table lamp's part set in the details: H stays the whole lamp, so the stem takes up the rest; a taller shade or base (or a ball
   for a shade) keeps the stem and makes the lamp taller; the stem's own height sets H. Returns true when it was one of these */
function lampDet(k, v) {
  if (!['lamp', 'lampS'].includes(detKind()) || !['shadeH', 'baseH', 'stemH', 'hform'].includes(k)) return false;
  const stem = k === 'stemH' ? v : Math.max(0, S.h - +dv('baseH') - lampShadeMm());
  if (k !== 'stemH') S.det = { ...(S.det || {}), [k]: v };
  S.h = Math.round(stem + +dv('baseH') + lampShadeMm()); S.ctrl = Math.min(S.ctrl, S.h); S.preset = null;
  return true;
}
const mushForm = () => (S.det && S.det.hform) || 'dome'; // read straight off the details: the rows themselves depend on it (a ball has no height of its own)
const STEM_COL = (ko, en, def = 'black') => ({ k: 'stemCol', ko: ko.replace('색', '재질'), en: en.replace('colour', 'material'), opts: [['same', '솔리드', 'Solid'], ['black', '블랙 메탈', 'Black metal'], ['wood', '나무', 'Wood'], ['metal', '크롬', 'Chrome'], ['anod', '무광 메탈', 'Anodized'], ['glass', '유리', 'Glass'], ['custom', '직접 고르기', 'Custom']], def }); // a lamp's stem (and base): solid in the product colour by default, or another material
const stemMat = () => { const k = dv('stemCol'); return k === 'custom' ? customMat() : k === 'black' ? frameMatOf('black', mats.stemBlack) : k === 'same' || !k ? mats.foam : k === 'anod' ? anodMat() : TOP_MAT[k] || mats.foam; };
const SHADE_MATS = {};
const shadeMat0 = (k) => (k === 'solid' ? mats.foamDS : k === 'metal' ? (() => { const m = TOP_MAT.metal.clone(); m.side = THREE.DoubleSide; m.color = mats.foam.color; return m; })() : k === 'anod' ? (() => { const m = anodMat().clone(); m.side = THREE.DoubleSide; m.color = mats.foam.color; return m; })() : k === 'fabric' ? lampShade : (SHADE_MATS[k] ||= k === 'paper' ? new THREE.MeshStandardMaterial({ color: 0xfbf7ee, emissive: 0xffe7c2, emissiveIntensity: 0.5, roughness: 0.96, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: 0xf6f4f0, emissive: 0xffecd0, emissiveIntensity: 0.42, roughness: 0.14, side: THREE.DoubleSide }))); // fabric and paper glow warm, opal glass a little glossy, solid and metal don't
const shadeMat = (k) => { const m0 = shadeMat0(k); if (!(colOn() && SHADE_COL[k])) return m0; const m = m0.clone(); m.color = mats.foam.color; m.emissive = mats.foam.color.clone().lerp(new THREE.Color(0xffe7c2), 0.6); return m; }; // fabric, paper and opal glass take a picked colour, still lit from inside
const SFORM = () => (S.det && S.det.sform) || 'square'; // the sunglasses' shape sets their default lens and rim sizes
const DR = (k, ko, en, min, max, def, step = 1, unit = 'mm') => ({ k, ko, en, min, max, def, step, unit });
const ANOD_ROW = { ...DR('anodR', '무광 정도 (%)', 'Matte strength (%)', 0, 100, 60), show: () => [dv('mat'), dv('stemCol'), dv('smat'), dv('fin')].includes('anod') || dv('mat') === 'solid' || dv('fin') === 'solid' }; // how matte the anodized finish is
const PLEAT_MM = { ...DR('pleatMm', '주름 간격 (mm마다 한 번 접힘)', 'Pleat spacing (one fold every mm)', 6, 80, 25), show: () => dv('pleat') === 'on' }; // how close the folds are
const TABLE_ROWS = (t, leg, legKo = '다리 굵기', legEn = 'Leg thickness', frame = null) => [DR('topT', '상판 두께', 'Top thickness', 12, 80, t), DR('legT', legKo, legEn, 15, 120, leg), MAT_ROW, ANOD_ROW, ...(frame ? [frame] : [])]; // frame: the legs' own material, as on the chairs
/* a snowman: two to four balls, each one's size, how far each sits into the one below (or, below zero, the gap between them) */
const SNOW_D = { 2: [120, 80], 3: [120, 90, 65], 4: [120, 95, 75, 55] };
const snowTiers = () => (S.det && S.det.tiers) || 2;
const SNOW_ROWS = (n) => [{ k: 'tiers', ko: '단 수', en: 'Tiers', opts: [[2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4']], def: 2, apply: true },
  ...Array.from({ length: n }, (_, i) => ({ ...DR(`d${i + 1}`, i ? `${i + 1}단 공 지름` : '1단(맨 아래) 공 지름', i ? `Ball ${i + 1} diameter` : 'Ball 1 (bottom) diameter', 20, 600, () => SNOW_D[snowTiers()][i], 1), apply: true })).flatMap((r, i) => (i ? [r] : [r, { ...DR('cut', '1단 공 바닥 깎기', 'Ball 1 base cut', 0, 270, () => Math.round(+dv('d1') * 0.067), 1), apply: true }])),
  { ...DR('cutTop', `${n}단(맨 위) 공 윗부분 깎기`, `Ball ${n} (top) top cut`, 0, 270, 0, 1), apply: true },
  { ...DR('ov', '겹침(−는 간격)', 'Overlap (− for a gap)', -30, 45, 15, 1, '%'), apply: true }, MAT_ROW, ANOD_ROW];
const snowBalls = () => { // diameters (mm), bottom up, and each ball's centre height; c: how much of the bottom ball is cut off flat so it stands (0: round)
  const n = snowTiers(), d = Array.from({ length: n }, (_, i) => +dv(`d${i + 1}`)), ov = +dv('ov') / 100, c = clamp(+dv('cut') || 0, 0, d[0] * 0.45), t = clamp(+dv('cutTop') || 0, 0, d[n - 1] * 0.45), y = [d[0] / 2 - c];
  for (let i = 1; i < n; i++) y.push(y[i - 1] + d[i - 1] / 2 - ov * d[i] + d[i] / 2);
  return { d, y, c, t, flat: 2 * Math.sqrt(Math.max(0, c * (d[0] - c))), flatTop: 2 * Math.sqrt(Math.max(0, t * (d[n - 1] - t))), h: y[n - 1] + d[n - 1] / 2 - t }; // flat: the diameter of the flat it stands on; t, flatTop: the top ball's top cut off flat
};
const officeDesk = () => S.source === 'box' && isFurniture() && furn() === 'office' && dv('desk') !== 'off'; // an office chair at its desk
const officeLean = () => S.source === 'box' && isFurniture() && furn() === 'office' && dv('oplay') === 'lean'; // on Play: leaning back, the backrest tilting with the sitter
const officeType = () => officeDesk() && !officeLean(); // at its desk, typing on Play
const barTable = () => S.source === 'box' && isFurniture() && furn() === 'stool' && dv('btable') !== 'off'; // a bar stool at its bar table
/* how far in front of a seated person's hips a table's front edge at height th must be: at least base, and clear of the belly */
function seatedEdge(th, base) { let gap = base; if (S.A && S.A.seated) { const A = S.A, P0 = basePose(A, PP(), 0); for (let y = th - 0.08; y <= th + 0.021; y += 0.02) for (const u of [-0.1, 0, 0.1]) gap = Math.max(gap, (torsoFrontAt(A, P0, y, u) || 0) + 0.012); } return gap; }
const officeDeskZ = () => (S.A ? S.A.hipZ : -0.2) + seatedEdge(+dv('deskH') / 1000, 0.2); // the desk's front edge, in front of the seated person
const PULL_Z = 0.03; // a bar pull's rod stands this far off the front: room for the fingers behind it
const LAMP_RAD = DR('rad', '모서리 R', 'Edge radius', 0, 40, 2, 0.5); // lamps: the base's edges and a square shade's corners rounded
const PHONE_CASE_KEYS = new Set(['phonemini', 'phone', 'galaxy']); // bar phones only (no foldables)
const phoneCaseT = () => (S.source === 'box' && S.screen && PHONE_CASE_KEYS.has(S.pkey) && dv('pcase') === 'on' ? Math.max(0.5, +dv('pct') || 1.5) : 0); // the case's wall (mm), 0 with none
const DETAIL = {
  phone: [{ k: 'pcase', ko: '케이스', en: 'Case', opts: [['off', '없음', 'None'], ['on', '씌우기', 'On']], def: 'off', apply: true }, { ...DR('pct', '케이스 두께', 'Case thickness', 0.8, 4, 1.5, 0.1), show: () => dv('pcase') === 'on', apply: true }],
  office: [DR('backH', '등받이 높이', 'Backrest height', 250, 850, 500, 5), DR('backW', '등받이 폭', 'Backrest width', 280, 650, () => Math.round(S.w * 0.9), 5), DR('backT', '등받이 기울기', 'Backrest tilt', 0, 30, 10, 1, '°'),
    { k: 'arm', ko: '팔걸이', en: 'Armrests', opts: [[1, '있음', 'On'], [0, '없음', 'Off']], def: 1 }, DR('armH', '팔걸이 높이(좌면 위)', 'Armrest above seat', 120, 350, 235, 5), DR('armGap', '팔걸이 안쪽 간격', 'Between armrests', 380, 700, () => S.w - 15, 5), DR('armL', '팔걸이 길이', 'Armrest length', 120, 380, 250, 5),
    DR('gasMin', '좌면 최저', 'Lowest seat', 330, 560, 400, 5), DR('gasMax', '좌면 최고', 'Highest seat', 380, 700, 520, 5), DR('wheel', '바퀴 지름', 'Caster diameter', 35, 80, 50, 5),
    DR('backC', '등받이 곡률(감싸기)', 'Backrest wrap', 0, 80, 35, 1), DR('seatC', '좌판 곡률(옆)', 'Seat side curve', 0, 40, 15, 1), DR('seatF', '좌판 앞 꺾임', 'Seat front roll-off', 0, 50, 20, 1),
    { k: 'lumb', ko: '요추 받침', en: 'Lumbar support', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }, { ...DR('lumbH', '요추 높이(좌면 위)', 'Lumbar above seat', 150, 320, 200, 5), show: () => dv('lumb') !== 'off' }, { ...DR('lumbD', '요추 돌출', 'Lumbar depth', 5, 45, 22, 1), show: () => dv('lumb') !== 'off' },
    { k: 'head', ko: '헤드레스트', en: 'Headrest', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }, { ...DR('headH', '헤드레스트 높이(좌면 위)', 'Headrest above seat', 550, 950, 720, 5), show: () => dv('head') === 'on' },
    { k: 'gas', ko: '가스 실린더', en: 'Gas cylinder', opts: [['chrome', '크롬 노출', 'Chrome'], ['cover', '커버', 'Covered']], def: 'chrome' },
    { k: 'desk', ko: '책상', en: 'Desk', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }, DR('deskH', '책상 높이', 'Desk height', 600, 900, 720, 5),
    { k: 'oplay', ko: '재생 동작', en: 'On Play', opts: [['type', '타이핑', 'Typing'], ['lean', '뒤로 기대기', 'Recline']], def: 'lean' }, { ...DR('lean', '기대는 각도', 'Recline angle', 5, 25, 15, 1, '°'), show: () => dv('oplay') === 'lean' },
    { k: 'ofoot', ko: '발받침', en: 'Footrest', opts: [['off', '없음', 'Off'], ['ring', '의자 링', 'Ring on chair'], ['stool', '바닥 발판', 'Floor footrest']], def: 'off' }, { ...DR('ofootH', '발받침 높이', 'Footrest height', 100, 320, 180, 5), show: () => dv('ofoot') !== 'off' },
    FRAME_ROW('same', 'def')], // at a desk with a monitor, keyboard and mouse: typing
  bench: [{ k: 'bkind', ko: '종류', en: 'Kind', opts: [['park', '공원 벤치', 'Park bench'], ['entry', '현관 벤치', 'Entry bench']], def: 'park' }, { k: 'bback', ko: '등받이', en: 'Backrest', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => dv('bkind') !== 'entry' }, { k: 'barm', ko: '팔걸이', en: 'Armrests', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => dv('bkind') !== 'entry' },
    { k: 'bslat', ko: '좌판 재질', en: 'Slat material', opts: [['wood', '나무', 'Wood'], ['solid', '제품색', 'Product colour']], def: 'wood' }, { ...FRAME_ROW('solid'), show: () => dv('bkind') !== 'entry' }],
  chair: [{ k: 'form', ko: '형태', en: 'Form', opts: [['legs', '다리', 'Legs'], ['solid', '솔리드', 'Solid'], ['frame', '프레임', 'Frame']], def: 'legs' }, DR('backH', '등받이 높이(좌면 위)', 'Backrest above seat', 150, 600, 400, 5), DR('seatT', '좌판 두께', 'Seat thickness', 12, 80, 30), DR('legT', '다리 굵기', 'Leg thickness', 15, 70, 32), MAT_ROW, ANOD_ROW, { ...FRAME_ROW('solid', true), show: () => !['solid', 'cyl', 'cube'].includes(dv('form')) }],
  pstool: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원기둥', 'Cylinder'], ['cube', '큐브', 'Cube'], ['frame', '프레임', 'Frame'], ['legs', '다리', 'Legs']], def: 'legs' }, { ...DR('seatT', '좌판 두께', 'Seat thickness', 15, 90, 40), show: () => ['frame', 'legs'].includes(dv('form')) }, { ...DR('legT', '다리 굵기', 'Leg thickness', 15, 60, 28), show: () => ['frame', 'legs'].includes(dv('form')) }, MAT_ROW, ANOD_ROW, { ...FRAME_ROW('solid', true), show: () => !['solid', 'cyl', 'cube'].includes(dv('form')) }],
  stool: [{ k: 'btable', ko: '바 테이블', en: 'Bar table', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }, DR('btH', '바 테이블 높이', 'Bar table height', 850, 1250, () => clamp(Math.round((S.h + 300) / 5) * 5, 850, 1250), 5), DR('ringH', '발받침 높이 (바닥에서)', 'Footrest height (from floor)', 100, 1000, () => Math.round(Math.max(180, S.h - 310) / 5) * 5, 5), DR('seatT', '좌판 두께', 'Seat thickness', 15, 90, 50), DR('legT', '다리 굵기', 'Leg thickness', 15, 60, 26), MAT_ROW, ANOD_ROW, { ...FRAME_ROW('solid', true), show: () => !['solid', 'cyl', 'cube'].includes(dv('form')) }],
  sofa: [DR('backH', '등받이 높이(좌면 위)', 'Backrest above seat', 200, 800, 420, 5), { k: 'srecl', ko: '리클라이너', en: 'Recliner', opts: [['off', '기본', 'Upright'], ['on', '리클라이닝', 'Reclined']], def: 'off', apply: true }, { k: 'smod', ko: '모듈 추가', en: 'Add module', opts: [['none', '없음', 'None'], ['chaiseR', '카우치 오른쪽', 'Chaise right'], ['chaiseL', '카우치 왼쪽', 'Chaise left'], ['ottoman', '오토만', 'Ottoman'], ['facing', '맞은편 1인', 'Facing seat']], def: 'none', apply: true }, FRAME_ROW('solid')], armchair: [DR('backH', '등받이 높이(좌면 위)', 'Backrest above seat', 200, 800, 420, 5), { k: 'srecl', ko: '리클라이너', en: 'Recliner', opts: [['off', '기본', 'Upright'], ['on', '리클라이닝', 'Reclined']], def: 'off', apply: true }, { k: 'smod', ko: '모듈 추가', en: 'Add module', opts: [['none', '없음', 'None'], ['ottoman', '오토만', 'Ottoman'], ['facing', '맞은편 1인', 'Facing seat']], def: 'none', apply: true }, FRAME_ROW('solid')], // the frame: its legs
  wardrobe: [{ k: 'form', ko: '형태', en: 'Form', opts: [['solid', '솔리드', 'Solid'], ['frame', '프레임', 'Frame']], def: 'solid' }, { k: 'wdoor', ko: '문', en: 'Doors', opts: [['shut', '닫힘', 'Shut'], ['open', '열림', 'Open'], ['none', '없음 (오픈형)', 'None (open)']], def: 'shut', show: () => dv('form') !== 'frame' },
    { k: 'wdoors', ko: '문 개수', en: 'Door count', opts: [[0, '자동', 'Auto'], [2, '2짝', '2'], [3, '3짝', '3'], [4, '4짝', '4']], def: 0, show: () => dv('form') !== 'frame' }, { k: 'wlay', ko: '내부', en: 'Inside', opts: [['hang', '옷봉 1단', 'One rail'], ['double', '옷봉 2단', 'Two rails'], ['shelf', '선반', 'Shelves'], ['mix', '옷봉 + 선반', 'Rail + shelves']], def: 'hang', show: () => dv('form') !== 'frame' },
    { k: 'wdrw', ko: '아래 서랍', en: 'Drawers below', opts: [[0, '없음', 'None'], [1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3']], def: 0, show: () => dv('form') !== 'frame' }, { k: 'wmirror', ko: '거울 문', en: 'Mirror door', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off', show: () => dv('form') !== 'frame' }, { k: 'wcloth', ko: '옷', en: 'Clothes', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', show: () => dv('form') !== 'frame' }, MAT_ROW, ANOD_ROW], // a frame: bars and glass, seen into
  drawer: [{ k: 'form', ko: '형태', en: 'Form', opts: [['solid', '솔리드', 'Solid'], ['frame', '프레임', 'Frame']], def: 'solid' }, { k: 'tiers', ko: '서랍 수', en: 'Drawers', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4'], [5, '5단', '5'], [6, '6단', '6']], def: () => clamp(Math.round((S.h / 1000 - 0.08) / 0.19), 1, 6) }, { k: 'split', ko: '나누기', en: 'Split', opts: [['rows', '가로로 나누기', 'Stacked'], ['cols', '세로로 나누기', 'Side by side']], def: 'rows' }, { k: 'casters', ko: '바퀴', en: 'Casters', opts: [[0, '없음', 'None'], [1, '있음', 'On']], def: 0 }, { ...DR('caster', '바퀴 지름', 'Caster diameter', 30, 100, 50, 5), show: () => !!dv('casters') }, { show: () => dv('split') === 'cols', k: 'shelves', ko: '문 안 선반 수 (세로 나누기)', en: 'Shelves inside (side by side)', opts: [[0, '없음', 'None'], [1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3']], def: 1 }],
  desk: TABLE_ROWS(25, 22, '옆판 두께', 'Side panel thickness', FRAME_ROW('same', true)), standing: [{ k: 'sdmode', ko: '쓰는 자세', en: 'Used', opts: [['stand', '서서', 'Standing'], ['sit', '앉아서', 'Sitting']], def: 'stand', apply: true }, ...TABLE_ROWS(25, 70, '기둥 굵기', 'Column thickness', FRAME_ROW('same', 'def'))], dining: TABLE_ROWS(30, 55, undefined, undefined, FRAME_ROW('same', true)), bar: TABLE_ROWS(35, 44, undefined, undefined, FRAME_ROW('same', true)), coffee: TABLE_ROWS(30, 50, '발 굵기', 'Foot thickness'),
  frame: [DR('frameT', '프레임 두께', 'Frame thickness', 2, 100, 10), MAT_ROW, ANOD_ROW],
  prop: [MAT_ROW, ANOD_ROW], // the plain mockup solids
  propR: [DR('rad', '모서리 R', 'Corner radius', 0, 50, 0), MAT_ROW, ANOD_ROW], // the cube and the cylinder: sharp edges unless rounded
  cone: [DR('topD', '윗면 깎기 (지름)', 'Flat top (diameter)', 0, 1000, 0), { k: 'flip', ko: '방향', en: 'Way up', opts: [['up', '뾰족한 쪽 위', 'Point up'], ['down', '뾰족한 쪽 아래', 'Point down']], def: 'up' }, DR('rad', '모서리 R', 'Edge radius', 0, 50, 0), MAT_ROW, ANOD_ROW], // a cone: its point cut flat, turned over, its rim rounded
  propS: [DR('cut', '바닥 깎기', 'Base cut', 0, 450, SPHERE_CUT_DEF), DR('cutTop', '윗부분 깎기', 'Top cut', 0, 450, 0), MAT_ROW, ANOD_ROW], // the sphere: cut flat underneath to stand (0: a whole ball), and on top if wanted
  mushroom: [LAMP_FORM_ROW('dome', true),
    { ...DR('headD', '갓 지름(폭)', 'Shade diameter (width)', 60, 400, 150), apply: true }, { ...DR('headH', '갓 높이', 'Shade height', 20, 250, 90), apply: true },
    { ...DR('stemD', '기둥 지름', 'Stem diameter', 15, 300, 72), apply: true }, { ...DR('stemH', '기둥 높이(갓 아래)', 'Stem height (below the shade)', 20, 800, 80), apply: true },
    { ...DR('baseD', '받침 지름', 'Base diameter', 20, 400, () => Math.round(+dv('stemD') * 1.4)), apply: true, show: () => +dv('baseH') > 0 }, { ...DR('baseH', '받침 높이(0: 없음)', 'Base height (0: none)', 0, 200, 0), apply: true },
    SHADE_ROW('fabric'), PLEAT_ROW, PLEAT_MM, STEM_COL('기둥 색', 'Stem colour', 'same'), ANOD_ROW, { ...LAMP_RAD, show: () => +dv('baseH') > 0 || dv('hform') === 'cube' }], // the radius rounds the base and a cube shade: nothing to round without them
  lamp: [LAMP_FORM_ROW(() => (S.look === 'floorlamp' ? 'cyl' : 'taper')), // a floor or table lamp: its shade, stem and base each sized; H is the whole lamp, so a change in H is the stem's
    DR('shadeH', '갓 높이', 'Shade height', 40, 800, () => (S.look === 'floorlamp' ? 300 : 190)),
    DR('stemH', '기둥 높이(받침~갓)', 'Stem height (base to shade)', 0, 2500, () => Math.max(0, S.h - +dv('baseH') - lampShadeMm())),
    DR('stemD', '기둥 지름', 'Stem diameter', 6, 120, () => (S.look === 'floorlamp' ? 22 : 24)),
    DR('baseD', '받침 지름', 'Base diameter', 40, 600, () => (S.look === 'floorlamp' ? 320 : 170)),
    DR('baseH', '받침 높이', 'Base height', 3, 300, () => (S.look === 'floorlamp' ? 25 : 30)),
    SHADE_ROW('fabric'), PLEAT_ROW, PLEAT_MM, STEM_COL('기둥·받침 색', 'Stem and base colour', 'same'), ANOD_ROW, LAMP_RAD],
  disc: [{ k: 'hole', ko: '가운데 구멍', en: 'Centre hole', opts: [['off', '없음', 'None'], ['on', '있음', 'Hole']], def: 'off' }, { ...DR('holeD', '구멍 지름', 'Hole diameter', 1, 400, 15, 0.5), show: () => dv('hole') === 'on' }, DR('rad', '모서리 R', 'Edge radius', 0, 20, 0, 0.5), MAT_ROW, ANOD_ROW], // a disc with a hole through its middle: a CD is 120 x 1.2 with a 15 mm hole
  snowman2: SNOW_ROWS(2), snowman3: SNOW_ROWS(3), snowman4: SNOW_ROWS(4),
  teddy: [{ k: 'tsize', ko: '크기', en: 'Size', opts: [[50, '5cm', '5 cm'], [100, '10cm', '10 cm'], [150, '15cm', '15 cm'], [200, '20cm', '20 cm'], [300, '30cm', '30 cm']], def: 100, apply: true }, { ...DR('tH', '자세한 크기 (높이)', 'Exact size (height)', 30, 800, () => +dv('tsize'), 1), apply: true }],
  pump: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '큐브', 'Square']], def: 'cyl' }, MAT_ROW, ANOD_ROW], cream: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '큐브', 'Square']], def: 'cyl', apply: true }, { k: 'ml', ko: '용량', en: 'Volume', opts: [[15, '15ml', '15 ml'], [30, '30ml', '30 ml'], [50, '50ml', '50 ml'], [100, '100ml', '100 ml']], def: 50, apply: true }, DR('rad', '모서리 R', 'Corner radius', 0, 20, 0), { k: 'mat', ko: '뚜껑 재질', en: 'Lid', opts: [['solid', '솔리드', 'Solid'], ['wood', '나무', 'Wood'], ['metal', '메탈', 'Metal']], def: 'solid' }], lipstick: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '큐브', 'Square']], def: 'cyl' }, MAT_ROW, ANOD_ROW], tube: [MAT_ROW, ANOD_ROW], // cosmetics: the body round or square
  trap: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cube', '네모', 'Square'], ['cyl', '원통', 'Round']], def: 'cube' }, { k: 'narrow', ko: '좁아지는 쪽', en: 'Narrower at', opts: [['top', '위', 'Top'], ['bottom', '아래', 'Bottom']], def: 'top' }, DR('draft', '구배 각도', 'Draft angle', 1, 40, 10, 1, '°'), DR('rad', '모서리 R', 'Corner radius', 0, 200, 0), MAT_ROW, ANOD_ROW],
  dish: [{ k: 'btype', ko: '종류', en: 'Type', opts: [['plate', '접시', 'Plate'], ['shallow', '접시형 볼', 'Shallow bowl']], def: 'plate', apply: true }],
  cap: [{ k: 'crown', ko: '크라운 깊이', en: 'Crown', opts: [['deep', '딥', 'Deep'], ['mid', '미디엄', 'Medium'], ['low', '로우', 'Low']], def: 'mid' }, { k: 'brim', ko: '챙 휘어짐', en: 'Brim', opts: [['curve', '많이', 'Curved'], ['slight', '약간', 'Slight'], ['flat', '평평', 'Flat']], def: 'slight' }, DR('brimL', '챙 길이', 'Brim length', 50, 90, 70), { k: 'back', ko: '뒤 조절', en: 'Back', opts: [['strap', '스트랩 버클', 'Strap buckle'], ['snap', '스냅백', 'Snapback'], ['closed', '막힘', 'Closed']], def: 'strap' }],
  mug: [{ k: 'mat', ko: '재질', en: 'Material', opts: [['solid', '솔리드', 'Solid'], ['ceramic', '세라믹', 'Ceramic'], ['glass', '유리', 'Glass'], ['metal', '메탈', 'Metal'], ['wood', '나무', 'Wood']], def: 'solid' }],
  ring: [{ k: 'stone', ko: '보석(다이아)', en: 'Stone (diamond)', opts: [[0, '없음', 'None'], [3, '0.1ct · 3.0mm', '0.1ct · 3.0mm'], [3.8, '0.2ct · 3.8mm', '0.2ct · 3.8mm'], [4.1, '0.25ct · 4.1mm', '0.25ct · 4.1mm'], [5.2, '0.5ct · 5.2mm', '0.5ct · 5.2mm'], [5.8, '0.75ct · 5.8mm', '0.75ct · 5.8mm'], [6.5, '1ct · 6.5mm', '1 ct · 6.5 mm'], [7.4, '1.5ct · 7.4mm', '1.5ct · 7.4mm'], [8.2, '2ct · 8.2mm', '2 ct · 8.2 mm'], [9.4, '3ct · 9.4mm', '3 ct · 9.4 mm']], def: 5.2, apply: true },
    { k: 'prof', ko: '링 단면', en: 'Band profile', opts: [['round', '둥근형', 'Rounded'], ['flat', '납작형', 'Flat']], def: 'round' }, { ...DR('bt', '링 두께', 'Band thickness', 1, 3, 1.6, 0.1, 'mm'), apply: true }], // round brilliant sizes as sold; none for a plain band
  cupglass: [{ k: 'mat', ko: '재질', en: 'Material', opts: [['glass', '유리', 'Glass'], ['ceramic', '세라믹', 'Ceramic'], ['solid', '솔리드', 'Solid']], def: 'glass' }],
  latte: [{ k: 'mat', ko: '재질', en: 'Material', opts: [['ceramic', '세라믹', 'Ceramic'], ['solid', '솔리드', 'Solid']], def: 'ceramic' }], // ceramic: glazed in the product colour
  bowl: [{ k: 'btype', ko: '종류', en: 'Type', opts: [['rice', '밥그릇', 'Rice bowl'], ['soup', '국그릇', 'Soup bowl']], def: 'rice', apply: true },
    { k: 'bsize', ko: '크기', en: 'Size', opts: [['S', '소', 'S'], ['M', '중', 'M'], ['L', '대', 'L'], ['XL', '특대 (양푼)', 'XL (mixing bowl)']], def: 'M', apply: true },
    { k: 'mat', ko: '재질', en: 'Material', opts: [['ceramic', '도자기', 'Ceramic'], ['solid', '솔리드', 'Solid'], ['wood', '나무', 'Wood'], ['glass', '유리', 'Glass'], ['metal', '메탈', 'Metal']], def: 'ceramic' }],
  jar: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '사각', 'Square']], def: 'cyl', apply: true },
    { k: 'ml', ko: '용량', en: 'Volume', opts: [[250, '250ml', '250 ml'], [500, '500ml', '500 ml'], [1000, '1000ml', '1000 ml']], def: 500, apply: true }],
  kiosk: [{ k: 'kstand', ko: '받침', en: 'Stand', opts: [['on', '받침 있음', 'Floor stand'], ['off', '받침 없음 (테이블 위)', 'Tabletop']], def: 'off', apply: true },
    { k: 'kscr', ko: '화면', en: 'Screen', opts: [['21', '21.5인치', '21.5"'], ['24', '24인치', '24"'], ['27', '27인치', '27"'], ['32', '32인치', '32"']], def: '24', apply: true },
    { ...DR('ktilt', '화면 기울기(수직 기준)', 'Screen tilt (from upright)', 0, 45, 15, 1, '°'), apply: true }, DR('krad', '모서리 R', 'Corner radius', 0, 40, 5)],
  fridge: [{ k: 'fdoor', ko: '도어', en: 'Doors', opts: [['4', '4도어 (양문형)', 'Four doors'], ['2', '2도어 (아래 냉동)', 'Two doors, freezer below'], ['2t', '2도어 (위 냉동)', 'Two doors, freezer on top']], def: '4', apply: true }], // two: the right column alone, a narrower fridge
  washer: [{ k: 'dryer', ko: '건조기', en: 'Dryer on top', opts: [['off', '없음', 'No'], ['on', '위에 올리기', 'Stacked']], def: 'off', apply: true, show: () => !S.style }, { k: 'wact', ko: '동작', en: 'Action', opts: [['load', '빨래 넣고 꺼내기', 'Loading laundry'], ['dial', '조작부 누르기', 'Pressing the controls']], def: 'dial', show: () => dv('dryer') !== 'on' }],
  humidifier: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '큐브', 'Square']], def: 'cyl' }],
  carseat: [{ k: 'wheels', ko: '바퀴', en: 'Wheels', opts: [['off', '차 좌석', 'In a car'], ['on', '전동카트', 'On a scooter']], def: 'off', apply: true, show: () => false },
    { ...DR('recline', '등받이 기울기 (°)', 'Backrest recline (°)', 5, 45, 22, 1), apply: true }, { ...DR('headH', '헤드레스트 높이', 'Headrest height', 0, 140, 90, 5), apply: true }, { ...DR('headA', '헤드레스트 각도 (°)', 'Headrest angle (°)', -10, 30, 8, 1), apply: true }, FRAME_ROW('solid')],
  lounge: [{ ...DR('recline', '등받이 기울기 (°)', 'Backrest recline (°)', 12, 50, 38, 1), apply: true }, { ...DR('tilt', '좌면 기울기 (°)', 'Seat tilt (°)', 0, 20, 14, 1), apply: true }, { ...DR('headA', '헤드레스트 각도 (°)', 'Headrest angle (°)', -10, 35, 12, 1), apply: true }, { ...DR('headH', '헤드레스트 높이(등받이 길이)', 'Headrest height (back length)', 400, 750, 470, 5), apply: true },
    { k: 'arms', ko: '팔걸이', en: 'Armrests', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', apply: true }, { ...DR('armH', '팔걸이 높이', 'Armrest height', 440, 620, 520, 5), apply: true, show: () => dv('arms') !== 'off' }, { k: 'ottoman', ko: '오토만', en: 'Ottoman', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', apply: true }, { ...DR('otGap', '오토만 거리', 'Ottoman distance', 0, 700, 80, 10), apply: true, show: () => dv('ottoman') !== 'off' },
    { k: 'mat', ko: '재질', en: 'Material', opts: [['leather', '가죽', 'Leather'], ['solid', '솔리드', 'Solid']], def: 'leather' }, { ...DR('crad', '쿠션 R', 'Cushion radius', 2, 50, 45, 1), apply: true }, { k: 'wood', ko: '셸 재질', en: 'Shell material', opts: [['walnut', '월넛', 'Walnut'], ['cherry', '체리', 'Cherry'], ['oak', '오크', 'Oak'], ['ebony', '블랙', 'Black'], ['white', '화이트', 'White'], ['solid', '제품색', 'Product colour']], def: 'walnut' }, FRAME_ROW('alu')],
  tasklamp: [{ k: 'shade', ko: '갓', en: 'Shade', opts: [['on', '있음', 'On'], ['off', 'LED 헤드만', 'LED head only']], def: 'on', apply: true },
    { ...DR('lowA', '아래 팔 기울기 (°)', 'Lower arm tilt (°)', -30, 45, 6, 1), apply: true }, { ...DR('upA', '위 팔 각도 (°)', 'Upper arm angle (°)', -40, 75, 14, 1), apply: true }, { ...DR('headA', '헤드 각도 (°)', 'Head angle (°)', 0, 120, 62, 1), apply: true },
    { ...DR('lowL', '아래 팔 길이', 'Lower arm length', 250, 700, 480, 5), apply: true }, { ...DR('upL', '위 팔 길이', 'Upper arm length', 300, 900, 600, 5), apply: true },
    { ...SHADE_ROW('solid'), show: () => dv('shade') !== 'off' }, FRAME_ROW('solid'), ANOD_ROW],
  bike: [{ k: 'cycle', ko: '종류', en: 'Kind', opts: [['two', '두발', 'Two-wheel'], ['trike', '세발', 'Tricycle']], def: 'two', apply: true, show: () => !['scooter', 'jetski', 'spin'].includes(dv('cycle')) }, { k: 'bwheel', ko: '바퀴 크기', en: 'Wheel size', opts: [['12', '12인치', '12 in'], ['14', '14인치', '14 in'], ['16', '16인치', '16 in'], ['20', '20인치', '20 in'], ['24', '24인치', '24 in'], ['26', '26인치', '26 in'], ['27.5', '27.5인치', '27.5 in'], ['700c', '700C (28인치)', '700C (28 in)']], def: '27.5', apply: true, show: () => dv('cycle') === 'two' }, // tyre size: the wheels, and the bike's length with them
    { ...DR('saddle', '안장 높이', 'Saddle height', 380, 1150, () => S.h, 5), apply: true },
    { k: 'btrain', ko: '보조바퀴', en: 'Training wheels', opts: [['off', '없음', 'Off'], ['on', '달기', 'On']], def: 'off', show: () => dv('cycle') === 'two' && +dv('bwheel') <= 20 },
    { k: 'blight', ko: '후미등', en: 'Rear light', opts: [['off', '없음', 'None'], ['rear', '후미등', 'Tail light'], ['signal', '방향·브레이크등 + 핸들 버튼', 'Turn & brake light + bar remote']], def: 'off', show: () => !['scooter', 'jetski', 'spin'].includes(dv('cycle')) },
    { k: 'bfront', ko: '전조등', en: 'Front light', opts: [['off', '없음', 'None'], ['on', '달기', 'On']], def: 'off', show: () => !['scooter', 'jetski', 'spin'].includes(dv('cycle')) },
    { k: 'bbell', ko: '벨', en: 'Bell', opts: [['off', '없음', 'None'], ['on', '달기', 'On']], def: 'off', show: () => !['scooter', 'jetski', 'spin'].includes(dv('cycle')) }], // the seat post slid up or down
  stroller: [{ ...DR('bar', '손잡이 높이', 'Handle height', 850, 1150, 1000, 10), apply: true }], // set to the one pushing it
  medal: [{ k: 'mcol', ko: '메달 색', en: 'Medal finish', opts: [['gold', '금', 'Gold'], ['silver', '은', 'Silver'], ['bronze', '동', 'Bronze'], ['solid', '제품색', 'Product colour']], def: 'gold' }],
  aboard: [FRAME_ROW('solid')], banner: [FRAME_ROW('solid')],
  signstand: [{ k: 'ssize', ko: '크기', en: 'Size', opts: [['A4', 'A4', 'A4'], ['A3', 'A3', 'A3'], ['A2', 'A2', 'A2']], def: 'A3', apply: true }, { k: 'sorient', ko: '방향', en: 'Orientation', opts: [['port', '세로', 'Portrait'], ['land', '가로', 'Landscape']], def: 'port', apply: true }, FRAME_ROW('solid')],
  fwaste: [{ k: 'op', ko: '여는 방식', en: 'Opens by', opts: [['button', '버튼', 'Button'], ['sensor', '동작 센서', 'Motion sensor'], ['pedal', '발 페달', 'Foot pedal']], def: 'button', apply: true, show: () => S.style !== 'minix' }],
  bin: [{ k: 'lidt', ko: '뚜껑', en: 'Lid', opts: [['auto', '여닫는 뚜껑', 'Opening lid'], ['swing', '스윙 뚜껑', 'Swing top']], def: () => (S.style === 'swingbin' ? 'swing' : 'auto'), apply: true, show: () => !S.style || S.style === 'swingbin' }, { k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '사각', 'Square']], def: 'cyl', show: () => !S.style }, { k: 'op', ko: '여는 방식', en: 'Opens by', opts: [['sensor', '동작 센서', 'Motion sensor'], ['pedal', '발 페달', 'Foot pedal'], ['button', '버튼', 'Button']], def: 'sensor', apply: true, show: () => !S.style }, { k: 'lidc', ko: '뚜껑 색 (분리 배출)', en: 'Lid colour (stream)', opts: [['yellow', '노랑 · 재활용', 'Yellow · recycling'], ['red', '빨강 · 일반', 'Red · general'], ['green', '초록 · 정원', 'Green · garden'], ['blue', '파랑 · 종이', 'Blue · paper'], ['same', '본체와 같게', 'Same as body']], def: 'yellow', apply: true, show: () => S.style === 'wheelie' }],
  standac: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cube', '사각 슬림', 'Slim square'], ['cyl', '원통', 'Round']], def: 'cube' }],
  wallac: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cube', '사각', 'Square'], ['cyl', '원통', 'Round']], def: 'cube' }],
  pframe: [{ k: 'fsize', ko: '크기', en: 'Size', opts: [['S', '소', 'S'], ['M', '중', 'M'], ['L', '대', 'L'], ['art', '아트월', 'Art wall']], def: 'M', apply: true },
    { k: 'forient', ko: '방향', en: 'Orientation', opts: [['port', '세로', 'Portrait'], ['land', '가로', 'Landscape']], def: () => (dv('fsize') === 'art' ? 'land' : 'port'), apply: true },
    { ...DR('lean', '뒤로 기울기 (°)', 'Lean back (°)', 0, 60, 9, 1), apply: true, show: () => S.place !== 'wall' && !laidFlat() }, // stood on its leg: how far back it leans (past what the leg can prop, it is laid down)
    { k: 'fon', ko: '프레임', en: 'Frame', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }, { ...DR('ft', '프레임 폭', 'Frame width', 3, 60, 18), show: () => dv('fon') !== 'off' }, MAT_ROW, ANOD_ROW], // the frame's width is part of the frame: gone with it
  cushion: [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원통', 'Round'], ['cube', '큐브', 'Square']], def: 'cyl', apply: true }, DR('rad', '테두리 R', 'Edge radius', 0, 20, 1.5, 0.5), MAT_ROW, ANOD_ROW],
  trolley: [{ k: 'tiers', ko: '단 수', en: 'Tiers', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4']], def: 2 }, MAT_ROW, ANOD_ROW],
  window: [{ k: 'panes', ko: '창 칸 수', en: 'Panes', opts: [[1, '1칸', '1'], [2, '2칸', '2'], [4, '4칸', '4']], def: 2 },
    { k: 'split', ko: '나누기', en: 'Split', opts: [['v', '좌우로', 'Side by side'], ['h', '위아래로', 'Stacked'], ['grid', '격자 2×2', 'Grid 2×2']], def: 'v' },
    DR('frameT', '창틀 폭', 'Frame width', 20, 150, 60), DR('sashT', '창살 폭', 'Sash width', 10, 120, 40),
    { k: 'fcol', ko: '창틀 재질', en: 'Frame material', opts: [['same', '제품색', 'Product colour'], ['white', '화이트', 'White'], ['black', '블랙', 'Black'], ['wood', '나무', 'Wood'], ['metal', '메탈', 'Metal'], ['custom', '직접 고르기', 'Custom']], def: 'same' },
    { k: 'wfull', ko: '높이', en: 'Height', opts: [['off', '창 높이', 'As set'], ['on', '바닥부터 천장까지', 'Floor to ceiling']], def: 'off', apply: true }, // the whole wall's height
    { k: 'blind', ko: '블라인드', en: 'Blind', opts: [['off', '없음', 'None'], ['on', '있음', 'On']], def: 'off' },
    { ...FRAME_ROW('white'), ko: '블라인드 재질', en: 'Blind material', show: () => dv('blind') === 'on' }],
  laptop: [{ k: 'lid', ko: '덮개', en: 'Lid', opts: [['open', '열림', 'Open'], ['closed', '닫힘', 'Closed']], def: 'open' }],
  purifier: [{ k: 'form', ko: '형태', en: 'Form', opts: [['box', '네모', 'Box'], ['cyl', '원통', 'Round']], def: 'box' }],
  airpurifier: [{ k: 'form', ko: '형태', en: 'Form', opts: [['box', '네모', 'Box'], ['cyl', '원통', 'Round']], def: 'box' }],
  hobo: [{ k: 'mat', ko: '재질', en: 'Material', opts: [['fabric', '일반', 'Fabric'], ['leather', '가죽', 'Leather']], def: 'fabric' }],
  glasses: [{ k: 'gtype', ko: '테', en: 'Frame', opts: [['thin', '얇은 테', 'Thin'], ['horn', '뿔테', 'Horn-rim'], ['half', '반무테', 'Half-rim']], def: 'thin' },
    DR('rimT', '테 두께', 'Rim thickness', 1, 9, () => ((S.det && S.det.gtype) === 'horn' ? 5 : (S.det && S.det.gtype) === 'half' ? 3 : 1.5), 0.5),
    DR('lensW', '렌즈 가로', 'Lens width', 38, 66, 46), DR('lensH', '렌즈 세로', 'Lens height', 24, 56, 36)],
  sunglasses: [{ k: 'sform', ko: '형태', en: 'Shape', opts: [['square', '스퀘어', 'Square'], ['round', '라운드', 'Round'], ['aviator', '에비에이터', 'Aviator']], def: 'square' },
    { k: 'lens', ko: '렌즈', en: 'Lenses', opts: [['black', '블랙', 'Black'], ['mirror', '미러', 'Mirror']], def: 'black' },
    { k: 'fcol', ko: '테 색', en: 'Frame colour', opts: [['mock', '목업색', 'Mockup'], ['black', '블랙', 'Black']], def: 'mock' },
    DR('rimT', '테 두께', 'Rim thickness', 1, 10, () => ({ square: 6, round: 4, aviator: 1.4 })[SFORM()], 0.5),
    DR('lensW', '렌즈 가로', 'Lens width', 40, 66, () => ({ square: 52, round: 49, aviator: 58 })[SFORM()]), DR('lensH', '렌즈 세로', 'Lens height', 30, 60, () => ({ square: 44, round: 47, aviator: 50 })[SFORM()])],
  headphone: [DR('cupH', '귀마개 높이', 'Ear cushion height', 60, 130, () => Math.round(clamp(0.5 * S.h, 75, 115))), DR('cupL', '귀마개 폭', 'Ear cushion width', 50, 115, () => Math.round(clamp(0.88 * S.d, 58, 95))), DR('cupT', '귀마개 두께', 'Ear cup thickness', 12, 45, () => Math.round(clamp(0.13 * S.w, 17, 30))), DR('bandW', '머리띠 폭', 'Headband width', 12, 45, 29), DR('slide', '슬라이더 길이', 'Slider extension', 0, 50, 20)],
};
DETAIL.dish.push(DETAIL.bowl[1], DETAIL.bowl[2]); // a plate: its own types, the bowl's sizes and materials
DETAIL.kettle = [{ k: 'spout', ko: '주둥이', en: 'Spout', opts: [['goose', '드립(구스넥)', 'Gooseneck (drip)'], ['std', '일반', 'Standard']], def: 'goose', apply: true },
  { ...DR('bodyD', '몸통 아래 지름', 'Body diameter (bottom)', 70, 260, 140), apply: true }, { ...DR('topD', '몸통 위 지름', 'Body diameter (top)', 50, 260, 104), apply: true },
  { ...DR('bodyH', '몸통 높이', 'Body height', 100, 360, 165), apply: true }, { k: 'base', ko: '전원 받침', en: 'Power base', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', apply: true },
  { k: 'mat', ko: '재질', en: 'Material', opts: [['solid', '솔리드', 'Solid'], ['metal', '스테인리스', 'Stainless'], ['glass', '유리', 'Glass']], def: 'solid' },
  { k: 'partCol', ko: '손잡이·받침 색', en: 'Handle and base colour', opts: [['black', '블랙', 'Black'], ['same', '제품색', 'Product colour']], def: 'same' }]; // one body: only the spout changes
DETAIL.pendant = [{ k: 'bform', ko: '바 형태', en: 'Bar shape', opts: [['cyl', '원통', 'Round'], ['cube', '사각', 'Square']], def: 'cyl' },
  DR('barT', '바 높이(두께)', 'Bar height', 10, 250, 50), DR('drop', '천장~바 (줄 길이)', 'Ceiling to bar (cord)', 100, 2200, 800, 10),
  { k: 'cords', ko: '줄 수', en: 'Cords', opts: [[1, '1줄', '1'], [2, '2줄', '2']], def: 2 },
  { k: 'canopy', ko: '천장 덮개', en: 'Ceiling canopy', opts: [['cyl', '원형', 'Round'], ['cube', '사각', 'Square'], ['bar', '일자(바 길이)', 'Bar length']], def: 'cyl' }, DR('canD', '덮개 크기', 'Canopy size', 30, 300, 110),
  { k: 'smat', ko: '바 재질', en: 'Bar material', opts: [['solid', '솔리드', 'Solid'], ['metal', '메탈', 'Metal'], ['glass', '유리(우윳빛)', 'Opal glass'], ['fabric', '패브릭', 'Fabric'], ['paper', '종이(한지)', 'Paper']], def: 'solid' },
  { k: 'glow', ko: '빛 나오는 곳', en: 'Light from', opts: [['down', '아래', 'Below'], ['updown', '위아래', 'Up and down'], ['all', '전체', 'All round']], def: 'down' }, STEM_COL('줄·덮개 색', 'Cord and canopy colour', 'same'), ANOD_ROW];
DETAIL.armlamp = [{ k: 'form', ko: '형태', en: 'Form', opts: [['cyl', '원형', 'Round'], ['cube', '사각', 'Square']], def: 'cyl', apply: true },
  { ...DR('baseD', '받침 지름(폭)', 'Base diameter (width)', 120, 600, 300), apply: true }, { ...DR('baseH', '받침 두께', 'Base thickness', 8, 120, 25), apply: true },
  { ...DR('poleH', '기둥 높이', 'Pole height', 300, 2000, 1150, 10), apply: true }, { ...DR('poleT', '기둥 굵기', 'Pole thickness', 8, 80, 22), apply: true },
  { ...DR('armL', '팔 길이(앞)', 'Arm length (front)', 200, 1800, 800, 10), apply: true }, { ...DR('armA', '팔 각도(수평 기준)', 'Arm angle (from level)', -30, 75, 20, 1, '°'), apply: true }, { ...DR('armT', '팔 굵기', 'Arm thickness', 6, 60, 16), apply: true },
  { ...DR('backL', '뒤 팔 길이(추)', 'Back arm (weight)', 0, 800, 260, 10), apply: true },
  { ...DR('headD', '갓 지름(폭)', 'Shade diameter (width)', 60, 500, 200), apply: true }, { ...DR('headH', '갓 높이', 'Shade height', 40, 400, 150), apply: true },
  SHADE_ROW('metal'), STEM_COL('기둥·팔 색', 'Pole and arm colour', 'same'), ANOD_ROW, LAMP_RAD];
DETAIL.shelf = [{ k: 'mount', ko: '설치', en: 'Mount', opts: [['floor', '바닥 (기둥)', 'Floor (posts)'], ['wall', '벽 (레일)', 'Wall (rails)']], def: 'floor', apply: true }, { k: 'bays', ko: '칸 수(가로)', en: 'Bays (across)', opts: [[1, '1칸', '1'], [2, '2칸', '2'], [3, '3칸', '3'], [4, '4칸', '4'], [5, '5칸', '5']], def: 2, apply: true },
  { k: 'tiers', ko: '단 수(세로)', en: 'Tiers (up)', opts: [[1, '1단', '1'], [2, '2단', '2'], [3, '3단', '3'], [4, '4단', '4'], [5, '5단', '5'], [6, '6단', '6']], def: 4, apply: true },
  { ...DR('bayW', '한 칸 폭', 'Bay width', 300, 1200, 800, 5), apply: true }, { ...DR('tierH', '단 높이', 'Tier height', 150, 700, 350, 5), def: () => (dv('mount') === 'wall' ? 300 : 350), apply: true }, // on the wall rails, lower tiers
  { k: 'bottom', ko: '맨 아래 모듈', en: 'Bottom module', opts: [['shelf', '선반', 'Shelf'], ['cabinet', '수납장(문)', 'Cabinet (door)'], ['drawer', '서랍', 'Drawer']], def: 'shelf' },
  { ...DR('postT', '기둥 굵기', 'Post thickness', 12, 60, 25), apply: true }, DR('shelfT', '선반 두께', 'Shelf thickness', 3, 40, 10), { ...DR('foot', '바닥~첫 선반', 'Floor to first shelf', 0, 300, 30, 5), apply: true },
  { k: 'fcol', ko: '프레임 재질', en: 'Frame material', opts: [['same', '제품색', 'Product colour'], ['white', '화이트', 'White'], ['black', '블랙', 'Black'], ['metal', '메탈', 'Metal'], ['custom', '직접 고르기', 'Custom']], def: 'metal' },
  { k: 'mat', ko: '선반 재질', en: 'Shelf material', opts: [['solid', '솔리드', 'Solid'], ['glass', '유리', 'Glass'], ['wood', '나무', 'Wood'], ['metal', '메탈', 'Metal']], def: 'solid' }];
DETAIL.ladder = [{ k: 'climb', ko: '올라서기', en: 'Stand on it', opts: [['off', '옆에 서기', 'Beside'], ['on', '올라서기', 'On it']], def: 'off' }, FRAME_ROW('solid')]; // the rails, legs and treads in the frame material picked
const CUSH_ROWS = [{ k: 'cush', ko: '방석', en: 'Seat cushion', opts: [['off', '없음', 'None'], ['on', '올리기', 'On']], def: 'off', apply: true }, { ...DR('cushT', '방석 두께', 'Cushion thickness', 10, 100, 40, 5), show: () => dv('cush') === 'on', apply: true }];
DETAIL.podium = [{ k: 'pmic', ko: '발표용 마이크', en: 'Lectern mic', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on' }];
DETAIL.chair.push(...CUSH_ROWS); DETAIL.office.push(...CUSH_ROWS); // a cushion on a chair or an office chair
DETAIL.tocup = [{ k: 'cupm', ko: '컵', en: 'Cup', opts: [['paper', '종이', 'Paper'], ['clear', '투명', 'Clear']], def: 'paper' }, { k: 'lid', ko: '뚜껑', en: 'Lid', opts: [['flat', '플랫 리드', 'Flat lid'], ['hot', '핫 리드', 'Hot sip lid'], ['paper', '종이 리드', 'Paper lid'], ['dome', '돔 리드', 'Dome lid'], ['none', '없음', 'None']], def: 'flat', apply: true }, { k: 'straw', ko: '빨대', en: 'Straw', opts: [['black', '검정', 'Black'], ['clear', '투명', 'Clear'], ['off', '없음', 'None']], def: 'black', show: () => dv('lid') === 'dome' }, { k: 'lidc', ko: '뚜껑 색', en: 'Lid colour', opts: [['black', '검정', 'Black'], ['white', '흰색', 'White']], def: 'black', show: () => dv('lid') === 'hot' }, { k: 'sleeve', ko: '슬리브', en: 'Sleeve', opts: [['off', '없음', 'None'], ['on', '끼우기', 'On']], def: 'off' }, { ...DR('slvH', '슬리브 높이', 'Sleeve height', 20, 120, 60), show: () => dv('sleeve') === 'on' }, { ...DR('slvY', '슬리브 위치 (바닥부터)', 'Sleeve from the bottom', 0, 120, 40), show: () => dv('sleeve') === 'on' }];
DETAIL.basin = [{ k: 'bowl', ko: '보울 모양', en: 'Bowl shape', opts: [['oval', '타원', 'Oval'], ['rect', '사각', 'Rectangular']], def: 'oval' }, { k: 'grab', ko: '안전손잡이', en: 'Grab bars', opts: [['off', '없음', 'None'], ['on', '양쪽', 'Both sides']], def: 'off' }];
DETAIL.door = [DR('jamb', '문틀 폭 (0 = 틀 없는 문)', 'Frame width (0 = no frame)', 0, 150, 50), { ...FRAME_ROW('white'), ko: '문틀 재질', en: 'Frame material', show: () => +dv('jamb') > 0 }, { k: 'dhandle', ko: '손잡이', en: 'Handle', opts: [['lever', '레버', 'Lever'], ['panic', '패닉바 (밀어서 열기)', 'Panic bar (push)']], def: 'lever' }]; // a panic bar: the push bar across a fire exit, pressed to open // W and H are the whole opening with its frame
const doorLeaf = () => { const j = (+dv('jamb') || 0) / 1000 * S.scale, W = dims().W, H = dims().H; return { w: W - 2 * j - (j ? 0.006 : 0), h: H - j - (j ? 0.006 : 0.003) }; }; // the leaf itself, inside its frame
DETAIL.paper = [{ k: 'orient', ko: '방향', en: 'Orientation', opts: [['v', '세로', 'Portrait'], ['h', '가로', 'Landscape']], def: 'v', apply: true }, DR('corner', '귀도리 (모서리 R)', 'Corner radius', 0, 30, 0, 0.5)]; // paper and cards: their corners rounded off
DETAIL.card = [{ k: 'orient', ko: '방향', en: 'Orientation', opts: [['h', '가로', 'Landscape'], ['v', '세로', 'Portrait']], def: 'h', apply: true }, DR('corner', '귀도리 (모서리 R)', 'Corner radius', 0, 10, 0, 0.5)]; // a business card, either way up
const cardLike = () => S.source === 'box' && (S.pkey === 'card' || S.pkey === 'photocard'); // pinched up to look at, the way a business card is shown
DETAIL.photocard = [{ k: 'orient', ko: '방향', en: 'Orientation', opts: [['v', '세로', 'Portrait'], ['h', '가로', 'Landscape']], def: 'v', apply: true }, DR('corner', '귀도리 (모서리 R)', 'Corner radius', 0, 10, 3, 0.5),
  { k: 'coat', ko: '홀로그램 필름', en: 'Hologram film', opts: [['none', '없음', 'None'], ['holo', '홀로그램', 'Holographic']], def: 'none' }];
DETAIL.trophy = [{ k: 'tbase', ko: '받침', en: 'Base', opts: [['on', '받침 있음', 'With base'], ['off', '받침 없음', 'No base']], def: 'on' }, { ...MAT_ROW, def: 'anod' }, { ...ANOD_ROW, def: 15 }]; // glossy metal by default: anodized, 15% matte
DETAIL.elevcall = [{ k: 'elev', ko: '엘리베이터', en: 'Elevator', opts: [['on', '보이기', 'Shown'], ['off', '버튼만', 'Button only']], def: 'on' },
  { k: 'elDoor', ko: '문', en: 'Doors', opts: [['closed', '닫힘', 'Shut'], ['open', '열림 (안쪽 크기)', 'Open (car size)']], def: 'closed', show: () => dv('elev') !== 'off' },
  ...[DR('elDW', '문 폭', 'Door width', 700, 1500, 900, 10), DR('elDH', '문 높이', 'Door height', 1800, 2600, 2100, 10), DR('elGap', '문과 버튼 간격', 'Doors to the button', 100, 1500, 300, 10)].map((r) => ({ ...r, show: () => dv('elev') !== 'off' })),
  ...[DR('elCW', '엘리베이터 폭 (안쪽)', 'Car width (inside)', 900, 3000, 1600, 10), DR('elCD', '엘리베이터 깊이 (안쪽)', 'Car depth (inside)', 900, 3000, 1400, 10), DR('elCH', '엘리베이터 높이 (안쪽)', 'Car height (inside)', 2000, 3000, 2300, 10)].map((r) => ({ ...r, show: () => dv('elev') !== 'off' && dv('elDoor') === 'open' }))];
DETAIL.dmirror = [{ k: 'form', ko: '거울 모양', en: 'Mirror shape', opts: [['round', '원형', 'Round'], ['oval', '타원', 'Oval'], ['rect', '사각', 'Rectangle']], def: 'round' },
  DR('tilt', '거울 각도 (0° = 수직, +는 위가 뒤로)', 'Mirror angle (0° upright, + leans back)', -80, 80, 10, 1, '°'), DR('mdepth', '프레임 두께 (거울 앞으로)', 'Frame depth (out in front of the glass)', 12, 200, 12, 1), { k: 'hug', ko: '사람 자세', en: 'Pose', opts: [['off', '보기', 'Looking'], ['on', '안고 기대기', 'Hug and lean']], def: 'off' }, { ...DR('press', '얼굴 밀착 (겹쳐 보기)', 'Face pressed in (overlap)', 0, 200, 0, 5), show: () => S.mode === 'use' }, { k: 'stand', ko: '받침', en: 'Stand', opts: [['fork', 'U자 받침', 'Fork'], ['post', '기둥', 'Post'], ['cyl', '원통', 'Cylinder']], def: 'fork' }, MAT_ROW, ANOD_ROW];
DETAIL.tshirt = [{ k: 'tsize', ko: '사이즈', en: 'Size', opts: [['auto', '사람에 맞게', 'Fit person'], ['110', '키즈 110', 'Kids 110'], ['130', '키즈 130', 'Kids 130'], ['150', '키즈 150', 'Kids 150'], ...['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((k) => [k, k, k])], def: 'auto', apply: true },
  { k: 'fit', ko: '핏', en: 'Fit', opts: [['reg', '레귤러', 'Regular'], ['boxy', '박스핏', 'Boxy'], ['over', '오버핏', 'Oversized']], def: 'reg', apply: true },
  { ...DR('prW', '프린트 크기 (폭)', 'Print size (width)', 40, 500, 260), show: () => !!USER_IMG.tee }, { ...DR('prY', '프린트 위치 (목에서 아래로)', 'Print position (down from the neck)', 0, 500, 70), show: () => !!USER_IMG.tee }];
DETAIL.bed = [{ k: 'bsize', ko: '크기', en: 'Size', opts: [['S', '싱글', 'Single'], ['SS', '슈퍼싱글', 'Super single'], ['Q', '퀸', 'Queen'], ['K', '킹', 'King'], ['C', '직접', 'Custom']], def: 'SS', apply: true },
  { ...DR('bmw', '매트리스 폭', 'Mattress width', 700, 2400, 1100, 10), apply: true, show: () => dv('bsize') === 'C' }, { ...DR('bml', '매트리스 길이', 'Mattress length', 1600, 2400, 2000, 10), apply: true },
  { k: 'btype', ko: '형태', en: 'Type', opts: [['head', '헤드 있음', 'Headboard'], ['frame', '헤드 없음', 'No headboard'], ['mat', '매트리스만', 'Mattress only']], def: 'head', apply: true },
  { ...DR('mt', '매트리스 두께', 'Mattress thickness', 100, 400, 250), apply: true }, { ...DR('fh', '프레임 높이', 'Frame height', 50, 500, 200), apply: true, show: () => dv('btype') !== 'mat' },
  { ...DR('hh', '헤드 높이 (바닥에서)', 'Headboard height (from the floor)', 600, 1500, 1000), apply: true, show: () => dv('btype') === 'head' },
  { k: 'bstore', ko: '수납', en: 'Storage', opts: [['none', '없음', 'None'], ['drawer', '서랍', 'Drawers'], ['high', '높은 수납장+계단', 'High cabinet + step']], def: 'none', apply: true, show: () => dv('btype') !== 'mat' },
  { k: 'hshelf', ko: '선반 헤드', en: 'Shelf headboard', opts: [['off', '없음', 'Off'], ['on', '있음', 'On']], def: 'off', apply: true, show: () => dv('btype') === 'head' },
  { k: 'bside', ko: '옆 책장', en: 'Side bookshelf', opts: [['none', '없음', 'None'], ['L', '왼쪽', 'Left'], ['R', '오른쪽', 'Right']], def: 'none', apply: true, show: () => dv('btype') !== 'mat' },
  { k: 'deck', ko: '플랫폼 데크', en: 'Platform deck', opts: [['none', '없음', 'None'], ['L', '왼쪽', 'Left'], ['both', '양쪽', 'Both'], ['R', '오른쪽', 'Right']], def: 'none', apply: true, show: () => dv('btype') !== 'mat' },
  { ...DR('dkw', '데크 폭', 'Deck width', 200, 900, 450, 10), apply: true, show: () => dv('btype') !== 'mat' && (dv('deck') || 'none') !== 'none' },
  { k: 'bedding', ko: '이불·베개', en: 'Bedding', opts: [['on', '있음', 'On'], ['off', '없음', 'Off']], def: 'on', apply: true }, FRAME_ROW('wood')];

DETAIL.fmirror = [{ k: 'stand', ko: '받침', en: 'Stand', opts: [['easel', '뒷다리', 'Back leg'], ['swing', '양쪽 기둥', 'Side posts']], def: 'easel', apply: true },
  { ...DR('tilt', '거울 각도 (0° = 수직, +는 위가 뒤로)', 'Mirror angle (0° upright, + leans back)', -15, 25, 8, 1, '°'), apply: true },
  { k: 'form', ko: '거울 모양', en: 'Mirror shape', opts: [['rect', '사각', 'Rectangle'], ['round', '둥근 모서리', 'Rounded'], ['arch', '아치', 'Arch'], ['oval', '타원', 'Oval']], def: 'rect' },
  DR('ft', '프레임 폭', 'Frame width', 4, 80, 22), FRAME_ROW('solid')];
DETAIL.tv = [{ k: 'stand', ko: '받침', en: 'Stand', opts: [['feet', '양쪽 다리', 'Feet'], ['pedestal', '가운데 받침', 'Pedestal'], ['none', '없음 (벽걸이)', 'None (wall)']], def: () => (S.place === 'wall' ? 'none' : 'feet'), apply: true, show: () => S.place !== 'wall' }, DR('bezel', '베젤 두께', 'Bezel', 2, 40, () => ((PRESETS[S.pkey] && PRESETS[S.pkey].diag) >= 98 ? 10 : 8))];
const tvScreen = () => { const d = (PRESETS[S.pkey] && PRESETS[S.pkey].diag) || 65, b = (+dv('bezel') || 8), standH = dv('stand') === 'none' || S.place === 'wall' ? 0 : 70; return { d, sw: Math.round(d * 22.14), sh: Math.round(d * 12.45), b, standH }; }; // a 16:9 screen's own size (mm), its bezel, the stand under it
DETAIL.mouseV = [DR('vang', '손잡이 면 각도', 'Grip angle', 30, 90, 57, 1, '°')];
DETAIL.pot = [{ k: 'plid', ko: '뚜껑', en: 'Lid', opts: [['off', '없음', 'None'], ['on', '있음', 'On']], def: 'off' }, { ...FRAME_ROW('black'), ko: '손잡이 재질', en: 'Handle material' }]; // the body in the product's colour, the handles as chosen // a glass lid in a steel rim, a knob on top
DETAIL.pan = [{ k: 'pform', ko: '형태', en: 'Form', opts: [['round', '원형', 'Round'], ['square', '사각', 'Square']], def: 'round', show: () => !['sauce', 'wok'].includes(S.style) }, { k: 'plid', ko: '뚜껑', en: 'Lid', opts: [['off', '없음', 'None'], ['on', '유리 뚜껑', 'Glass lid']], def: 'off', apply: true, show: () => S.style === 'sauce' }, { ...FRAME_ROW('black'), ko: '손잡이 재질', en: 'Handle material' }]; // as the pot: the pan itself in the product's colour, its handle as chosen (wood too)
DETAIL.monitor = [{ k: 'mcount', ko: '모니터 대수', en: 'Monitors', opts: [['1', '1대', 'Single'], ['2', '2대 (듀얼)', 'Dual'], ['3', '3대 (트리플)', 'Triple'], ['3u', '3대 (2 + 위 1)', 'Two, one above']], def: '1' }, // side by side, the outer ones turned in toward the person
  { ...DR('lift', '화면 아래 높이(받침에서)', 'Screen bottom above base', 20, 250, 90), apply: true }, DR('bezel', '베젤 두께', 'Bezel', 2, 30, 7),
  { k: 'stand', ko: '받침', en: 'Stand', opts: [['plate', '사각 판', 'Plate'], ['round', '원형', 'Round'], ['v', 'V자 다리', 'V legs']], def: 'plate' }];
DETAIL.monitorC = [{ k: 'curve', ko: '곡률', en: 'Curvature', opts: [[1000, '1000R', '1000R'], [1500, '1500R', '1500R'], [1800, '1800R', '1800R']], def: 1800 }, ...DETAIL.monitor];
DETAIL.lampS = DETAIL.lamp.filter((r) => r.k !== 'shadeH'); // a ball shade: as wide (W) as it is tall
DETAIL.mushroomS = DETAIL.mushroom.filter((r) => r.k !== 'headH').map((r) => (r.k === 'headD' ? { ...r, ko: '갓(구) 지름', en: 'Ball diameter' } : r)); // a ball shade: as tall as it is wide

const BOWL_SIZES = { plate: { S: [200, 22], M: [250, 25], L: [280, 27], XL: [320, 30] }, rice: { S: [105, 55], M: [115, 65], L: [125, 72], XL: [260, 110] }, soup: { S: [130, 62], M: [145, 70], L: [160, 80], XL: [280, 120] }, shallow: { S: [150, 45], M: [180, 55], L: [210, 62], XL: [280, 85] } }; // XL: a big mixing bowl (yangpun), a platter // diameter, height (mm)
const JAR_SIZES = { cyl: { 250: [65, 100], 500: [80, 130], 1000: [100, 170] }, cube: { 250: [60, 95], 500: [75, 120], 1000: [95, 150] } }; // width, height (mm)
function detApply() { // a bowl's type and size, or a jar's form and volume, set its outer size
  if (S.source === 'box' && S.shape === 'frame') return; // an open box frame: its own rows size nothing
  const was = [S.w, S.d, S.h]; detApply0(); if (![S.w, S.d, S.h].every((v, i) => Number.isFinite(v) && (v > 0 || (i === 2 && v === 0 && S.shape === 'ring')))) [S.w, S.d, S.h] = was; // (a ring's stone may be none: 0) // a size worked out from rows that are not there keeps the size it had
}
function detApply0() {
  if (furn() === 'standing' && S.posture !== dv('sdmode')) { S.posture = dv('sdmode'); S._deskFit = true; } // sit or stand at it: the top then goes to the elbow (after the person is laid out)
  if (S.source === 'box' && S.screen && PHONE_CASE_KEYS.has(S.pkey)) { const t = phoneCaseT(), old = (S.det && S.det._pc) || 0; if (t !== old) { const lip = (x) => (x ? x + 0.8 : 0); S.w = +(S.w + 2 * (t - old)).toFixed(1); S.h = +(S.h + 2 * (t - old)).toFixed(1); S.d = +(S.d + lip(t) - lip(old)).toFixed(1); S.det = { ...S.det, _pc: t }; } return; } // a case adds its walls round the phone, its back and a lip over the screen
  if ((furn() === 'chair' || furn() === 'office') ) { const t = dv('cush') === 'on' ? +dv('cushT') || 0 : 0, old = (S.det && S.det._cu) || 0; if (t !== old) { S.h = +(S.h + t - old).toFixed(1); S.det = { ...(S.det || {}), _cu: t }; } } // a cushion: H (where you sit) goes up by it
  if (S.look === 'rack' && S.source === 'box') { const t = (dv('rsideL') === 'shelf' ? 350 : 0) + (dv('rsideR') === 'shelf' ? 350 : 0), old = (S.det && S.det._rs) || 0; if (t !== old) { S.w = S.w + t - old; S.det = { ...S.det, _rs: t }; } } // a side shelf tower adds its width
  if (S.look === 'induct' && S.source === 'box') { const r = S.w <= 450 && dv('pform') === 'round', sq = S.det && S.det._sqd; if (r && S.d !== S.w) { S.det = { ...S.det, _sqd: S.d }; S.d = S.w; } else if (!r && sq) { S.d = sq; const { _sqd, ...rest } = S.det; S.det = rest; } } // a round one-zone hob is as deep as it is wide; back to square, its depth again
  if (S.look === 'bowl') { const [w, h] = BOWL_SIZES[dv('btype')][dv('bsize')]; S.w = S.d = w; S.h = h; }
  if (S.look === 'loft') { const need = +(dv('deckH') ?? 1400) + 300; if (S.h < need) S.h = need; } // the posts reach the guard rail over a raised deck
  else if (S.look === 'jar') { const [w, h] = JAR_SIZES[dv('form')][dv('ml')]; S.w = S.d = w; S.h = h; }
  else if (S.look === 'frame') { const [a, b] = { S: [150, 200], M: [250, 320], L: [350, 450], art: [500, 1200] }[dv('fsize')], land = dv('forient') === 'land'; S.w = land ? b : a; S.h = land ? a : b; S.d = 22; if (dv('fsize') === 'art') S.place = 'wall'; // portrait or landscape; the art-wall size only hangs
    if (S.place !== 'wall' && +dv('lean') > frameLeanMax()) { S.lay = 'flat'; S.det = { ...S.det, lean: 9 }; } } // leaned back past what its leg can prop: laid down instead
  else if (S.look === 'kiosk') { const on = dv('kstand') !== 'off', k = kioskLay(); S.w = Math.round(k.W * 1000); S.d = Math.round(k.D * 1000); S.h = Math.round(k.H * 1000); S.ctrl = Math.round(k.touch.y * 1000); // its size follows the screen, the stand and the tilt; you touch the screen's middle
    if (on && S.place !== 'floor' && S.place !== 'plinth') S.place = 'floor'; else if (!on && (S.place === 'floor' || S.place === 'plinth')) S.place = 'counter'; } // tabletop: on a counter, used standing
  else if (S.look === 'fridge') { const fd = dv('fdoor'); [S.w, S.d, S.h, S.ctrl] = fd === '2t' ? [550, 600, 1430, 790] : fd === '2' ? [600, 700, 1850, 1150] : [910, 700, 1850, 1150]; } // a studio fridge: lower, the fridge's handle at the top of its door
  else if (S.look === 'window') { if (dv('wfull') === 'on') S.h = Math.round(winWallH() / (S.scale || 1)); else if (S.h >= 2000) S.h = 1200; } // floor to ceiling, or back to a window's height
  else if (S.look === 'locker') S.ctrl = lockerCtrl(); // the handle on the top row's door
  else if (S.look === 'washer' && !S.style) { const on = dv('dryer') === 'on'; S.h = on ? 1880 : 850; S.ctrl = on ? 940 : 800; }
  else if (S.look === 'shoecab' && dv('scstyle') !== ((S.det && S.det._sc) || 'tall')) { const st = dv('scstyle'); [S.w, S.d, S.h, S.ctrl] = st === 'low' ? [1000, 350, 900, 700] : st === 'open' ? [800, 300, 800, 400] : [900, 350, 1800, 1000]; S.det = { ...S.det, _sc: st }; } // each kind its usual size // a dryer stacked on top: the controls on the strip between them
  else if (S.look === 'gbed') { const v = dv('gbtype'); S.style = v === 'bench' ? 'bench' : null; if (v !== ((S.det && S.det._gb) || 'cot')) { [S.w, S.d, S.h] = v === 'bench' ? [600, 1850, 450] : [680, 1900, 420]; S.det = { ...S.det, _gb: v }; } S.ctrl = S.h; } // the cot or the bench: their usual sizes when the type changes
  else if (S.look === 'bed') { const b = bedLay(); S.w = Math.round(b.W * 1000); S.d = Math.round(b.D * 1000); S.h = Math.round(b.H * 1000); S.ctrl = Math.round(b.top * 1000); } // the mattress size and the frame set the box
  else if (S.look === 'tshirt') { const t = teeLay(); S.w = Math.round(t.W * 1000); S.h = Math.round(t.H * 1000); S.d = Math.round(t.D * 1000); } // the size chart and the fit set the outline
  else if (S.look === 'fmirror') { if (dv('stand') !== 'swing' && (+dv('tilt') || 0) < 3) S.det = { ...S.det, tilt: 3 }; S.d = Math.round(fmirLay(S.w / 1000, S.h / 1000).d * 1000); } // leaned on its leg it can't stand upright or tip forward
  else if (S.look === 'signstand') { const [a, b] = SIGN_SIZES[dv('ssize')], land = dv('sorient') === 'land'; S.w = Math.max((land ? b : a) + 40, 320); S.d = 320; S.h = Math.max(S.h, (land ? a : b) + 600); } // the frame round the poster, over a 32 cm base
  else if (furn() === 'bike') { S.h = +dv('saddle'); S.ctrl = S.h; const bw = BIKE_WHEEL[dv('bwheel')]; if (dv('cycle') === 'trike') { S.d = 760; S.w = Math.min(S.w, 520); } else if (dv('cycle') === 'scooter' || dv('cycle') === 'jetski' || dv('cycle') === 'spin') {} else if (bw) S.d = bw.len; } // the length follows the wheels
  else if (S.source === 'box' && S.look === 'bin' && (!S.style || S.style === 'swingbin') && (dv('lidt') === 'swing') !== (S.style === 'swingbin')) { const sw = dv('lidt') === 'swing'; S.style = sw ? 'swingbin' : null; S.h = sw ? 720 : 460; S.ctrl = sw ? 715 : 460; S.w = S.d = 300; } // the swing top: a taller round bin whose flap swings
  else if (furn() === 'carseat' && dv('wheels') !== ((S.det && S.det._wh) || 'off')) { S.h = dv('wheels') === 'on' ? 520 : 300; S.det = { ...S.det, _wh: dv('wheels') }; } // on wheels the seat sits up on the scooter's deck
  else if (S.look === 'lightswitch' && dv('swform') !== ((S.det && S.det._sf) || 'wide')) { const sq = dv('swform') === 'square'; S.w = sq ? 86 : 70; S.h = sq ? 86 : 120; S.det = { ...S.det, _sf: dv('swform') }; } // the square plate is about 86 mm each way, the wide one 70 × 120
  else if (S.look === 'tocup' && (dv('lid') === 'dome') !== ((S.det && S.det._ld) === 'dome')) { S.h += dv('lid') === 'dome' ? 30 : -30; S.det = { ...S.det, _ld: dv('lid') }; } // a dome stands about 3 cm higher than a flat lid: the cup keeps its own height under it
  else if (S.look === 'binder' && (dv('bopen') + dv('bspine')) !== ((S.det && S.det._bo) || 'closed70')) { const o = dv('bopen') === 'open', sp = +dv('bspine') || 70; S.w = o ? 2 * 290 + sp : sp; S.d = o ? 320 : 290; S.h = o ? 30 : 320; S.det = { ...S.det, _bo: dv('bopen') + dv('bspine') }; } // opened out it lies flat
  else if (S.look === 'rollator') { S.ctrl = +dv('bar'); S.h = S.ctrl + 20; }
  else if (S.look === 'foldchair' && dv('fold') !== ((S.det && S.det._fo) || 'open')) { const f = dv('fold') === 'fold'; S.d = f ? 60 : 500; S.h = f ? 880 : 800; S.det = { ...S.det, _fo: dv('fold') }; } // folded flat it stands taller and thin
  else if (S.look === 'rail') S.ctrl = Math.max(0, S.h - 22); // the top rail's middle: both hands on it
  else if (S.look === 'conveyor') S.ctrl = S.h + 61; // the front guide rail: both hands on it
  else if (S.look === 'stroller') { S.ctrl = +dv('bar'); S.h = Math.max(1040, S.ctrl + 20); } // the bar's height is the control; the hood stays under it
  else if (S.look === 'cushion') { const sq = dv('form') === 'cube'; S.w = S.d = sq ? 80 : 84; S.h = 26; }
  else if (S.shape === 'ring' && S.source === 'box') { S.h = +dv('stone'); S.d = +dv('bt') || S.d; } // the stone's width (0: a plain band), the band's thickness
  else if (S.look === 'snowman') { const b = snowBalls(); S.w = S.d = Math.max(...b.d); S.h = Math.round(b.h); }
  else if (S.look === 'kettle') { const k = kettleDims(); S.w = Math.round(k.W * 1000); S.d = Math.round(k.D * 1000); S.h = Math.round(k.H * 1000); } // the whole kettle, spout to handle, from its body
  else if (S.look === 'mushroom') { const bh = +dv('baseH') || 0; S.w = S.d = Math.max(+dv('headD'), +dv('stemD'), bh > 0 ? +dv('baseD') : 0); S.h = bh + +dv('stemH') + (mushForm() === 'sphere' ? +dv('headD') : +dv('headH')); } // the lamp's overall size from its shade and stem (a ball shade as tall as it is wide)
  else if (S.look === 'tv') { const t = tvScreen(); S.w = t.sw + 2 * t.b; S.h = t.sh + 2 * t.b + t.standH; } // the panel, and the stand under it when it has one
  else if (S.look === 'monitor') S.h = Math.round(+dv('lift') + S.w * 0.5625 + 2 * +dv('bezel') + 12); // the panel's height from its width (16:9) and bezel, raised on its stand
  else if (S.look === 'shelf') { const wl = dv('mount') === 'wall'; S.w = +dv('bays') * +dv('bayW') + +dv('postT'); S.h = (wl ? 0 : +dv('foot')) + +dv('tiers') * +dv('tierH') + (wl ? 120 : 0); if (wl && S.place !== 'wall') S.place = 'wall'; else if (!wl && S.place === 'wall') S.place = 'floor'; } // bays across, tiers up; on the wall: rails a little past the top shelf, hung at the height set
  else if (S.look === 'paper' && S.source === 'box') { // any paper or card: portrait or landscape (W and H swapped)
    const lo = Math.min(S.w, S.h), hi = Math.max(S.w, S.h); if (dv('orient') === 'h') { S.w = hi; S.h = lo; } else { S.w = lo; S.h = hi; } } // turned on its side, or upright
  else if (S.look === 'tasklamp') { const a = taskLamp(); S.w = Math.round(a.W * 1000); S.d = Math.round(a.D * 1000); S.h = Math.round(a.H * 1000); }
  else if (S.look === 'armlamp') { const a = armLamp(); S.w = Math.round(a.W * 1000); S.d = Math.round(a.D * 1000); S.h = Math.round(a.H * 1000); }
  else if (S.look === 'teddy') { if (S.det && S.det.tsize != null && S.det._ts !== S.det.tsize) { S.det = { ...S.det, _ts: S.det.tsize }; delete S.det.tH; } const t = S.det && S.det.tH != null ? +S.det.tH : +dv('tsize'); S.h = t; S.w = Math.round(0.62 * t); S.d = Math.round(0.55 * t); S.place = t <= 200 ? 'hand' : 'plinth'; } // a keyring size goes in the hand, a big one on the plinth
  else if (S.look === 'cream') { const [w, h] = { 15: [45, 35], 30: [55, 42], 50: [62, 48], 100: [75, 58] }[dv('ml')]; const k = dv('form') === 'cube' ? 0.92 : 1; S.w = S.d = Math.round(w * k); S.h = h; }
}
function detKind() {
  if (S.source !== 'box') return null;
  if (S.shape === 'headphone') return 'headphone';
  if (S.screen && PHONE_CASE_KEYS.has(S.pkey)) return 'phone';
  if (S.shape === 'frame') return 'frame';
  if (S.shape === 'cup' && S.style === 'mug') return 'mug';
  if (S.shape === 'cup' && S.style === 'glass') return 'cupglass';
  if (S.shape === 'ring') return 'ring';
  if (S.shape === 'cup' && S.style === 'latte') return 'latte';
  if (S.shape === 'cap') return 'cap';
  if (S.look === 'bowl' && S.source === 'box') return S.pkey === 'dish' ? 'dish' : 'bowl';
  if (S.look === 'snowman') return `snowman${snowTiers()}`;
  if (S.source === 'box' && (S.look === 'floorlamp' || S.look === 'tablelamp')) return lampForm() === 'sphere' ? 'lampS' : 'lamp';
  if (S.look === 'mushroom' && S.source === 'box') return mushForm() === 'sphere' ? 'mushroomS' : 'mushroom';
  if (S.look === 'kettle' && S.source === 'box') return 'kettle';
  if (S.look === 'teddy') return 'teddy';
  if (S.look === 'elevcall' && S.source === 'box') return 'elevcall';
  if (S.look === 'trophy' && S.source === 'box') return 'trophy';
  if (S.look === 'medal' && S.source === 'box') return 'medal';
  if (S.source === 'box' && NEWK.has(S.look)) return S.look; // batch F: rows of their own
  if ((S.look === 'pendant' || S.look === 'armlamp' || S.look === 'tasklamp') && S.source === 'box') return S.look;
  if (S.look === 'shelf' && S.source === 'box') return 'shelf';
  if (S.look === 'door' && S.source === 'box') return 'door';
  if ((S.look === 'ladder' || S.look === 'crate') && S.source === 'box') return 'ladder';
  if (S.look === 'podium' && S.source === 'box') return 'podium';
  if (S.look === 'dmirror' && S.source === 'box') return 'dmirror';
  if (S.look === 'tv' && S.source === 'box') return 'tv';
  if (S.look === 'paper' && S.source === 'box') return S.pkey === 'photocard' ? 'photocard' : S.pkey === 'card' ? 'card' : 'paper';
  if (S.look === 'mouse' && S.source === 'box') return S.style === 'vertical' ? 'mouseV' : null;
  if (S.look === 'monitor' && S.source === 'box') return S.style === 'curved' ? 'monitorC' : 'monitor';
  if (S.look === 'frame' && S.source === 'box') return 'pframe'; // a picture frame (the shape 'frame', an open box frame, has its own rows)
  if (['kiosk', 'pan', 'pot', 'fridge', 'washer', 'humidifier', 'bin', 'fwaste', 'signstand', 'fmirror', 'tshirt', 'bed', 'aboard', 'banner', 'standac', 'wallac', 'cushion', 'window', 'basin', 'tocup'].includes(S.look) && S.source === 'box') return S.look; // plates and bowls share the lathe, not the choices
  if (['tube', 'pump', 'lipstick', 'cream', 'trap', 'bowl', 'jar', 'trolley', 'stroller'].includes(S.look) && S.source === 'box') return S.look; // book and disc: the plain mockups' material row
  if (isProp()) return ['cube', 'cyl', 'plinthp', 'plate'].includes(S.pkey) ? 'propR' : S.pkey === 'cone' ? 'cone' : S.pkey === 'sphere' ? 'propS' : S.pkey === 'disc' ? 'disc' : S.look === 'book' ? null : 'prop'; // a book: no material to choose
  if (S.look === 'hobo') return 'hobo';
  if (S.shape === 'laptop') return 'laptop';
  if (S.look === 'purifier' || S.look === 'airpurifier') return S.look;
  if (S.shape === 'glasses' || S.shape === 'sunglasses') return S.shape;
  return isFurniture() && DETAIL[furn()] ? furn() : null;
}
/* electronics and appliances: what their body is finished in (the product colour stays) */
const FIN_ROW = { k: 'fin', ko: '재질', en: 'Material', opts: [['solid', '무광', 'Matte'], ['gloss', '유광', 'Gloss'], ['anod', '무광 메탈', 'Anodized'], ['metal', '크롬', 'Chrome'], ['wood', '나무', 'Wood'], ['glass', '유리', 'Glass'], ['leather', '가죽', 'Leather'], ['glaze', '세라믹', 'Ceramic'], ['cloth', '패브릭', 'Fabric'], ['mesh', '메쉬', 'Mesh'], ['img', '내 이미지', 'Your image']], def: 'solid' };
const GLASS_ROWS = [{ ...DR('glOp', '유리 불투명도 (%)', 'Glass opacity (%)', 5, 100, 30), show: () => [dv('mat'), dv('fin')].includes('glass') }, { ...DR('glFrost', '프로스트 (%) · 높이면 아크릴처럼', 'Frost (%) · up for frosted acrylic', 0, 100, 30), show: () => [dv('mat'), dv('fin')].includes('glass') }]; // the glass clearer or more solid, and frosted (milky, soft reflections)
const finM = (m) => { const c = m.clone(); c.userData = { ...c.userData, fin: true }; return c; }; // a part of its own colour that still takes the finish picked (wood, metal …)
const colOn = () => !!S.color || (isElec() && (dv('fin') || 'solid') !== 'solid'); // the product colour (and its finish) on the parts that otherwise keep their own: a colour picked, or a finish other than plain matte
const isElec = () => S.source === 'box' && !['parcel', 'goal', 'signstand', 'tshirt'].includes(S.look) && !(DETAIL[detKind()] || []).some((r) => r.k === 'mat' || r.k === 'fin' || r.ko === '재질'); // every product with no material row of its own: the finish row (matte, gloss, metal, wood, glass) on its product-colour body
const FHEX = new WeakMap(); // the frame's own colour, right under a frame row, while 'custom' is picked there
const FHEX_KEYS = ['fmat', 'fcol', 'stemCol'];
const fhexRow = (fr) => { if (!FHEX.has(fr)) FHEX.set(fr, { k: 'fhex', ko: fr.k === 'stemCol' ? '기둥 색' : '프레임 색', en: fr.k === 'stemCol' ? 'Stem colour' : 'Frame colour', col: true, def: '#2b2b2b', show: () => dv(fr.k) === 'custom' && (!fr.show || fr.show()) }); return FHEX.get(fr); };
const PETV_ROW = { k: 'petv', ko: '누가 써요', en: 'Used by', opts: [['person', '사람', 'Person'], ['dogS', '소형견', 'Small dog'], ['dogM', '중형견', 'Medium dog'], ['cat', '고양이', 'Cat']], def: 'person' }; // a pet product seen with the animal that uses it, and from its eyes
let PET_LOOKS = null;
const petUse = () => { if (!PET_LOOKS) { PET_LOOKS = new Set(); const g = PRESET_GROUPS.find((x) => x[0][1] === 'Pets'); if (g) for (const k of g[1]) { if (/hamster|birdcage|fishtank/.test(k)) continue; const ks = k.startsWith('fam:') ? (FAMILIES[k.slice(4)] ? FAMILIES[k.slice(4)].sizes.map((x) => x[0]) : []) : [k]; ks.forEach((q) => PRESETS[q] && PET_LOOKS.add(PRESETS[q].look || q)); } PET_LOOKS.add('pethouse'); } return S.source === 'box' && PET_LOOKS.has(S.look); };
const petOn = () => petUse() && (S.det && S.det.petv && S.det.petv !== 'person');
const detSpec = () => { let b = DETAIL[detKind()] || []; const i = b.findIndex((x) => FHEX_KEYS.includes(x.k) && x.opts && x.opts.some((o) => o[0] === 'custom')); if (i >= 0) b = [...b.slice(0, i + 1), fhexRow(b[i]), ...b.slice(i + 1)]; const r = isElec() ? [...b, S.source === 'box' && (S.look === 'pot' || S.look === 'pan') ? { ...FIN_ROW, def: 'gloss' } : FIN_ROW, ANOD_ROW] : b; /* a pot or pan: coated gloss unless the material says otherwise */ const g = r.some((x) => x.opts && x.opts.some((o) => o[0] === 'glass') && (x.k === 'mat' || x.k === 'fin')) ? [...r, ...GLASS_ROWS] : r; const hasO = (v) => g.some((x) => x.opts && x.opts.some((o) => o[0] === v) && (x.k === 'mat' || x.k === 'fin')); return [...g, ...(hasO('mesh') ? [MESHD_ROW] : []), ...(hasO('img') ? [MATIMG_ROW] : []), ...(petUse() ? [PETV_ROW] : [])]; };
const MESHD_ROW = { ...DR('meshD', '메쉬 칸 크기 (작을수록 촘촘)', 'Mesh cell size (smaller is finer)', 0.5, 8, 2.4, 0.1), show: () => dv('mat') === 'mesh' || dv('fin') === 'mesh' };
const MATIMG_ROW = { ...DR('imgT', '이미지 한 장 크기', 'Image tile size', 10, 1000, 150, 5), show: () => dv('mat') === 'img' || dv('fin') === 'img' }; // a picture of a material, repeated at this size
const FINISH = { gloss: [0.22, 0], metal: [0.12, 1] };
function finVals() { const f = isElec() ? dv('fin') || 'solid' : 'solid', k = clamp(+(dv('anodR') ?? 60), 0, 100) / 100; return f === 'solid' ? [Math.min(1, 0.4 + 0.8 * k), 0] : f === 'anod' ? [0.22 + 0.7 * k, 0.75 - 0.25 * k] : FINISH[f] || [0.88, 0]; }
function applyGlass() { const G = TOP_MAT.glass, on = [dv('mat'), dv('fin')].includes('glass'), op = on ? clamp(+(dv('glOp') ?? 30), 5, 100) / 100 : 0.4, fr = on ? clamp(+(dv('glFrost') ?? 30), 0, 100) / 100 : 0; // the glass as set: how see-through, how frosted
  G.opacity = op; G.roughness = 0.06 + 0.8 * fr; G.color.set(0xcfe2e4); const pc = S.color ? new THREE.Color(S.color) : mats.foam.color.clone(); if (on) G.color.lerp(pc, 0.85); G.color.lerp(new THREE.Color(0xf4f6f6), fr * 0.5); mats.glass.color.set(0xe8f1f4); if (on) mats.glass.color.lerp(pc, 0.85); /* glass chosen as the material: tinted in the picked colour, the swatch and the render agree */ G.depthWrite = op > 0.97; G.transparent = op < 0.999; G.needsUpdate = true; }
function applyFinish() { /* the body's product-colour material: matte (as matte as set), gloss, matte metal (as the anodized parts) or polished metal, all in the product's colour */
  const f = isElec() ? dv('fin') || 'solid' : 'solid', k = clamp(+(dv('anodR') ?? 60), 0, 100) / 100;
  applyGlass(); const [r, m] = finVals();
  mats.foam.roughness = r; mats.foam.metalness = m; const env = m > 0 ? mats.metal.envMap : null; if (mats.foam.envMap !== env) { mats.foam.envMap = env; mats.foam.envMapIntensity = 0.9; mats.foam.needsUpdate = true; } }
function dv(k) { const sp = detSpec().find((x) => x.k === k); if (!sp) return undefined; const v = S.det && S.det[k] != null ? S.det[k] : sp.def; return typeof v === 'function' ? v() : v; }
let DET_ON = false; // set while the product itself is being built
const q = (k, d) => { if (!DET_ON) return d; const v = dv(k); return v == null ? d : v / 1000; };
const matImgTile = () => { MAT_IMG.u.tile.value = clamp(+(dv('imgT') ?? 150), 10, 1000) / 1000; MESH_U.value = 2.4 / clamp(+(dv('meshD') ?? 2.4), 0.5, 8); };
const topMat = (mat) => (DET_ON && dv('mat') && dv('mat') !== 'solid' ? matOf(dv('mat')) : mat);
const propMat = () => (dv('mat') && dv('mat') !== 'solid' ? matOf(dv('mat')) : mats.foam); // a mockup solid in its chosen material
function cushionOn(group, W, D, h, t) { // a square seat cushion laid on the seat, a tie at the back
  const m = new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 0.95 }), w = Math.min(W * 0.92, 0.44), d = Math.min(D * 0.9, 0.42), g = new RoundedBoxGeometry(w, t, d, 5, Math.min(t * 0.45, 0.02)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), z = p.getZ(i) / (d / 2), y = p.getY(i); if (y > 0) p.setY(i, y * (1 - 0.25 * (x * x + z * z) * 0.5)); } g.computeVertexNormals(); // puffed in the middle
  const c = new THREE.Mesh(g.translate(0, h + t / 2, -D / 2 + (D - d) * 0.1), m); c.castShadow = c.receiveShadow = true; c.userData.own = true; group.add(c);
}
/* a soft pad (seat, backrest, headrest): w wide, h long (local y 0..h), t thick about z = 0, its front +z; the sides brought forward by bend (a wrap), prof(v) pushes it in or out along its length, the ends rounded off */
function softPadGeo(w, h, t, bend = 0, prof = null, N = 30) {
  const M = 56, re = Math.min(0.035, h / 4, w / 4), pos = [], uv = [], idx = [];
  for (let j = 0; j <= N; j++) {
    const v = j / N, y = v * h, e = Math.min(y, h - y), k = e < re ? Math.sqrt(Math.max(0, 1 - (1 - e / re) ** 2)) : 1, a = w - 2 * re + 2 * re * k, b = Math.max(t * k, 1e-4), R = b / 2, L = Math.max(a / 2 - R, 0), dz = prof ? prof(v) : 0;
    for (let i = 0; i < M; i++) {
      const f = i / M; let x, z;
      if (f < 0.3) { x = -L + (2 * L * f) / 0.3; z = R; }
      else if (f < 0.5) { const an = Math.PI / 2 - (Math.PI * (f - 0.3)) / 0.2; x = L + R * Math.cos(an); z = R * Math.sin(an); }
      else if (f < 0.8) { x = L - (2 * L * (f - 0.5)) / 0.3; z = -R; }
      else { const an = -Math.PI / 2 - (Math.PI * (f - 0.8)) / 0.2; x = -L + R * Math.cos(an); z = R * Math.sin(an); }
      pos.push(x, y, z + bend * (2 * x / w) ** 2 + dz); uv.push(f, v);
    }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * M + i, b = j * M + ((i + 1) % M), c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, mid = (Math.round(N / 2) * M + Math.round(0.15 * M)); if (n.getZ(mid) < 0) { for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; } g.setIndex(idx); g.computeVertexNormals(); } // front faces out
  return g;
}
function seatGeo(group, kind, W, D, H, mat, ringY, frame = mats.frame) {
  const M = ['stool', 'pstool', 'chair'].includes(kind) ? topMat(mat) : mat; // the chosen material is the whole chair or stool, not just its seat
  const K = kit(group, M), X = kit(group, frameMat(frame)), S2 = kit(group, topMat(mat)), F = kit(group, frameMat(M)), cz = -D / 2; // F: legs and rails, in the frame's own material if chosen
  if (kind === 'bike') { bikeGeo(group, W, D, H, M); return; }
  if (kind === 'toilet') { toiletGeo(group, W, D, H, M); return; }
  if (kind === 'bench') { benchGeo(group, W, D, H, M); return; }
  if (kind === 'pbench') { pBenchGeo(group, W, D, H, M); return; }
  if (kind === 'carseat') { carseatGeo(group, W, D, H, M); return; }
  if (kind === 'lounge') { loungeGeo(group, W, D, H, M); return; }
  if (kind === 'stool') {
    const R = W / 2, ring = stoolRing(H, W, ringY ?? (DET_ON && furn() === 'stool' ? clamp(+dv('ringH') / 1000, 0.05, H - 0.06) : undefined)), st = q('seatT', 0.05), lr = q('legT', 0.026) / 2;
    S2.cyl(R, R * 0.96, st, 0, H - st / 2, cz, 40);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
      F.rod(new V3(c * R * 0.6, H - st, cz + s * R * 0.6), new V3(c * R * 0.95, 0, cz + s * R * 0.95), lr);
    }
    F.mesh(new THREE.TorusGeometry(ring.r, 0.009, 10, 48), 0, ring.y, cz).rotation.x = Math.PI / 2; // footrest ring
    return;
  }
  if (kind === 'office') {
    const wr = q('wheel', 0.05) / 2, lift = wr * 2 - 0.05; // bigger casters raise the base, not the seat
    const seatC = q('seatC', 0.015), seatF = q('seatF', 0.02);
    K.mesh(softPadGeo(W, D, 0.075, seatC, (v) => -seatF * Math.max(0, 1 - v / 0.2) ** 2 + 0.006 * Math.sin(Math.PI * v)), 0, H - 0.0375 - seatC * 0.5, 0).rotation.x = -Math.PI / 2; // the seat: its sides rising a little, its front edge rolling down (a waterfall) off the backs of the knees
    X.box(W * 0.62, 0.03, D * 0.62, 0, H - 0.09, cz); // the tilt mechanism under it
    X.rod(new V3(W * 0.2, H - 0.095, cz + 0.06), new V3(W * 0.36, H - 0.11, cz + 0.1), 0.006); X.cyl(0.011, 0.011, 0.03, W * 0.36 + 0.012, H - 0.11, cz + 0.1, 12).rotation.z = Math.PI / 2; // the height lever
    const gTop = H - 0.105, gBot = 0.125 + lift, gMid = gBot + Math.min(0.12, Math.max(0.03, (gTop - gBot) * 0.45));
    if (DET_ON && dv('gas') === 'cover') { X.cyl(0.036, 0.038, gMid - gBot + 0.02, 0, (gMid + gBot + 0.02) / 2, cz, 24); X.cyl(0.031, 0.031, Math.max(0.02, gTop - gMid), 0, (gTop + gMid) / 2, cz, 24); } // a telescopic shroud over the gas spring
    else { X.cyl(0.029, 0.029, gMid - gBot, 0, (gMid + gBot) / 2, cz, 24); X.cyl(0.031, 0.031, 0.012, 0, gMid, cz, 24); kit(group, frameMatOf('chrome')).cyl(0.0205, 0.0205, Math.max(0.02, gTop - gMid), 0, (gTop + gMid) / 2, cz, 24); } // the gas spring: its black body in the base, the chrome piston rising to the seat
    X.cyl(0.045, 0.05, 0.05, 0, 0.1 + lift, cz, 20);
    for (let i = 0; i < 5; i++) { // five-star base on casters
      const a = (i * 2 * Math.PI) / 5, e = new V3(0.3 * Math.sin(a), 0.06 + lift, cz + 0.3 * Math.cos(a));
      X.rod(new V3(0, 0.095 + lift, cz), e, 0.017);
      K.cyl(wr, wr, 0.028, e.x, wr + 0.003, e.z, 20).rotation.z = Math.PI / 2;
    }
    if (DET_ON && dv('ofoot') === 'ring') { // a child's footrest: a flat C-shaped ring round the front of the gas column, on two arms from a collar
      const fy = clamp(q('ofootH', 0.18), gBot + 0.03, gTop - 0.05), t = 0.022, r0 = OFOOT.r0, r1 = OFOOT.r1, a0 = -Math.PI / 2 - deg(75), a1 = -Math.PI / 2 + deg(75), sh = new THREE.Shape();
      sh.absarc(0, 0, r1, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true);
      const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 3, curveSegments: 40 });
      X.mesh(g, 0, fy - t - 0.004, cz).rotation.x = -Math.PI / 2; // the shape's -y comes round to the front (+z)
      for (const sx of [-1, 1]) { const a = deg(50) * sx; X.rod(new V3(0.035 * Math.sin(a), fy - 0.016, cz + 0.035 * Math.cos(a)), new V3((r0 + 0.01) * Math.sin(a), fy - 0.016, cz + (r0 + 0.01) * Math.cos(a)), 0.011); }
      X.cyl(0.04, 0.04, 0.035, 0, fy - 0.016, cz, 24); // the collar clamped on the column
    }
    const bh = q('backH', 0.5), bw = q('backW', W * 0.9), bt = deg(DET_ON ? dv('backT') : 10), by = H + 0.11 + (bh / 2) * Math.cos(bt);
    const bc = q('backC', 0.035), bz = -D - 0.035, b0 = H + 0.11, up = new V3(0, Math.cos(bt), -Math.sin(bt)), fw = new V3(0, Math.sin(bt), Math.cos(bt)), at = (s, f = 0) => new V3(0, b0, bz).addScaledVector(up, s).addScaledVector(fw, f);
    let spineTop = null; const BP = new THREE.Group(), BI = new THREE.Group(), pz = S.A && S.A.chair === 'product' && furn() === 'office' ? S.A.hipZ / S.scale : -D + 0.13, py = H + 0.09; BP.position.set(0, py, pz); BI.position.set(0, -py, -pz); BP.add(BI); group.add(BP); // the backrest (and headrest) tips back about the sitter's hips, so the back stays on it as they lean
    { const K = kit(BI, M), X = kit(BI, frameMat(frame));
    const bk = (s) => -0.03 + 0.012 * Math.sin(Math.PI * s / bh) - 0.01 * s / bh, sr = 0.016; // the backrest's rear face (from its middle), along it
    const s2 = 0.05, s3 = Math.min(bh * 0.55, 0.28), P2 = at(s2, bk(s2) - sr * 0.7), P3 = at(s3, bk(s3) - sr * 0.7), P1 = new V3(0, H - 0.075, Math.min(P2.z + 0.06, -D + 0.02)); // the spine: from under the seat's back edge, up the back of the backrest
    X.rod(P1, P2, sr); X.rod(P2, P3, sr); for (const p of [P1, P2]) X.mesh(new THREE.SphereGeometry(sr, 16, 12), p.x, p.y, p.z);
    { const c = at((s2 + s3) / 2, bk((s2 + s3) / 2) - 0.006), m = X.box(0.075, s3 - s2 + 0.05, 0.012, c.x, c.y, c.z, 0, 0.004); m.rotation.x = -bt; } // the bracket plate bolted to the back of the backrest
    spineTop = P1;
    { const m = K.mesh(softPadGeo(bw, bh, 0.06, bc, (v) => 0.012 * Math.sin(Math.PI * v) - 0.01 * v), 0, b0, bz); m.rotation.x = -bt; } // backrest leaning back, its sides wrapping forward
    if (!DET_ON || dv('lumb') !== 'off') { // a lumbar pad at the small of the back
      const ls = clamp(q('lumbH', 0.2) - 0.11, 0.05, bh - 0.06) / Math.cos(bt), ld = q('lumbD', 0.022), lw = bw * 0.72, c = at(ls - 0.04, 0.03 + ld - 0.0125 + bc * 0.04);
      const m = X.mesh(softPadGeo(lw, 0.08, 0.025, bc * 0.72 * 0.72), c.x, c.y, c.z); m.rotation.x = -bt;
      for (const sx of [-1, 1]) { const k = at(ls, 0.03 + bc * 0.64).add(new V3(sx * lw * 0.5, 0, 0)); X.cyl(0.012, 0.012, 0.016, k.x, k.y, k.z, 14).rotation.z = Math.PI / 2; } // its knobs at the sides
    }
    if (DET_ON && dv('head') === 'on') { // a headrest on a stem above the backrest
      const hs = Math.max(bh + 0.1, (q('headH', 0.72) - 0.11) / Math.cos(bt)), hw2 = Math.min(bw * 0.62, 0.3), ht = 0.06 * Math.sin(bt * 0.5), c = at(hs - 0.075, 0.02);
      for (const sx of [-1, 1]) X.rod(at(bh - 0.1, -0.008).add(new V3(sx * 0.05, 0, 0)), at(hs - 0.035, 0.02).add(new V3(sx * 0.05, 0, ht)), 0.008); // the stems: from inside the backrest's top up into the headrest
      const m = K.mesh(softPadGeo(hw2, 0.15, 0.05, 0.03), c.x, c.y, c.z + ht); m.rotation.x = -bt * 0.5;
    }
    }
    const P0 = new V3(0, H - 0.09, cz - D * 0.25), low = X.rod(P0, spineTop, 0.018); // the spine's lower arm, from inside the tilt mechanism to the knuckle under the seat's back edge (it follows the backrest as it tips)
    const lowSet = () => { BP.updateMatrix(); const e = spineTop.clone().applyMatrix4(BI.matrix).applyMatrix4(BP.matrix); seg(low, P0, e, 0.018); };
    if (group === holder) holder.userData.tick = () => { const k = S.mode === 'use' && officeLean() ? effReach() : 0, r = -deg(+dv('lean') || 0) * k; if (BP.rotation.x !== r) { BP.rotation.x = r; lowSet(); } }; // tips back with the sitter on Play
    if (!DET_ON || dv('arm')) {
      const ah = q('armH', 0.235), ax = (q('armGap', W - 0.015) + 0.075) / 2, al = q('armL', 0.25);
      for (const sx of [-1, 1]) {
        X.rod(new V3(sx * W * 0.28, H - 0.09, cz - 0.02), new V3(sx * ax, H - 0.09, cz - 0.02), 0.012);
        X.rod(new V3(sx * ax, H - 0.09, cz - 0.02), new V3(sx * ax, H + ah - 0.026, cz - 0.02), 0.013);
        K.box(0.075, 0.028, al, sx * ax, H + ah - 0.014, cz + 0.01, 0, 0.012); // armrest, its top armH above the seat
      }
      if (group === holder) group.userData.armrests = { ax, y: H + ah, z: cz + 0.01, len: al }; // where a sitter's forearms can lie
    }
    return;
  }
  if (kind === 'pstool') { // plain stool: round seat on four legs with a low ring, no backrest; or a solid drum, or a cube
    const form = DET_ON ? dv('form') : 'legs';
    if (form === 'cyl') { S2.cyl(W / 2, W / 2, H, 0, H / 2, cz, 56); return; }
    if (form === 'cube') { S2.box(W, H, D, 0, H / 2, cz, 0, Math.min(0.012, W / 10)); return; }
    if (form === 'frame') { // square tube: four legs, a ring of rails top and bottom, a seat board on top
      const b = Math.max(0.014, q('legT', 0.028) * 0.8), st = q('seatT', 0.04), hy = H - st;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.box(b, hy, b, sx * (W / 2 - b / 2), hy / 2, cz + sz * (D / 2 - b / 2));
      for (const y of [Math.min(0.12, hy * 0.3), hy - b / 2]) { for (const sz of [-1, 1]) F.box(W - 2 * b, b, b, 0, y, cz + sz * (D / 2 - b / 2)); for (const sx of [-1, 1]) F.box(b, b, D - 2 * b, sx * (W / 2 - b / 2), y, cz); }
      S2.box(W, st, D, 0, H - st / 2, cz, 0, Math.min(0.004, st / 3)); return;
    }
    const R = W / 2, st = q('seatT', 0.04), ry = Math.min(0.2, H * 0.4), rr = R * 0.85 + (R * 0.62 - R * 0.85) * (ry / Math.max(H - st, 0.1)) + 0.01;
    S2.cyl(R, R * 0.97, st, 0, H - st / 2, cz, 40);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); F.rod(new V3(c * R * 0.62, H - st, cz + s * R * 0.62), new V3(c * R * 0.85, 0, cz + s * R * 0.85), q('legT', 0.028) / 2); }
    F.mesh(new THREE.TorusGeometry(rr, 0.008, 8, 40), 0, ry, cz).rotation.x = Math.PI / 2;
    return;
  }
  if (kind === 'beanbag') { // a soft sack that gives way: you sink to H in the dent, the back rises tall behind you
    const top = Math.max(H + 0.55, 0.72), lip = H + 0.12, hEq = Math.min(0.2, 0.45 * lip), g = new THREE.SphereGeometry(1, 64, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const back = smooth01((0.15 - z) / 1.1), base = lip + (top - lip) * back * back;
      const ht = base - (lip - H) * Math.exp(-((x / 0.5) ** 2)) * Math.exp(-(((z - 0.15) / 0.42) ** 2));
      const Y = y >= 0 ? hEq + (ht - hEq) * Math.sqrt(y) : hEq * Math.pow(1 + y, 0.6);
      p.setXYZ(i, x * (W / 2) * (1 + 0.06 * (1 - Math.max(y, 0))), Y, z * (D / 2) - D / 2);
    }
    g.computeVertexNormals();
    K.mesh(g, 0, 0, 0);
    return;
  }
  if (kind === 'sofa' || kind === 'armchair') { // sofa: a cushion per seat (up to four); armchair: one
    const armW = Math.min(0.16, W * 0.18), bk = 0.2, legH = 0.06, sw = W - 2 * armW, n = clamp(Math.round(sw / 0.62), 1, 4), cw = sw / n, sbh = q('backH', 0.42);
    K.box(W, H - 0.12 - legH, D + bk, 0, legH + (H - 0.12 - legH) / 2, -(D + bk) / 2, 0, 0.02);
    const rcl = DET_ON && dv('srecl') === 'on', bt = rcl ? deg(-SOFA_REC) : deg(-12), dkM = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.6 });
    for (let i = 0; i < n; i++) {
      const x = -sw / 2 + cw * (i + 0.5);
      K.box(cw - 0.006, 0.12, D, x, H - 0.06, cz, 0, 0.04); // seat cushion
      if (rcl) { const bh2 = sbh + 0.1, py = H - 0.02, pz = -D - 0.02; K.box(cw - 0.006, bh2, 0.17, x, py + Math.cos(bt) * bh2 / 2, pz - 0.04 + Math.sin(bt) * bh2 / 2, bt, 0.05); // the back laid back from its foot, taller (a head cushion at its top)
        const fl = SOFA_FOOT.l, fy = H - SOFA_FOOT.drop; K.box(cw - 0.03, 0.07, fl, x, fy - 0.035, 0.012 + fl / 2, deg(-3), 0.03); // the footrest raised out of the seat's front
        { const DK = kit(group, dkM); for (const sx of [-1, 1]) { const xx = x + sx * (cw / 2 - 0.06); DK.rod(new V3(xx, H - 0.2, -0.02), new V3(xx, fy - 0.068, 0.012 + fl * 0.55), 0.007); DK.rod(new V3(xx, H - 0.13, -0.02), new V3(xx, fy - 0.068, 0.012 + fl * 0.18), 0.007); } } } // its scissor links
      else K.box(cw - 0.006, sbh + 0.02, 0.17, x, H - 0.02 + (sbh + 0.02) / 2, -D - 0.06, bt, 0.05); // back cushion, its top the back's height over the seat
    }
    { const md = DET_ON ? dv('smod') : 'none'; // a module put in front, to try a layout: a chaise from one end, an ottoman, or a single seat across the room
      if (md === 'chaiseR' || md === 'chaiseL') { const sx = md === 'chaiseR' ? 1 : -1, cl = 0.85, cwc = Math.min(cw, W / 2 - armW - 0.24), x0 = sx * (W / 2 - armW - cwc / 2); // never in front of the middle, where the sitter's legs are // over the end seat, out toward you
        K.box(cwc + armW, H - 0.12 - legH, cl, sx * (W / 2 - (cwc + armW) / 2), legH + (H - 0.12 - legH) / 2, cl / 2 + 0.005, 0, 0.02); K.box(cwc - 0.006, 0.12, cl - 0.01, x0, H - 0.06, cl / 2 + 0.005, 0, 0.04);
        K.box(armW, 0.6 - legH, cl, sx * (W / 2 - armW / 2), legH + (0.6 - legH) / 2, cl / 2 + 0.005, 0, 0.05); for (const z of [cl - 0.05]) for (const x of [sx * (W / 2 - 0.06), sx * (W / 2 - cwc - armW + 0.06)]) F.cyl(0.02, 0.016, legH, x, legH / 2, z, 12); }
      if (md === 'ottoman') { const ow = Math.min(0.9, sw * 0.6), od = 0.55, oz = 0.62 + od / 2; K.box(ow, H - legH - 0.02, od, 0, legH + (H - legH - 0.02) / 2, oz, 0, 0.04); for (const a of [-1, 1]) for (const b of [-1, 1]) F.cyl(0.02, 0.016, legH, a * (ow / 2 - 0.05), legH / 2, oz + b * (od / 2 - 0.05), 12); }
      if (md === 'facing') { const aw = 0.85, gap = 1.3, z0 = gap + D + bk; const g2 = new THREE.Group(); g2.position.set(0, 0, z0); g2.rotation.y = Math.PI; group.add(g2); const K2 = kit(g2, M);
        K2.box(aw, H - 0.12 - legH, D + bk, 0, legH + (H - 0.12 - legH) / 2, -(D + bk) / 2, 0, 0.02); K2.box(aw - 2 * armW, 0.12, D, 0, H - 0.06, -D / 2, 0, 0.04); K2.box(aw - 2 * armW, sbh + 0.02, 0.17, 0, H - 0.02 + (sbh + 0.02) / 2, -D - 0.06, deg(-12), 0.05);
        for (const sx of [-1, 1]) K2.box(armW, 0.6 - legH, D + bk, sx * (aw / 2 - armW / 2), legH + (0.6 - legH) / 2, -(D + bk) / 2, 0, 0.05); K2.box(aw, sbh + 0.1, 0.12, 0, H - 0.12 + (sbh + 0.1) / 2, -D - bk + 0.06, 0, 0.03); } }
    for (const sx of [-1, 1]) {
      K.box(armW, 0.6 - legH, D + bk, sx * (W / 2 - armW / 2), legH + (0.6 - legH) / 2, -(D + bk) / 2, 0, 0.05);
      for (const sz of [0, 1]) F.cyl(0.02, 0.016, legH, sx * (W / 2 - 0.06), legH / 2, -0.06 - sz * (D + bk - 0.12), 12);
    }
    { const fh = sbh + 0.1, a = rcl ? bt : 0; K.box(W - (rcl ? 2 * armW + 0.004 : 0), fh, 0.12, 0, H - 0.12 + Math.cos(a) * fh / 2, -D - bk + 0.06 + Math.sin(a) * fh / 2, a, 0.03); } // the back frame: laid back with the cushions when reclined (between the arms)
    return;
  }
  const t = q('seatT', 0.03), lg = q('legT', 0.032), ins = Math.max(0.03, lg / 2 + 0.012), bh = q('backH', 0.4); // plain chair
  const cform = DET_ON ? dv('form') : 'legs';
  if (cform === 'solid') { const bt = Math.max(0.04, t * 1.5); S2.box(W, H, D, 0, H / 2, cz, 0, 0.008); K.box(W, bh, bt, 0, H + bh / 2, -D + bt / 2, 0, 0.008); return; } // a block to sit on and a panel to lean on
  if (cform === 'frame') { // square tube outlines: legs, the seat's rim, the back's uprights and rails, a thin seat board
    const b = Math.max(0.014, lg * 0.6), hy = H - t;
    for (const sx of [-1, 1]) { for (const sz of [0, 1]) F.box(b, hy, b, sx * (W / 2 - b / 2), hy / 2, -b / 2 - sz * (D - b)); F.box(b, bh, b, sx * (W / 2 - b / 2), H + bh / 2, -D + b / 2); F.box(b, b, D - 2 * b, sx * (W / 2 - b / 2), hy - b / 2, cz); }
    for (const z of [-b / 2, -D + b / 2]) F.box(W - 2 * b, b, b, 0, hy - b / 2, z);
    for (const y of [H + bh - b / 2, H + bh * 0.45]) F.box(W - 2 * b, b, b, 0, y, -D + b / 2);
    S2.box(W + 0.006, t, D + 0.006, 0, H - t / 2, cz, 0, Math.min(0.008, t / 3)); return; // the seat over the whole frame, a little proud of its edges
  }
  S2.box(W, t, D, 0, H - t / 2, cz, 0, Math.min(0.008, t / 3));
  for (const sx of [-1, 1]) {
    for (const sz of [0, 1]) F.box(lg, H - t, lg, sx * (W / 2 - ins), (H - t) / 2, -ins - sz * (D - 2 * ins));
    F.box(lg, bh, lg, sx * (W / 2 - ins), H + bh / 2, -D + ins); // the back posts end level with the backrest's top
  }
  K.box(W, Math.min(0.2, bh * 0.5), 0.022, 0, H + bh - Math.min(0.1, bh * 0.25), -D + 0.012, deg(-6));
}
/* tables: H is the top (the counter for a sink, the lowered top for a lift-up table) */
const SOFA_REC = 32, SOFA_FOOT = { l: 0.54, drop: 0.035 }; // a reclining sofa: the back's lean (°), the footrest's length and how far its top sits under the seat's
const SINK = (W, D) => { if (S.look === 'basin') { const bw = Math.min(0.46, W - 0.12), bd = Math.min(0.32, D - 0.14); return { bw, bd, fr: 0.06, depth: 0.15, bz: -(0.06 + bd / 2) }; } const bw = Math.min(0.76, W - 0.2), bd = Math.min(0.44, D - 0.15); return { bw, bd, fr: 0.07, depth: 0.2, bz: -(0.07 + bd / 2) }; };
function tableGeo(group, style, W, D, H, mat, keys = true, mouseX = 0.3) { // keys: the desk's keyboard and mouse; 'mouse': the mouse alone (a keyboard being checked is on the desk)
  const K = kit(group, topMat(mat)), X = kit(group, mats.frame), T = kit(group, mats.tire); // the chosen material is the whole table
  const TP = kit(group, topMat(mat)), LG = kit(group, frameMat(topMat(mat))), LX = kit(group, frameMat(mats.frame)); // the legs (LX: the standing desk's metal frame) in the frame's own material if chosen
  if (style === 'desk' || style === 'standing') {
    const t = q('topT', 0.025), pt = q('legT', 0.022), cw = q('legT', 0.07);
    TP.box(W, t, D, 0, H - t / 2, -D / 2, 0, Math.min(0.004, t / 3));
    if (style === 'standing') { // electric sit-stand frame: a three-stage column each side on a tapered foot, a motor head and a side rail under the top, a crossbar between, a keypad and a cable tray
      const fl = Math.min(D - 0.05, 0.72), fh = 0.038, fwd = 0.07, y0 = fh, yt = H - t - 0.028, L = Math.max(0.12, yt - y0), dark = new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.55 }), DK = kit(group, dark);
      const fs = new THREE.Shape(); fs.moveTo(-fl / 2, 0); fs.lineTo(fl / 2, 0); fs.lineTo(fl / 2, fh * 0.5); fs.quadraticCurveTo(fl * 0.3, fh, 0.06, fh); fs.lineTo(-0.06, fh); fs.quadraticCurveTo(-fl * 0.3, fh, -fl / 2, fh * 0.5); fs.closePath(); // the foot's side: tall at the column, tapering to its ends
      const cs = [[cw, cw * 0.72], [cw - 0.007, cw * 0.72 - 0.007], [cw - 0.014, cw * 0.72 - 0.014]], st = [[0, 0.44], [0.4, 0.76], [0.72, 1]]; // the three stages, widest at the bottom; where each runs (as a share of the column)
      for (const sx of [-1, 1]) {
        const x = sx * (W / 2 - 0.13);
        LX.mesh(new THREE.ExtrudeGeometry(fs, { depth: fwd - 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3, curveSegments: 10 }).rotateY(-Math.PI / 2).translate(x + (fwd - 0.01) / 2, 0.008, -D / 2), 0, 0, 0); // the foot
        for (const z of [-D / 2 + fl / 2 - 0.035, -D / 2 - fl / 2 + 0.035]) DK.cyl(0.014, 0.012, 0.01, x, 0.004, z, 16); // its levelling glides
        for (let i = 0; i < 3; i++) { const [a, b] = st[i], ya = y0 + L * a, yb = i === 2 ? yt : y0 + L * b, [cx, cz2] = cs[i]; LX.box(cx, yb - ya, cz2, x, (ya + yb) / 2, -D / 2, 0, 0.004); if (i < 2) DK.box(cx + 0.003, 0.008, cz2 + 0.003, x, yb - 0.004, -D / 2, 0, 0.002); } // the stages, a dark collar where each one slides out of the one below
        LX.box(cw + 0.012, 0.03, cw * 0.72 + 0.03, x, yt + 0.003, -D / 2, 0, 0.005); // the motor head on top
        LX.box(0.055, 0.025, D - 0.1, x, H - t - 0.0125, -D / 2, 0, 0.003); // the side rail screwed under the top
      }
      LX.box(W - 0.26 - cw, 0.045, 0.028, 0, H - t - 0.05, -D / 2, 0, 0.004); // the crossbar between the columns
      const kx = W / 2 - 0.3, ky = H - t - 0.016; DK.box(0.14, 0.028, 0.055, kx, ky, -0.035, 0, 0.006); // the keypad under the front edge
      for (const [bx, by] of [[0.038, 0.006], [0.038, -0.006]]) DK.mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 16).rotateX(Math.PI / 2), kx + bx, ky + by, -0.0055).material = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 0.4 }); // up and down
      for (let i = 0; i < 3; i++) DK.mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 14).rotateX(Math.PI / 2), kx + 0.012 + i * 0.011, ky - 0.008, -0.006).material = new THREE.MeshStandardMaterial({ color: 0x45484e, roughness: 0.4 }); // memory presets
      { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 48; const c = cv.getContext('2d'); c.fillStyle = '#0b0d0e'; c.fillRect(0, 0, 128, 48); c.fillStyle = '#5ee0ff'; c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((H * 100).toFixed(1), 64, 26);
        const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.017), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); sc.position.set(kx - 0.03, ky, -0.0074); sc.userData.own = true; group.add(sc); } // its display: the height in cm
      const tw = Math.min(W * 0.55, 0.8), ty = H - t - 0.1, tz = -D + 0.13; // the cable tray hung under the back
      DK.box(tw, 0.004, 0.11, 0, ty, tz); DK.box(tw, 0.06, 0.004, 0, ty + 0.03, tz - 0.055); DK.box(tw, 0.045, 0.004, 0, ty + 0.0225, tz + 0.055); for (const ex of [-1, 1]) { DK.box(0.004, 0.06, 0.11, ex * tw / 2, ty + 0.03, tz); DK.box(0.03, H - t - ty - 0.06, 0.004, ex * (tw / 2 - 0.05), (H - t + ty + 0.06) / 2, tz - 0.053); }
    } else {
      for (const sx of [-1, 1]) LG.box(pt, H - t, D - 0.04, sx * (W / 2 - 0.03), (H - t) / 2, -D / 2);
      LG.box(W - 0.06 - 2 * pt, 0.3, 0.016, 0, H - t - 0.15, -D + 0.07); // modesty panel, up to the top
    }
    const zm = -Math.max(0.26, D - 0.15); // 24-inch monitor and keyboard give the desk its scale
    if (keys !== 'nomon' && !((S.deskNoMon || (S.source === 'box' && S.look === 'kiosk')) && S.place === 'desk' && !isFurniture())) { // a monitor being checked stands in its place (or hidden with the support button)
      X.box(0.22, 0.012, 0.17, 0, H + 0.006, zm - 0.02, 0, 0.004);
      X.box(0.045, 0.2, 0.022, 0, H + 0.11, zm - 0.025); // the neck, against the panel's back
      X.box(0.54, 0.32, 0.028, 0, H + 0.26, zm, 0, 0.006);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.296), screenMat);
      scr.position.set(0, H + 0.262, zm + 0.0145); scr.userData.own = true; group.add(scr);
    }
    group.userData.monitor = new V3(0, H + 0.262, zm);
    if (!keys) return; // a laptop takes the keyboard's place
    if (keys !== 'mouse') X.box(0.44, 0.022, 0.135, -0.02, H + 0.011, -0.14, 0, 0.006);
    if (keys !== 'keys') X.mesh(new THREE.SphereGeometry(1, 16, 10), mouseX, H + 0.012, -0.15).scale.set(0.032, 0.018, 0.056); // a mouse being checked stands in its place
    return;
  }
  if (style === 'dining' && S.pkey === 'sushi') { // a conveyor-belt sushi counter: an eating ledge in front, a raised stadium-shaped belt behind it, plates that travel round on Play
    const own = meshIn(group), t = q('topT', 0.03), cz = -D / 2, za = -0.36, zb = Math.min(-0.5, -D + 0.25), rr = (za - zb) / 2, zc = (za + zb) / 2, L = Math.max(0.2, W - 0.3 - 2 * rr), bw = 0.15, by = H + 0.06;
    TP.box(W, t, D, 0, H - t / 2, cz, 0, 0.004); kit(group, mats.foam).box(W, H - t, D - 0.42, 0, (H - t) / 2, cz - 0.21, 0, 0.004); // the top, the cabinet under its back (knee room in front)
    const steel = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.3, metalness: 0.7 }), belt = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.7 });
    const loop = (r0, r1) => { const sh = new THREE.Shape(); sh.moveTo(-L / 2, -r1); sh.lineTo(L / 2, -r1); sh.absarc(L / 2, 0, r1, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(-L / 2, r1); sh.absarc(-L / 2, 0, r1, Math.PI / 2, Math.PI * 1.5, false);
      if (r0 > 0) { const h = new THREE.Path(); h.moveTo(-L / 2, -r0); h.absarc(-L / 2, 0, r0, Math.PI * 1.5, Math.PI / 2, true); h.lineTo(L / 2, r0); h.absarc(L / 2, 0, r0, Math.PI / 2, -Math.PI / 2, true); h.lineTo(-L / 2, -r0); sh.holes.push(h); } return sh; };
    own(new THREE.ExtrudeGeometry(loop(rr - bw / 2 - 0.02, rr + bw / 2 + 0.02), { depth: by - H - 0.005, bevelEnabled: false, curveSegments: 24 }).rotateX(Math.PI / 2).translate(0, by - 0.005, zc), steel); // the belt's steel housing
    own(new THREE.ExtrudeGeometry(loop(rr - bw / 2, rr + bw / 2), { depth: 0.004, bevelEnabled: false, curveSegments: 24 }).rotateX(Math.PI / 2).translate(0, by, zc), belt); // the belt
    own(new THREE.ExtrudeGeometry(loop(0, Math.max(0.01, rr - bw / 2 - 0.02)), { depth: 0.02, bevelEnabled: false, curveSegments: 24 }).rotateX(Math.PI / 2).translate(0, by + 0.015, zc), steel); // the middle rail
    const per = 2 * L + 2 * Math.PI * rr, at = (u) => { u = ((u % per) + per) % per; if (u < L) return [L / 2 - u, za]; u -= L; if (u < Math.PI * rr) { const a = u / rr; return [-L / 2 - Math.sin(a) * rr, zc + Math.cos(a) * rr]; } u -= Math.PI * rr; if (u < L) return [-L / 2 + u, zb]; u -= L; const a = u / rr; return [L / 2 + Math.sin(a) * rr, zc - Math.cos(a) * rr]; };
    const cols = [0xf4f1ea, 0xd94b3d, 0x2f6fb5, 0xe2b13c, 0x3a3a3a], plates = [], n = Math.max(6, Math.floor(per / 0.24));
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); group.add(g); const o = meshIn(g); o(new THREE.CylinderGeometry(0.075, 0.06, 0.012, 28).translate(0, 0.006, 0), new THREE.MeshStandardMaterial({ color: cols[i % 5], roughness: 0.35 }));
      for (const dx of [-0.02, 0.02]) { o(new RoundedBoxGeometry(0.03, 0.02, 0.055, 2, 0.008).translate(dx, 0.022, 0), new THREE.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 0.9 })); o(new RoundedBoxGeometry(0.032, 0.008, 0.058, 2, 0.003).translate(dx, 0.035, 0), new THREE.MeshStandardMaterial({ color: [0xf07a4f, 0xd8434a, 0xf3d7a0][i % 3], roughness: 0.5 })); }
      plates.push(g); }
    const set = (e) => plates.forEach((g, i) => { const [x, z] = at(i * per / n + e * per); g.position.set(x, by + 0.002, z); });
    set(0); group.userData.canopy = { dur: 8, set };
    if (!S.dinLvl) kit(group, mats.cup).cyl(0.1, 0.09, 0.012, 0, H + 0.006, -0.15, 40); // the diner's own plate on the ledge
    return;
  }
  if (style === 'dining' && /^banquet/.test(S.pkey || '')) { // a round banquet table: a pedestal, a round top, a glass lazy susan in the middle that turns on Play
    const own = meshIn(group), t = q('topT', 0.03), R = Math.min(W, D) / 2, cz = -D / 2, rs = R * 0.55;
    own(new THREE.CylinderGeometry(R, R, t, 72).translate(0, H - t / 2, cz), topMat(mat));
    LG.cyl(0.05, 0.05, H - t - 0.03, 0, (H - t) / 2 + 0.015, cz, 24); LG.cyl(R * 0.32, R * 0.36, 0.03, 0, 0.015, cz, 48); LG.cyl(R * 0.2, R * 0.2, 0.02, 0, H - t - 0.01, cz, 40); // pedestal, foot, head
    const ls = new THREE.Group(); ls.position.set(0, H, cz); group.add(ls);
    own(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 32).translate(0, H + 0.006, cz), darkM()); // the bearing
    meshIn(ls)(new THREE.CylinderGeometry(rs, rs, 0.01, 72).translate(0, 0.017, 0), mats.glass);
    const dish = new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.3 });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, rr = rs * 0.62; meshIn(ls)(new THREE.CylinderGeometry(0.11, 0.08, 0.035, 32).translate(Math.sin(a) * rr, 0.04, Math.cos(a) * rr), dish); }
    meshIn(ls)(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 20).translate(0, 0.052, 0), dish); // a teapot-ish centre piece
    group.userData.canopy = { dur: 4, set: (e) => { ls.rotation.y = e * Math.PI * 2; } };
    if (!S.dinLvl) kit(group, mats.cup).cyl(0.13, 0.115, 0.014, 0, H + 0.007, -0.2, 40);
    return;
  }
  if (style === 'dining') {
    const t = q('topT', 0.03), lg = q('legT', 0.055), ins = 0.05, ap = 0.08, lx = W / 2 - ins - lg / 2, z0 = -(ins + lg / 2), z1 = -D + ins + lg / 2;
    TP.box(W, t, D, 0, H - t / 2, -D / 2, 0, Math.min(0.006, t / 3));
    for (const sx of [-1, 1]) for (const z of [z0, z1]) LG.box(lg, H - t, lg, sx * lx, (H - t) / 2, z);
    for (const z of [z0, z1]) LG.box(2 * lx, ap, 0.02, 0, H - t - ap / 2, z);
    for (const sx of [-1, 1]) LG.box(0.02, ap, z0 - z1, sx * lx, H - t - ap / 2, (z0 + z1) / 2);
    if (!S.dinLvl) kit(group, mats.cup).cyl(0.13, 0.115, 0.014, 0, H + 0.007, -0.2, 40); // a dinner plate at the person's place (gone once the support is pressed)
    return;
  }
  if (style === 'bar') {
    const t = q('topT', 0.035), ix = W / 2 - 0.07, z0 = -0.07, z1 = -D + 0.07;
    TP.box(W, t, D, 0, H - t / 2, -D / 2, 0, Math.min(0.006, t / 3));
    for (const sx of [-1, 1]) for (const z of [z0, z1]) LG.rod(new V3(sx * ix, 0, z), new V3(sx * ix, H - t, z), q('legT', 0.044) / 2);
    for (const z of [z0, z1]) LG.rod(new V3(-ix, 0.3, z), new V3(ix, 0.3, z), 0.014); // foot bars
    for (const sx of [-1, 1]) LG.rod(new V3(sx * ix, 0.3, z0), new V3(sx * ix, 0.3, z1), 0.014);
    return;
  }
  if (style === 'coffee') {
    const t = q('topT', 0.03), legH = 0.05, ft = q('legT', 0.05), pw = W * 0.62, pd = D * 0.88, side = (W - pw) / 2, edge = (D - pd) / 2, top0 = H - t, fl = Math.max(legH + 0.03, top0 - 0.15);
    K.box(W, fl - legH, D, 0, legH + (fl - legH) / 2, -D / 2, 0, 0.006); // body under the storage well
    for (const sx of [-1, 1]) K.box(side, top0 - fl, D, sx * (W / 2 - side / 2), fl + (top0 - fl) / 2, -D / 2);
    for (const z of [-edge / 2, -D + edge / 2]) K.box(pw, top0 - fl, edge, 0, fl + (top0 - fl) / 2, z);
    T.box(pw - 0.004, 0.006, pd - 0.004, 0, fl + 0.003, -D / 2); // the well's floor, 15 cm down
    for (const sx of [-1, 1]) for (const sz of [0, 1]) K.box(ft, legH, ft, sx * (W / 2 - 0.05), legH / 2, -0.05 - sz * (D - 0.1));
    for (const sx of [-1, 1]) TP.box(side, t, D, sx * (W / 2 - side / 2), H - t / 2, -D / 2);
    for (const z of [-edge / 2, -D + edge / 2]) TP.box(pw, t, edge, 0, H - t / 2, z);
    const lp = new THREE.Group();
    group.add(lp);
    kit(lp, topMat(mat)).box(pw - 0.006, t, pd - 0.006, 0, 0, 0, 0, Math.min(0.004, t / 3));
    const zb2 = Math.min(0, D / 2 - LIFT.L - 0.03), arms = [];
    for (const sx of [-1, 1]) for (const zb of [zb2 - 0.15, zb2]) { // two parallel arms a side keep the top level
      const ax = pw / 2 - 0.022, B0 = new V3(sx * ax, H - t - 0.012, -D / 2 + zb), A = B0.clone().add(new V3(0, 0, LIFT.L));
      arms.push({ A, m: X.rod(B0, A, 0.009) });
      X.box(0.022, 0.05, 0.034, sx * (pw / 2 - 0.011), A.y - 0.012, A.z, 0, 0.002); // pivot block screwed to the well's side wall
      kit(lp, mats.frame).box(0.03, 0.012, 0.04, sx * ax, -t / 2 - 0.006, B0.z + D / 2, 0, 0.002); // bracket under the top where the arm's head is pinned
    }
    group.userData.lift = { lp, arms, c0: new V3(0, H - t / 2, -D / 2) };
    setLift(group, anim.lift);
    return;
  }
  if (style === 'sink' && S.look === 'basin') { // a wall-hung basin: a ceramic body, its bowl sunk in the top, a lever mixer on the back ledge, the trap below
    const own = meshIn(group), M = topMat(mat), sk = SINK(W, D), { bw, bd, fr, depth, bz } = sk, bh = 0.17, r = Math.min(0.05, W * 0.1), V2 = THREE.Vector2;
    const sq = DET_ON && dv('bowl') === 'rect', br = Math.min(0.045, bd * 0.2); // a rectangular bowl: straight sides, rounded corners, a flat floor
    const opening = (w, d, y0) => { if (!sq) { const h = new THREE.Path(); h.absellipse(0, y0, w / 2, d / 2, 0, Math.PI * 2, true); return h; } const h = new THREE.Path(), c = Math.min(br, w / 2 - 0.001, d / 2 - 0.001), x0 = -w / 2, ya = y0 - d / 2;
      h.moveTo(x0 + c, ya); h.quadraticCurveTo(x0, ya, x0, ya + c); h.lineTo(x0, ya + d - c); h.quadraticCurveTo(x0, ya + d, x0 + c, ya + d); h.lineTo(x0 + w - c, ya + d); h.quadraticCurveTo(x0 + w, ya + d, x0 + w, ya + d - c); h.lineTo(x0 + w, ya + c); h.quadraticCurveTo(x0 + w, ya, x0 + w - c, ya); h.closePath(); return h; };
    const top = roundRect(W, D, r); top.holes.push(opening(bw, bd, fr + bd / 2));
    own(new THREE.ExtrudeGeometry(top, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 32 }).applyMatrix4(ON_DECK).translate(0, H - 0.031, 0), M); // the top with the bowl's opening
    const body = roundRect(W - 0.03, D - 0.01, Math.max(r - 0.015, 0.005)); body.holes.push(opening(bw + 0.004, bd + 0.004, fr + bd / 2 - 0.005));
    own(new THREE.ExtrudeGeometry(body, { depth: bh - 0.03, bevelEnabled: false, curveSegments: 32 }).applyMatrix4(ON_DECK).translate(0, H - bh, -0.005), M); // the body under it, to the wall, open where the bowl sinks in
    if (sq) { // walls straight down, eased into a flat floor, seen from inside
      const N = 64, Lv = 12, pos = [], idx = [], c = Math.min(br, bw / 2 - 0.002, bd / 2 - 0.002), sh = opening(bw - 0.002, bd - 0.002, 0).getSpacedPoints(N).slice(0, N);
      for (let k = 0; k <= Lv; k++) { const u = k / Lv, fl = u < 0.75 ? 1 : Math.cos(((u - 0.75) / 0.25) * Math.PI / 2) ** 0.6, y = H - 0.004 - depth * Math.min(1, u / 0.85 + 0.0), sc = 0.02 + 0.98 * fl; // the bottom rounds in to the floor
        for (const p of sh) pos.push(p.x * sc, Math.max(H - depth, y), bz + p.y * sc); }
      for (let k = 0; k < Lv; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = k * N; idx.push(a + i, a + N + i, a + j, a + j, a + N + i, a + N + j); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, Object.assign(M.clone(), { side: THREE.DoubleSide }));
      own(new THREE.ShapeGeometry(new THREE.Shape(opening(bw - 0.002, bd - 0.002, 0).getSpacedPoints(N)), 1).applyMatrix4(ON_DECK).translate(0, H - depth + 0.0005, bz), Object.assign(M.clone(), { side: THREE.DoubleSide })); // its floor
    } else { const bowl = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(bw / 2 - 0.004, depth, bd / 2 - 0.004).translate(0, H - 0.004, bz); own(bowl, Object.assign(M.clone(), { side: THREE.BackSide })); } // the bowl, seen from inside
    own(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 24).translate(0, H - depth + 0.004, bz), steel); // the drain
    const zf = -(fr + bd) - (D - fr - bd) / 2;
    own(new THREE.CylinderGeometry(0.022, 0.025, 0.12, 24).translate(0, H + 0.06, zf), steel); // the mixer's body
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, H + 0.1, zf), new V3(0, H + 0.11, zf + 0.06), new V3(0, H + 0.095, zf + 0.11)]), 16, 0.011, 12), steel); // its spout
    own(new THREE.CylinderGeometry(0.016, 0.02, 0.022, 20).translate(0, H + 0.131, zf), steel); // the lever's cartridge cap
    own(new THREE.BoxGeometry(0.012, 0.009, 0.075).translate(0, 0, 0.0375).rotateX(-0.22).translate(0, H + 0.142, zf), steel); // the lever, reaching forward to the hand
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, H - depth, bz), new V3(0, H - depth - 0.12, bz), new V3(0, H - depth - 0.2, bz + 0.02), new V3(0, H - depth - 0.14, bz + 0.03), new V3(0, H - depth - 0.12, -D + 0.04), new V3(0, H - depth - 0.12, -D)]), 40, 0.016, 12), steel); // the trap to the wall
    group.userData.sink = { tip: new V3(0, H + 0.085, zf + 0.115), bottom: H - depth };
    if (DET_ON && dv('grab') === 'on') for (const sx of [-1, 1]) grabBar(group, sx * (W / 2 + 0.09), H + 0.02, -D, D + 0.12); // a grab bar each side, out past the basin's front
    return;
  }
  if (style === 'sink') {
    const t = 0.03, kick = 0.1, kd = 0.07, ov = 0.02, dr = 0.018, sk = SINK(W, D), { bw, bd, fr, depth, bz } = sk, back = D - fr - bd;
    const cd = D - ov - dr, cz = -(ov + dr) - cd / 2, y0 = H - depth - 0.006, y1 = H - t; // the cabinet stops under the bowl, and wraps round it above that
    K.box(W, y0 - kick, cd, 0, kick + (y0 - kick) / 2, cz);
    for (const sx of [-1, 1]) K.box((W - bw) / 2, y1 - y0, cd, sx * (bw / 2 + (W - bw) / 4), (y0 + y1) / 2, cz);
    K.box(bw, y1 - y0, fr - (ov + dr), 0, (y0 + y1) / 2, -(ov + dr) - (fr - ov - dr) / 2);
    K.box(bw, y1 - y0, back, 0, (y0 + y1) / 2, -(fr + bd) - back / 2);
    T.box(W - 0.01, kick, D - ov - kd, 0, kick / 2, -(ov + kd) - (D - ov - kd) / 2); // toe kick
    for (const sx of [-1, 1]) K.box(W / 2 - 0.004, H - t - kick - 0.008, dr, (sx * W) / 4, kick + (H - t - kick) / 2, -ov - dr / 2, 0, 0.003);
    for (const sx of [-1, 1]) { X.rod(new V3(sx * 0.035, H - t - 0.07, -ov + 0.012), new V3(sx * 0.035, H - t - 0.2, -ov + 0.012), 0.006); for (const y of [H - t - 0.08, H - t - 0.19]) X.rod(new V3(sx * 0.035, y, -ov - 0.001), new V3(sx * 0.035, y, -ov + 0.012), 0.004); } // the bar pulls on their standoffs
    K.box(W, t, fr, 0, H - t / 2, -fr / 2); // counter around the bowl
    K.box(W, t, back, 0, H - t / 2, -(fr + bd) - back / 2);
    for (const sx of [-1, 1]) K.box((W - bw) / 2, t, bd, sx * (bw / 2 + (W - bw) / 4), H - t / 2, bz);
    X.box(bw, 0.006, bd, 0, H - depth, bz); // stainless bowl
    for (const z of [-fr - 0.003, -(fr + bd) + 0.003]) X.box(bw, depth, 0.006, 0, H - depth / 2, z);
    for (const sx of [-1, 1]) X.box(0.006, depth, bd, sx * (bw / 2 - 0.003), H - depth / 2, bz);
    T.cyl(0.04, 0.04, 0.004, 0, H - depth + 0.004, bz, 24);
    const zf = -(fr + bd) - back / 2; // gooseneck faucet on the back ledge
    X.cyl(0.024, 0.028, 0.06, 0, H + 0.03, zf, 20);
    X.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, H + 0.05, zf), new V3(0, H + 0.24, zf), new V3(0, H + 0.33, zf + 0.06), new V3(0, H + 0.31, zf + 0.16), new V3(0, H + 0.25, zf + 0.2)]), 40, 0.012, 12), 0, 0, 0);
    X.box(0.012, 0.012, 0.08, 0.03, H + 0.045, zf + 0.025); // the lever, out of the base's side
    group.userData.sink = { tip: new V3(0, H + 0.245, zf + 0.2), bottom: H - depth };
    return;
  }
  if (style === 'wardrobe') { // wardrobe: plinth, a carcass open inside (sides, top, bottom, back), two doors with long bar handles, a hanging rail and a shelf inside
    const base = 0.06, t = 0.02, dw = W / 2 - 0.004, hy = Math.min(1.1, H * 0.5), open = DET_ON && dv('form') === 'frame', zb = -0.02, cd = D - 0.02; // a frame: square bars, glass panels and doors
    T.box(W - 0.04, base, D - 0.04, 0, base / 2, -D / 2 - 0.01);
    if (open) {
      const b = 0.022, ht = H - base, G = kit(group, TOP_MAT.glass);
      for (const sx of [-1, 1]) for (const sz of [0, 1]) X.box(b, ht, b, sx * (W / 2 - b / 2), base + ht / 2, zb - b / 2 - sz * (cd - b));
      for (const y of [base + b / 2, H - b / 2]) { for (const sz of [0, 1]) X.box(W - 2 * b, b, b, 0, y, zb - b / 2 - sz * (cd - b)); for (const sx of [-1, 1]) X.box(b, b, cd - 2 * b, sx * (W / 2 - b / 2), y, zb - cd / 2); }
      for (const sx of [-1, 1]) G.box(0.004, ht - 2 * b, cd - 2 * b, sx * (W / 2 - b / 2), base + ht / 2, zb - cd / 2); // glass sides and back
      G.box(W - 2 * b, ht - 2 * b, 0.004, 0, base + ht / 2, zb - cd + b / 2);
    } else { wardrobeSolid(group, W, D, H, mat); return; // doors, drawers, rails, shelves and clothes as chosen
      // (the old carcass, kept for reference)
      for (const sx of [-1, 1]) K.box(t, H - base, cd, sx * (W / 2 - t / 2), base + (H - base) / 2, zb - cd / 2);
      K.box(W, t, cd, 0, H - t / 2, zb - cd / 2); K.box(W - 2 * t, t, cd, 0, base + t / 2, zb - cd / 2);
      K.box(W - 2 * t, H - base - 2 * t, 0.008, 0, base + (H - base) / 2, zb - cd + 0.004); // the back
    }
    const ix = W / 2 - (open ? 0.022 : t), inner = (y) => [new V3(-ix + 0.002, y, zb - cd / 2), new V3(ix - 0.002, y, zb - cd / 2)];
    X.rod(...inner(H - 0.16), 0.012); // the hanging rail
    kit(group, open ? TOP_MAT.glass : topMat(mat)).box(2 * ix - 0.004, 0.018, cd - 0.05, 0, H - 0.09, zb - cd / 2 - 0.01); // the shelf over it
    const hx = W / 2 - 0.002, door = new THREE.Group(); door.position.set(hx, 0, 0); group.add(door); // the right door hangs on a hinge at its outer edge
    for (const sx of [-1, 1]) {
      const g = sx > 0 ? door : group, ox = sx > 0 ? -hx : 0, Xd = kit(g, mats.frame);
      kit(g, open ? TOP_MAT.glass : topMat(mat)).box(dw, H - base - 0.006, 0.019, sx * (dw / 2 + 0.002) + ox, base + (H - base) / 2, -0.0095, 0, 0.003);
      if (open) for (const e of [-1, 1]) { Xd.box(0.016, H - base - 0.006, 0.02, sx * (dw / 2 + 0.002) + ox + e * (dw / 2 - 0.008), base + (H - base) / 2, -0.0095); Xd.box(dw, 0.016, 0.02, sx * (dw / 2 + 0.002) + ox, base + (H - base) / 2 + e * ((H - base - 0.006) / 2 - 0.008), -0.0095); } // a frame round the glass door
      Xd.rod(new V3(sx * 0.04 + ox, hy - 0.2, PULL_Z), new V3(sx * 0.04 + ox, hy + 0.2, PULL_Z), 0.006);
      for (const py of [hy - 0.19, hy + 0.19]) Xd.rod(new V3(sx * 0.04 + ox, py, -0.001), new V3(sx * 0.04 + ox, py, PULL_Z), 0.004);
    }
    group.userData.door = { g: door, max: deg(80), hinge: new V3(hx, 0, 0), hold: true }; // the hand keeps hold of it as it opens
    if (!open) T.box(0.004, H - base - 0.01, 0.002, 0, base + (H - base) / 2, 0.0005); // the gap between the doors
    group.userData.wardrobe = { rail: H - 0.12, shelf: H - 0.06, handle: hy };
    return;
  }
  if (style === 'drawer') { // chest of drawers: plinth (or casters), carcass, drawer fronts with bar handles
    const base = drawerBase(), t = 0.02, n = drawerCount(H), fh = (H - base - t) / n;
    if (base === 0.06) T.box(W - 0.04, base, D - 0.04, 0, base / 2, -D / 2 - 0.01);
    else { const wr = (base - 0.012) / 2; for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - 0.05), z = -0.05 - sz * (D - 0.1); T.cyl(wr, wr, 0.022, x, wr, z, 20).rotation.z = Math.PI / 2; X.box(0.03, 0.012, 0.03, x, base - 0.006, z); } }
    const open = DET_ON && dv('form') === 'frame'; // a frame of square bars instead of the closed carcass, every drawer's box showing through
    if (open) {
      const b = 0.022, yb = base, ht = H - base;
      for (const sx of [-1, 1]) for (const sz of [0, 1]) X.box(b, ht, b, sx * (W / 2 - b / 2), yb + ht / 2, -0.02 - b / 2 - sz * (D - 0.02 - b));
      for (const y of [yb + b / 2, H - b / 2]) { for (const sz of [0, 1]) X.box(W - 2 * b, b, b, 0, y, -0.02 - b / 2 - sz * (D - 0.02 - b)); for (const sx of [-1, 1]) X.box(b, b, D - 0.02 - 2 * b, sx * (W / 2 - b / 2), y, -0.02 - (D - 0.02) / 2); }
      if (!drawerCols()) for (let i = 1; i < n; i++) for (const sx of [-1, 1]) X.box(0.012, 0.012, D - 0.02 - 2 * b, sx * (W / 2 - b - 0.006), base + i * fh, -0.02 - (D - 0.02) / 2); // runners
    } else if (drawerCols()) { // doors: a hollow carcass, so opening one shows the shelves inside
      const cd = D - 0.02, z0 = -0.02, ih = H - base - t;
      for (const sx of [-1, 1]) K.box(t, ih, cd, sx * (W / 2 - t / 2), base + ih / 2, z0 - cd / 2);
      K.box(W - 2 * t, t, cd, 0, base + t / 2, z0 - cd / 2); K.box(W - 2 * t, ih, 0.008, 0, base + ih / 2, z0 - cd + 0.004); // its floor and back
      const nn = drawerCount(H), cw0 = (W - 0.012) / nn; for (let i = 1; i < nn; i++) K.box(0.016, ih, cd - 0.01, -W / 2 + 0.006 + i * cw0, base + ih / 2, z0 - cd / 2 - 0.005); // the walls between the doors
      K.box(W + 0.01, t, D + 0.005, 0, H - t / 2, -D / 2 + 0.0025, 0, 0.004);
    } else {
      K.box(W, H - base - t, D - 0.02, 0, base + (H - base - t) / 2, -0.02 - (D - 0.02) / 2);
      K.box(W + 0.01, t, D + 0.005, 0, H - t / 2, -D / 2 + 0.0025, 0, 0.004);
    }
    const top = new THREE.Group(); // the drawer the person uses slides out when it's pulled
    group.add(top);
    const cols = drawerCols(), u = drawerUsed(n), cw = cols ? (W - 0.012) / n : W - 0.012, dh = cols ? H - base - t : fh, dd = Math.max(0.1, D - 0.08), wall = 0.012;
    const wire = open ? TOP_MAT.glass : null; // a frame cabinet's drawers: glass boxes, seen through
    const mb = (g, w, h, d, x, y, z) => { const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, dims3 = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims3[f][0] / 0.025, uv.getY(i) * dims3[f][1] / 0.025); } const m = new THREE.Mesh(geo, wire); m.position.set(x, y, z); m.castShadow = true; m.userData.own = true; g.add(m); return m; };
    if (cols) { // side by side: each a door on a hinge at its right edge, a shelf inside; the person opens the middle one, like a wardrobe's
      const hy = drawerDoorY(H, base), xh0 = -W / 2 + 0.006 + (u + 1) * cw, door = new THREE.Group(); door.position.set(xh0, 0, 0); group.add(door);
      for (let i = 0; i < n; i++) {
        const x0 = -W / 2 + 0.006 + (i + 0.5) * cw, g = i === u ? door : group, ox = i === u ? -xh0 : 0, fw = cw - 0.006, Xd = kit(g, mats.frame), hx = x0 - cw / 2 + 0.035 + ox;
        if (open) mb(g, fw, dh - 0.006, 0.006, x0 + ox, base + dh / 2, -0.014); else kit(g, mat).box(fw, dh - 0.006, 0.018, x0 + ox, base + dh / 2, -0.011, 0, 0.003);
        Xd.rod(new V3(hx, hy - 0.12, PULL_Z), new V3(hx, hy + 0.12, PULL_Z), 0.006);
        for (const py of [hy - 0.11, hy + 0.11]) Xd.rod(new V3(hx, py, -0.001), new V3(hx, py, PULL_Z), 0.004);
        const ns = DET_ON ? +dv('shelves') : 1, sw = cw - 0.03, fl = base + (open ? 0 : 0.02); // shelves spaced evenly up the inside, each marked with its height
        for (let k = 1; k <= ns; k++) { const sy = fl + ((H - 0.02 - fl) * k) / (ns + 1);
          if (open) mb(group, sw, 0.004, dd, x0, sy, -0.02 - dd / 2); else kit(group, mat).box(sw, 0.012, dd, x0, sy, -0.02 - dd / 2);
          if (i === u) heightTag(group, sy + 0.006, x0 - sw / 2 + 0.045, -0.03); }
        if (i === u) heightTag(group, fl, x0 - sw / 2 + 0.045, -0.03);
      }
      group.userData.door = { g: door, max: deg(85), hinge: new V3(xh0, 0, 0) };
      group.userData.drawers = null;
      return;
    }
    for (let i = 0; i < n; i++) {
      const x0 = cols ? -W / 2 + 0.006 + (i + 0.5) * cw : 0, y0 = cols ? base : base + i * fh, g = i === u ? top : group, Kd = kit(g, mat), Xd = kit(g, mats.frame), fw = cw - 0.006 * (cols ? 1 : 0), hy = y0 + dh * (cols ? 0.86 : 0.72), hw = Math.min(0.07, fw * 0.3);
      if (open) mb(g, fw, dh - 0.006, 0.006, x0, y0 + dh / 2, -0.014); else Kd.box(fw, dh - 0.006, 0.018, x0, y0 + dh / 2, -0.011, 0, 0.003);
      Xd.rod(new V3(x0 - hw, hy, PULL_Z), new V3(x0 + hw, hy, PULL_Z), 0.006);
      for (const px of [-hw + 0.006, hw - 0.006]) Xd.rod(new V3(x0 + px, hy, -0.002), new V3(x0 + px, hy, PULL_Z), 0.004); // the pull's posts
      if (open || i === u) { // the drawer box behind its front: every one shows in a frame, only the used one in a closed carcass
        const bw = fw - 0.03;
        if (open) { for (const sx of [-1, 1]) mb(g, 0.004, dh - 0.05, dd, x0 + sx * bw / 2, y0 + dh / 2 - 0.01, -0.02 - dd / 2); mb(g, bw, 0.004, dd, x0, y0 + 0.03, -0.02 - dd / 2); mb(g, bw, dh - 0.05, 0.004, x0, y0 + dh / 2 - 0.01, -0.02 - dd + 0.002); }
        else { const Kb = kit(g, mat); for (const sx of [-1, 1]) Kb.box(wall, dh - 0.05, dd, x0 + sx * bw / 2, y0 + dh / 2 - 0.01, -0.02 - dd / 2); Kb.box(bw, wall, dd, x0, y0 + 0.03, -0.02 - dd / 2); Kb.box(bw, dh - 0.05, wall, x0, y0 + dh / 2 - 0.01, -0.02 - dd + wall / 2); }
      }
    }
    if (!open) { const x0 = cols ? -W / 2 + 0.006 + (u + 0.5) * cw : 0, y0 = cols ? base : base + u * fh; T.box((cols ? cw : W) - 0.04, dh - 0.02, 0.002, x0, y0 + dh / 2, -0.0205); } // the dark opening the drawer leaves behind
    if (open && cols) for (let i = 1; i < n; i++) X.box(0.012, H - base - 0.044, 0.012, -W / 2 + 0.006 + i * cw, base + (H - base) / 2, -0.026); // posts between the columns
    group.userData.drawers = { n, fh: dh, base, top, travel: Math.min(0.3, 0.7 * dd), pull: 0.72 * Math.min(0.3, 0.7 * dd) }; // pull: how far Play draws it out (most of the way, as one does)
    return;
  }
  const t = 0.028, lg = 0.045, ins = 0.04; // plain table
  K.box(W, t, D, 0, H - t / 2, -D / 2);
  for (const sx of [-1, 1]) for (const sz of [0, 1]) K.box(lg, H - t, lg, sx * (W / 2 - ins), (H - t) / 2, -ins - sz * (D - 2 * ins));
  K.box(W - 2 * ins, 0.07, 0.018, 0, H - t - 0.035, -D + ins);
}
const drawerCount = (H) => (detKind() === 'drawer' && S.source === 'box' && dv('tiers') ? +dv('tiers') : clamp(Math.round((H - 0.08) / 0.19), 1, 6)); // as many as chosen (1 to 6), or as the height suits
/* a small printed tag on a shelf's front edge: its height from the floor, in cm (left out of the model files) */
function heightTag(group, y, x, z) {
  const c = document.createElement('canvas'); c.width = 160; c.height = 56; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.roundRect(2, 2, 156, 52, 12); g.fill(); g.fillStyle = '#d4541e'; g.font = '700 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${Math.round((y / S.scale) * 100)}cm`, 80, 30);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.0224), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.position.set(x, y + 0.016, z); m.userData.decal = true; m.userData.own = true; m.renderOrder = 3; group.add(m); return m;
}
const drawerCols = () => detKind() === 'drawer' && dv('split') === 'cols'; // side by side, each the full height, instead of stacked
const drawerUsed = (n) => (drawerCols() ? Math.floor(n / 2) : n - 1); // the one the person opens: the top one, or the middle column
const drawerX = () => { if (!drawerCols()) return 0; const n = drawerCount(S.h / 1000), cw = (S.w / 1000 - 0.012) / n; return (-S.w / 2000 + 0.006 + drawerUsed(n) * cw + 0.035) * S.scale; }; // side by side: the door's bar, near its free left edge
const drawerDoorY = (H, base) => Math.min(1.05, base + (H - base) * 0.8); // a door's bar handle: about halfway, never above a hand's easy reach
/* units in a row (up to three, A first). A chest of drawers: each its own width, depth and height, fronts flush, 1 mm apart (a stacking
   tolerance); the person uses the picked one, which stays at the product's centre and the others sit beside it. Mockup solids: the main one
   (A) stays where it is and the person uses it; the others, each its own size, sit their own gap out from the neighbour toward A, fronts in
   line (backs, on a wall). Not in the hands or at the desk */
const rowProp = () => isProp() || (S.source === 'box' && S.look === 'parcel'); // mockups set in a row: the plain solids, and parcel boxes set down
const propRowOn = () => rowProp() && !carried() && !atDesk();
const STORE_ROW = ['shelf', 'locker', 'rack', 'shoecab', 'night', 'wshelf', 'bathshelf', 'display', 'dispwall', 'livingbox']; // shelving and storage: more units beside it (a living box: on top too)
const storeRowOn = () => S.source === 'box' && STORE_ROW.includes(S.look) && !carried() && !atDesk();
const unitMax = () => (storeRowOn() ? 5 : 3);
const rowOn = () => (isFurniture() && (furn() === 'drawer' || furn() === 'wardrobe') && S.source === 'box') || propRowOn() || storeRowOn() || cmpOn(); // chests and wardrobes side by side
const rowUnits = () => (rowOn() && S.row && S.row.length ? S.row : null);
/* the family's sizes side by side: each other size built as the product itself would be, beside the one in use */
const CMP_GAP = 120; let CMP_IN = false;
const cmpFam = () => (S.cmp && S.source === 'box' && S.pkey && familyOf(S.pkey) && FAMILIES[familyOf(S.pkey)].sizes.length > 1 ? familyOf(S.pkey) : null);
const cmpOn = () => !!cmpFam() && !CMP_IN && !carried() && !atDesk() && !(isFurniture() && (furn() === 'drawer' || furn() === 'wardrobe')) && !storeRowOn();
const cmpPlace = () => { if (!S.cmp || !carried()) return; S.cmpPrev = S.cmpPrev || S.place; S.place = ['table', 'counter', 'plinth', 'floor'].find((p) => placeOk(p)) || S.place; }; // a held thing: set down on a table to stand beside its other sizes
const cmpRow = () => FAMILIES[cmpFam()].sizes.map(([k, ko, en]) => (k === S.pkey ? { n: L(ko, en), k, w: S.w, d: S.d, h: S.h } : { n: L(ko, en), k, w: PRESETS[k].w, d: PRESETS[k].d, h: PRESETS[k].h }));
const ROW_GAP = 50; // mm between one mockup and the next, to start with
const rowMain = () => { const r = rowUnits(); return !r ? 0 : isProp() ? Math.max(0, r.findIndex((u) => u.n === 'A')) : r[S.pick || 0] && r[S.pick || 0].top ? Math.max(0, r.findIndex((u) => !u.top)) : S.pick || 0; }; // one stacked on top is picked only to remove it: the one under it stays in use // the one the person uses, at the product's place
const sizeUnit = () => (rowProp() && rowUnits() && (S.pick || 0) !== rowMain() && S.row[S.pick]) || null; // a mockup beside the main one whose size the W, D, H fields show
const stacked = () => S.source === 'box' && S.look === 'parcel' && !!rowUnits(); // parcel boxes pile up, the main one at the bottom
const stackY = () => { const r = rowUnits(), m = rowMain(), ys = new Array(r.length).fill(0); let y = r[m].h; r.forEach((u, i) => { if (i !== m) { ys[i] = y; y += u.h; } }); return { ys, total: y }; }; // each box's bottom (mm), and the pile's height
function rowOffsets() { // each unit's centre from the main one's, mm, left to right (one stacked on top: over the main one)
  const r = rowUnits(); if (!r) return [0];
  if (stacked()) return r.map(() => 0);
  const m = rowMain(), xs = new Array(r.length).fill(0), gap = (i) => (cmpOn() ? CMP_GAP : isProp() ? r[i].gap ?? ROW_GAP : 1), side = r.map((u, i) => i).filter((i) => i === m || !r[i].top);
  const k = side.indexOf(m);
  for (let j = k + 1; j < side.length; j++) { const i = side[j], p = side[j - 1]; xs[i] = xs[p] + r[p].w / 2 + gap(i) + r[i].w / 2; }
  for (let j = k - 1; j >= 0; j--) { const i = side[j], p = side[j + 1]; xs[i] = xs[p] - r[p].w / 2 - gap(i) - r[i].w / 2; }
  return xs;
}
/* each unit's bottom (mm): parcels piled up, or a mockup set on top of the main one (the next on top of that) */
function unitYs() {
  const r = rowUnits(); if (!r) return [0];
  if (stacked()) return stackY().ys;
  const m = rowMain(), ys = new Array(r.length).fill(0); let y = r[m].h;
  r.forEach((u, i) => { if (i !== m && u.top) { ys[i] = y; y += u.h; } });
  return ys;
}
const unitTop = () => { const r = rowUnits(); if (!r) return S.h; const ys = unitYs(); return Math.max(...r.map((u, i) => ys[i] + u.h)); }; // mm, the tallest point
const rowSpan = () => { const r = rowUnits(); if (!r) return { left: S.w / 2, right: S.w / 2, total: S.w }; const o = rowOffsets(), left = Math.max(...r.map((u, i) => u.w / 2 - o[i])), right = Math.max(...r.map((u, i) => o[i] + u.w / 2)); return { left, right, total: Math.round(left + right) }; }; // mm
const rowExt = () => { // the whole row at scale (m): reach left and right of the main one, its middle, width, deepest and tallest
  const P = dims(), r = rowUnits(); if (!r || r.length < 2) return { l: P.W / 2, r: P.W / 2, c: 0, w: P.W, d: P.D, h: P.H };
  const sp = rowSpan(), k = S.scale / 1000, l = sp.left * k, rr = sp.right * k;
  return { l, r: rr, c: (rr - l) / 2, w: l + rr, d: Math.max(...r.map((u) => (roundBase() ? u.w : u.d))) * k, h: unitTop() * k };
};
const drawerBase = () => (detKind() === 'drawer' && dv('casters') ? dv('caster') / 1000 + 0.012 : 0.06); // a plinth, or casters under the carcass
const drawerHandle = (i) => { const H = S.h / 1000, n = drawerCount(H), b = drawerBase(), fh = (H - b - 0.02) / n; return (drawerCols() ? drawerDoorY(H, b) : b + i * fh + fh * 0.72) * S.scale; }; // drawer 0 is the bottom one; side by side, all at the same height
/* lift-up top: k = 0 closed, 1 fully raised (up 20 cm and 12 cm toward the sofa) */
function setLift(group, k) {
  const u = group.userData.lift;
  if (!u) return;
  const e = k * k * (3 - 2 * k), ph = LIFT.phi * e, up = LIFT.L * Math.sin(ph);
  u.lp.position.copy(u.c0).add(new V3(0, up, LIFT.L * (1 - Math.cos(ph))));
  for (const a of u.arms) seg(a.m, a.A, a.A.clone().add(new V3(0, up, -LIFT.L * Math.cos(ph))), 0.009);
}

const screenMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.2, metalness: 0.1 });

/* many small parts, each placed by its matrix, as one geometry (one draw call) */
function mergeGeo(list) {
  const parts = list.map(([g, M]) => { const n = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(M); g.dispose(); return n; });
  const len = parts.reduce((t, g) => t + g.attributes.position.array.length, 0), pos = new Float32Array(len), nor = new Float32Array(len);
  let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}
/* a rounded plate: w across, d long (shape y 0..d), t thick (z 0..t), corners r, edges rounded by bev */
const plateGeo = (w, d, t, r, bev, seg = 4) => new THREE.ExtrudeGeometry(roundRect(w - 2 * bev, d - 2 * bev, Math.max(r - bev, 0.0004)), { depth: Math.max(t - 2 * bev, 0.0001), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 12 }).translate(0, bev, bev);
const ON_DECK = new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0)); // a plate lying flat: its length toward the back (−z), its thickness up
/* laptop: a base and a lid on a barrel hinge at the back, opened to 110°. The base has a full keyboard (dark keys in a darker well) with
   speaker grilles either side and a trackpad below it, and ports on the left side; inside the lid, black glass with the lit screen in thin
   bezels and a webcam at the top. The keyboard's key pitch and the bezels follow the laptop's size */
function laptopGeo(group, W, D, H) {
  const base = Math.max(0.006, H * 0.6), lidT = Math.max(0.004, H * 0.4), open = lidClosed() ? deg(0.4) : deg(110), r = Math.min(0.011, W * 0.035, D * 0.05);
  const own = (geo, mat, parent = group) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; parent.add(m); return m; };
  const flat = (w, d, rr) => new THREE.ShapeGeometry(roundRect(w, d, rr), 10).applyMatrix4(ON_DECK); // a flat rounded rectangle on the deck, from z 0 back to −d
  own(plateGeo(W, D, base, r, Math.min(0.0024, base * 0.4)).applyMatrix4(ON_DECK), mats.foam);
  // keyboard: six rows, the function row half height; key pitch u
  const kw = Math.min(W * 0.9, 14.5 * 0.0195), u = Math.min(kw / 14.5, (D * 0.52) / 5.55), kd = 5.55 * u, kz = -D + Math.max(0.011, D * 0.06), cap = u * 0.84;
  const rows = [[0.55, Array(14).fill(14.5 / 14)], [1, [...Array(13).fill(1), 1.5]], [1, [1.5, ...Array(13).fill(1)]], [1, [1.75, ...Array(11).fill(1), 1.75]], [1, [2.25, ...Array(10).fill(1), 2.25]], [1, [1, 1, 1, 1.25, 5, 1.25, 1, 1, -1, 1]]];
  const keys = [], key = (w, d, x, z) => keys.push([plateGeo(w, d, 0.0011, Math.min(0.0018, w / 3, d / 3), 0.00035, 1).applyMatrix4(ON_DECK), new THREE.Matrix4().makeTranslation(x, base - 0.0002, z + d / 2)]);
  let z = kz;
  for (const [h, ws] of rows) {
    let x = -7.25 * u; const rowD = h * u;
    for (const k of ws) {
      const kwu = Math.abs(k) * u, cx = x + kwu / 2, cz = z + rowD / 2;
      if (k < 0) { const hd = (rowD - (u - cap)) / 2 - 0.0003; key(cap, hd, cx, cz - hd / 2 - 0.0003); key(cap, hd, cx, cz + hd / 2 + 0.0003); } // the up and down arrows share one key's space
      else key(kwu - (u - cap), rowD - (u - cap), cx, cz);
      x += kwu;
    }
    z += rowD;
  }
  own(mergeGeo(keys), mats.tire);
  own(flat(kw + 0.004, kd + 0.004, 0.004).translate(0, base + 0.00005, kz - 0.002 + kd + 0.004), mats.pad); // the well round the keys
  const side = (W - kw) / 2;
  if (side > 0.011) { // speaker grilles: rows of small holes either side of the keyboard
    const dots = [], dot = new THREE.CircleGeometry(0.00045, 8).applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), step = 0.0019, cols = Math.floor(Math.min(0.009, side - 0.006) / step);
    for (const sx of [-1, 1]) for (let i = 0; i < cols; i++) for (let zz = kz + 0.004; zz < kz + kd - 0.004; zz += step) dots.push([dot.clone(), new THREE.Matrix4().makeTranslation(sx * (kw / 2 + side / 2 + (i - (cols - 1) / 2) * step), base + 0.00006, zz)]);
    dot.dispose();
    if (dots.length) own(mergeGeo(dots), mats.pad);
  }
  const tpTop = kz + kd + 0.012, tpD = Math.min(0.085, -0.01 - tpTop), tpW = Math.min(W * 0.42, 0.135); // the trackpad, centred under the keys
  if (tpD > 0.03) own(flat(tpW, tpD, 0.006).translate(0, base + 0.00005, tpTop + tpD), mats.trim);
  for (const pz of [-D * 0.3, -D * 0.3 - 0.012]) { const p = own(new RoundedBoxGeometry(0.0012, Math.min(0.0028, base * 0.42), 0.0086, 2, 0.0005), mats.tire); p.position.set(-W / 2 + 0.0004, base * 0.5, pz); } // two ports
  const rb = Math.min(base, lidT) * 0.55, barrel = own(new THREE.CylinderGeometry(rb, rb, W * 0.72, 24), mats.pad); // the hinge
  barrel.rotation.z = Math.PI / 2; barrel.position.set(0, base - rb * 0.35, -D - rb * 0.15);
  // the lid, in its own frame: across x, from the hinge (z 0) to the top edge (z D), the inside face at y 0 facing down when shut
  const lid = new THREE.Group();
  lid.position.set(0, base, -D); lid.rotation.x = -open;
  group.add(lid);
  const bevL = Math.min(0.0016, lidT * 0.38), IN = new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, 0, 1), new V3(0, -1, 0)); // IN: a flat shape on the inside face
  own(plateGeo(W, D, lidT, r, bevL).applyMatrix4(new THREE.Matrix4().makeBasis(new V3(-1, 0, 0), new V3(0, 0, 1), new V3(0, 1, 0))), mats.foam, lid);
  own(new THREE.ShapeGeometry(roundRect(W - 2 * bevL - 0.0003, D - 2 * bevL - 0.0003, Math.max(r - bevL, 0.0005)), 12).translate(0, bevL + 0.00015, 0).applyMatrix4(IN).translate(0, -0.00005, 0), screenMat, lid); // the glass
  const bs = Math.max(W * 0.016, bevL + 0.003), bt = bs + 0.004, bb = Math.max(D * 0.05, bs + 0.006), sw = W - 2 * bs, sh = D - bt - bb;
  const scr = own(fitUV(new THREE.ShapeGeometry(roundRect(sw, sh, 0.003), 8)).translate(0, -sh / 2, 0).applyMatrix4(IN), userImgMat('screen', sw, sh) || screenLit(), lid);
  scr.position.set(0, -0.00011, bb + sh / 2); scr.castShadow = false;
  own(new THREE.CircleGeometry(0.0011, 20).applyMatrix4(IN), lensMat, lid).position.set(0, -0.00016, D - bt / 2); // the webcam
  group.userData.laptop = { screenTop: base + D * Math.sin(open), keyY: base + 0.0009, scr };
}
/* a computer keyboard's layout for a board W x D (m): ANSI keys in units of the key pitch u (19.05 mm on a standard board, less on a
   smaller one), the main block with its function row, the editing keys and arrows a quarter unit to its right and, on a full-size board,
   the number pad past them. keys: [x, row, w, h] in units from the block's left edge and its function row; home: where the hands type
   (between F and J), relative to the board's middle */
function keyboardLayout(W, D) {
  const pad = S.style !== 'tkl', cols = pad ? 22.5 : 18.25, u = Math.min(0.01905, (W - 0.012) / cols, (D - 0.016) / 6.25), kw = cols * u, kd = 6.25 * u, keys = [];
  const row = (r, x0, ws) => { let x = x0; for (const w of ws) { if (w > 0) keys.push([x, r, w, 1]); x += Math.abs(w); } }; // a negative width is a gap
  row(0, 0, [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1]); // Esc, F1-F12
  row(1.25, 0, [...Array(13).fill(1), 2]); row(2.25, 0, [1.5, ...Array(12).fill(1), 1.5]); row(3.25, 0, [1.75, ...Array(11).fill(1), 2.25]); row(4.25, 0, [2.25, ...Array(10).fill(1), 2.75]); row(5.25, 0, [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]);
  row(0, 15.25, [1, 1, 1]); row(1.25, 15.25, [1, 1, 1]); row(2.25, 15.25, [1, 1, 1]); row(4.25, 16.25, [1]); row(5.25, 15.25, [1, 1, 1]); // print screen..., insert..., delete..., the arrows
  if (pad) { row(1.25, 18.5, [1, 1, 1, 1]); row(2.25, 18.5, [1, 1, 1]); row(3.25, 18.5, [1, 1, 1]); row(4.25, 18.5, [1, 1, 1]); row(5.25, 18.5, [2, 1]); keys.push([21.5, 2.25, 1, 2], [21.5, 4.25, 1, 2]); } // the number pad, its + and Enter two rows tall
  const mx = (W - kw) / 2, back = Math.min(0.011, (D - kd) * 0.56); // the frame round the keys, a little deeper at the back
  return { u, kw, kd, keys, x0: -W / 2 + mx, z0: -D + back, home: new V3(-kw / 2 + 6.75 * u, 0, -D + back + 3.75 * u) };
}
/* computer keyboard: a low case rising toward the back at a typing angle, its blank keycaps on a darker plate inside a narrow frame */
function keyboardGeo(group, W, D, H) {
  const own = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; group.add(m); return m; };
  const L = keyboardLayout(W, D), u = L.u, capH = clamp(H * 0.27, 0.004, 0.0095), hb = Math.max(0.008, H - capH * 0.92), bev = 0.0025, rr = 0.004, span = D - 2 * (bev + rr); // the case: its top from hf at the front up to hb at the back
  const tilt = Math.max(0, Math.min(Math.atan((hb - 0.006) / span), deg(7))), hf = hb - span * Math.tan(tilt), topY = (z) => hf + (-z - bev - rr) * Math.tan(tilt), sh = new THREE.Shape(); // its side profile: z back (0 front, D back), y up
  sh.moveTo(bev, bev); sh.lineTo(D - bev, bev); sh.lineTo(D - bev, hb - bev - rr); sh.quadraticCurveTo(D - bev, hb - bev, D - bev - rr, hb - bev); sh.lineTo(bev + rr, hf - bev); sh.quadraticCurveTo(bev, hf - bev, bev, hf - bev - rr); sh.lineTo(bev, bev);
  own(new THREE.ExtrudeGeometry(sh, { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 }).applyMatrix4(new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(0, 1, 0), new V3(1, 0, 0))).translate(-W / 2 + bev, 0, 0), mats.foam);
  const onTop = (geo, x, z, lift) => geo.applyMatrix4(new THREE.Matrix4().makeRotationX(tilt)).translate(x, topY(z) + lift, z); // laid on the sloping top at (x, z)
  const plate = new THREE.ShapeGeometry(roundRect(L.kw + 0.4 * u, L.kd + 0.4 * u, 0.003), 8).applyMatrix4(ON_DECK).translate(0, 0, (L.kd + 0.4 * u) / 2); // the plate under the keys
  own(onTop(plate, L.x0 + L.kw / 2, L.z0 + L.kd / 2, 0.0002), mats.pad);
  const caps = [], gap = 0.065 * u;
  for (const [x, r, w, h] of L.keys) { const cw = w * u - gap, cd = h * u - gap, cz = L.z0 + (r + h / 2) * u; caps.push([plateGeo(cw, cd, capH + 0.002, Math.min(0.0018, cw / 4), Math.min(0.0013, capH * 0.2), 2).applyMatrix4(ON_DECK).translate(0, -0.002, cd / 2), new THREE.Matrix4().makeRotationX(tilt).setPosition(L.x0 + (x + w / 2) * u, topY(cz), cz)]); } // each cap stands a little sunk in the plate
  own(mergeGeo(caps), mats.trim);
  const hz = L.home.z; group.userData.keyboard = { home: new V3(L.home.x, topY(hz) + capH, hz), top: hb + capH };
}
/* a soft rounded-rectangle outline (superellipse) w across and h tall, centred; between y0 and y1 only when cut */
function ovalPts(w, h, n = 2.8, seg = 72) {
  const out = [];
  for (let i = 0; i < seg; i++) { const t = (i / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); out.push(new THREE.Vector2((w / 2) * Math.sign(c) * Math.abs(c) ** (2 / n), (h / 2) * Math.sign(s) * Math.abs(s) ** (2 / n))); }
  return out;
}
const ovalShape = (w, h, n, seg) => new THREE.Shape(ovalPts(w, h, n, seg));
/* an extruded outline with fully rounded edges: overall it keeps the outline's size and spans depth d from z = 0 */
function softSlab(shapeFn, d, r) {
  const b = Math.min(r, d / 2 - 0.0002), g = new THREE.ExtrudeGeometry(shapeFn(b * 0.92), { depth: Math.max(d - 2 * b, 0.0002), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.92, bevelSegments: 6, curveSegments: 48 });
  return g.translate(0, 0, b);
}
/* a rounded-rectangle cross-section, half-sizes a (across the sweep's normal) and b (along z), corner radius r */
function rrectProfile(a, b, r, k = 5) {
  const out = [];
  for (const [cx, cy, a0] of [[a - r, b - r, 0], [r - a, b - r, 90], [r - a, r - b, 180], [a - r, r - b, 270]])
    for (let i = 0; i <= k; i++) { const t = deg(a0 + (90 * i) / k); out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return out;
}
/* a profile swept along a path that lies in a plane of constant z; u runs along the path's in-plane normal, v along z. scale(f) shrinks the
   profile toward the ends (0..1 along the path); the ends are closed */
function sweepGeo(path, prof, scale = () => 1) {
  const n = path.length, m = prof.length, pos = [], idx = [];
  const N = path.map((p, i) => { const t = path[Math.min(i + 1, n - 1)].clone().sub(path[Math.max(i - 1, 0)]).normalize(); return new V3(-t.y, t.x, 0); });
  path.forEach((p, i) => { const k = scale(i / (n - 1)); for (const [u, v] of prof) pos.push(p.x + N[i].x * u * k, p.y + N[i].y * u * k, p.z + v * k); });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m; idx.push(a, b, c, b, d, c); }
  for (const [i, dir] of [[0, -1], [n - 1, 1]]) { // flat caps on their own vertices, so the sides keep smooth normals
    const base = pos.length / 3, ctr = path[i];
    pos.push(ctr.x, ctr.y, ctr.z);
    for (let j = 0; j < m; j++) pos.push(pos[(i * m + j) * 3], pos[(i * m + j) * 3 + 1], pos[(i * m + j) * 3 + 2]);
    for (let j = 0; j < m; j++) { const p0 = base + 1 + j, p1 = base + 1 + ((j + 1) % m); dir < 0 ? idx.push(base, p1, p0) : idx.push(base, p0, p1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/* over-ear headphones, worn, built in the head's own frame (y along the neck, z forward) from this person's head and ears. The band follows
   the head's own curve a finger's width off it, its padded middle resting on the crown, and only parts from the head near its ends, where
   a short slider runs down to a yoke on each cup; the cups lean in with the head so their cushions sit flat on it round the ears.
   W sets how thick the cups are, D their front-to-back length, H their height (half of H) and the band-height check */
function headphoneGeo(group, W, D, H) {
  const A = S.A, hh = A.headH, ear = EAR.clone().multiplyScalar(hh), own = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; group.add(m); return m; };
  const cupH = q('cupH', clamp(0.5 * H, 0.075, 0.115)), cupL = q('cupL', clamp(0.88 * D, 0.058, 0.095)), shell = q('cupT', clamp(0.13 * W, 0.017, 0.03)), pad = 0.017, bandW = q('bandW', 0.029);
  const sideX = eggRay(1, 0, 0) * hh * 0.985, tiltZ = deg(2), tiltY = deg(1.5), slide = q('slide', 0.02); // the cushions sit upright against the head; slide: how far each slider is drawn out
  const ends = [];
  for (const s of [-1, 1]) {
    const M = new THREE.Matrix4().makeTranslation(s * sideX, ear.y, ear.z).multiply(new THREE.Matrix4().makeRotationZ(s * tiltZ)).multiply(new THREE.Matrix4().makeRotationY(-s * tiltY))
      .multiply(new THREE.Matrix4().makeBasis(new V3(0, 0, -s), new V3(0, 1, 0), new V3(s, 0, 0))); // cup frame: x along the head, y up, z outward
    const ring = new THREE.Shape(ovalPts(cupL * 0.95 - 0.012, cupH * 0.95 - 0.012, 2.3)); ring.holes.push(new THREE.Path(ovalPts(cupL * 0.52 + 0.012, cupH * 0.64 + 0.012, 2.2).reverse()));
    own(new THREE.ExtrudeGeometry(ring, { depth: pad - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 6, curveSegments: 48 }).translate(0, 0, 0.006).applyMatrix4(M), mats.pad); // the cushion
    own(new THREE.ShapeGeometry(ovalShape(cupL * 0.58, cupH * 0.7, 2.2)).translate(0, 0, pad - 0.002).applyMatrix4(M), mats.tire); // the cloth over the driver, seen through the cushion
    own(softSlab((b) => ovalShape(cupL - 2 * b, cupH - 2 * b, 2.35), shell, Math.min(0.009, shell * 0.45)).translate(0, 0, pad).applyMatrix4(M), mats.foam); // the shell
    own(softSlab((b) => ovalShape(cupL * 0.78 - 2 * b, cupH * 0.8 - 2 * b, 2.35), 0.002, 0.0009).translate(0, 0, pad + shell - 0.001).applyMatrix4(M), mats.trim); // its face panel
    const hinge = new V3(0, cupH / 2 + 0.005, pad + shell * 0.45).applyMatrix4(M);
    const yoke = own(new RoundedBoxGeometry(0.012, 0.013, 0.026, 2, 0.005), mats.trim); yoke.position.copy(hinge); yoke.rotation.z = s * tiltZ;
    ends.push(hinge.clone().add(new V3(-s * 0.0012, 0.009 + slide, 0)));
    own(new RoundedBoxGeometry(0.0045, slide + 0.012, 0.011, 2, 0.0018), mats.trim).position.copy(hinge.clone().add(new V3(-s * 0.0012, (slide + 0.012) / 2, 0))); // the slider, drawn out
  }
  // the band: the head's outline in the plane of the cups, pushed out by the pad at the crown and easing out to the yokes at the ends
  const C0 = new V3(0, ear.y, ear.z), headR = (phi) => { const c = Math.cos(phi), sn = Math.sin(phi), e = HEAD_EGG; let lo = 0, hi = 1; // head units, from the ears' height
    for (let i = 0; i < 22; i++) { const t = (lo + hi) / 2; if (eggF(c * t, EAR.y + sn * t, EAR.z) > 0) hi = t; else lo = t; } return lo * hh; };
  const bt = 0.0075, pt = 0.0075, E = ends[1], cupBot = ear.y - cupH / 2, lift = Math.max(0, H + (slide - 0.02) - (C0.y + headR(Math.PI / 2) + 0.002 + pt + bt - cupBot)), offTop = 0.002 + pt + bt / 2 + lift, phiE = Math.atan2(E.y - C0.y, E.x - C0.x), offE = Math.hypot(E.x - C0.x, E.y - C0.y) - headR(phiE);
  const path = [], N = 96;
  for (let i = 0; i <= N; i++) {
    const phi = Math.PI - phiE - ((Math.PI - 2 * phiE) * i) / N, u = Math.abs(phi - Math.PI / 2) / (Math.PI / 2 - phiE), off = offTop + (offE - offTop) * u ** 3.2;
    const r = headR(phi) + off; path.push(new V3(C0.x + r * Math.cos(phi), C0.y + r * Math.sin(phi), ear.z));
  }
  const cut = Math.round(N * 0.12); // the outer twelfth at each end is the slider, slimmer and smoother than the band
  own(sweepGeo(path.slice(cut - 1, N - cut + 2), rrectProfile(bt / 2, bandW / 2, 0.0034), (f) => 1 - 0.06 * smooth01((Math.abs(f - 0.5) / 0.5 - 0.9) / 0.1)), mats.foam);
  for (const [i0, i1] of [[0, cut + 1], [N - cut - 1, N]]) own(sweepGeo(path.slice(i0, i1 + 1), rrectProfile(0.0032, 0.0105, 0.0024)), mats.trim);
  const padPath = []; // the pad under the middle of the band
  for (let i = Math.round(N * 0.24); i <= Math.round(N * 0.76); i++) { const t = path[i + 1].clone().sub(path[i - 1]).normalize(); padPath.push(path[i].clone().add(new V3(t.y, -t.x, 0).multiplyScalar(bt / 2 + pt / 2 - 0.0006))); }
  own(sweepGeo(padPath, rrectProfile(pt / 2, bandW * 0.43, 0.0034), (f) => 0.6 + 0.4 * smooth01(Math.min(f, 1 - f) / 0.14)), mats.pad);
  const yTop = path[N / 2].y + bt / 2;
  group.userData.wear = { hole: cupH * 0.64, cupH, need: yTop - lift - (ear.y - cupH / 2), have: H + (slide - 0.02), lift }; // band height the head needs vs the headphones' height with the sliders as set
}
/* wireless earbuds in both ears: the body sits in the concha with its soft tip in the ear canal, a short stem runs down toward the earlobe.
   W = front to back, D = across (body and tip), H = top of the body to the end of the stem (typical: 19 x 27 x 31 mm) */
function earbudGeo(group, W, D, H) {
  const hh = S.A.headH, mm = 0.001, sz = W / 19.2, sx = D / 27, sy = H / 30.9;
  const add = (geo, mat, pos, q) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); if (q) m.quaternion.copy(q); m.castShadow = true; m.userData.own = true; group.add(m); return m; };
  const body = new THREE.SphereGeometry(1, 40, 28), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { // a rounded pebble, flatter on its outer face and a little fuller toward the back
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.08 * z;
    p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.72 * 7.2 * mm * sx, Math.sign(y) * Math.abs(y) ** 0.86 * 8.2 * mm * sy * f, Math.sign(z) * Math.abs(z) ** 0.86 * 9.6 * mm * sz);
  }
  body.computeVertexNormals();
  const V2 = THREE.Vector2, tipPts = [new V2(0, 0), new V2(2.6, 0), new V2(2.7, 1.2), new V2(4.9, 2.2), new V2(5.9, 3.6), new V2(6.1, 5), new V2(5.4, 6.4), new V2(3.9, 7.3), new V2(2.2, 7.6), new V2(0, 7.6)].map((v) => v.multiplyScalar(mm));
  const tipGeo = new THREE.LatheGeometry(tipPts, 28); // a soft mushroom tip, its dome toward the canal
  const nozzle = new THREE.CylinderGeometry(2.7 * mm, 3.2 * mm, 3.2 * mm, 20);
  const stemPts = [new V2(0, 0), new V2(2.3, 0.2), new V2(2.6, 1.4), new V2(2.7, 9), new V2(2.95, 14.5), new V2(3.3, 16.5), new V2(0, 17.6)].map((v) => v.multiplyScalar(mm));
  const stemGeo = new THREE.LatheGeometry(stemPts, 24).scale(0.85 * sx, sy, 1.18 * sz); // slimmer across, deeper front to back, widening into the body
  for (const s of [-1, 1]) {
    const C = new V3(s * EAR_CANAL.x * hh, EAR_CANAL.y * hh, EAR_CANAL.z * hh), out = new V3(s, 0, 0);
    const bc = C.clone().addScaledVector(out, 7.2 * mm * sx).add(new V3(0, 1.5 * mm * sy, -2.5 * mm * sz));
    add(body, mats.foam, bc);
    (group.userData.focusPts ||= []).push(bc.clone().add(new V3(0, -6 * mm * sy, 0))); // zoom closes on one ear: the body and its stem
    const td = new V3(-s, 0.06, 0.2).normalize(), qt = new THREE.Quaternion().setFromUnitVectors(UP, td); // the tip points into the canal
    add(nozzle, mats.trim, C.clone().addScaledVector(td, -2.6 * mm), qt);
    add(tipGeo, mats.pad, C.clone().addScaledVector(td, -3.6 * mm), qt);
    const d = new V3(s * 0.12, -1, 0.25).normalize(), top = bc.clone().add(new V3(s * 0.4 * mm, -4.6 * mm * sy, 2.6 * mm * sz));
    add(stemGeo, mats.foam, top.clone().addScaledVector(d, 17.6 * mm * sy), new THREE.Quaternion().setFromUnitVectors(UP, d.clone().negate()));
  }
}
/* earbuds case: a soft pebble; the lid is the top third and a fine groove runs round where it meets the base, with a status light below it */
function caseGeo(group, W, D, H) { // an earbuds case: upright (the lid the top part of its face) or flat (the lid on top), squarish or round; lid and body meet with no gap
  const st = S.style || 'up', flat = st === 'flat' || st === 'flatR', n = st === 'up' || st === 'flat' ? 3.2 : 2.05, V2 = THREE.Vector2;
  const own = (g) => { const m = new THREE.Mesh(g, mats.foam); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; group.add(m); return m; };
  if (flat) {
    const seam = 0.6 * H, r = Math.min(W, D, H) * 0.22, foot = (b) => new THREE.Shape(ovalPts(W - 2 * b, D - 2 * b, n, 128));
    own(softSlab(foot, H, Math.min(r, H * 0.45)).rotateX(-Math.PI / 2).translate(0, 0, -D / 2)); // one solid: no gap between lid and body
    const line = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(ovalPts(W + 0.0003, D + 0.0003, n, 128)), { depth: 0.0005, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, seam, -D / 2), mats.pad); line.userData.own = true; group.add(line); // the lid's line, drawn on
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.0011, 16), mats.trim); led.position.set(0, seam * 0.55, 0.0003); led.userData.own = true; group.add(led);
    return;
  }
  const seam = 0.64 * H, r = Math.min(D * 0.42, 0.011, (H - seam) * 0.4);
  const clipY = (pts, yc, below) => { // the part of a convex outline below (or above) one height, cut straight across
    const out = [], inside = (y) => (below ? y <= yc : y >= yc);
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (inside(a.y)) out.push(a); if (inside(a.y) !== inside(b.y)) out.push(new V2(a.x + ((b.x - a.x) * (yc - a.y)) / (b.y - a.y), yc)); });
    return out;
  };
  const piece = (lo, hi) => (b) => { // inset by the bevel that will round it back out to the full size
    let pts = ovalPts(W - 2 * b, H - 2 * b, n, 128).map((v) => new V2(v.x, v.y + H / 2));
    if (lo > 0) pts = clipY(pts, lo + b, false);
    if (hi < H) pts = clipY(pts, hi - b, true);
    return new THREE.Shape(pts);
  };
  own(softSlab(piece(0, H), D, r).translate(0, 0, -D)); // one solid: no gap between lid and body
  { const xs = clipY(ovalPts(W, H, n, 128).map((v) => new V2(v.x, v.y + H / 2)), seam, true).filter((v) => Math.abs(v.y - seam) < 1e-6).map((v) => v.x), w = Math.max(...xs) - Math.min(...xs) + 0.0003, rr = Math.min(r, D / 2) + 0.00015, d = D + 0.0003, sh = new THREE.Shape();
    sh.moveTo(-w / 2 + rr, -d / 2); sh.lineTo(w / 2 - rr, -d / 2); sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + rr); sh.lineTo(w / 2, d / 2 - rr); sh.quadraticCurveTo(w / 2, d / 2, w / 2 - rr, d / 2); sh.lineTo(-w / 2 + rr, d / 2); sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - rr); sh.lineTo(-w / 2, -d / 2 + rr); sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + rr, -d / 2);
    const line = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.0005, bevelEnabled: false, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, seam - 0.00025, -D / 2), mats.pad); line.userData.own = true; group.add(line); } // the lid's line, drawn on
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.0011, 16), mats.trim); // the status light on the front
  led.position.set(0, seam - 0.006, 0.0003); led.userData.own = true; group.add(led);
}
/* cups: mug with a handle, plain tapered glass, wide latte bowl; turned on a lathe (outside up, then the inside back down) */
function cupGeo(group, style, W, H) {
  const mm = dv('mat') || { mug: 'solid', glass: 'glass' }[style] || 'ceramic', byMat = { ceramic: TOP_MAT.ceramic, solid: mats.foam, glass: mats.glass, metal: TOP_MAT.metal, wood: TOP_MAT.wood, get anod() { return anodMat(); } }; // ceramic: white glaze; solid: the product colour
  const R = W / 2, wall = style === 'glass' ? 0.0025 : 0.0045, V2 = THREE.Vector2, mat = byMat[mm] || mats.cup;
  const out = style === 'latte' ? [[0, 0], [0.5 * R, 0], [0.52 * R, 0.006], [0.68 * R, 0.3 * H], [0.88 * R, 0.65 * H], [R, H]]
    : style === 'glass' ? [[0, 0], [0.84 * R, 0], [0.85 * R, 0.004], [R, H]]
    : [[0, 0], [0.93 * R, 0], [R, 0.012], [R, H]];
  const base = style === 'glass' ? 0.012 : 0.009, pts = out.map(([r, y]) => new V2(r, y));
  for (let i = out.length - 1; i >= 1; i--) { const [r, y] = out[i]; if (y < base) continue; pts.push(new V2(Math.max(r - wall, 0.001), y)); }
  pts.push(new V2(Math.max(out[1][0] - wall, 0.001), base), new V2(0, base));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 56).translate(0, 0, -R), mat);
  m.castShadow = true; m.receiveShadow = style !== 'glass'; m.userData.own = true;
  group.add(m);
  if (style === 'glass') { const y0 = 0.3 * H, y1 = 0.75 * H, rr = (y) => 0.85 * R + 0.15 * R * (y / H); wrapDecal(group, 'glass', rr(y1), rr(y0), (y0 + y1) / 2, y1 - y0, -R); return; } // your label round its front
  const hr = style === 'latte' ? Math.max(0.35 * H, 0.017) : 0.3 * H, tube = style === 'latte' ? 0.0045 : 0.0058; // a latte cup takes one finger: a loop it fits through
  const hx = style === 'latte' ? 0.86 * R : R, hy = style === 'latte' ? 0.58 * H : 0.52 * H;
  const h = new THREE.Mesh(new THREE.TorusGeometry(hr, tube, 12, 32, Math.PI), mat);
  h.position.set(hx - tube * 0.5, hy, -R); h.rotation.z = -Math.PI / 2; h.castShadow = true; h.userData.own = true;
  group.add(h);
  group.userData.handle = { open: 2 * hr - 2 * tube, tube, bar: new V3(hx - tube * 0.5 + hr, hy, -R), hr, hx: hx - tube * 0.5, hy, out, H }; // room for fingers inside; the handle's outer bar; the arc and the cup's outline, for the hand to keep clear of
  if (style === 'mug') { // your image printed on the mug: one on each side, square to the handle
    const th = deg(100), ph = 0.66 * H, im = userImgMat('mug', R * th, ph);
    if (im) for (const c of [0, Math.PI]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.0004, R + 0.0004, ph, 40, 1, true, c - th / 2, th).translate(0, 0.53 * H, -R), im); d.userData.own = true; group.add(d); }
  }
}
/* ring around the y axis (the finger), stone toward +z (the back of the hand); sizes in mm */
function ringGeo(group, bw, bt, stone, size) {
  const ri = ringD(size) / 2000, ro = ri + bt / 1000, hw = bw / 2000, pts = [], n = 14;
  if ((dv('prof') || 'round') === 'flat') { // flat: square edges, eased a little
    const e = Math.min(0.00025, (ro - ri) * 0.3, hw * 0.4); pts.push(new THREE.Vector2(ri, -hw));
    for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(ro - e + e * Math.cos(a), -hw + e + e * Math.sin(a))); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(ro - e + e * Math.cos(a), hw - e + e * Math.sin(a))); }
    pts.push(new THREE.Vector2(ri, hw));
  } else for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + (i / n) * Math.PI; pts.push(new THREE.Vector2(ri + (ro - ri) * Math.pow(Math.cos(t), 0.5), hw * Math.sin(t))); } // rounded: domed all the way across
  pts.push(new THREE.Vector2(ri, -hw));
  mats.ringMetal.color.set(prodCol()); // the band in the product colour
  const add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; m.userData.own = true; group.add(m); return m; };
  add(new THREE.LatheGeometry(pts, 72), mats.ringMetal, 0, 0, 0);
  if (stone > 0.2) { // a round brilliant in a four-prong head: table 57 % of its width, crown 15 %, pavilion 43 % deep
    const r = stone / 2000, crown = 0.3 * r, pav = 0.86 * r, zg = ro + 0.55 * pav + 0.0003, V2 = THREE.Vector2;
    const gem = new THREE.LatheGeometry([new V2(0, -pav), new V2(r, 0), new V2(r, 0.04 * r), new V2(0.57 * r, crown), new V2(0, crown)], 16).toNonIndexed();
    gem.computeVertexNormals(); // flat facets
    add(gem, mats.gem, 0, 0, zg, Math.PI / 2);
    const pr = Math.max(0.00038, r * 0.1), rod = (A, B) => { const v = new V3().subVectors(B, A), g = new THREE.CapsuleGeometry(pr, v.length(), 4, 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.clone().normalize())); const m = add(g, mats.ringMetal, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return m; };
    add(new THREE.TorusGeometry(0.62 * r, Math.max(0.0003, 0.07 * r), 8, 32), mats.ringMetal, 0, 0, zg - 0.5 * pav); // the collet ring under the stone
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), sn = Math.sin(a); rod(new V3(c * 0.45 * r, sn * 0.45 * r, ro - 0.0002), new V3(c * 0.97 * r, sn * 0.97 * r, zg + 0.6 * crown)); } // prongs over its edge
  }
}
/* the ring is drawn on the mannequin's finger: scale it so a ring that fits this person sits exactly on the drawn finger */
const ringScale = () => (S.A.hd.fingers[2].r[0] * 0.941) / (fingerCirc(S.A, PERSONAS[S.persona]) / 1000 / (2 * Math.PI));
function roundRect(w, h, r) {
  r = Math.min(r * (S.rr ?? 60) / 100, w / 2, h / 2);
  const s = new THREE.Shape(), x0 = -w / 2;
  s.moveTo(x0 + r, 0); s.lineTo(x0 + w - r, 0); s.quadraticCurveTo(x0 + w, 0, x0 + w, r);
  s.lineTo(x0 + w, h - r); s.quadraticCurveTo(x0 + w, h, x0 + w - r, h);
  s.lineTo(x0 + r, h); s.quadraticCurveTo(x0, h, x0, h - r);
  s.lineTo(x0, r); s.quadraticCurveTo(x0, 0, x0 + r, 0);
  return s;
}
/* your own image on an A4 sheet or a screen, filling the face edge to edge (cropped to fit); one material per face shape, kept until the image changes */
const USER_IMG = { photo: null, clip: null, lightstick: null, plate: null, cosm: null, glass: null, photocard: null, paper: null, screen: null, book: null, frame: null, card: null, brochure: null, banner: null, aboard: null, sign: null, mug: null, cap: null, bag: null, pillow: null, tee: null }, IMG_MATS = new Map();
const paperSlot = () => (S.pkey === 'photocard' ? 'photocard' : S.pkey === 'card' ? 'card' : S.pkey === 'brochure' ? 'brochure' : 'paper');
const imgSlot = () => (S.source !== 'box' ? null : S.pkey === 'spinbike' ? 'screen' : S.shape === 'cap' ? 'cap' : S.shape === 'cup' && S.style === 'mug' ? 'mug' : S.look === 'paper' ? paperSlot() : S.look === 'banner' || S.look === 'aboard' ? S.look : S.look === 'signstand' || S.look === 'signb' || S.look === 'wbanner' ? 'sign' : S.look === 'book' ? 'book' : (S.look === 'frame' || S.look === 'calendar') ? 'frame' : S.look === 'instphoto' ? 'photo' : S.look === 'clipboard' ? 'clip' : S.look === 'tote' || S.look === 'shopbag' ? 'bag' : S.look === 'pillow' ? 'pillow' : S.look === 'tshirt' ? 'tee' : S.look === 'lightstick' ? 'lightstick' : S.pkey === 'plate' || S.pkey === 'disc' || S.look === 'bowl' ? 'plate' : ['tube', 'pump', 'cream', 'cushion', 'spray', 'carton', 'rbox', 'beer', 'pet'].includes(S.look) ? 'cosm' : (S.shape === 'cup' && S.style === 'glass') || S.look === 'jar' ? 'glass' : S.screen || ['watch', 'monitor', 'tv', 'kiosk', 'retropc', 'console', 'parkpay', 'atm', 'pos', 'ordertab', 'servebot', 'evcharger', 'podium'].includes(S.look) || S.shape === 'laptop' ? 'screen' : null);
function userImgMat(slot, fw, fh) {
  const u = USER_IMG[slot]; if (!u) return null;
  const fa = fw / fh, fit = S.imgFit === 'fit', key = `${slot}|${fa.toFixed(3)}|${fit ? 'fit' : 'fill'}`;
  if (IMG_MATS.has(key)) return IMG_MATS.get(key);
  let tex, ia = u.w / u.h;
  if (fit) { // the whole image inside the face, centred, the rest white
    const c = document.createElement('canvas'), W = fa >= 1 ? 1024 : Math.round(1024 * fa), H = fa >= 1 ? Math.round(1024 / fa) : 1024; c.width = Math.max(2, W); c.height = Math.max(2, H);
    const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    const k = Math.min(c.width / u.w, c.height / u.h), dw = u.w * k, dh = u.h * k; g.drawImage(u.tex.image, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    tex = new THREE.CanvasTexture(c); tex.colorSpace = u.tex.colorSpace; tex.anisotropy = u.tex.anisotropy;
  } else {
    tex = u.tex.clone(); tex.needsUpdate = true;
    if (ia > fa) { tex.repeat.set(fa / ia, 1); tex.offset.set((1 - fa / ia) / 2, 0); } else { tex.repeat.set(1, ia / fa); tex.offset.set(0, (1 - ia / fa) / 2); }
  }
  const m = slot === 'mug' ? new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }) : ['paper', 'clip', 'bag', 'book', 'frame', 'card', 'photocard', 'brochure', 'banner', 'aboard', 'sign', 'pillow', 'tee'].includes(slot) ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, ...(slot === 'tee' ? { transparent: true, alphaTest: 0.03 } : {}) }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); // paper takes the light, a screen gives its own
  IMG_MATS.set(key, m); return m;
}
function setUserImg(slot, img) { // one image for everything: put on a sheet, it is on the screen, the sign, the mug and the rest too (slot kept for the callers)
  for (const v of IMG_MATS.values()) { const m = v.mat || v; if (m.map) m.map.dispose(); if (m.normalMap) m.normalMap.dispose(); m.dispose(); }
  IMG_MATS.clear();
  for (const t of new Set(Object.values(USER_IMG).filter(Boolean).map((u) => u.tex))) t.dispose();
  for (const k of Object.keys(USER_IMG)) USER_IMG[k] = img;
  void slot;
}
/* a lit screen: a soft dark gradient with a glow, shared by phones, tablets and laptops */
let SCREEN_MAT = null;
function screenLit() {
  if (SCREEN_MAT) return SCREEN_MAT;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d'), lin = g.createLinearGradient(0, 0, 0, 512);
  lin.addColorStop(0, '#2c3d5c'); lin.addColorStop(0.55, '#18202f'); lin.addColorStop(1, '#0d1016');
  g.fillStyle = lin; g.fillRect(0, 0, 256, 512);
  const rad = g.createRadialGradient(70, 120, 10, 70, 120, 260); rad.addColorStop(0, 'rgba(110,150,210,0.55)'); rad.addColorStop(1, 'rgba(110,150,210,0)');
  g.fillStyle = rad; g.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  SCREEN_MAT = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45, roughness: 0.18, metalness: 0 });
  return SCREEN_MAT;
}
const lensMat = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.08, metalness: 0.2 });
/* flat shape geometry with its UVs stretched over its own bounds, so a texture fills it */
function fitUV(geo) {
  geo.computeBoundingBox(); const bb = geo.boundingBox, p = geo.attributes.position, uv = [];
  for (let i = 0; i < p.count; i++) uv.push((p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1), (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return geo;
}
/* phone or tablet: a rounded slab with softly rounded edges; the front is black glass with the lit screen inside a thin bezel (a phone has a
   punch-hole camera in the screen, a tablet a camera in the bezel); the back has a camera island in its top corner; buttons on the sides and
   a port at the bottom. Built round its middle so the whole device turns about when the screen should face the eyes */
/* a rounded rectangle (x −w/2..w/2, y 0..h) with the corners along one side square (sq: 'l', 'r', 't' or 'b'): a foldable's half meets the
   other at its hinge edge, so body and screen run straight on across it */
function cornerRect(w, h, r, sq) {
  const q = { bl: sq === 'l' || sq === 'b' ? 0 : r, br: sq === 'r' || sq === 'b' ? 0 : r, tr: sq === 'r' || sq === 't' ? 0 : r, tl: sq === 'l' || sq === 't' ? 0 : r };
  const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2;
  s.moveTo(x0 + q.bl, 0); s.lineTo(x1 - q.br, 0); if (q.br) s.quadraticCurveTo(x1, 0, x1, q.br);
  s.lineTo(x1, h - q.tr); if (q.tr) s.quadraticCurveTo(x1, h, x1 - q.tr, h);
  s.lineTo(x0 + q.tl, h); if (q.tl) s.quadraticCurveTo(x0, h, x0, h - q.tl);
  if (q.bl) { s.lineTo(x0, q.bl); s.quadraticCurveTo(x0, 0, x0 + q.bl, 0); } // square there: the shape closes itself (no repeated point)
  return s;
}
/* a foldable, open: two halves on a hinge with one inner screen running across both (no bezel at the fold), opened flat; the left (book) or
   top (flip) half swings round as Play unfolds it. A book's cover screen is on the back of its left half, the cameras on the back of the right */
function foldGeo(group) {
  const fk = foldKind(), P = openDims(), W = P.W / S.scale, D = P.D / S.scale, H = P.H / S.scale, book = fk === 'book';
  const hw = book ? W / 2 : W, hh = book ? H : H / 2, bev = Math.min(0.0016, D * 0.35), r = Math.min(0.009, hw * 0.12), bz = 0.0035; // bz: the inner screen's bezel round the outside
  const fw = book ? 2 * hw - 2 * bz : hw - 2 * bz, fh = book ? hh - 2 * bz : 2 * hh - 2 * bz; // the whole inner screen, flat
  const im = userImgMat('screen', fw, fh), scr = im || screenLit();
  const uvTo = (geo, ox, oy) => { const p = geo.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push((p.getX(i) + ox) / fw, (p.getY(i) + oy) / fh); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return geo; }; // where this half's screen sits in the whole one
  const half = (g, x0, y0, sq, ox, oy) => {
    const own = meshIn(g);
    own(new THREE.ExtrudeGeometry(cornerRect(hw - 2 * bev, hh - 2 * bev, Math.max(r - bev, 0.0005), sq), { depth: Math.max(D - 2 * bev, 0.0003), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 12 }).translate(x0, y0 + bev, -D + bev), mats.foam);
    const sw = book ? hw - bz : hw - 2 * bz, sh = book ? hh - 2 * bz : hh - bz, cx = book ? x0 + (sq === 'l' ? -bz / 2 : bz / 2) : x0, cy = book ? y0 + bz : y0 + (sq === 'b' ? 0 : bz); // to the hinge edge, a bezel elsewhere
    own(uvTo(new THREE.ShapeGeometry(cornerRect(sw, sh, Math.max(r - bz, 0.0008), sq), 10).translate(cx, cy, 0.0002), ox, oy), scr);
  };
  const piv = new THREE.Group(); group.add(piv);
  if (book) { half(group, 0, 0, 'l', hw * 1.5 - bz, -bz); piv.position.x = -hw / 2; half(piv, -hw / 2, 0, 'r', hw - bz, -bz); } // the right half stays where the folded phone was, in the right hand; the left half swings out to the left on the hinge at its left edge
  else { half(group, 0, 0, 't', hw / 2 - bz, -bz); piv.position.y = hh; half(piv, 0, 0, 'b', hw / 2 - bz, hh - bz); } // the bottom half stays in the hand; the top half turns on the hinge at its bottom edge
  const zb = -D - 0.0002, lens = (own, cx, cy, rr) => { own(new THREE.CylinderGeometry(rr * 1.3, rr * 1.36, 0.0012, 32).rotateX(Math.PI / 2).translate(cx, cy, zb - 0.0006), mats.frame); own(new THREE.CircleGeometry(rr, 28).rotateY(Math.PI).translate(cx, cy, zb - 0.0013), lensMat); };
  if (book) { // the cover screen on the left half's back; the cameras at the top outer corner of the right half's back
    const own = meshIn(piv), cb = Math.max(0.026 * hw, bev + 0.0012);
    own(fitUV(new THREE.ShapeGeometry(roundRect(hw - 2 * cb, hh - 2 * cb, Math.max(r - cb, 0.0008)), 10)).rotateY(Math.PI).translate(-hw / 2, cb, zb), userImgMat('screen', hw - 2 * cb, hh - 2 * cb) || screenLit()); // your image on the cover screen too, upright when it is folded shut
    const ow = meshIn(group), q = 0.0048;
    for (const k of [0, 1, 2]) lens(ow, hw / 2 - 0.009, hh - 0.012 - k * q * 2.6, q);
  } else { // the flip's cover screen on the back of its top half, cameras at its bottom right as seen closed (the far edge here, the hinge folding it over)
    const own = meshIn(piv), sw = hw - 0.006, sh = hh - 0.006;
    own(fitUV(new THREE.ShapeGeometry(roundRect(sw, sh, Math.max(r - 0.003, 0.0005)), 8)).rotateX(Math.PI).translate(0, 0.003 + sh, zb), userImgMat('screen', sw, sh) || screenLit()); // your image here too: turned over with the top half, it reads upright when the phone is shut
    const rr = 0.0042, cy = hh - 0.003 - rr * 1.9;
    for (const dx of [0, rr * 2.9]) lens(own, hw / 2 - 0.003 - rr * 1.9 - dx, cy, rr);
  }
  group.userData.fold = { g: piv, book };
}
function phoneGeo(group, W, D, H) { // a phone, in its case when it has one: the case takes the outer size, your image on its back
  const t = phoneCaseT() / 1000; if (!t) return phoneDev(group, W, D, H);
  const lip = 0.0008, Wd = W - 2 * t, Hd = H - 2 * t, Dd = D - t - lip, dev = phoneDev(group, Wd, Dd, Hd, true); dev.position.set(0, t, -lip - Dd / 2);
  const r = 0.135 * W, rd = 0.135 * Wd, rr = (w, h, r0, x0, y0, P = THREE.Shape) => { const s = new P(), x = x0 - w / 2; s.moveTo(x + r0, y0); s.lineTo(x + w - r0, y0); s.quadraticCurveTo(x + w, y0, x + w, y0 + r0); s.lineTo(x + w, y0 + h - r0); s.quadraticCurveTo(x + w, y0 + h, x + w - r0, y0 + h); s.lineTo(x + r0, y0 + h); s.quadraticCurveTo(x, y0 + h, x, y0 + h - r0); s.lineTo(x, y0 + r0); s.quadraticCurveTo(x, y0, x + r0, y0); return s; };
  const own = meshIn(group), cm = mats.trim;
  const wall = rr(W, H, r, 0, 0); wall.holes.push(rr(Wd + 0.0002, Hd + 0.0002, rd, 0, t, THREE.Path));
  own(new THREE.ExtrudeGeometry(wall, { depth: D - t, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -D + t), cm); // the walls round the phone and the lip over the screen's edge
  const isl = 0.37 * Wd, m = 0.075 * Wd, ix = Wd / 2 - m - isl / 2, iy = t + Hd - m - isl / 2, hs = isl + 0.003; // the camera island, as the phone has it (seen from the front, at +x)
  const back = rr(W, H, r, 0, 0); back.holes.push(rr(hs, hs, hs * 0.3, ix, iy - hs / 2, THREE.Path));
  own(new THREE.ExtrudeGeometry(back, { depth: t, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -D), cm); // the back, open round the cameras
  const im = userImgMat('screen', W - 2 * t, H - 2 * t); if (im) { const b2 = rr(W - 2 * t, H - 2 * t, Math.max(r - t, 0.001), 0, t); b2.holes.push(rr(hs + 0.002, hs + 0.002, hs * 0.3, -ix, iy - hs / 2 - 0.001, THREE.Path)); const g = fitUV(new THREE.ShapeGeometry(b2, 16)); g.rotateY(Math.PI).translate(0, 0, -D - 0.0003); own(g, im); } // your image printed on the back (upright, seen from behind)
}
function phoneDev(group, W, D, H, noImg) {
  const tab = W > 0.11, dev = new THREE.Group(), add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; dev.add(m); return m; };
  dev.position.z = -D / 2; dev.userData.screen = true; dev.userData.device = true; dev.userData.own = true;
  group.add(dev);
  const r = (tab ? 0.072 : 0.135) * W, bev = Math.min(0.42 * D, tab ? 0.0022 : 0.0026);
  add(new THREE.ExtrudeGeometry(roundRect(W - 2 * bev, H - 2 * bev, Math.max(r - bev, 0.0005)), { depth: Math.max(D - 2 * bev, 0.0003), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 18 }).translate(0, bev, -D / 2 + bev), mats.foam);
  const gW = W - 2 * bev - 0.0003, gH = H - 2 * bev - 0.0003, front = D / 2 + 0.00006;
  add(new THREE.ShapeGeometry(roundRect(gW, gH, Math.max(r - bev, 0.0005)), 16).translate(0, bev + 0.00015, front), screenMat); // the glass
  const bz = tab ? Math.max(0.045 * W, bev + 0.004) : Math.max(0.026 * W, bev + 0.0012), sW = W - 2 * bz, sH = H - 2 * bz;
  add(fitUV(new THREE.ShapeGeometry(roundRect(sW, sH, Math.max(r - bz, 0.0008)), 16)).translate(0, bz, front + 0.00005), (!noImg && userImgMat('screen', sW, sH)) || screenLit()); // the screen (your image, if you gave one; in a case it goes on the case)
  if (foldKind() === 'flip') { // a flip phone, closed: its cameras sit on the front, at the bottom right of the cover screen
    const rr = 0.0042, cx = W / 2 - bz - rr * 1.9, cy = bz + rr * 1.9;
    for (const dx of [0, -rr * 2.9]) { const ring = add(new THREE.CylinderGeometry(rr * 1.3, rr * 1.36, 0.0012, 32), mats.frame, cx + dx, cy, front + 0.0006); ring.rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(rr, 28), lensMat, cx + dx, cy, front + 0.0013); }
  } else add(new THREE.CircleGeometry(tab ? 0.0014 : 0.0017, 20), lensMat, 0, tab ? H - bz / 2 : H - bz - 0.0058, front + 0.0001);
  // the back: a camera island in the top corner (seen from behind, the left one); a flip phone has none
  if (foldKind() !== 'flip') {
  const isl = tab ? 0.1 * W : 0.37 * W, m = tab ? 0.06 * W : 0.075 * W, ix = W / 2 - m - isl / 2, iy = H - m - isl / 2, back = -D / 2, rise = tab ? 0.0007 : 0.0011, face = back - 1.4 * rise; // face: the island's outer face
  const island = add(new THREE.ExtrudeGeometry(roundRect(isl, isl, isl * 0.3), { depth: rise, bevelEnabled: true, bevelThickness: rise * 0.4, bevelSize: rise * 0.4, bevelSegments: 2, curveSegments: 12 }).translate(0, -isl / 2, 0), mats.trim, ix, iy, back);
  island.rotation.y = Math.PI;
  const lens = (cx, cy, rr) => { const ring = add(new THREE.CylinderGeometry(rr * 1.3, rr * 1.36, 0.0012, 32), mats.frame, cx, cy, face - 0.0005); ring.rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(rr, 28), lensMat, cx, cy, face - 0.0012).rotation.y = Math.PI; };
  if (tab) lens(ix, iy, isl * 0.24);
  else { const q = isl * 0.25; lens(ix + q * 0.85, iy + q, isl * 0.17); lens(ix + q * 0.85, iy - q, isl * 0.17); add(new THREE.CircleGeometry(isl * 0.07, 18), mats.cup, ix - q * 0.95, iy + q, face - 0.0001).rotation.y = Math.PI; }
  }
  // buttons and the port
  const btn = (len, x, y, along = 'y') => add(new RoundedBoxGeometry(along === 'y' ? 0.0014 : len, along === 'y' ? len : 0.0014, Math.min(D * 0.42, 0.0032), 2, 0.0005), mats.trim, x, y, 0);
  if (tab) { btn(0.03, W / 2 - 0.035, H + 0.0004, 'x'); btn(0.022, W / 2 + 0.0004, H - 0.04); btn(0.022, W / 2 + 0.0004, H - 0.068); }
  else { btn(0.016, W / 2 + 0.0004, 0.66 * H); btn(0.011, -W / 2 - 0.0004, 0.74 * H); btn(0.011, -W / 2 - 0.0004, 0.65 * H); }
  add(new RoundedBoxGeometry(tab ? 0.0095 : 0.0088, 0.0012, Math.min(D * 0.45, 0.0032), 2, 0.0005), mats.tire, 0, 0.0003, 0); // the charging port
  return dev;
}

/* ---------- appliances and a tumbler ---------- */
let PART = null; // the name the meshes being made now take (a lamp's shade, its stem…), for the model file's layers
const part = (ko, en) => { PART = ko ? [ko, en] : null; };
const meshIn = (group) => (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; if (PART) m.userData.part = PART; group.add(m); return m; };
const flatUp = (w, d, rr, seg = 8) => new THREE.ShapeGeometry(roundRect(w, d, rr), seg).translate(0, -d / 2, 0).applyMatrix4(ON_DECK); // a flat rounded rectangle facing up, centred
/* a steel grille plate with dark slots across it, w by d, facing up at height y, centred on (x, z) */
function grille(own, w, d, y, x, z) {
  own(flatUp(w, d, Math.min(0.003, w / 4, d / 4)).translate(x, y, z), steel);
  const n = Math.max(1, Math.floor((w - 0.008) / 0.0065)), slots = [];
  for (let i = 0; i < n; i++) slots.push([new THREE.PlaneGeometry(0.0026, Math.max(d - 0.014, 0.004)).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(x + (i - (n - 1) / 2) * 0.0065, y + 0.00012, z)]);
  own(mergeGeo(slots), mats.tire);
}
function setTray(w, d) {
  const key = `${w.toFixed(4)}|${d.toFixed(4)}`;
  if (tray.userData.key === key) return;
  tray.userData.key = key; disposeGroup(tray);
  const own = meshIn(tray), b = own(new RoundedBoxGeometry(w, TRAY_TOP, d, 2, 0.004), mats.frame);
  b.position.y = TRAY_TOP / 2;
  grille(own, w - 0.012, d - 0.012, TRAY_TOP + 0.0001, 0, 0);
}
/* the outlet shaped for the product: a water purifier's faucet bar, or a coffee machine's head reaching up to its top over the cup */
function setSpoutLook() {
  const P = dims(), look = S.source === 'box' && S.shape === 'box' && (S.look === 'purifier' || S.look === 'coffee') ? S.look : null;
  const key = `${look}|${ctrlM().toFixed(4)}|${P.W.toFixed(4)}|${P.H.toFixed(4)}|${S.face}`;
  if (spoutLook.userData.key === key) return;
  spoutLook.userData.key = key; disposeGroup(spoutLook);
  spoutArm.visible = !look;
  const own = meshIn(spoutLook);
  if (look === 'purifier') {
    own(new RoundedBoxGeometry(0.034, 0.022, 0.066, 3, 0.0095), mats.trim).position.set(0, 0, 0.029);
    own(new THREE.CylinderGeometry(0.0052, 0.0058, 0.012, 20), steel).position.set(0, -0.016, 0.035);
    own(new THREE.CircleGeometry(0.0036, 18).rotateX(Math.PI / 2), mats.tire).position.set(0, -0.02205, 0.035);
    own(new THREE.CircleGeometry(0.0032, 18).rotateX(-Math.PI / 2), mats.cup).position.set(0, 0.01105, 0.046); // a light on top of the bar
  } else if (look === 'coffee') {
    const hw = P.W - 0.002, up = Math.max(P.H - ctrlM() + 0.012, 0.03); // the whole front above the cup reaches out over it
    own(plateGeo(hw, 0.13, up, Math.min(0.026, hw / 4), Math.min(0.01, P.W * 0.05, P.H * 0.04)).applyMatrix4(ON_DECK), mats.foam).position.set(0, -0.012, 0.09);
    own(new THREE.CircleGeometry(0.024, 32).rotateX(Math.PI / 2), mats.tire).position.set(0, -0.01215, 0.038); // the brew head
    own(new THREE.CylinderGeometry(0.0042, 0.0052, 0.01, 20), steel).position.set(0, -0.017, 0.035);
    if (S.face === 'front') for (const x of [-0.013, 0.013]) own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.004, 28).rotateX(Math.PI / 2), steel).position.set(x, Math.max(0.02, (P.H - ctrlM()) * 0.55), 0.092); // its two buttons on the head's front
  }
}
/* slim water purifier: a narrow upright body with a lighter front panel, a touch panel on top at the front and a drip tray at its foot;
   the faucet bar is the outlet (setSpoutLook) */
function purifierGeo(group, W, D, H) {
  const own = meshIn(group), r = Math.min(0.024, W * 0.14), bev = Math.min(0.01, W * 0.06, H * 0.05);
  if (dv('form') === 'cyl') { // round: a column, the touch panel on its top, the same drip tray
    own(stadiumPlate(W, D, H, bev).applyMatrix4(ON_DECK), mats.foam);
    const m = Math.min(W, D), tw = m * 0.46, td = Math.min(0.05, m * 0.24);
    const trw = W * 0.8, trd = 0.06;
    own(new RoundedBoxGeometry(trw, 0.012, trd, 2, 0.004), mats.frame).position.set(0, 0.006, trd / 2 - 0.006);
    grille(own, trw - 0.012, trd - 0.012, 0.0121, 0, trd / 2 - 0.006);
    return;
  }
  own(plateGeo(W, D, H, r, bev).applyMatrix4(ON_DECK), mats.foam);
  const pw = W - 2 * r - 0.002, pb = Math.min(0.03, H * 0.1), pt = H - bev - 0.008;
  if (pw > 0.02) own(new THREE.ShapeGeometry(roundRect(pw, pt - pb, 0.006), 8).translate(0, pb, 0.00025), mats.trim); // front panel
  const tw = W - 2 * r - 0.012, td = Math.min(0.06, D * 0.2), zc = -bev - 0.006 - td / 2;
  const trw = W * 0.8, trd = 0.06; // drip tray
  own(new RoundedBoxGeometry(trw, 0.012, trd, 2, 0.004), mats.frame).position.set(0, 0.006, trd / 2 - 0.006);
  grille(own, trw - 0.012, trd - 0.012, 0.0121, 0, trd / 2 - 0.006);
}
/* coffee machine: the body, a clear water tank at the back with water in it, two buttons and a steel cup-warmer plate on top;
   the head over the cup and the drip tray are the outlet and tray (setSpoutLook, setTray) */
const topCtrlZ0 = (D) => (S.look === 'coffee' ? Math.min(0.032, D * 0.12) : Math.min(0.08, D * 0.25));
const topCtrlZ = (D) => (S.ctrlTop != null ? clamp((S.ctrlTop / 1000) * S.scale, 0.004, Math.max(0.004, D - 0.004)) : topCtrlZ0(D)); // set by hand: how far back from the front edge // a control on top: how far back from the front (a coffee machine's buttons sit at its front edge)
function coffeeGeo(group, W, D, H) {
  const own = meshIn(group), tD = Math.min(0.1, D * 0.24), r = Math.min(0.022, W * 0.1), bev = Math.min(0.01, W * 0.05, H * 0.04), front = D - tD;
  own(plateGeo(W, front, H, r, bev).applyMatrix4(ON_DECK), mats.foam);
  const tw = W - 2 * Math.max(r, 0.012), th = H * 0.78, tr = Math.min(0.014, tw * 0.2), y0 = 0.014;
  own(plateGeo(W, tD + 0.02, y0, r, 0.004).applyMatrix4(ON_DECK).translate(0, 0, -front + 0.02), mats.foam); // the tank's base
  own(plateGeo(tw, tD - 0.003, th, tr, 0.004).applyMatrix4(ON_DECK).translate(0, y0, -front - 0.001), mats.glass); // the tank
  own(plateGeo(tw - 0.008, tD - 0.011, th * 0.6, Math.max(tr - 0.004, 0.003), 0.003).applyMatrix4(ON_DECK).translate(0, y0 + 0.003, -front - 0.005), mats.water);
  own(plateGeo(tw + 0.002, tD - 0.001, 0.012, tr, 0.004).applyMatrix4(ON_DECK).translate(0, y0 + th, -front), mats.pad); // its lid
  if (S.face === 'front') { const yb = clamp(S.ctrl / 1000, 0.02, H - 0.02); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.003, 28).rotateX(Math.PI / 2), mats.trim).position.set(sx * 0.034, yb, 0.0012); } // the buttons on the front, at the set height
  else { const zb = -topCtrlZ(D); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.003, 28), mats.trim).position.set(sx * 0.034, H + 0.0012, zb); } // or on the top, near the front edge
}
/* air purifier: a rounded column on a dark recessed plinth; on top a dark control panel with a ring display at the front and the outlet
   grille behind it; rows of intake slits round the lower body */
function airPurifierGeo(group, W, D, H) {
  const own = meshIn(group), pl = Math.min(0.022, H * 0.04), r = Math.min(0.07, W * 0.22, D * 0.22), bev = Math.min(0.022, W * 0.07, D * 0.07, H * 0.05);
  if (dv('form') === 'cyl') { // round: a column on a dark base, the outlet grille over its top, a ring display at the front, slits all round
    own(stadiumPlate(W, D, H - pl, bev).applyMatrix4(ON_DECK).translate(0, pl, 0), mats.foam);
    own(stadiumPlate(W - 0.024, D - 0.024, pl + 0.006, 0.003).applyMatrix4(ON_DECK).translate(0, 0, -0.012), mats.pad);
    own(stadiumPlate(W * 0.8, D * 0.8, 0.002, 0).applyMatrix4(ON_DECK).translate(0, H - 0.0006, -D * 0.1), mats.tire);
    own(new THREE.RingGeometry(0.0095, 0.0118, 40).rotateX(-Math.PI / 2).translate(0, H + 0.0016, -Math.min(W, D) * 0.2), mats.cup);
    if (Math.abs(W - D) < 0.002) {
      const R = W / 2 + 0.0004, sy0 = pl + Math.min(0.05, H * 0.08), sh = (H - pl) * 0.56, n = Math.floor((2 * Math.PI * R) / 0.012), slits = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; slits.push([new THREE.PlaneGeometry(0.0034, sh).translate(0, sy0 + sh / 2, 0), new THREE.Matrix4().makeTranslation(R * Math.sin(a), 0, -D / 2 + R * Math.cos(a)).multiply(new THREE.Matrix4().makeRotationY(a))]); }
      own(mergeGeo(slits), mats.tire);
    }
    return;
  }
  own(plateGeo(W, D, H - pl, r, bev).applyMatrix4(ON_DECK).translate(0, pl, 0), mats.foam);
  own(plateGeo(W - 0.024, D - 0.024, pl + 0.006, Math.max(r - 0.012, 0.005), 0.003).applyMatrix4(ON_DECK).translate(0, 0, -0.012), mats.pad);
  const fw = W - 2 * bev, zc = -Math.min(0.08, D * 0.25), cw = Math.min(fw * 0.62, 0.17), cd = Math.min(0.056, D * 0.18);
  own(flatUp(cw, cd, cd * 0.45).translate(0, H + 0.0003, zc), mats.tire); // control panel
  const ui = [[new THREE.RingGeometry(0.0095, 0.0118, 40).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, H + 0.0005, zc)]];
  for (const x of [-0.046, -0.031, 0.031, 0.046]) if (Math.abs(x) < cw / 2 - 0.008) ui.push([new THREE.CircleGeometry(0.0026, 14).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(x, H + 0.0005, zc)]);
  own(mergeGeo(ui), mats.cup);
  const gz0 = zc - cd / 2 - 0.012, gz1 = -D + bev + 0.014, gw = fw - 0.024; // the outlet grille
  if (gz0 - gz1 > 0.04 && gw > 0.04) {
    own(flatUp(gw, gz0 - gz1, Math.min(0.03, r * 0.6)).translate(0, H + 0.0003, (gz0 + gz1) / 2), mats.tire);
    const slats = [], n = Math.floor((gw - 0.02) / 0.0095);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.0095, edge = Math.max(0, Math.abs(x) - (gw / 2 - Math.min(0.03, r * 0.6))), len = gz0 - gz1 - 0.012 - 2 * (Math.min(0.03, r * 0.6) - Math.sqrt(Math.max(0, Math.min(0.03, r * 0.6) ** 2 - edge ** 2)));
      if (len > 0.01) slats.push([new THREE.BoxGeometry(0.0028, 0.0022, len), new THREE.Matrix4().makeTranslation(x, H + 0.0011, (gz0 + gz1) / 2)]); }
    if (slats.length) own(mergeGeo(slats), mats.trim);
  }
  // intake slits on all four sides
  const sy0 = pl + Math.min(0.05, H * 0.08), sh = (H - pl) * 0.56, slits = [], pitch = 0.011;
  const face = (len, place) => { const n = Math.max(0, Math.floor((len - 2 * r - 0.012) / pitch)); for (let i = 0; i < n; i++) slits.push([new THREE.PlaneGeometry(0.0034, sh).translate(0, sy0 + sh / 2, 0), place((i - (n - 1) / 2) * pitch)]); };
  face(W, (t) => new THREE.Matrix4().makeTranslation(t, 0, 0.0003));
  face(W, (t) => new THREE.Matrix4().makeTranslation(t, 0, -D - 0.0003).multiply(new THREE.Matrix4().makeRotationY(Math.PI)));
  face(D, (t) => new THREE.Matrix4().makeTranslation(W / 2 + 0.0003, 0, -D / 2 + t).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)));
  face(D, (t) => new THREE.Matrix4().makeTranslation(-W / 2 - 0.0003, 0, -D / 2 + t).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)));
  if (slits.length) own(mergeGeo(slits), mats.tire);
}
/* tumbler: a body with a rounded foot, a slim dark seam, a lid a shade deeper with a rounded top, a drinking opening and a slide tab */
function tumblerGeo(group, W, H) {
  const own = meshIn(group), R = W / 2, lidH = Math.min(0.034, H * 0.18), seam = 0.0024, yb = H - lidH, V2 = THREE.Vector2, zc = -R;
  own(new THREE.LatheGeometry([[0, 0], [R * 0.9, 0], [R * 0.955, 0.0016], [R * 0.982, 0.006], [R, 0.022], [R, yb - seam]].map(([x, y]) => new V2(x, y)), 72).translate(0, 0, zc), mats.foam);
  own(new THREE.CylinderGeometry(R * 0.975, R * 0.975, seam + 0.001, 72, 1, true).translate(0, yb - seam / 2, zc), mats.tire);
  own(new THREE.LatheGeometry([[R, yb], [R, H - 0.007], [R * 0.99, H - 0.0035], [R * 0.965, H - 0.0008], [R * 0.93, H], [0, H]].map(([x, y]) => new V2(x, y)), 72).translate(0, 0, zc), mats.pad);
  own(new THREE.ShapeGeometry(ovalShape(R * 0.62, R * 0.26, 2.4), 24).rotateX(-Math.PI / 2), mats.tire).position.set(0, H + 0.0003, zc + R * 0.56);
  own(new RoundedBoxGeometry(R * 0.4, 0.003, R * 0.3, 2, 0.0012), mats.trim).position.set(0, H + 0.0012, zc + R * 0.1);
}
/* ---------- bags and lamps ---------- */
const luggageHandle = () => (S.ctrl / 1000) * S.scale; // the trolley handle's grip height when pulled out
/* suitcase: a hard shell with rounded corners and ribs, the zip seam round it, four spinner wheels (part of H), a carry handle on top
   and the trolley handle pulled out to its grip height (the control point) */
function luggageGeo(group, W, D, H) {
  const own = meshIn(group), wh = Math.min(0.07, H * 0.11), body = H - wh, r = Math.min(0.06, W * 0.15), bev = Math.min(0.025, D * 0.12);
  own(plateGeo(W, D, body, r, bev, 5).applyMatrix4(ON_DECK).translate(0, wh, 0), mats.foam);
  const ribs = [];
  for (const x of [-0.3, -0.1, 0.1, 0.3]) ribs.push([new RoundedBoxGeometry(0.012, body * 0.82, 0.004, 2, 0.0018), new THREE.Matrix4().makeTranslation(x * W, wh + body / 2, 0.0012)]);
  own(mergeGeo(ribs), mats.trim);
  own(plateGeo(W - 0.004, D - 0.004, 0.006, Math.max(r - 0.002, 0.004), 0.002, 2).applyMatrix4(ON_DECK).translate(0, wh + body * 0.5 - 0.003, -0.002), mats.tire); // the zip seam round the middle
  for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - 0.04), z = -0.035 - sz * (D - 0.07); own(new THREE.CylinderGeometry(wh * 0.38, wh * 0.38, 0.018, 20).rotateZ(Math.PI / 2).translate(x, wh * 0.38, z), mats.tire); own(new RoundedBoxGeometry(0.035, wh * 0.4, 0.03, 2, 0.006), mats.frame).position.set(x, wh * 0.78, z); }
  own(new RoundedBoxGeometry(0.12, 0.022, 0.03, 2, 0.01), mats.pad).position.set(0, H + 0.008, -D / 2); // carry handle
  const top = Math.max(luggageHandle() / S.scale, H + 0.08), zt = -D * 0.82;
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.008, top - H + 0.02, 12).translate(sx * 0.07, H + (top - H) / 2 - 0.01, zt), mats.frame);
  own(new RoundedBoxGeometry(0.17, 0.024, 0.032, 2, 0.01), mats.pad).position.set(0, top, zt); // the grip
}
const lampShade = new THREE.MeshStandardMaterial({ color: 0xf1e7d6, emissive: 0xffd9a0, emissiveIntensity: 0.35, roughness: 0.85, side: THREE.DoubleSide });
const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe2a8, emissiveIntensity: 1.2 });
/* where a worn backpack sits (body frame): its top just under the shoulders, its back panel on the person's back; bag frame is turned round */
function backFrame(P) {
  const A = S.A, D3 = dims(), top = P.shR.y - 0.008 * A.H / 1.6, z = -(A.chestD / 2 + 0.03); // the top level with the shoulders
  return { origin: new V3(0, top - D3.H, z - D3.D), top, z };
}
/* a flat band along a curve (body frame), w wide and t thick, lying across the normal nf(p); mapped into the bag frame by toBag */
/* a bag on the right shoulder (body frame): hung from just above the shoulder's top, swung out at the bottom clear of the hip.
   R turns the bag's frame into the body's (its width front to back, its face outward); origin is where its own origin goes */
function shoulderBagFrame(Pp) {
  const A = S.A, D3 = dims(), sh = Pp.shR, off = Math.min(0.06, 0.55 * (Math.abs(sh.x) - A.neckR)), top = bagTop(), bx = -(Math.max(A.hipW, A.waistW) / 2 + D3.D / 2 + 0.008); // the strap over the shoulder's top in toward the neck (a narrow child's shoulder: nearer the joint), so it hangs inside the arm
  const base = new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(0, 1, 0), new V3(-1, 0, 0)), pr = limbProfiles(A, PERSONAS[S.persona]);
  const at = (shift, phi) => { const apex = sh.clone().add(new V3(off - shift, 0.055, 0)), R = new THREE.Matrix4().makeRotationZ(-phi).multiply(base); return { R, origin: apex.clone().sub(new V3(0, top, -D3.D / 2).applyMatrix4(R)), apex }; };
  let phi = Math.atan2(sh.x + off - bx, Math.max(0.05, top - D3.H / 2)), shift = 0;
  for (let it = 0; it < 8; it++) { // a broad chest or waist: the strap slides out over the shoulder (up to just past the joint) so the bag's inner face stays off the body; past that the bag swings out
    const f = at(shift, phi); let need = 0, dphi = 0;
    for (let iv = 0; iv <= 10; iv++) for (const u of [-0.45, -0.22, 0, 0.22, 0.45]) { const v = iv / 10; const p = new V3(u * D3.W, v * D3.H, -D3.D).applyMatrix4(f.R).add(f.origin), n = Math.max(torsoHalfAt(A, Pp, p.y, p.z), bodySideAt(A, Pp, -1, p.y, pr, p.z)) + 0.005 + p.x; if (n > 0) { need = Math.max(need, n); dphi = Math.max(dphi, n / Math.max(0.05, f.apex.y - p.y)); } }
    if (need < 1e-4) break;
    const room = off + 0.02 - shift;
    if (room > 1e-4) shift += Math.min(need * 1.05, room); else phi += dphi * 1.1;
  }
  return at(shift, phi);
}
/* the right arm with a bag on its shoulder: hanging down outside it, elbow and wrist kept out past its outer face by their own thickness */
function shoulderBagArm(A, P) {
  const s = -1, sh = P.shR, bf = shoulderBagFrame(P), k = S.scale, Ri = bf.R.clone().invert(), sd = (p) => { const b = p.clone().sub(bf.origin).applyMatrix4(Ri).multiplyScalar(1 / k); return bagSectionSd(b.x, b.y, b.z) * k; }; // how far a point (body frame) is outside the bag
  const pr = limbProfiles(A, PERSONAS[S.persona]), J = jointSizes(pr), pole = new V3(s * 0.5, -0.25, -1), W = restWrist(A, P, s).add(new V3(0, 0.02, 0.02));
  const room = 0.02; // a little air between the arm and the bag, its straps coming up beside it
  for (let it = 0; it < 14; it++) { // s < 0: outward is -x
    const rc = armIK(sh, W, A, pole), F = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el));
    let need = Math.min(sd(rc.el) - J.el - 0.006 - room, sd(W) - A.forearmR - 0.008);
    for (const t of [0.3, 0.45, 0.6, 0.75, 0.9]) need = Math.min(need, (sd(sh.clone().lerp(rc.el, t)) - profAt(pr.arm[0], t) - 0.006) / (0.35 + 0.65 * t)); // the upper arm too, over the bag's top (a point up the arm moves less than the wrist)
    for (const t of [0.33, 0.67]) need = Math.min(need, sd(rc.el.clone().lerp(rc.wr, t)) - profAt(pr.arm[1], t) - 0.006);
    for (const [p, r] of hangingHand(A, W, F, s)) need = Math.min(need, sd(p) - r - 0.004); // and the hand beside it, its curled fingers too
    if (need >= 0) break; W.x += need * 1.15;
  }
  return { W, pole, rc: armIK(sh, W, A, pole) };
}
/* a shoulder bag's body as a signed distance (its own frame, unscaled: x along its width, y up from its bottom, z from its outer face at 0 in
   to -D): a hobo's crescent with its rounded edges, a tote's pillow, thin at its open top */
function bagSectionSd(x, y, z) {
  const k = S.scale, D3 = dims(), W = D3.W / k, D = D3.D / k, H = D3.H / k, dx = Math.abs(x) - W / 2;
  let d;
  if (S.look === 'hobo') {
    const bev = Math.min(0.035, D * 0.32), w = W - 2 * bev, h = H - 2 * bev, t = clamp((x / (0.4 * w) + 1) / 2, 0, 1), yt = 2 * bev + h * ((1 - t) ** 2 + 2 * 0.74 * t * (1 - t) + t * t); // the top: up to its corners, down in the middle
    const qy = Math.abs(y - yt / 2) - yt / 2 + bev, qz = Math.abs(z + D / 2) - D / 2 + bev;
    d = Math.hypot(Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qy, qz), 0) - bev;
  } else {
    const hf = toteHalf(0, clamp(y / H, 0, 1), D), e = Math.abs(z + D / 2) - hf;
    d = y > H ? Math.hypot(y - H, Math.max(0, e)) : y < 0 ? Math.hypot(y, Math.max(0, e)) : e;
  }
  return Math.max(d, dx);
}
/* shoulder straps for a bag worn on the shoulder: each from its two ends on the bag (bag frame, unscaled) up and over the top of the shoulder,
   lying on it across their width. Returns the paths in the bag's frame */
function shoulderStraps(ends, width, xs, gap = 0.0025) {
  const A = S.A, P0 = basePose(A, PP(), 0), k = S.scale, bf = shoulderBagFrame(P0), origin = bf.origin, toBody = (v) => v.clone().multiplyScalar(k).applyMatrix4(bf.R).add(origin), Ri = bf.R.clone().invert(), toBag = (v) => v.clone().sub(origin).applyMatrix4(Ri).multiplyScalar(1 / k);
  const pr = limbProfiles(A, PERSONAS[S.persona]), J = jointSizes(pr), arm = shoulderBagArm(A, P0).rc;
  torso.position.copy(P0.pelvis); torso.quaternion.setFromUnitVectors(UP, P0.spine); updateNeck(P0, A); ball(R.arms[0].sh, P0.shR.clone().addScaledVector(P0.spine, -0.25 * J.sh), J.sh); human.updateMatrixWorld(true); // the body as it will stand (this build may come before the pose)
  const skin = [R.torso, R.neck, R.arms[0].sh], sh = P0.shR, cap = { a: arm.sh.clone(), b: arm.el.clone(), prof: pr.arm[0] }; // the upper arm, as it will hang outside the bag
  return ends.map(([a, b], si) => {
    const A0 = toBody(a), B0 = toBody(b), x = bf.apex.x + xs[si], up = sh.y + 0.03, sa = Math.sign(A0.z - B0.z) || 1; // over the shoulder's top, in toward the neck, the two straps side by side; sa: the side (front +1, back -1) the first end is on
    const guide = [A0, A0.clone().lerp(new V3(x, up, sh.z + 0.06 * sa), 0.5), new V3(x, up + 0.02, sh.z + 0.05 * sa), new V3(x, up + 0.045, sh.z), new V3(x, up + 0.02, sh.z - 0.05 * sa), B0.clone().lerp(new V3(x, up, sh.z - 0.06 * sa), 0.5), B0];
    const C = new V3(x, sh.y - 0.05, sh.z), gn = guide.map((p, i) => (i === 0 || i === guide.length - 1 ? new V3(-1, 0.2, 0).normalize() : p.clone().sub(C).normalize()));
    const dr = drapeOnSkin(guide, gn, width, gap, skin, 64, { fixEnds: true, snap: (u) => 1 - smooth01((Math.abs(u - 0.5) - 0.12) / 0.08), caps: [cap] }); // over the top it rests on the shoulder; the legs hang straight from it, only kept off the body and the arm
    return { P: dr.P.map(toBag), N: dr.N.map((v) => v.clone().applyMatrix4(new THREE.Matrix4().extractRotation(Ri)).normalize()) };
  });
}
/* lays a strap on the body: points along a guide (body frame), each pushed out until the band, across its whole width, sits just off the skin
   (never into it, the shoulder's curve included), then smoothed so it runs without kinks or twists. Returns points and skin normals */
function drapeOnSkin(guide, guideN, width, gap, skin, n = 72, opt = {}) { // opt.fixEnds: the ends stay put; opt.snap(u): 1 where it rests on the skin, 0 where it is only kept off it; opt.caps: limbs (axis a-b, radius profile) to keep it off
  const curve = new THREE.CatmullRomCurve3(guide, false, 'centripetal'), rc = new THREE.Raycaster(), nm = new THREE.Matrix3(), snap = opt.snap || (() => 1), caps = opt.caps || [];
  const nAt = (p) => { const ds = guide.map((q) => q.distanceTo(p)), o = ds.map((_, i) => i).sort((i, j) => ds[i] - ds[j]), [i, j] = o, w = ds[j] / (ds[i] + ds[j] + 1e-9); return guideN[i].clone().multiplyScalar(w).addScaledVector(guideN[j], 1 - w).normalize(); };
  const hit = (o, d) => { const from = human.localToWorld(o.clone().addScaledVector(d, 0.2)), to = human.localToWorld(o.clone().addScaledVector(d, -0.08)); rc.set(from, to.clone().sub(from).normalize()); rc.far = 0.28; const h = rc.intersectObjects(skin, false)[0]; if (!h) return null; nm.getNormalMatrix(h.object.matrixWorld); const nw = h.face.normal.clone().applyMatrix3(nm).normalize(), pl = human.worldToLocal(h.point.clone()), nl = human.worldToLocal(h.point.clone().add(nw)).sub(pl).normalize(); return { p: pl, n: nl.dot(d) < 0 ? nl.negate() : nl }; };
  let P = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(i / n)), N = P.map((p) => nAt(p));
  const i0 = opt.fixEnds ? 1 : 0, i1 = opt.fixEnds ? n - 1 : n;
  const lift = () => {
    for (let i = i0; i <= i1; i++) {
      const T = (i < n ? P[i + 1].clone().sub(P[i]) : P[i].clone().sub(P[i - 1])).normalize(), d = N[i], b = new V3().crossVectors(T, d).normalize();
      let need = -Infinity, ns = new V3();
      for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) { const o = P[i].clone().addScaledVector(b, k * width), h = hit(o, d); if (h) { need = Math.max(need, h.p.clone().sub(P[i]).dot(d) + gap); ns.add(h.n); } } // the skin's height under each part of the band
      if (need > -Infinity) { const w = need > 0 ? 1 : snap(i / n); if (w > 0) { P[i].addScaledVector(d, need * w); if (ns.lengthSq() > 1e-9) N[i] = N[i].clone().lerp(ns.normalize(), 0.6 * w).normalize(); } } // under the skin: out; above it: down onto it only where it rests
    }
  };
  const offCaps = () => { // out of each limb, straight away from its axis
    for (const c of caps) {
      const u = c.b.clone().sub(c.a), L = Math.max(u.length(), 1e-6); u.multiplyScalar(1 / L);
      for (let i = i0; i <= i1; i++) {
        const t = clamp(P[i].clone().sub(c.a).dot(u) / L, 0, 1); if (t <= 0) continue;
        const q = c.a.clone().addScaledVector(u, t * L), v = P[i].clone().sub(q), dd = v.length(), r = profAt(c.prof, t) + gap + 0.002; if (dd >= r || dd < 1e-6) continue;
        v.multiplyScalar(1 / dd); P[i].copy(q).addScaledVector(v, r); N[i] = N[i].clone().lerp(v, 0.8).normalize();
      }
    }
  };
  const smooth = (A, k) => A.map((v, i) => (i === 0 || i === A.length - 1 ? v.clone() : v.clone().multiplyScalar(1 - k).addScaledVector(A[i - 1].clone().add(A[i + 1]), k / 2)));
  for (let it = 0; it < 6; it++) { lift(); offCaps(); P = smooth(smooth(P, 0.5), 0.5); N = smooth(smooth(N, 0.6), 0.6).map((v) => v.normalize()); }
  lift(); offCaps(); lift(); // last: nothing left under the skin or in a limb after the smoothing
  return { P, N };
}
/* a flat band through given points with given up-normals (body frame), carried into the bag's frame by xf */
function bandAlong(P, N, w, t, xf, taperFrom = 0.75) {
  const pos = [], idx = [], ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]], n = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n, T = (i < n ? P[i + 1].clone().sub(P[i]) : P[i].clone().sub(P[i - 1])).normalize(), b = new V3().crossVectors(N[i], T).normalize(), nn = new V3().crossVectors(T, b).normalize(), taper = 1 - 0.35 * Math.max(0, (u - taperFrom) / (1 - taperFrom));
    for (const [a, c] of ring) pos.push(...xf(P[i].clone().addScaledVector(b, (a * w) / 2 * taper).addScaledVector(nn, (c * t) / 2)).toArray());
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b2 = i * 4 + ((k + 1) % 4), c = a + 4, d = b2 + 4; idx.push(a, c, b2, b2, c, d); }
  idx.push(0, 1, 2, 0, 2, 3); const e = n * 4; idx.push(e, e + 2, e + 1, e, e + 3, e + 2); // the ends closed
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let WORN_STRAPS = null; // a worn backpack's straps as laid on the body (body frame), for the arms to hang clear of them
/* backpack: a soft rounded body with a front pocket and its zip, a grab handle on top, padded shoulder straps; worn, the straps run from the
   top of the back panel over the shoulders and down the chest to the bottom corners */
function backpackGeo(group, W, D, H) {
  const own = meshIn(group);
  // a soft daypack: square shoulders at the bottom, a domed top, puffed edges, a little thinner toward the top
  const soft = (w, h, d, rb, dome, thin) => { // an outline (x across, y up) extruded front to back with a pillowy bevel; front face at z = 0
    const bs = Math.min(0.022, w * 0.08, h * 0.08), bt = d * 0.24, iw = w - 2 * bs, ih = h - 2 * bs, r = Math.min(rb, iw / 2), sh = new THREE.Shape();
    const rt = dome ? Math.min(iw * 0.34, ih * 0.4) : r, yd = ih - rt; // the top corners: a big round on a pack, the same as the bottom on a pocket
    sh.moveTo(-iw / 2 + r, 0); sh.lineTo(iw / 2 - r, 0); sh.quadraticCurveTo(iw / 2, 0, iw / 2, r); sh.lineTo(iw / 2, yd);
    if (dome) { sh.absarc(iw / 2 - rt, yd, rt, 0, Math.PI / 2, false); sh.lineTo(-iw / 2 + rt, ih); sh.absarc(-iw / 2 + rt, yd, rt, Math.PI / 2, Math.PI, false); } else { sh.quadraticCurveTo(iw / 2, ih, iw / 2 - r, ih); sh.lineTo(-iw / 2 + r, ih); sh.quadraticCurveTo(-iw / 2, ih, -iw / 2, yd); }
    sh.lineTo(-iw / 2, r); sh.quadraticCurveTo(-iw / 2, 0, -iw / 2 + r, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.002, d - 2 * bt), bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: 6, curveSegments: 40 });
    g.translate(0, bs, -(d - 2 * bt) - bt);
    if (thin) { const ps = g.attributes.position; for (let i = 0; i < ps.count; i++) { const t = clamp(ps.getY(i) / h, 0, 1); ps.setZ(i, -d + (ps.getZ(i) + d) * (1 - thin * t * t)); } }
    g.computeVertexNormals(); return { g, yd: yd + bs, bs, rt };
  };
  const body = soft(W, H, D, Math.min(0.045, W * 0.16), true, 0.28);
  own(body.g, mats.foam);
  const frontZ = (y) => -D + D * (1 - 0.28 * (y / H) ** 2); // where the front face is at height y
  const pw = W * 0.74, ph = H * 0.4, py = H * 0.05, pd = Math.min(0.05, D * 0.36); // the front pocket, sewn on low down
  const pk = soft(pw, ph, pd, Math.min(0.04, pw * 0.18), false, 0);
  own(pk.g.translate(0, py, frontZ(py + ph / 2) + pd * 0.82), mats.foam);
  const pz = frontZ(py + ph / 2) + pd * 0.82 + 0.0006; // its zip, straight across under the top edge
  own(sweepGeo([new V3(-pw * 0.4, py + ph - pk.bs * 1.6, pz), new V3(pw * 0.4, py + ph - pk.bs * 1.6, pz)], rrectProfile(0.0012, 0.0016, 0.0006)), mats.tire);
  { // the main zip: up one side, round the top corners and down the other, just in from the edge
    const ex = W / 2 - body.bs * 1.5, et = H - body.bs * 1.5, rr = Math.max(0.01, body.rt - body.bs * 0.5), cy = et - rr, y0 = Math.max(H * 0.42, cy - 0.06), zp = [];
    for (let i = 0; i <= 6; i++) zp.push(new V3(ex, y0 + (cy - y0) * (i / 6), 0));
    for (let i = 1; i <= 12; i++) { const a = (Math.PI / 2) * (i / 12); zp.push(new V3(ex - rr + rr * Math.cos(a), cy + rr * Math.sin(a), 0)); }
    for (let i = 1; i < 8; i++) zp.push(new V3(ex - rr - (2 * (ex - rr)) * (i / 8), et, 0));
    for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (Math.PI / 2) * (i / 12); zp.push(new V3(-ex + rr + rr * Math.cos(a), cy + rr * Math.sin(a), 0)); }
    for (let i = 1; i <= 6; i++) zp.push(new V3(-ex, cy - (cy - y0) * (i / 6), 0));
    own(sweepGeo(zp.map((p) => (p.z = frontZ(p.y) + 0.0008, p)), rrectProfile(0.0012, 0.0016, 0.0006)), mats.tire);
  }
  own(sweepGeo(Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (i / 20); return new V3(Math.cos(a) * 0.028, H - 0.006 + Math.sin(a) * 0.05, 0); }), rrectProfile(0.0016, 0.012, 0.0012)).translate(0, 0, -D * 0.72), mats.pad); // the top loop, a strap of webbing
  const worn = S.place === 'back' && S.A;
  if (!worn) { for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.055, H * 0.7, 0.014, 2, 0.006), mats.pad).position.set(sx * W * 0.25, H * 0.5, -D - 0.006); return; } // straps lying on the back panel
  const P0 = basePose(S.A, PP(), 0), f = backFrame(P0), toBag = (v) => new V3(-(v.x - f.origin.x), v.y - f.origin.y, -(v.z - f.origin.z)); // body frame to bag frame
  // the straps lie on the body: each guide point is found by casting in toward the torso and sitting the band just on its skin
  const J0 = jointSizes(limbProfiles(S.A, PERSONAS[S.persona]));
  torso.position.copy(P0.pelvis); torso.quaternion.setFromUnitVectors(UP, P0.spine); updateNeck(P0, S.A); [P0.shR, P0.shL].forEach((c, i) => ball(R.arms[i].sh, c.clone().addScaledVector(P0.spine, -0.25 * J0.sh), J0.sh)); human.updateMatrixWorld(true); // the body as it will stand (this build may come before the pose)
  const skin = [R.torso, R.neck, R.band, ...R.arms.map((a) => a.sh)]; // the arms hang clear outside the straps (restWrist reads where they run: WORN_STRAPS)
  WORN_STRAPS = [];
  const rc = new THREE.Raycaster(), nm = new THREE.Matrix3(), onSkin = (o, dir, gap) => { // o, dir in the body frame: the first skin met coming in from outside along dir, and the skin's own normal there
    const d = dir.clone().normalize(), from = human.localToWorld(o.clone().addScaledVector(d, 0.45)), to = human.localToWorld(o.clone());
    rc.set(from, to.sub(from).normalize()); rc.far = 0.6; const h = rc.intersectObjects(skin, false)[0];
    if (!h) return { p: o.clone().addScaledVector(d, 0.12), n: d };
    nm.getNormalMatrix(h.object.matrixWorld); const nw = h.face.normal.clone().applyMatrix3(nm).normalize(), n = human.worldToLocal(h.point.clone().add(nw)).sub(human.worldToLocal(h.point.clone())).normalize();
    if (n.dot(d) < 0) n.negate();
    return { p: human.worldToLocal(h.point.clone()).addScaledVector(n, gap), n };
  };
  for (const s of [-1, 1]) {
    const sh = s < 0 ? P0.shR : P0.shL, sx = Math.sign(sh.x), ax = Math.abs(sh.x), g = 0.0045, X = (k) => sx * ax * k;
    const G = [ // over the shoulder by the neck, flat down the chest just inside the armpit, round the side under it, back to the bag's bottom corner
      onSkin(new V3(X(0.5), sh.y - 0.06, sh.z - 0.02), new V3(0, 0.35, -1), g + 0.004),
      onSkin(new V3(X(0.52), sh.y - 0.1, sh.z - 0.02), new V3(0, 1, -0.45), g + 0.007),
      onSkin(new V3(X(0.53), sh.y - 0.1, sh.z), new V3(0, 1, 0), g + 0.008), // the top of the shoulder
      onSkin(new V3(X(0.54), sh.y - 0.1, sh.z + 0.02), new V3(0, 1, 0.5), g + 0.007),
      onSkin(new V3(X(0.56), sh.y - 0.06, 0), new V3(0, 0.2, 1), g + 0.004),
      ...[0.09, 0.12, 0.15, 0.18].map((dy, i) => onSkin(new V3(X(0.58 + i * 0.02), sh.y - dy, 0), new V3(sx * 0.08 * i, 0, 1), g + 0.003)), // down the chest, closely, so it never cuts in over the curve
      onSkin(new V3(X(0.68), sh.y - 0.21, 0), new V3(sx * 0.4, 0, 1), g),
      onSkin(new V3(X(0.55), sh.y - 0.25, 0), new V3(sx, 0, 0.35), g + 0.004),
      onSkin(new V3(X(0.55), sh.y - 0.28, -0.02), new V3(sx, 0, -0.6), g + 0.004),
    ];
    const pts = [new V3(sx * 0.05, f.top - 0.09, f.z + 0.005), new V3(sx * 0.052, f.top - 0.045, f.z + 0.005), ...G.map((q) => q.p), new V3(sx * (dims().W / 2 - 0.035), f.origin.y + 0.05, f.z + 0.004)];
    const ns = [new V3(0, 0, -1), new V3(0, 0.1, -1), ...G.map((q) => q.n), new V3(sx, 0, -0.4)].map((v) => v.normalize());
    const dr = drapeOnSkin(pts, ns, 0.048, 0.004, skin); // on the skin all the way, its whole width, down to the bag's bottom corner
    { const a0 = new V3(sx * 0.05, f.top - 0.11, f.z - 0.004), a1 = new V3(sx * (dims().W / 2 - 0.04), f.origin.y + 0.035, f.z - 0.004); // both ends sewn into the back panel: the band runs on from the skin across the small air gap into the bag
      if (dr.P[0].z > a0.z + 0.003) { dr.P.unshift(a0); dr.N.unshift(new V3(0, 0, -1)); } if (dr.P[dr.P.length - 1].z > a1.z + 0.003) { dr.P.push(a1); dr.N.push(new V3(0, 0, -1)); } }
    WORN_STRAPS.push({ s, t: 0.005, P: dr.P.flatMap((v, i, A) => { const T = (i < A.length - 1 ? A[i + 1].clone().sub(v) : v.clone().sub(A[i - 1])).normalize(), bb = new V3().crossVectors(dr.N[i], T).normalize(); return [v.clone().addScaledVector(bb, 0.024), v.clone().addScaledVector(bb, -0.024)]; }) }); // both edges of the band
    own(bandAlong(dr.P, dr.N, 0.048, 0.005, toBag), mats.pad);
  }
}
/* pouch: a soft flat case, its edges puffed, a zip along the top with a pull */
/* ---------- round-ended outlines, bags, eyewear, helmet, robot vacuum, speaker, mushroom lamp ---------- */
/* a stadium: a rectangle with fully round ends (a circle when w = d); in its own plane x across, y from 0 to d */
function stadiumShape(w, d) { // drawn as points with no repeated corner: a repeated point bends the bevel and shaves one side
  const r = Math.min(w, d) / 2, pts = [], n = 32, V2 = THREE.Vector2;
  if (w <= d) { // round ends front and back
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; pts.push(new V2(r * Math.cos(a), d - r + r * Math.sin(a))); }
    for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; pts.push(new V2(r * Math.cos(a), r + r * Math.sin(a))); }
  } else { const cx = w / 2 - r;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI; pts.push(new V2(cx + r * Math.cos(a), r + r * Math.sin(a))); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI; pts.push(new V2(-cx + r * Math.cos(a), r + r * Math.sin(a))); }
  }
  const out = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 1e-7);
  if (out.length > 2 && out[0].distanceTo(out[out.length - 1]) < 1e-7) out.pop();
  return new THREE.Shape(out);
}
/* a slab with that outline, t thick (lay it on deck with ON_DECK: front at z 0, back at −d) */
const stadiumPlate = (w, d, t, bev = 0, seg = 3) => new THREE.ExtrudeGeometry(stadiumShape(Math.max(w - 2 * bev, 0.0004), Math.max(d - 2 * bev, 0.0004)), { depth: Math.max(t - 2 * bev, 0.0001), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 48 }).translate(0, bev, bev);
const tubeAlong = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 10, false);
const bagMat = () => (dv('mat') === 'leather' ? mats.leather : mats.foam);
const BAG_DROP = { tote: 0.15, hobo: 0.22, shopbag: 0.12, brief: 0.045, kbell: -0.006 }; // how far the handle rises over the bag (m, at 100%)
const kbTube = () => Math.max(0.012, (S.w / 1000) * (S.scale || 1) * 0.085); // a kettlebell's handle radius (scaled)
const bagDrop = () => S.look === 'iron' ? -0.015 : (S.look === 'brief' && S.style === 'box' && S.place !== 'back' ? 0.085 : S.look === 'kbell' && S.place !== 'back' ? -kbTube() / (S.scale || 1) : (S.place === 'back' ? { tote: 0.27, hobo: 0.25 } : BAG_DROP)[S.look] || 0); // the strap rises higher to go over a shoulder
const bagTop = () => (S.h / 1000 + bagDrop()) * S.scale; // from its bottom up to where the hand (or the shoulder) holds the handles
/* a soft sewn body: a grid over its face, front and back pushed apart by half(u, v) (u -1..1 across, v 0..1 up), stitched round the rim */
function pillowGeo(W, H, zc, half, nx = 28, ny = 28) {
  const pos = [], idx = [], N = (nx + 1) * (ny + 1);
  for (const sgn of [1, -1]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = (2 * i) / nx - 1, v = j / ny; pos.push((u * W) / 2, v * H, zc + sgn * half(u, v)); }
  const f = (i, j) => j * (nx + 1) + i, b = (i, j) => N + f(i, j), P = (k) => new V3(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]);
  const tri = (a, c, d, out) => { const n = new V3().crossVectors(P(c).sub(P(a)), P(d).sub(P(a))); if (n.dot(out) < 0) idx.push(a, d, c); else idx.push(a, c, d); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    idx.push(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j), f(i + 1, j + 1), f(i, j + 1));
    idx.push(b(i, j), b(i + 1, j + 1), b(i + 1, j), b(i, j), b(i, j + 1), b(i + 1, j + 1));
  }
  const rim = (k0, k1, out) => { tri(f(...k0), f(...k1), b(...k1), out); tri(f(...k0), b(...k1), b(...k0), out); };
  for (let i = 0; i < nx; i++) { rim([i, 0], [i + 1, 0], new V3(0, -1, 0)); rim([i, ny], [i + 1, ny], new V3(0, 1, 0)); }
  for (let j = 0; j < ny; j++) { rim([0, j], [0, j + 1], new V3(-1, 0, 0)); rim([nx, j], [nx, j + 1], new V3(1, 0, 0)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a flat band (a cotton strap) along a smooth path: wide by thick, its flat face turning from n0 at its two ends to n1 along its middle */
function ribbonAlong(pts, wide, thick, n0, n1, seg = 56) {
  const cv = new THREE.CatmullRomCurve3(pts), pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, p = cv.getPointAt(u), T = cv.getTangentAt(u), k = smooth01(clamp((Math.min(u, 1 - u) - 0.1) / 0.22, 0, 1));
    const n = n0.clone().lerp(n1, k); n.addScaledVector(T, -n.dot(T)).normalize(); const wd = new V3().crossVectors(T, n).normalize();
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(...p.clone().addScaledVector(wd, (a * wide) / 2).addScaledVector(n, (c * thick) / 2).toArray());
  }
  for (let i = 0; i < seg; i++) for (let q = 0; q < 4; q++) { const a = i * 4 + q, b = i * 4 + ((q + 1) % 4), c = a + 4, d = b + 4; idx.push(a, b, d, a, d, c); }
  const e = seg * 4; idx.push(0, 2, 1, 0, 3, 2, e, e + 1, e + 2, e, e + 2, e + 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a tote's half thickness at (u across, -1..1; v up, 0..1): thin at its seams and its open top, as full as D lower down */
const toteHalf = (u, v, D, t0 = 0.0009) => t0 + (D / 2 - t0) * Math.pow(Math.max(0, 1 - Math.abs(u) ** 3), 0.6) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.8))), 0.75) * (1 - 0.85 * smooth01(clamp((v - 0.9) / 0.1, 0, 1)));
/* tote bag: a flat canvas bag, thin at its seams and its open top and a little full lower down (D: as full as it gets); two flat cotton
   straps sewn inside the top hem, lying flat on the bag and turning to lie flat over the shoulder (or across the fingers); your image
   printed on the front, following the cloth */
function toteGeo(group, W, D, H) {
  const own = meshIn(group), hd = bagDrop(), m = bagMat(), half = (u, v) => toteHalf(u, v, D);
  own(pillowGeo(W, H, -D / 2, half), m);
  const pw = W * 0.78, ph = H * 0.62, y0 = H * 0.5 - ph / 2, im = userImgMat('bag', pw, ph);
  if (im) { // the print: a patch of the front face, lifted off it a hair
    const n = 20, pos = [], uv = [], idx = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = -pw / 2 + (pw * i) / n, y = y0 + (ph * j) / n; pos.push(x, y, -D / 2 + half((2 * x) / W, y / H) + 0.0006); uv.push(i / n, j / n); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    own(g, im).userData.decal = true; // left out of the model files
  }
  const sw = Math.min(0.032, W * 0.085), st = 0.0022, ax = 0.22 * W, side = sw / 2 + 0.001;
  if (S.place === 'back' && S.A) { // on the shoulder: both straps up from inside the hem and over the shoulder's top side by side, lying on it
    const zf = (zs, y) => -D / 2 + zs * (half((2 * ax) / W, y / H) + st / 2 + 0.0004);
    const ends = [1, -1].map((zs) => [new V3(-ax, H - 0.03, zf(zs, H - 0.03)), new V3(ax, H - 0.03, zf(zs, H - 0.03))]);
    shoulderStraps(ends, sw, [-side, side], st / 2 + 0.0014).forEach(({ P, N }) => own(bandAlong(P, N, sw, st, (v) => v, 2), m));
    return;
  }
  for (const zs of [1, -1]) { // the front strap and the back one: up from inside the hem, side by side where they cross the top
    const zf = (y) => -D / 2 + zs * (half((2 * ax) / W, y / H) + st / 2 + 0.0004), zt = -D / 2 + zs * side;
    const pts = [new V3(-ax, H - 0.04, zf(H - 0.04)), new V3(-ax, H - 0.005, zf(H - 0.005)), new V3(-ax * 0.82, H + 0.42 * hd, (zf(H) + zt) / 2), new V3(-ax * 0.3, H + 0.94 * hd, zt), new V3(0, H + hd, zt)];
    own(ribbonAlong([...pts, ...pts.slice(0, -1).reverse().map((p) => new V3(-p.x, p.y, p.z))], sw, st, new V3(0, 0, zs), new V3(0, 1, 0)), m);
  }
}
/* hobo bag: a slouchy crescent, deep in the middle and narrow at its two top corners, on one strap */
function hoboGeo(group, W, D, H) {
  const own = meshIn(group), m = bagMat(), bev = Math.min(0.035, D * 0.32), w = W - 2 * bev, h = H - 2 * bev, s = new THREE.Shape();
  s.moveTo(-0.4 * w, h); s.quadraticCurveTo(-0.56 * w, 0.78 * h, -0.5 * w, 0.42 * h); s.quadraticCurveTo(-0.44 * w, 0, 0, 0); s.quadraticCurveTo(0.44 * w, 0, 0.5 * w, 0.42 * h); s.quadraticCurveTo(0.56 * w, 0.78 * h, 0.4 * w, h); s.quadraticCurveTo(0, 0.74 * h, -0.4 * w, h);
  own(new THREE.ExtrudeGeometry(s, { depth: Math.max(D - 2 * bev, 0.002), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 28 }).translate(0, bev, -(D - bev)), m);
  const hd = bagDrop(), cx = 0.4 * w, y0 = H - bev * 0.6;
  if (S.place === 'back' && S.A) { const [{ P }] = shoulderStraps([[new V3(-cx, y0, -D / 2), new V3(cx, y0, -D / 2)]], 0.016, [0], 0.009); own(tubeAlong(P, 0.008, 72), m); return; } // on the shoulder: the strap lies over its top, its legs down past the front and back of the arm
  own(tubeAlong([new V3(-cx, y0, -D / 2), new V3(-cx * 0.8, y0 + 0.55 * hd, -D / 2), new V3(-cx * 0.25, y0 + 0.97 * hd, -D / 2), new V3(0, H + hd, -D / 2), new V3(cx * 0.25, y0 + 0.97 * hd, -D / 2), new V3(cx * 0.8, y0 + 0.55 * hd, -D / 2), new V3(cx, y0, -D / 2)], 0.008), m);
}
/* eyewear on the face. The finished head's front is read once as a height map, so a frame is set on the face instead of through it: an
   acetate front (horn-rim glasses, square or round sunglasses) rests its bridge on the nose, a wire frame (thin, half-rim, aviator) stands
   on two nose pads. Every front leans in at the bottom and curves a little round the face; the temples run back over the ears */
let FACE_MAP = null;
function faceZ(x, y) { // head units: the skin's frontmost z at (x, y) — the face toward +z — or -9 off the head
  if (!FACE_MAP) {
    const g = GEO.head, p = g.attributes.position.array, ix = g.index.array, N = 0.004, x0 = -0.44, y0 = -0.62, nx = 221, ny = 281, z = new Float32Array(nx * ny).fill(-9);
    for (let t = 0; t < ix.length; t += 3) { // every triangle drawn into a depth buffer seen from the front
      const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], by = p[b + 1], bz = p[b + 2], cx = p[c], cy = p[c + 1], cz = p[c + 2];
      if (az < -0.05 && bz < -0.05 && cz < -0.05) continue; // the back of the head is never in front
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-12) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / N)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / N));
      const j0 = Math.max(0, Math.ceil((Math.min(ay, by, cy) - y0) / N)), j1 = Math.min(ny - 1, Math.floor((Math.max(ay, by, cy) - y0) / N));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const X = x0 + i * N, Y = y0 + j * N, u = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / d, v = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / d, w = 1 - u - v;
        if (u < -1e-7 || v < -1e-7 || w < -1e-7) continue;
        const Z = u * az + v * bz + w * cz, k = j * nx + i; if (Z > z[k]) z[k] = Z;
      }
    }
    FACE_MAP = { z, N, x0, y0, nx, ny };
  }
  const { z, N, x0, y0, nx, ny } = FACE_MAP, fx = (x - x0) / N, fy = (y - y0) / N;
  if (fx < 0 || fy < 0 || fx > nx - 1.001 || fy > ny - 1.001) return -9;
  const i = Math.floor(fx), j = Math.floor(fy);
  return Math.max(z[j * nx + i], z[j * nx + i + 1], z[(j + 1) * nx + i], z[(j + 1) * nx + i + 1]); // the highest of the four round it, so a thin ridge never slips between them
}
/* the lens outlines: n is how square (2 an oval, 4 and up nearly a rectangle); taper narrows the outer bottom; droop is the aviator's teardrop */
const EYE_FORMS = {
  thin: { n: 2.6, metal: true, taper: 0.1 }, half: { n: 2.6, metal: true, taper: 0.1 }, horn: { n: 2.9, bt: 0.3, bar: 1, taper: 0.1 },
  square: { n: 4.4, taper: 0.16, bt: 0, bar: 1.3 }, round: { n: 2.12, bt: 0.62, bar: 0.9, under: true }, aviator: { nTop: 3, nBot: 2, droop: 0.26, metal: true, dbl: true },
};
const eyeForm = () => (S.shape === 'sunglasses' ? dv('sform') || 'square' : dv('gtype') || (S.look === 'smart' ? 'horn' : 'thin'));
function glassesSize() { // m: lenses, rims, the bridge between the lenses, the lens centres (cx from the middle), the whole front
  const sun = S.shape === 'sunglasses', f = eyeForm(), F0 = EYE_FORMS[f] || EYE_FORMS.thin, F = S.look === 'smart' && f === 'horn' ? { ...F0, n: 4.6, taper: 0.05, bt: 0 } : F0; // the smart frame's acetate front squared off
  const lw = (dv('lensW') || (sun ? 52 : 46)) / 1000, lh = (dv('lensH') || (sun ? 44 : 36)) / 1000, t = (dv('rimT') || 1.5) / 1000;
  const bw = { thin: 0.018, half: 0.017, horn: 0.02, square: 0.019, round: 0.02, aviator: 0.015 }[f] || 0.018;
  if (F.metal) { const end = 0.006; return { f, F, lw, lh, t, bw, cx: bw / 2 + t + lw / 2, ts: t, tt: t, tb: t, end, W: bw + 2 * lw + 4 * t + 2 * end, H: lh + 2 * t }; }
  const ts = t, tt = t * 1.3, tb = t * 0.8, ti = t * 0.7, end = 0.0015; // an acetate front: a deeper brow, a slimmer bottom and nose side
  return { f, F, lw, lh, t, bw, cx: bw / 2 + lw / 2, ts, tt, tb, ti, end, W: bw + 2 * lw + 2 * ts + 2 * end, H: lh + tt + tb };
}
function lensOutline(F, w, h, seg = 96) { // the right lens (outer side toward +x) boxed to w × h round its centre, counterclockwise from the outer middle
  const raw = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = s >= 0 ? F.nTop || F.n : F.nBot || F.n;
    let x = Math.sign(c) * Math.abs(c) ** (2 / n), y = Math.sign(s) * Math.abs(s) ** (2 / n);
    if (F.taper && y < 0) x *= 1 - F.taper * -y * (x < 0 ? 1.4 : 0.8); // wider at the top: the bottom narrows, most on the nose side
    if (F.droop && y < 0) y *= 1 + F.droop * x;
    raw.push([x, y]);
  }
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, y] of raw) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return raw.map(([x, y]) => new THREE.Vector2(((x - (x0 + x1) / 2) / (x1 - x0)) * w, ((y - (y0 + y1) / 2) / (y1 - y0)) * h));
}
const ccw = (pts, want = true) => (THREE.ShapeUtils.isClockWise(pts) === want ? pts.slice().reverse() : pts.slice()); // want counterclockwise (true) or clockwise
const mirrorX = (pts) => pts.map((p) => new THREE.Vector2(-p.x, p.y));
const shiftPts = (pts, dx, dy = 0) => pts.map((p) => new THREE.Vector2(p.x + dx, p.y + dy));
function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; }
function plateGeoOf(outer, holes, depth, bev = 0) { // an outline with holes, extruded depth deep from z = 0
  const sh = new THREE.Shape(ccw(outer));
  for (const h of holes) sh.holes.push(new THREE.Path(ccw(h, false)));
  const b = Math.min(bev, depth / 3);
  return new THREE.ExtrudeGeometry(sh, { depth: Math.max(depth - 2 * b, 0.0002), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, b);
}
function barAlong(pts, w, h0, h1, seg = 48) { // a flat bar w thick and h0 tall at its start, tapering to h1, swept along a smooth path with its height kept upright
  const cv = new THREE.CatmullRomCurve3(pts), pos = [], idx = [], up = new V3(0, 1, 0);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, p = cv.getPointAt(u), T = cv.getTangentAt(u), N = new V3().crossVectors(T, up).normalize(), U = new V3().crossVectors(N, T).normalize(), h = h0 + (h1 - h0) * smooth01(u * 1.5);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(...p.clone().addScaledVector(N, (a * w) / 2).addScaledVector(U, (b * h) / 2).toArray());
  }
  for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = a + 4, d = b + 4; idx.push(a, d, b, a, c, d); }
  const e = seg * 4; idx.push(0, 1, 2, 0, 2, 3, e, e + 2, e + 1, e, e + 3, e + 2); // the two ends
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a real mirror: the scene drawn again from the camera's reflection in the glass's plane, into a texture laid on the glass (as three's Reflector does).
   Seen from behind, in an orthographic view or in the line drawing, it shows plain silver instead */
function planarMirror(geo) {
  const rt = new THREE.WebGLRenderTarget(768, 768, { samples: 4, type: THREE.HalfFloatType }), vcam = new THREE.PerspectiveCamera(), texM = new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: rt.texture }, textureMatrix: { value: texM }, on: { value: 0 }, bg: { value: new THREE.Color() } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; void main() { vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float on; uniform vec3 bg; varying vec4 vUv; void main() { vec4 t = texture2DProj(tDiffuse, vUv); vec3 c = (t.rgb + bg * (1.0 - t.a)) * 0.9; gl_FragColor = vec4(mix(vec3(0.62, 0.65, 0.68), c, on), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  });
  const mesh = new THREE.Mesh(geo, mat), N = new V3(), P0 = new V3(), C0 = new V3(), view = new V3(), look = new V3(), tgt = new V3(), Rm = new THREE.Matrix4(), plane = new THREE.Plane(), clip = new THREE.Vector4(), qv = new THREE.Vector4();
  mesh.userData.mirror = true;
  mesh.onBeforeRender = (renderer, scn, camera) => {
    mat.uniforms.on.value = 0;
    if (!camera.isPerspectiveCamera || scn.overrideMaterial || renderer.getRenderTarget()) return; // only the main picture, in perspective
    P0.setFromMatrixPosition(mesh.matrixWorld); C0.setFromMatrixPosition(camera.matrixWorld); Rm.extractRotation(mesh.matrixWorld); N.set(0, 0, 1).applyMatrix4(Rm);
    view.subVectors(P0, C0); if (view.dot(N) > 0) return; // from behind: silver
    view.reflect(N).negate().add(P0);
    Rm.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(Rm).add(C0); tgt.subVectors(P0, look).reflect(N).negate().add(P0);
    vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(Rm).reflect(N); vcam.lookAt(tgt); vcam.far = camera.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(camera.projectionMatrix);
    texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse).multiply(mesh.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(vcam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); // nothing behind the glass drawn
    const e = vcam.projectionMatrix.elements; qv.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(qv));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    const fp = S.view === 'first' ? [torso, R.head, R.neck, ...R.arms.flatMap((m) => [m.up, m.sh, m.el]), ...R.legs.flatMap((l) => [l.hip, l.up, l.lo, l.kn, l.an, l.foot])].filter((o) => o && !o.visible) : []; // from the eyes the body is hidden; the mirror still shows it, face and all
    for (const o of fp) o.visible = true;
    if (scn.background && scn.background.isColor) mat.uniforms.bg.value.copy(scn.background); else mat.uniforms.bg.value.copy(MIR_BG); // where the room behind is empty, the stage's own colour, not black
    mesh.visible = false; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scn, vcam);
    renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = au; mesh.visible = true; mat.uniforms.on.value = 1;
    for (const o of fp) o.visible = false;
  };
  mesh.userData.dispose = () => { rt.dispose(); mat.dispose(); };
  return mesh;
}
/* a small mirror pane inside a compact's lid (flat in the lid's plane, its face down toward the pans): reflects for real, round or a rounded square */
function mirrorPane(w, d, round, r = 0.004) {
  const s = new THREE.Shape();
  if (round) s.absarc(0, 0, Math.min(w, d) / 2, 0, Math.PI * 2, false);
  else { const x = w / 2, y = d / 2, k = Math.min(r, x, y); s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y); s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y); }
  const m = planarMirror(new THREE.ShapeGeometry(s, 48)); m.userData.own = true; m.rotation.x = Math.PI / 2; return m; // its face down toward the pans (the lid's inside); the mesh turned, not the geometry: the mirror reads its facing from the mesh
}
let MIRROR_MAT = null;
function mirrorMat() { // a silver mirror lens: a painted sky-to-ground reflection, so it reads as a mirror without a reflection map
  if (MIRROR_MAT) return MIRROR_MAT;
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128);
  for (const [o, col] of [[0, '#f4f7fa'], [0.34, '#c3ccd6'], [0.47, '#e9eef3'], [0.53, '#98a3b1'], [1, '#4e5866']]) gr.addColorStop(o, col);
  x.fillStyle = gr; x.fillRect(0, 0, 4, 128);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return (MIRROR_MAT = new THREE.MeshPhysicalMaterial({ map: tx, metalness: 0.3, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04 }));
}
function lensUV(geo, x0, y0, w, h) { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - x0) / w; uv[i * 2 + 1] = (p.getY(i) - y0) / h; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; }
/* split every triangle until no edge is longer than L (positions, normals and uvs carried along), so a later bend has vertices to move */
function tessellate(geo, L) {
  const g = geo.index ? geo.toNonIndexed() : geo, names = ['position', 'normal', 'uv'].filter((n) => g.attributes[n]);
  let A = names.map((n) => Array.from(g.attributes[n].array)), size = names.map((n) => g.attributes[n].itemSize);
  for (let pass = 0; pass < 10; pass++) {
    const P = A[0], out = names.map(() => []); let split = false;
    for (let t = 0; t < P.length / 9; t++) {
      const v = [0, 1, 2].map((k) => [P[t * 9 + k * 3], P[t * 9 + k * 3 + 1], P[t * 9 + k * 3 + 2]]), d = (a, b) => Math.hypot(v[a][0] - v[b][0], v[a][1] - v[b][1], v[a][2] - v[b][2]);
      const e = [d(0, 1), d(1, 2), d(2, 0)], m = e.indexOf(Math.max(...e)), at = (ai, vi) => A[ai].slice((t * 3 + vi) * size[ai], (t * 3 + vi + 1) * size[ai]);
      if (e[m] <= L) { names.forEach((_, ai) => { for (let vi = 0; vi < 3; vi++) out[ai].push(...at(ai, vi)); }); continue; }
      split = true; const i0 = m, i1 = (m + 1) % 3, i2 = (m + 2) % 3;
      names.forEach((_, ai) => { const a = at(ai, i0), b = at(ai, i1), c = at(ai, i2), mid = a.map((x, k) => (x + b[k]) / 2); out[ai].push(...a, ...mid, ...c, ...mid, ...b, ...c); });
    }
    A = out; if (!split) break;
  }
  const r = new THREE.BufferGeometry(); names.forEach((n, ai) => r.setAttribute(n, new THREE.Float32BufferAttribute(A[ai], size[ai])));
  return r;
}
function eyewearGeo(group) {
  const A = S.A, hh = A.headH, own = meshIn(group), sun = S.shape === 'sunglasses', g = glassesSize(), { f, F, lw, lh, t, cx } = g, metal = !!F.metal;
  const frameM = sun && dv('fcol') === 'black' ? mats.acetate : topMat(mats.foam), lensM = !sun ? mats.lens : dv('lens') === 'black' ? mats.shade : mirrorMat();
  const eyeY = HEAD_MESH.eye[0] * hh, yc = eyeY - (sun ? 0.06 : 0.03) * lh; // the lenses' middle a little under the pupils
  const tilt = ((sun ? 9 : 8) * Math.PI) / 180, kB = sun ? 2.4 : 1.3, dep = metal ? Math.max(0.0016, t * 1.1) : sun ? 0.0055 : 0.0048; // the lean, the curve round the face (1/m), the front's depth
  const lensR = lensOutline(F, lw, lh), parts = [], fitPts = [];
  // ---- the front, flat: x across, y up, z out of the face, its back at z = 0, centred between the lenses at their middle
  let hinge;
  if (metal) {
    for (const s of [-1, 1]) {
      const inner = s > 0 ? shiftPts(lensR, cx) : mirrorX(shiftPts(lensR, cx)), outer = s > 0 ? shiftPts(lensOutline(F, lw + 2 * t, lh + 2 * t), cx) : mirrorX(shiftPts(lensOutline(F, lw + 2 * t, lh + 2 * t), cx)), n = inner.length;
      if (f === 'half') { // half-rim: the rim over the top only, the lens held by a clear thread below
        const i0 = Math.round(n * -0.02), i1 = Math.round(n * 0.52), arc = [];
        for (let i = i0; i <= i1; i++) arc.push(outer[(i + n) % n]);
        for (let i = i1; i >= i0; i--) arc.push(inner[(i + n) % n]);
        parts.push([plateGeoOf(arc, [], dep), frameM]);
        const thread = []; for (let i = i1; i <= i0 + n; i++) thread.push(new V3(inner[i % n].x, inner[i % n].y, dep / 2));
        parts.push([tubeAlong(thread, 0.0003, 48), mats.lens]);
      } else parts.push([plateGeoOf(outer, [inner], dep), frameM]);
      parts.push([lensUV(plateGeoOf(s > 0 ? shiftPts(lensOutline(F, lw + 0.0008, lh + 0.0008), cx) : mirrorX(shiftPts(lensOutline(F, lw + 0.0008, lh + 0.0008), cx)), [], 0.002).translate(0, 0, dep / 2 - 0.001), s * cx - lw / 2, -lh / 2, lw, lh), lensM, true]);
      for (const p of outer) fitPts.push([p.x, p.y]);
      for (let x = -lw / 2; x <= lw / 2; x += 0.003) for (let y = -lh / 2; y <= lh / 2; y += 0.003) if (inPoly(outer, s * cx + x, y)) fitPts.push([s * cx + x, y]);
      parts.push([new THREE.BoxGeometry(g.end + 0.002, Math.max(0.004, t * 1.4), dep + 0.003).translate(s * (cx + lw / 2 + t + g.end / 2), lh * 0.4, dep / 2 - 0.0015), frameM]); // the end piece the temple hinges on
    }
    const xi = cx - lw / 2 - t * 0.5, bridge = [new V3(-xi, lh * 0.2, dep / 2), new V3(-xi * 0.45, lh * 0.29, dep / 2 + 0.0008), new V3(0, lh * 0.31, dep / 2 + 0.001), new V3(xi * 0.45, lh * 0.29, dep / 2 + 0.0008), new V3(xi, lh * 0.2, dep / 2)];
    parts.push([tubeAlong(bridge, f === 'aviator' ? 0.0011 : 0.0013, 24), frameM]);
    for (const p of bridge) fitPts.push([p.x, p.y]);
    if (F.dbl) { const xb = cx - lw * 0.18, yb = lh / 2 + t * 0.4; const top = [new V3(-xb, yb - 0.0015, dep / 2), new V3(0, yb + 0.0004, dep / 2 + 0.0006), new V3(xb, yb - 0.0015, dep / 2)]; parts.push([tubeAlong(top, 0.0011, 24), frameM]); for (const p of top) fitPts.push([p.x, p.y]); } // the aviator's brow bar
    hinge = (s) => new V3(s * (cx + lw / 2 + t + g.end * 0.7), lh * 0.4, -0.0015);
  } else {
    const rim = shiftPts(lensOutline(F, lw + g.ts + g.ti, lh + g.tt + g.tb), cx + (g.ts - g.ti) / 2, (g.tt - g.tb) / 2), n = rim.length, top = Math.max(...rim.map((p) => p.y));
    const yBt = F.under ? lh * (F.bt - 0.5) + g.tt : top - F.bt * g.tt, yN = -0.12 * lh, yAp = Math.min(yBt - Math.max(0.0045, t * F.bar), lh * 0.42); // the bridge's top, the nose notch's foot and its apex
    let iT = Math.round(n / 4); while (iT < n / 2 && rim[iT].y > yBt) iT++; // where the brow line meets the rim, on its nose side
    let iN = Math.round(n / 2); while (iN < (3 * n) / 4 && rim[iN].y > yN) iN++; // the notch's foot on the rim's nose side, a little under the middle
    const out = [];
    for (let i = iT; i >= iN - n; i--) out.push(rim[(i + n) % n]); // the right rim, over the top, down the outer side, along the bottom and up to the notch
    const xN = rim[iN].x, yNf = rim[iN].y;
    for (let k = 1; k < 24; k++) { const u = (k / 24) * Math.PI; out.push(new THREE.Vector2(xN * Math.cos(u), yNf + (yAp - yNf) * Math.sin(u) ** 0.85)); } // the nose notch, an arch
    for (let i = iN - n; i <= iT; i++) out.push(new THREE.Vector2(-rim[(i + n) % n].x, rim[(i + n) % n].y)); // the left rim, back round to the brow line
    const holes = [shiftPts(lensR, cx), mirrorX(shiftPts(lensR, cx))];
    parts.push([plateGeoOf(out, holes, dep, 0.0007), frameM]);
    for (const s of [-1, 1]) parts.push([lensUV(plateGeoOf(s > 0 ? shiftPts(lensOutline(F, lw + 0.0012, lh + 0.0012), cx) : mirrorX(shiftPts(lensOutline(F, lw + 0.0012, lh + 0.0012), cx)), [], 0.002).translate(0, 0, dep / 2 - 0.001), s * cx - lw / 2, -lh / 2, lw, lh), lensM, true]);
    const bb = out.reduce((b, p) => [Math.min(b[0], p.x), Math.max(b[1], p.x), Math.min(b[2], p.y), Math.max(b[3], p.y)], [9, -9, 9, -9]);
    for (let x = bb[0]; x <= bb[1]; x += 0.0025) for (let y = bb[2]; y <= bb[3]; y += 0.0025) if (inPoly(out, x, y)) fitPts.push([x, y]);
    for (const p of out) fitPts.push([p.x, p.y]);
    const xm = Math.max(...rim.map((p) => p.x)), xe = xm + g.end, ye = Math.max(lh * 0.1, Math.max(...rim.filter((p) => p.x > xm - 0.004).map((p) => p.y)) - Math.max(0.0035, g.tt * 0.9)); // the temples hinge up at the brow, level with the top of the front
    for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(0.004, Math.max(0.006, t * 1.3), 0.006).translate(s * (xe - 0.003), ye, -0.003), frameM]); // the hinge blocks behind the front
    hinge = (s) => new V3(s * (xe - 0.003), ye, -0.004);
  }
  if (S.look === 'smart') { // smart glasses: a green read-out floating in the right lens, a pin-hole camera at the front's left corner
    const hud = texOnce('smartHUD', 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#5dff7a'; x.font = '600 30px sans-serif'; x.textBaseline = 'top'; x.fillText('10:42  ▲ 12°', 14, 14); x.font = '500 24px sans-serif'; x.fillText('→ 120 m  Cafe', 14, 58); x.fillRect(14, 98, 120, 4); });
    parts.push([new THREE.PlaneGeometry(lw * 0.7, lw * 0.35).translate(-cx, lh * 0.08, dep / 2 + 0.0012), new THREE.MeshBasicMaterial({ map: hud, transparent: true, depthWrite: false, toneMapped: false })]);
    const xc = cx + lw / 2 + (metal ? t : g.ts) * 0.5, cam = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.15, metalness: 0.4 });
    parts.push([new THREE.CylinderGeometry(0.0019, 0.0019, 0.0012, 20).rotateX(Math.PI / 2).translate(xc, lh * 0.34, dep + 0.0004), cam]); // the camera lens
    parts.push([new THREE.CylinderGeometry(0.0007, 0.0007, 0.0012, 12).rotateX(Math.PI / 2).translate(-xc, lh * 0.34, dep + 0.0004), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.4 })]); // the privacy light on the other corner
  }
  // ---- set it on the face: as far back as it goes without touching the skin, which is on the bridge of the nose
  const sa = Math.sin(tilt), ca = Math.cos(tilt), fz = (x, y) => faceZ(x / hh, y / hh) * hh;
  let zB = -9;
  for (const [x, y] of fitPts) { const zl = -kB * x * x, need = fz(x, yc + y * ca - zl * sa) + 0.0008 - y * sa - zl * ca; if (need > zB) zB = need; }
  if (zB < -1) zB = HEAD_MESH.eye[1] * hh + 0.02;
  const M = new THREE.Matrix4().makeTranslation(0, yc, zB).multiply(new THREE.Matrix4().makeRotationX(tilt));
  const bend = (geo) => { // the front curves round the face: z drops with x², normals tipped to match, so the big flat faces bend smoothly instead of folding
    const p = geo.attributes.position, nr = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) - kB * x * x); if (nr) { const v = new V3(nr.getX(i) + 2 * kB * x * nr.getZ(i), nr.getY(i), nr.getZ(i)).normalize(); nr.setXYZ(i, v.x, v.y, v.z); } }
    return geo;
  };
  for (const e of parts) e[0] = tessellate(e[0], 0.003);
  const at = (v) => new V3(v.x, v.y, v.z - kB * v.x * v.x).applyMatrix4(M); // a point on the flat front, in the head's frame
  for (const [geo] of parts) bend(geo).applyMatrix4(M);
  let dz = 0; // and whatever the sampling missed: no point of the front under the skin
  for (const [geo] of parts) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const f = fz(p.getX(i), p.getY(i)); if (f > -1) dz = Math.max(dz, f + 0.0004 - p.getZ(i)); } }
  if (dz > 0) { for (const [geo] of parts) geo.translate(0, 0, dz); M.premultiply(new THREE.Matrix4().makeTranslation(0, 0, dz)); zB += dz; }
  for (const [geo, m] of parts) { geo.computeVertexNormals(); own(geo, m); }
  // ---- nose pads on a wire frame: on the sides of the nose, each on a short arm from the rim
  if (metal) for (const s of [-1, 1]) {
    const px = s * Math.max(0.0068, g.bw / 2 - 0.0012), py = yc - 0.0045, pad = new THREE.SphereGeometry(1, 16, 10).scale(0.0024, 0.0052, 0.0011).rotateY(s * 0.85).translate(px, py, fz(px, py) + 0.0011), pp = pad.attributes.position;
    let lift = 0; for (let i = 0; i < pp.count; i++) { const f = fz(pp.getX(i), pp.getY(i)); if (f > -1) lift = Math.max(lift, f + 0.0002 - pp.getZ(i)); }
    pad.translate(0, 0, lift); own(pad, mats.lens); // resting on the side of the nose, none of it in the skin
    const pz = fz(px, py) + 0.0011 + lift;
    own(tubeAlong([at(new V3(s * (cx - lw / 2 - t * 0.4), -lh * 0.12, dep * 0.3)), new V3(px + s * 0.0022, py + 0.001, (pz + at(new V3(0, 0, 0)).z) / 2), new V3(px + s * 0.0012, py, pz + 0.0004)], 0.0005, 12), frameM);
  }
  // ---- temples: from the hinges straight back beside the head, over the root of the ear and down behind it
  const ear = EAR_CANAL.clone().multiplyScalar(hh), side = eggRay(1, 0, 0) * hh;
  const tL = clamp((S.d || 145) / 1000, 0.06, 0.25); let tInfo = null; // the temple's own length (D), hinge to tip
  for (const s of [-1, 1]) {
    const E = earOf(headA()), h = at(hinge(s)), ez = (E.zf + E.zb) / 2, fit = [h, new V3(s * (side + 0.0055), h.y - 0.0015, E.zf + 0.03), new V3(s * (E.root + 0.0025), E.top + 0.0025, ez + 0.004), new V3(s * (E.root + 0.001), E.top - 0.008, E.zb - 0.0035), new V3(s * (E.root - 0.001), E.top - 0.028, E.zb - 0.002)]; // on this head's own ear: over its root at the top, then down hugging the back of it // behind the ear the tip stays clear of the skull
    /* the line it takes on this head, cut to its length, or run on down behind the ear past the fitted tip if longer */
    const cv = new THREE.CatmullRomCurve3(fit), Lf = cv.getLength(), sp = cv.getSpacedPoints(80); let Lb = 0; { let best = 1e9, acc = 0; for (let i = 1; i < sp.length; i++) { acc += sp[i].distanceTo(sp[i - 1]); const d = sp[i].distanceTo(fit[2]); if (d < best) { best = d; Lb = acc; } } }
    let path; if (tL <= Lf) path = Array.from({ length: 13 }, (_, i) => cv.getPointAt((tL / Lf) * i / 12));
    else { const tip = fit[4], dir = tip.clone().sub(cv.getPointAt(0.97)).normalize(); path = Array.from({ length: 11 }, (_, i) => cv.getPointAt(i / 10)).concat([tip.clone().addScaledVector(dir, tL - Lf)]); }
    tInfo = { L: tL, bend: Lb, fit: Lf };
    if (metal) { own(tubeAlong(path, Math.max(0.0012, t * 0.5), 48), frameM); own(tubeAlong(path.slice(2), 0.0019, 24), sun ? mats.acetate : frameM); } // a wire, its tip sleeved
    else own(barAlong(path, sun ? 0.0036 : 0.003, sun ? 0.0095 : 0.0062, sun ? 0.0042 : 0.0034), frameM);
  }
  group.userData.wear = { glasses: true, pd: 2 * cx, W: g.W, z: zB, temple: tInfo };
  group.userData.focus = at(new V3(0, 0, dep)); // zooming closes on the front, between the lenses
}
/* helmet: a shell over the head, its rim over the brow at the front and lower at the back, a dark rim band, vents on top, a chin strap */
/* an LED face mask: a shell standing off the whole face (forehead to chin, ear to ear), two dark eye windows, a strap round the head; fitted to this head */
function ledMaskGeo(group) {
  const hh = S.A ? S.A.headH : 0.23, own = meshIn(group), cy = -0.05 * hh, cz = 0.1 * hh, rx = 0.47 * hh, ry = 0.61 * hh, rz = 0.61 * hh, dark = mats.stemBlack;
  part('쉘', 'Shell'); const sh = new THREE.SphereGeometry(1, 72, 48, 0, Math.PI, 0.08, Math.PI - 0.16).scale(rx, ry, rz).translate(0, cy, cz);
  own(sh, new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.28, clearcoat: 0.6, side: THREE.DoubleSide }));
  part('눈 창', 'Eye windows'); const ey = HEAD_MESH.eye[0] * hh;
  for (const sx of [-1, 1]) { const x = sx * 0.165 * hh, k = 1 - (x / rx) ** 2 - ((ey - cy) / ry) ** 2, z = cz + rz * Math.sqrt(Math.max(0, k)) + 0.0015, n = new V3(x / (rx * rx), (ey - cy) / (ry * ry), (z - cz) / (rz * rz)).normalize();
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1 * hh, 40).scale(1, 0.6, 1), new THREE.MeshPhysicalMaterial({ color: 0x111316, roughness: 0.08, metalness: 0.2, clearcoat: 1 })); lens.position.set(x, ey, z); lens.lookAt(lens.position.clone().add(n)); lens.userData.own = true; group.add(lens); }
  part('밴드', 'Strap'); own(new THREE.TorusGeometry(rx, 0.007, 10, 60, Math.PI).rotateX(-Math.PI / 2).scale(1, 1, 1.07).translate(0, 0.05 * hh, cz), dark); // round the back of the head, from one side of the shell to the other
  own(new THREE.TorusGeometry(0.46 * hh, 0.006, 10, 50, Math.PI).rotateY(Math.PI / 2).scale(1, 1, 0.85).translate(0, 0.07 * hh, -0.06 * hh), dark); // over the top
  part();
}
/* a standalone VR headset on the eyes: the visor (W × H, D deep) with a nose notch under it, its foam gasket against the face just clear of the skin, the side
   straps round the back of the head and one over the top (head units: y up, the face toward +z) */
/* a crossbody bag: on the front of the left hip, its back against the body, the strap up across the chest, over the right shoulder and down the back to
   the bag again (body frame: +x the person's left, +z forward). The frame and the strap are worked out on the body as it stands */
let CROSS_POSED = false;
function crossBody() { // the torso and legs posed as they stand, for the rays
  const A = S.A, P0 = basePose(A, PP(), 0);
  if (!CROSS_POSED) { torso.position.copy(P0.pelvis); torso.quaternion.setFromUnitVectors(UP, P0.spine); updateNeck(P0, A); human.updateMatrixWorld(true); }
  return P0;
}
function crossSkinZ(pts) { // the frontmost skin z (body frame) over these (x, y) points, rays from the front
  const rc = new THREE.Raycaster(), arm = new Set(); for (const a of R.arms || []) for (const g of Object.values(a)) if (g && g.traverse) g.traverse((o) => arm.add(o)); const skin = []; human.traverse((o) => { if (o.isMesh && o.visible && !arm.has(o)) skin.push(o); }); let z = -9; // the whole body but the arms
  for (const [x, y] of pts) { const from = human.localToWorld(new V3(x, y, 0.6)), to = human.localToWorld(new V3(x, y, -0.6)); rc.set(from, to.sub(from).normalize()); rc.far = 1.2; const h = rc.intersectObjects(skin, false)[0]; if (h) z = Math.max(z, human.worldToLocal(h.point.clone()).z); }
  return z;
}
const CROSS_YAW = deg(25); // the bag turned a little round the left side of the waist, its back on the hip
function crossFrame() {
  const A = S.A, D3 = dims(), P0 = crossBody(), k = A.H / 1.7, top = P0.pelvis.y + 0.2 * k, y0 = top - D3.H, c = Math.cos(CROSS_YAW), sn = Math.sin(CROSS_YAW), q = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), CROSS_YAW), qi = q.clone().invert();
  const wl = restWrist(A, P0, 1), hand = [], m = 0.03 * k; for (const dy of [0.15, 0.1, 0.05, 0, -0.05, -0.1]) for (const dz of [0, 0.05]) hand.push(wl.clone().add(new V3(0, dy * k, dz * k))); // the hanging left hand: the bag must not take it in
  const place = (xc) => { let z0 = -9; for (let u = -0.5; u <= 0.5; u += 0.125) for (let v = 0.1; v <= 1; v += 0.15) { const zs = crossSkinZ([[xc + u * D3.W * c - D3.D * sn, y0 + v * D3.H]]); if (zs > -1) z0 = Math.max(z0, zs + u * D3.W * sn); }
    if (z0 < -1) z0 = A.chestD / 2; return new V3(xc, y0, z0 + D3.D * c + 0.004); };
  const hits = (o) => hand.some((h) => { const l = h.clone().sub(o).applyQuaternion(qi); return Math.abs(l.x) < D3.W / 2 + m && l.y > -m && l.y < D3.H + m && l.z > -D3.D - m && l.z < m; });
  let xc = (A.hipW || 0.34 * k) / 2 - 0.02 * k, o = place(xc); // over the left hip, at the waist: the strap's diagonal across the chest makes a triangle with the side
  while (hits(o) && xc > 0.02 * k) { xc -= 0.01; o = place(xc); } // in toward the middle until the hand hangs clear of its end
  return { origin: o, P0, q };
}
function crossGeo(group, W, D, H) {
  const own = meshIn(group), m = bagMat(), rect = S.style === 'rect', bev = Math.min(0.02, D * 0.3), V2 = THREE.Vector2;
  if (rect) { own(new RoundedBoxGeometry(W, H, D, 4, bev).translate(0, H / 2, -D / 2), m); // the box
    const fl = new THREE.Shape(), fw = W / 2 + 0.002, fh = H * 0.62; fl.moveTo(-fw, 0); fl.lineTo(fw, 0); fl.lineTo(fw, -fh + 0.02); fl.quadraticCurveTo(fw, -fh, fw - 0.02, -fh); fl.lineTo(-fw + 0.02, -fh); fl.quadraticCurveTo(-fw, -fh, -fw, -fh + 0.02); fl.closePath();
    own(new THREE.ExtrudeGeometry(fl, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2 }).translate(0, H + 0.001, 0.001), m); // the flap over the front
    own(new RoundedBoxGeometry(0.03, 0.014, 0.006, 2, 0.002).translate(0, H - H * 0.62 + 0.012, 0.007), new THREE.MeshStandardMaterial({ color: 0xc9b37a, roughness: 0.3, metalness: 0.8 })); } // the clasp
  else { const s = new THREE.Shape(), w = W / 2 - bev, h = H - 2 * bev; s.moveTo(-w, h); s.quadraticCurveTo(-w, 0, 0, 0); s.quadraticCurveTo(w, 0, w, h); s.closePath(); // a half moon, flat along the top
    own(new THREE.ExtrudeGeometry(s, { depth: Math.max(D - 2 * bev, 0.002), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 6, curveSegments: 28 }).translate(0, bev, -(D - bev)), m);
    }
  const ends = [new V3(-W / 2 + 0.01, H - 0.01, -D / 2), new V3(W / 2 - 0.01, H - 0.01, -D / 2)];
  for (const e of ends) own(new THREE.TorusGeometry(0.008, 0.0018, 6, 16).translate(e.x, e.y + 0.006, e.z), new THREE.MeshStandardMaterial({ color: 0xc9b37a, roughness: 0.3, metalness: 0.8 })); // the strap rings
  if (!S.A || !human) { own(tubeAlong([ends[0], new V3(-W * 0.4, H + 0.3, -D / 2), new V3(W * 0.4, H + 0.3, -D / 2), ends[1]], 0.006), m); return; }
  const A = S.A, kk = S.scale, f = crossFrame(), P0 = f.P0, qi = f.q.clone().invert(), toBody = (v) => v.clone().multiplyScalar(kk).applyQuaternion(f.q).add(f.origin), toBag = (v) => v.clone().sub(f.origin).applyQuaternion(qi).multiplyScalar(1 / kk);
  const a = toBody(ends[0]), b = toBody(ends[1]), sh = P0.shR, hipL = new V3(0.09 * A.H / 1.7, P0.pelvis.y + 0.06, 0), chestZ = A.chestD / 2, backZ = -A.chestD / 2;
  const guide = [a, new V3(a.x * 0.5 + sh.x * 0.5, (a.y + sh.y) / 2, chestZ + 0.02), new V3(sh.x * 0.45, sh.y + 0.05, 0.035), new V3(sh.x * 0.45, sh.y + 0.055, -0.025), new V3(sh.x * 0.1 + b.x * 0.35, sh.y * 0.72 + b.y * 0.28, backZ - 0.02), new V3(b.x * 1.05, b.y + 0.16, backZ * 0.2), new V3(b.x * 1.02, b.y + 0.06, (backZ * 0.2 + b.z) / 2), b]; /* over the shoulder near the neck, then one straight diagonal across the back and round the flank to the far ring, not down to the hip first */
  const C = (p) => new V3(0, Math.min(p.y, sh.y - 0.06), 0), gn = guide.map((p) => p.clone().sub(C(p)).normalize());
  const dr = drapeOnSkin(guide, gn, 0.034, 0.006, [R.torso, R.neck, R.band, R.arms[0].sh, R.arms[0].up], 80, { fixEnds: true, caps: [{ a: sh.clone(), b: sh.clone().add(new V3(-0.02, -0.25, 0)), prof: limbProfiles(A, PERSONAS[S.persona]).arm[0] }] });
  { const Q = dr.P, NN = dr.N, n0 = Q.length, ytop = sh.y - 0.1, O = Q.map((v) => v.clone()), ON = NN.map((v) => v.clone()); /* a webbing strap hangs taut: straight lines off the shoulder to each ring, bending only where the body stands out, its flat face turned smoothly to the body, never twisting */
    const lift = (p) => { for (let it = 0; it < 3; it++) { let bj = 0, bd = 1e9; for (let q = 0; q < n0; q++) { const dd = O[q].distanceToSquared(p); if (dd < bd) { bd = dd; bj = q; } } const d = p.clone().sub(O[bj]).dot(ON[bj]) - 0.001; if (d >= 0) break; p.addScaledVector(ON[bj], -d); } return p; };
    for (const [e, step] of [[0, 1], [n0 - 1, -1]]) { let k = e; while (k + step >= 0 && k + step < n0 && Q[k].y < ytop) k += step; const m = Math.abs(k - e); if (m < 2) continue; const A0 = Q[e].clone(), B0 = Q[k].clone(); for (let jj = 1; jj < m; jj++) Q[e + jj * step].copy(lift(A0.clone().lerp(B0, jj / m))); }
    for (let pass = 0; pass < 12; pass++) for (let q = 1; q < n0 - 1; q++) { const mid = Q[q - 1].clone().add(Q[q + 1]).multiplyScalar(0.5); Q[q].copy(lift(Q[q].clone().lerp(mid, 0.6))); } /* the whole run smoothed, kept off the skin: no ripples */
    const ctr = (p) => new V3(0, clamp(p.y, P0.pelvis.y, sh.y - 0.08), 0), tan = (q) => Q[Math.min(n0 - 1, q + 1)].clone().sub(Q[Math.max(0, q - 1)]).normalize();
    let M = Q.map((p, q) => { const t = tan(q), o = p.clone().sub(ctr(p)); o.addScaledVector(t, -o.dot(t)); return o.normalize(); }); /* faced away from the body's axis */
    for (let pass = 0; pass < 8; pass++) M = M.map((v, q) => { const a = M[Math.max(0, q - 1)], c = M[Math.min(n0 - 1, q + 1)], t = tan(q), w = v.clone().multiplyScalar(2).add(a).add(c); w.addScaledVector(t, -w.dot(t)); return w.normalize(); });
    const xb = new V3(1, 0, 0).applyQuaternion(f.q); for (const [e, step] of [[0, 1], [n0 - 1, -1]]) { const t0 = tan(e), nk = new V3().crossVectors(t0, xb).normalize(); if (nk.dot(M[e]) < 0) nk.negate(); let L2 = 0; for (let q = e, s = 0; s < n0 && L2 < 0.12; q += step, s++) { const w = 1 - L2 / 0.12, sw = w * w * (3 - 2 * w), t = tan(q), v = M[q].clone().lerp(nk, sw); v.addScaledVector(t, -v.dot(t)); M[q] = v.normalize(); if (q + step < 0 || q + step >= n0) break; L2 += Q[q].distanceTo(Q[q + step]); } } /* the width along the bag's edge where it meets each ring, eased in */
    for (let q = 0; q < n0; q++) NN[q].copy(M[q]); }
  { const P = dr.P.map(toBag), N = dr.N.map((v) => v.clone().applyQuaternion(qi).normalize()), wd = 0.034 / kk / 2, th = 0.0022 / kk, pos = [], idx = [], n = P.length; // a flat cotton webbing strap, lying on the body
    for (let i = 0; i < n; i++) { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), nn = N[i], b = new V3().crossVectors(t, nn).normalize(); for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const q = P[i].clone().addScaledVector(b, u * wd).addScaledVector(nn, v * th); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a0 = i * 4 + j, a1 = i * 4 + (j + 1) % 4; idx.push(a0, a0 + 4, a1, a1, a0 + 4, a1 + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const cot = m.clone(); cot.roughness = 1; cot.metalness = 0; cot.side = THREE.DoubleSide; own(g, cot); }
}
function vrGeo(group, W, D, H) {
  const hh = S.A ? S.A.headH : 0.23, own = meshIn(group), ey = HEAD_MESH.eye[0] * hh, yc = ey + 0.004, fz = (x, y) => faceZ(x / hh, y / hh) * hh;
  const w = W / 2, h = H / 2, bend = (x) => 2.4 * x * x; // the goggle curved round the face, its sides swept back
  let zb = -9; for (let x = -w + 0.01; x <= w - 0.01; x += 0.004) for (let y = yc - h + 0.006; y <= yc + h - 0.006; y += 0.004) { if (Math.abs(x) < 0.026 && y < yc - H * 0.05) continue; const z = fz(x, y); if (z > zb + bend(x)) zb = z + bend(x); } // the skin under the gasket, the nose left to its notch
  if (zb < -1) zb = HEAD_MESH.eye[1] * hh + 0.02;
  const gz = zb + 0.003, gd = 0.014, sh = new THREE.Shape(), r = h * 0.62, nw = 0.03, nh = H * 0.46; // a goggle: rounded right off at the corners, a deep arch for the nose
  sh.moveTo(-w + r, -h); sh.lineTo(-nw * 1.1, -h); sh.bezierCurveTo(-nw * 0.8, -h + nh * 0.9, nw * -0.3, -h + nh, 0, -h + nh); sh.bezierCurveTo(nw * 0.3, -h + nh, nw * 0.8, -h + nh * 0.9, nw * 1.1, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r * 0.7); sh.quadraticCurveTo(w, h, w - r * 0.7, h); sh.lineTo(-w + r * 0.7, h); sh.quadraticCurveTo(-w, h, -w, h - r * 0.7); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  const tess = (g0, mx) => { let g = g0.index ? g0.toNonIndexed() : g0, P = Array.from(g.attributes.position.array); for (let it = 0; it < 6; it++) { const out = []; let split = false; for (let i = 0; i < P.length; i += 9) { const a = P.slice(i, i + 3), b = P.slice(i + 3, i + 6), c = P.slice(i + 6, i + 9), d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2]; if (Math.max(d(a, b), d(b, c), d(c, a)) > mx) { split = true; const ab = m(a, b), bc = m(b, c), ca = m(c, a); out.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca); } else out.push(...a, ...b, ...c); } P = out; if (!split) break; } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return r; }; // the flat faces cut fine, so the wrap can curve them
  const wrap = (g0) => { const g = tess(g0, 0.012), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - bend(p.getX(i))); p.needsUpdate = true; g.computeVertexNormals(); return g; };
  const ex = (dep, bev) => new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 20, steps: 1 });
  const dark = mats.stemBlack, shell = new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.35, clearcoat: 0.4 });
  part('가스켓', 'Face gasket'); own(wrap(ex(gd, 0.002).scale(0.96, 0.96, 1).translate(0, yc, gz)), new THREE.MeshStandardMaterial({ color: 0x2d2f33, roughness: 0.95 }));
  part('본체', 'Visor'); const vd = D - gd - 0.014; own(wrap(ex(vd - 0.012, 0.009).scale(1, 1, 1).translate(0, yc, gz + gd + 0.011)), shell); // the visor, slim, its edges softly rounded
  own(wrap(ex(0.002, 0.003).scale(0.95, 0.9, 1).translate(0, yc, gz + gd + vd + 0.0085)), new THREE.MeshPhysicalMaterial({ color: 0x15171a, roughness: 0.08, clearcoat: 1 })); // the dark glossy face plate on its front
  const zf = gz + gd + vd + 0.011; for (const sx of [-1, 1]) for (const sy of [-1, 1]) own(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 16).rotateX(Math.PI / 2).translate(sx * w * 0.6, yc + sy * h * 0.3, zf - bend(sx * w * 0.6)), dark); // the tracking cameras
  part('스트랩', 'Straps'); const c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), on = (d, gap) => c0.clone().addScaledVector(d.normalize(), eggRay(d.x, d.y, d.z) * hh + gap);
  const ys = yc + 0.012, ring = []; // the back strap: level round the head at the visor's height, from one side of the visor to the other
  for (let k = 0; k <= 36; k++) { const ph = Math.PI / 2 + (k / 36) * Math.PI; let lo = -1.5, hi = 1.5, p; for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2; p = on(new V3(Math.sin(ph), m, Math.cos(ph)), 0.006); if (p.y > ys) hi = m; else lo = m; } ring.push(p); }
  const band = (pts, wd, th, mat) => { const crv = new THREE.CatmullRomCurve3(pts), n = 64, pos = [], idx = []; for (let i = 0; i <= n; i++) { const t = i / n, p = crv.getPoint(t), tg = crv.getTangent(t), o = new V3(p.x - c0.x, 0, p.z - c0.z).normalize(), b = new V3().crossVectors(tg, o).normalize(); for (const [u, v] of [[-1, 0], [1, 0], [1, -1], [-1, -1]]) { const q = p.clone().addScaledVector(b, u * wd / 2).addScaledVector(o, v * th); pos.push(q.x, q.y, q.z); } } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, a1 = i * 4 + (k + 1) % 4, b0 = a0 + 4, b1 = a1 + 4; idx.push(a0, b0, a1, a1, b0, b1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, Object.assign(mat.clone(), { side: THREE.DoubleSide })); }; // a flat strap lying on the head, its width upright
  const strapM = new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.9 });
  for (const sx of [-1, 1]) { const b = ring[sx > 0 ? 0 : ring.length - 1], a = new V3(sx * (w - 0.004), ys, gz + 0.006 - bend(w)); band([a, new V3(sx * Math.max(Math.abs(b.x) + 0.003, w - 0.006), ys, (a.z + b.z) / 2), b], 0.026, 0.004, shell); } // the side arms off the visor, in the shell's colour
  band(ring, 0.03, 0.003, strapM); // the woven strap round the back of the head
  { const pb = ring[18]; own(new RoundedBoxGeometry(0.075, 0.06, 0.016, 3, 0.007).translate(pb.x, pb.y, pb.z - 0.005), dark); } // the padded battery cradle at the back
  const top = []; for (let k = 0; k <= 30; k++) { const t = -1.15 + (k / 30) * 2.55; top.push(on(new V3(0, Math.cos(t), Math.sin(t)), 0.006)); } // over the crown, from the back strap to the visor's top
  top[top.length - 1] = new V3(0, yc + h, gz + 0.02); top.unshift(ring[18].clone());
  part();
}
function helmetGeo(group, W, D, H) { // a shell that follows the skull a set gap out: low over the brow, down to the ears at the sides, lowest at the back
  const A = S.A, hh = A.headH, own = meshIn(group), c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), side = eggRay(1, 0, 0) * hh;
  const gap = clamp((W / 2 - side) * 0.7, 0.008, 0.05), th = Math.min(0.018, gap * 0.9); // the shell's offset from the head (W sets it) and its thickness
  const yBrow = HEAD_MESH.eye[0] * hh + 0.03, nU = 96, nV = 36, pos = [], idx = [], rim = [], d = new V3();
  const out = (ph, t) => { d.set(Math.sin(t) * Math.sin(ph), Math.cos(t), Math.sin(t) * Math.cos(ph)).normalize(); return c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap); };
  const tFront = (() => { let t = 0.3; while (t < 1.6 && out(0, t).y > yBrow) t += 0.01; return t; })(); // the rim's front just over the brow
  const hard = S.style === 'hard', tMax = (ph) => { const f = (1 - Math.cos(ph)) / 2; return hard ? tFront + 0.12 * f : tFront + (deg(112) - tFront) * f ** 2.2; }; // a hard hat: its rim level all round, a touch lower behind // level with the brow round the sides, down to its lowest at the back
  const E = earOf(A), tMax0 = tMax, tEar = (ph) => { let t = tMax0(ph), p = out(ph, t); while (t > 0.4 && Math.abs(p.x) > E.root * 0.8 && p.z > E.zb - 0.014 && p.z < E.zf + 0.014 && p.y < E.top + 0.01) { t -= 0.01; p = out(ph, t); } return t; }; // the rim kept up over the tops of the ears
  const tRaw = Array.from({ length: nU + 1 }, (_, j) => tEar((j / nU) * Math.PI * 2)), at = (j) => tRaw[((j % nU) + nU) % nU], tMin = tRaw.map((_, j) => Math.min(...Array.from({ length: 11 }, (_, k) => at(j + k - 5)))), tS = tMin.map((_, j) => Array.from({ length: 11 }, (_, k) => tMin[((j + k - 5) % nU + nU) % nU]).reduce((a, b) => a + b) / 11); // the notch over each ear eased in, never lower than it must be
  for (const layer of [0, 1]) for (let j = 0; j <= nU; j++) { const ph = (j / nU) * Math.PI * 2, tm = tS[j]; for (let i = 0; i <= nV; i++) { const p = out(ph, (i / nV) * tm); if (layer) p.sub(c0).setLength(p.distanceTo(c0) - th).add(c0); pos.push(p.x, p.y, p.z); } if (!layer) rim.push(out(ph, tm)); }
  const L = (nU + 1) * (nV + 1);
  for (let j = 0; j < nU; j++) for (let i = 0; i < nV; i++) { const p = j * (nV + 1) + i, q2 = (j + 1) * (nV + 1) + i; idx.push(p, p + 1, q2, p + 1, q2 + 1, q2); idx.push(L + p, L + q2, L + p + 1, L + p + 1, L + q2, L + q2 + 1); } // outer face out, inner face in
  for (let j = 0; j < nU; j++) { const a0 = j * (nV + 1) + nV, a1 = (j + 1) * (nV + 1) + nV; idx.push(a0, a1, L + a0, L + a0, a1, L + a1); } // the edge between them
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  own(g, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }));
  if (hard) { const hm = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }), bp = [], bi = []; // a hard hat: the brim all round, a peak out over the eyes, the ridge over the crown, the suspension inside
    for (let j = 0; j <= nU; j++) { const ph = (j / nU) * Math.PI * 2, r = rim[Math.min(j, rim.length - 1)], o = new V3(r.x - c0.x, 0, r.z - c0.z).normalize(), w = 0.012 + 0.04 * Math.max(0, Math.cos(ph)) ** 2; for (const [k, dy] of [[0, 0], [w, -0.008 - w * 0.25]]) { const q = r.clone().addScaledVector(o, k); q.y += dy; bp.push(q.x, q.y, q.z); } }
    for (let j = 0; j < nU; j++) { const a0 = j * 2; bi.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3); } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); own(bg, hm);
    const rp = []; for (let i = 0; i <= 24; i++) { const t = -tFront * 0.85 + (i / 24) * (tFront * 0.85 + (tFront + 0.12) * 0.85), ph = t < 0 ? 0 : Math.PI, tt = Math.abs(t); rp.push(out(ph, tt).sub(c0).multiplyScalar(1.0).add(c0)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 48, 0.009, 10).scale(0.6, 1, 1), hm); // the ridge
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.slice(0, -1).map((p) => p.clone().sub(c0).multiplyScalar(0.9).add(c0)), true), 120, 0.006, 8, true).translate(0, 0.012, 0), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.8 })); // the headband of the suspension
    return; }
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.slice(0, -1), true), 120, 0.003, 8, true), mats.tire); // the rim trim
  const a = side + gap;
  const ear = EAR_CANAL.clone().multiplyScalar(hh);
  for (const s of [-1, 1]) own(tubeAlong([new V3(s * a * 0.93, yBrow - 0.01, ear.z + 0.03), new V3(s * (eggRay(1, 0, 0) * hh + 0.004), ear.y - 0.02, ear.z + 0.035), new V3(s * 0.035, -0.55 * hh, 0.32 * hh), new V3(0, -0.6 * hh, 0.3 * hh)], 0.0035, 24), mats.tire); // chin strap
}
/* a baseball cap, fitted to this head: six panels following the skull a few mm out, the front panels standing a little proud (crown depth),
   a button on top, an eyelet in each panel, seams down from the button, a taped rim; at the back an arched opening with the strap across it
   (a strap and a metal buckle, a snapback's plastic studs, or closed); the brim off the front of the rim, stitched in rows, bent down at
   its sides as chosen. Your PNG on the front panels as embroidery. Head frame: y up, z toward the face. */
function capGeo(group) {
  const A = S.A, hh = A.headH, own = meshIn(group), c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), gap = 0.002, th = 0.0016;
  const E = { deep: 0.02, mid: 0.013, low: 0.005 }[dv('crown') || 'mid'], back = dv('back') || 'strap', bend = dv('brim') || 'slight', Lb = (+dv('brimL') || 70) / 1000;
  const yF = (HEAD_MESH.eye[0] + 0.165) * hh, yS = 0.06 * hh, yB = -0.07 * hh; // the rim: mid-forehead, over the ears, low at the back
  const ra = ((yF + yB) / 2 + yS) / 2, rc = ((yF + yB) / 2 - yS) / 2, rb = (yF - yB) / 2, yRim = (ph) => ra + rb * Math.cos(ph) + rc * Math.cos(2 * ph);
  const dir = (ph, t) => new V3(Math.sin(t) * Math.sin(ph), Math.cos(t), Math.sin(t) * Math.cos(ph)).normalize();
  const skin = (ph, t) => { const d = dir(ph, t); return c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap); };
  const tAt = (ph, y) => { let lo = 0.02, hi = 2.7; for (let i = 0; i < 34; i++) { const m = (lo + hi) / 2; if (skin(ph, m).y > y) lo = m; else hi = m; } return (lo + hi) / 2; };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rH = Math.hypot(skin(Math.PI, tAt(Math.PI, yB)).z - c0.z, 0) || 0.09;
  const archW = 0.038, archH = 0.03, arch = (ph) => { if (back === 'closed') return 0; const sA = Math.abs(wrap(ph - Math.PI)) * rH; return sA >= archW ? 0 : archH * Math.sqrt(1 - (sA / archW) ** 2); }; // the opening over the strap
  const puff = (ph, s) => E * ((1 - s) * 0.55 + s * Math.max(0, Math.cos(ph)) ** 1.3) * (1 - s * s); // the two broad front panels stand up off the forehead (a structured front); round the sides and back it hugs the head
  const pt = (ph, s, tEnd, off = 0) => { const t = s * tEnd, d = dir(ph, t); return c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap + puff(ph, s) + off); };
  const nU = 144, nV = 40, pos = [], idx = [], ends = [];
  for (let j = 0; j <= nU; j++) ends.push(tAt((j / nU) * Math.PI * 2, yRim((j / nU) * Math.PI * 2) + arch((j / nU) * Math.PI * 2)));
  for (const layer of [0, 1]) for (let j = 0; j <= nU; j++) { const ph = (j / nU) * Math.PI * 2; for (let i = 0; i <= nV; i++) { const p = pt(ph, i / nV, ends[j], layer ? -th : 0); pos.push(p.x, p.y, p.z); } }
  const L = (nU + 1) * (nV + 1);
  for (let j = 0; j < nU; j++) for (let i = 0; i < nV; i++) { const a = j * (nV + 1) + i, b2 = (j + 1) * (nV + 1) + i; idx.push(a, a + 1, b2, a + 1, b2 + 1, b2); idx.push(L + a, L + b2, L + a + 1, L + a + 1, L + b2, L + b2 + 1); }
  for (let j = 0; j < nU; j++) { const a0 = j * (nV + 1) + nV, a1 = (j + 1) * (nV + 1) + nV; idx.push(a0, a1, L + a0, L + a0, a1, L + a1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  own(g, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }));
  const rimPts = []; for (let j = 0; j < nU; j++) rimPts.push(pt((j / nU) * Math.PI * 2, 1, ends[j], 0.0002));
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 180, 0.0014, 8, true), mats.pad); // the taped rim, round the opening too
  for (let k = 0; k < 6; k++) { // seams from the button down each side of the panels
    const ph = (k * Math.PI) / 3, j = Math.round((ph / (Math.PI * 2)) * nU) % nU, sp = [];
    for (let i = 1; i <= 24; i++) sp.push(pt(ph, 0.03 + (0.97 * i) / 24, ends[j], 0.0004));
    own(tubeAlong(sp, 0.0006, 48), mats.pad);
  }
  const top = pt(0, 0, ends[0]);
  own(new THREE.SphereGeometry(0.0075, 24, 12).scale(1, 0.42, 1).translate(top.x, top.y + 0.0012, top.z), mats.foam); // the button
  for (let k = 0; k < 6; k++) { // an eyelet in each panel
    const ph = Math.PI / 6 + (k * Math.PI) / 3, j = Math.round((ph / (Math.PI * 2)) * nU) % nU, p = pt(ph, 0.42, ends[j], 0.0003), n = p.clone().sub(c0).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n);
    own(new THREE.TorusGeometry(0.0024, 0.0006, 8, 20).applyQuaternion(q).translate(p.x, p.y, p.z), mats.pad);
    own(new THREE.CircleGeometry(0.0019, 16).applyQuaternion(q).translate(p.x, p.y, p.z), new THREE.MeshStandardMaterial({ color: 0x1b1b1c, roughness: 0.9 }));
  }
  if (back !== 'closed') { // the strap across the opening, tucked in behind the crown at both ends
    const sp = [], half = (archW + 0.014) / rH;
    for (let i = 0; i <= 16; i++) { const ph = Math.PI - half + (2 * half * i) / 16, y = yRim(ph) + 0.011, t = tAt(ph, y), d = dir(ph, t); sp.push(c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap - 0.0012)); }
    own(barAlong(sp, 0.0016, 0.016, 0.016, 32), back === 'snap' ? mats.tire : mats.foam);
    const at = (ph) => { const y = yRim(ph) + 0.011, t = tAt(ph, y), d = dir(ph, t); return { p: c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh + gap - 0.0003), n: new V3(d.x, 0, d.z).normalize() }; };
    if (back === 'strap') { // a metal buckle on it
      const b = at(Math.PI + 0.12), T = new V3().crossVectors(UP, b.n).normalize(), sh = roundRect(0.021, 0.014, 0.003), hole = new THREE.Path(); hole.moveTo(-0.0072, 0.0032); hole.lineTo(0.0072, 0.0032); hole.lineTo(0.0072, 0.0108); hole.lineTo(-0.0072, 0.0108); hole.lineTo(-0.0072, 0.0032); sh.holes.push(hole);
      own(new THREE.ExtrudeGeometry(sh, { depth: 0.0014, bevelEnabled: false }).translate(0, -0.007, 0).applyMatrix4(new THREE.Matrix4().makeBasis(T, UP, b.n)).translate(b.p.x, b.p.y, b.p.z), steel);
    } else if (back === 'snap') for (let i = -2; i <= 3; i++) { const b = at(Math.PI + i * 0.055 - 0.03), q = new THREE.Quaternion().setFromUnitVectors(UP, b.n); own(new THREE.CylinderGeometry(0.0022, 0.0022, 0.0016, 16).applyQuaternion(q).translate(b.p.x + b.n.x * 0.0008, b.p.y, b.p.z + b.n.z * 0.0008), mats.tire); }
  }
  { // the brim: off the front half of the rim, a little down, bent down toward its sides as chosen; its outline a broad D that runs back into the rim at both ends
    const phB = deg(64), nu = 96, nv = 12, tilt = deg(bend === 'flat' ? 4 : bend === 'curve' ? 12 : 9), droop = bend === 'flat' ? 0.002 : bend === 'curve' ? 0.036 : 0.024, bt = 0.003;
    const edge = [], halfW = Math.abs(pt(phB, 1, tAt(phB, yRim(phB))).x) || 0.09;
    for (let i = 0; i <= nu; i++) { const ph = -phB + (2 * phB * i) / nu, p = pt(ph, 1, tAt(ph, yRim(ph)), -(gap + 0.0006)); p.y += 0.0009; edge.push(p); } // its root at the rim's height, reaching in to the skin: no gap between crown, brim and forehead
    const P = (i, v) => { const u = (2 * i) / nu - 1, f = Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.4), 0.95), p = edge[i], r = new V3(0.35 * (p.x - c0.x) / halfW, 0, 1).normalize(), l = Lb * f * v, xs = (p.x + r.x * l) / (halfW + 0.004); return p.clone().addScaledVector(r, l).add(new V3(0, -l * Math.sin(tilt) - droop * Math.min(1, (1.6 * l) / Lb) * xs * xs, 0)); }; // the droop grows with the reach off the rim, so the ends meet it with no gap // forward off the rim, no wider than the crown, arching down to its sides
    const bp = [], bi = [], M = (nu + 1) * (nv + 1);
    for (const lay of [0, 1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i, j / nv); bp.push(p.x, p.y - lay * bt, p.z); }
    const id = (lay, i, j) => lay * M + j * (nu + 1) + i;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { bi.push(id(0, i, j), id(0, i + 1, j + 1), id(0, i + 1, j), id(0, i, j), id(0, i, j + 1), id(0, i + 1, j + 1)); bi.push(id(1, i, j), id(1, i + 1, j), id(1, i + 1, j + 1), id(1, i, j), id(1, i + 1, j + 1), id(1, i, j + 1)); }
    for (let i = 0; i < nu; i++) bi.push(id(0, i, nv), id(0, i + 1, nv), id(1, i + 1, nv), id(0, i, nv), id(1, i + 1, nv), id(1, i, nv)); // its edge
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals();
    own(bg, Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }));
    const tip = P(nu / 2, 1), backPt = pt(Math.PI, 1, ends[nU / 2]), crownTop = top.y + 0.004;
    group.userData.capSize = { w: Math.round(2 * Math.max(halfW, Math.abs(pt(Math.PI / 2, 0.9, ends[nU / 4]).x)) * 1000 + 3), d: Math.round((tip.z - backPt.z) * 1000), h: Math.round((crownTop - Math.min(...rimPts.map((q) => q.y))) * 1000), brim: Math.round(Lb * 1000) };
  }
  const im = capEmbroidery(); // your PNG, stitched onto the front panels
  if (im) {
    const pw = im.w, ph2 = im.h, yc = yF + 0.008 + ph2 / 2, n = 24, ps = [], uv = [], ix = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const y = yc - ph2 / 2 + (ph2 * j) / n, x = -pw / 2 + (pw * i) / n, ph = x / Math.max(0.05, Math.abs(skin(0, tAt(0, y)).z - c0.z)), tE = tAt(ph, yRim(ph)), p = pt(ph, tAt(ph, y) / tE, tE, 0.0009); ps.push(p.x, p.y, p.z); uv.push(i / n, j / n); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); eg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); eg.setIndex(ix); eg.computeVertexNormals();
    own(eg, im.mat);
  }
}
/* your PNG as embroidery: the picture's own colours laid in fine diagonal satin threads, a darker edge round each shape, the threads
   catching the light (a normal map); its see-through parts left as cap (an opaque picture: its background colour keyed out). Size: up to
   64 x 50 mm on the front panels, its proportions kept. */
function capEmbroidery() {
  const u = USER_IMG.cap; if (!u) return null;
  if (IMG_MATS.has('cap')) return IMG_MATS.get('cap');
  const src = u.tex.image, k = Math.min(1, 384 / Math.max(u.w, u.h)), w = Math.max(8, Math.round(u.w * k)), h = Math.max(8, Math.round(u.h * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data;
  let opaque = true; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) { opaque = false; break; }
  if (opaque) { const r0 = d[0], g0 = d[1], b0 = d[2]; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) < 60) d[i + 3] = 0; } // a picture with a plain background
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3] / 255), hgt = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, a = A(x, y), edge = a > 0.5 && (A(x - 1, y) < 0.5 || A(x + 1, y) < 0.5 || A(x, y - 1) < 0.5 || A(x, y + 1) < 0.5 || A(x - 2, y) < 0.5 || A(x + 2, y) < 0.5 || A(x, y - 2) < 0.5 || A(x, y + 2) < 0.5);
    const thread = 0.5 + 0.5 * Math.sin(((x + y) * Math.PI * 2) / 3.2), k2 = (edge ? 0.72 : 1) * (0.84 + 0.2 * thread);
    d[i] = Math.min(255, d[i] * k2); d[i + 1] = Math.min(255, d[i + 1] * k2); d[i + 2] = Math.min(255, d[i + 2] * k2); d[i + 3] = a > 0.5 ? 255 : 0;
    hgt[y * w + x] = a > 0.5 ? (edge ? 0.35 : 1) * (0.6 + 0.4 * thread) : 0;
  }
  g.putImageData(im, 0, 0);
  const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const ng = nc.getContext('2d'), nd = ng.createImageData(w, h), H2 = (x, y) => hgt[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H2(x - 1, y) - H2(x + 1, y)) * 2.2, dy = (H2(x, y + 1) - H2(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4; nd.data[i] = ((dx / l) * 0.5 + 0.5) * 255; nd.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255; nd.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255; nd.data[i + 3] = 255; }
  ng.putImageData(nd, 0, 0);
  const map = new THREE.CanvasTexture(c), nmap = new THREE.CanvasTexture(nc); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const sc = Math.min(0.064 / w, 0.05 / h), out = { w: w * sc, h: h * sc, mat: new THREE.MeshStandardMaterial({ map, normalMap: nmap, normalScale: new THREE.Vector2(1.4, 1.4), alphaTest: 0.5, roughness: 0.55, side: THREE.DoubleSide }) };
  IMG_MATS.set('cap', out); return out;
}
/* robot vacuum: a low round body (a stadium when W and D differ), a lighter top, a laser turret at the back, a dark bumper round the front, a button */
function robotGeo(group, W, D, H) {
  const own = meshIn(group), tur = Math.min(0.012, H * 0.14), bodyH = H - tur, bev = Math.min(0.008, bodyH * 0.12);
  own(stadiumPlate(W, D, bodyH, bev).applyMatrix4(ON_DECK), mats.foam);
  own(stadiumPlate(W * 0.9, D * 0.9, 0.003, 0).applyMatrix4(ON_DECK).translate(0, bodyH - 0.0005, -D * 0.05), mats.trim);
  own(new THREE.CylinderGeometry(Math.min(0.042, W * 0.12), Math.min(0.045, W * 0.13), tur, 36).translate(0, bodyH + tur / 2, -D * 0.64), mats.tire);
  if (Math.abs(W - D) < 0.002) own(new THREE.CylinderGeometry(W / 2 + 0.0012, W / 2 + 0.0012, bodyH * 0.42, 72, 1, true, -Math.PI * 0.55, Math.PI * 1.1).translate(0, bodyH * 0.38, -D / 2), Object.assign(mats.tire.clone(), { side: THREE.DoubleSide }));
  own(new THREE.CylinderGeometry(0.009, 0.009, 0.002, 24).translate(0, bodyH + 0.001, -D * 0.28), mats.cup);
}
/* portable speaker: a fabric-covered column (a stadium in plan), hard caps top and bottom, buttons on top, a strap loop at the back */
function speakerGeo(group, W, D, H) {
  const own = meshIn(group), cap = Math.min(0.022, H * 0.12), bv = Math.min(0.006, cap / 3), cube = S.shape === 'box'; // round (a stadium in plan) or a soft cube
  const slab = (w, d, t, b) => (cube ? new RoundedBoxGeometry(w, t, d, 2, Math.max(0.0005, Math.min(b || 0.0015, t / 2.2, w / 6))).translate(0, t / 2, -d / 2) : stadiumPlate(w, d, t, b).applyMatrix4(ON_DECK));
  own(slab(W, D, cap, bv), mats.trim);
  own(slab(W, D, cap, bv).translate(0, H - cap, 0), mats.trim);
  own(slab(W * 0.985, D * 0.985, H - 2 * cap + 0.004, cube ? 0.004 : 0).translate(0, cap - 0.002, -D * 0.0075), finM(mats.pad));
  for (const x of [-0.018, 0, 0.018]) if (Math.abs(x) < W / 2 - 0.012) own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.002, 20).translate(x, H + 0.001, -D / 2), mats.cup);
  own(new THREE.TorusGeometry(0.014, 0.003, 8, 24, Math.PI).rotateY(Math.PI / 2).translate(0, H * 0.82, -D - 0.001), mats.tire);
}
/* pleats: push a round geometry's vertices in and out round its axis (y), one fold every ~25 mm at its widest; fade: how much each vertex
   takes by its distance from the axis (0 at the axis) */
function pleatGeo(g, rMax) {
  const pa = g.attributes.position, n = Math.max(8, Math.round((2 * Math.PI * rMax) / pleatStep())), amp = Math.min(0.006, rMax * 0.05, pleatStep() * 0.24), v = new V3();
  for (let i = 0; i < pa.count; i++) {
    v.fromBufferAttribute(pa, i); const r = Math.hypot(v.x, v.z); if (r < 1e-6) continue;
    const idx = Math.round((((Math.atan2(v.z, v.x) / (2 * Math.PI)) * 2 * n) % (2 * n) + 2 * n) % (2 * n)), k = 1 + (amp * (r / rMax) * (idx % 2 ? -1 : 1)) / r; // a zigzag round its 2n vertices: crest, fold, crest
    pa.setX(i, v.x * k); pa.setZ(i, v.z * k);
  }
  pa.needsUpdate = true; const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng; // each fold's face its own way: crisp, not smoothed away
}
/* a lamp's shade, its bottom at y0, w x d at its widest, h tall: a tapered drum or a cylinder (open, the bulb inside), a dome or a cube
   (closed above, glowing through a diffuser underneath); pleated if asked (not a cube). Returns the open forms' bulb height or null */
const shadeR = (form) => (form === 'taper' ? [0.31, 0.5] : form === 'taperInv' ? [0.5, 0.31] : [0.5, 0.5]); // an open shade's top and bottom radius (its width 1)
const SPHERE_HOLE = 0.16; // a ball shade's opening underneath, its radius (the ball 1 across): the light shows through it
function lampShadeParts(own, form, w, d, h, y0, cz, mat, pleat) {
  const rx = w / 2, rz = d / 2, rr = Math.max(rx, rz), segs = (n) => (pleat ? 2 * Math.max(8, Math.round((2 * Math.PI * rr) / pleatStep())) : n), fold = (g) => (pleat ? pleatGeo(g, rr) : g);
  if (OPEN_SHADE(form)) {
    const [rt, rb] = shadeR(form);
    part('갓', 'Shade'); own(fold(new THREE.CylinderGeometry(rt, rb, 1, segs(64), 1, true).scale(w, h, d)).translate(0, y0 + h / 2, cz), mat);
    part('전구', 'Bulb'); own(new THREE.SphereGeometry(Math.min(0.035, h * 0.3, rr * 0.4), 20, 14).translate(0, y0 + h * 0.45, cz), bulbMat); part();
    return y0 + h * 0.45;
  }
  if (form === 'sphere') { // a ball, open a little underneath where the light shows
    const a = Math.asin(SPHERE_HOLE / 0.5);
    part('갓', 'Shade'); own(fold(new THREE.SphereGeometry(0.5, segs(48), 28, 0, Math.PI * 2, 0, Math.PI - a).scale(w, h, d)).translate(0, y0 + h / 2, cz), mat);
    part('전구', 'Bulb'); own(new THREE.CircleGeometry(SPHERE_HOLE, 32).scale(w, d, 1).rotateX(Math.PI / 2).translate(0, y0 + h * (0.5 - 0.5 * Math.cos(a)) + 0.0005, cz), bulbMat); part();
    return null;
  }
  part('갓', 'Shade');
  if (form === 'dome') own(fold(new THREE.SphereGeometry(0.5, segs(48), 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(w, 2 * h, d)).translate(0, y0, cz), mat);
  else { const rr = dv('rad') != null ? (+dv('rad') || 0) / 1000 : 0.006; own((rr > 0.0002 ? new RoundedBoxGeometry(w, h, d, 4, Math.min(rr, h / 2, w / 2, d / 2) * 0.999) : new THREE.BoxGeometry(w, h, d)).translate(0, y0 + h / 2, cz), mat); }
  own((form === 'dome' ? new THREE.CircleGeometry(0.49, 48).scale(w, d, 1) : new THREE.PlaneGeometry(w * 0.94, d * 0.94)).rotateX(Math.PI / 2).translate(0, y0 - 0.0005, cz), (part('전구', 'Bulb'), bulbMat)); // the light underneath
  return null;
  part();
}
/* mushroom lamp (a portable lamp): a round stem (black, or the product colour) under a shade of any lamp form (a dome by default) */
/* a mouse: a gaming one a dome humped toward the back with a wheel and two thumb buttons; a vertical one the same dome leaned over to the
   left so its right face is the grip, at the angle set */
/* a vertical mouse: a section swept front to back. Seen from the front: a flat foot; on the right the grip face leaning at the set angle
   (the two buttons on it, the wheel between them toward the front); a rounded ridge along the top, off to the left; on the left a steep
   hollowed thumb rest flaring to a lip at the foot. Tallest a little ahead of the middle, it runs down to a rounded back under the palm */
function vMouseGeo(group, W, D, H, own, dark) {
  const ang = deg(clamp(+dv('vang') || 57, 30, 90)), xr = Math.max(-0.08, 0.4 - (0.74 * H / W) / Math.tan(ang)), lo = [0.4, 0.24], rg = [xr, 0.98];
  const ctl = [[0.5, 0], [0.5, 0.06], [0.47, 0.14], lo, [(lo[0] + xr) / 2 + 0.02, 0.6], [xr + 0.07, 0.9], [xr + 0.01, 0.985], [xr - 0.06, 1.0], [xr - 0.13, 0.97], [xr - 0.17, 0.9], [-0.245, 0.7], [-0.265, 0.5], [-0.3, 0.3], [-0.37, 0.15], [-0.46, 0.07], [-0.5, 0.02], [-0.5, 0], [-0.25, 0], [0, 0], [0.25, 0]]; // a broad rounded ridge; the thumb side near upright and hollowed, flaring to its lip
  const sec = new THREE.CatmullRomCurve3(ctl.map(([x, y]) => new V3(x, y, 0)), true, 'centripetal').getSpacedPoints(96).slice(0, 96).map((v) => [v.x, Math.max(0, v.y)]);
  const e = (t) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 1 / 2.6), wz = (t) => e(t) * (0.9 + 0.1 * t), hz = (t) => (0.62 + 0.38 * Math.exp(-(((t + 0.3) / 0.8) ** 2))) * Math.pow(e(t), 0.35); // t: -1 the front, +1 the back
  const NZ = 48, NS = sec.length, pos = [], idx = [], zOf = (t) => -D / 2 + (t * D) / 2;
  for (let i = 0; i <= NZ; i++) { const t = -1 + (2 * i) / NZ; for (const [x, y] of sec) pos.push(x * W * wz(t), y * H * hz(t), zOf(t)); }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + ((j + 1) % NS), c = a + NS, d = b + NS; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const at = (sx, sy, t) => new V3(sx * W * wz(t), sy * H * hz(t), zOf(t)); // a point of the section, at t along it
  const onFace = (f, t) => at(rg[0] + (lo[0] - rg[0]) * f, rg[1] + (lo[1] - rg[1]) * f, t); // down the grip face from the ridge (f 0) to its foot (f 1)
  const tan = (t) => onFace(0.9, t).sub(onFace(0.1, t)).normalize(), nrm = (t) => { const d = tan(t); return new V3(-d.y, d.x, 0); }; // its slope, and its outward normal (up and to the right)
  group.userData.mouseBody = geo; group.userData.mouseSize = { W, D, H };
  group.userData.hump = at(xr - 0.03, 1.0, -0.3);
  part('몸체', 'Body'); own(geo, mats.foam);
  part('바닥', 'Base'); own(new THREE.CylinderGeometry(0.5, 0.5, 0.003, 48).scale(W * 0.9, 1, D * 0.9).translate(0, 0.0015, -D / 2), dark);
  /* the wheel between the buttons, sunk so a few millimetres stand out; the seam between the buttons, and where they end */
  const tw = -0.62, wc = onFace(0.3, tw).addScaledVector(nrm(tw), -0.006), ax = tan(tw);
  group.userData.wheel = wc.clone(); group.userData.wheelAxis = ax.clone();
  part('휠', 'Wheel'); own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.007, 24).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, ax))).translate(wc.x, wc.y, wc.z), dark);
  part('버튼', 'Buttons');
  const seam = (p, q) => { const m = p.clone().add(q).multiplyScalar(0.5), d = q.clone().sub(p); own(new THREE.BoxGeometry(0.0012, 0.0012, d.length()).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), d.normalize()))).translate(m.x, m.y, m.z), dark); };
  const sp = (f, t) => onFace(f, t).addScaledVector(nrm(t), 0.0003);
  for (let k = 0; k < 8; k++) { const t0 = -0.93 + k * 0.09, t1 = t0 + 0.09; if (t1 < tw - 0.06 || t0 > tw + 0.06) seam(sp(0.3, t0), sp(0.3, t1)); } // between the two buttons (broken by the wheel)
  for (let k = 0; k < 6; k++) seam(sp(k / 6 * 0.62, -0.2), sp((k + 1) / 6 * 0.62, -0.2)); // the buttons' back edge, across the face
  for (const [t, l] of [[-0.18, 0.016], [0.02, 0.014]]) { const c = at(-0.235, 0.8, t); own(new RoundedBoxGeometry(0.004, 0.008, l, 2, 0.0015).rotateZ(0.2).translate(c.x, c.y, c.z), dark); } // two thumb buttons high on the left, by the ridge
  group.userData.vgrip = { n: nrm(-0.4), index: onFace(-0.05, -0.72), knuck: onFace(0.45, -0.32), left: new V3(-1, 0, 0), thumb: at(-0.3, 0.45, -0.35) }; // the hand's marks: the index on the upper button toward the front, the thumb in the hollow on the left
  part();
}
function mouseGeo(group, W, D, H) {
  const own = meshIn(group), vert = S.style === 'vertical', dark = mats.stemBlack;
  if (vert) return vMouseGeo(group, W, D, H, own, dark);
  const geo = new THREE.SphereGeometry(1, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position;
  const lean = vert ? 1 / Math.tan(deg(clamp(+dv('vang') || 57, 30, 90))) : 0;
  const sq = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), 2 / n); // a squarer outline than an ellipse
  for (let i = 0; i < p.count; i++) { const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i), r = Math.hypot(sx, sz), th = Math.atan2(sz, sx); // z: +1 the back (the palm, by the person), -1 the front (the buttons)
    let x = r * sq(Math.cos(th), vert ? 2.8 : sz < 0 ? 3.6 : 2.6), z = r * sq(Math.sin(th), vert ? 2.4 : sz < 0 ? 4.2 : 2.4); // a plain mouse cut blunt across the front, its corners rounded, the back round
    const front = Math.max(0, -z), hump = vert ? 1 - 0.12 * front : 0.6 + 0.4 * Math.exp(-(((z - 0.22) / 0.75) ** 2)); // the high point a little behind the middle, under the palm, sloping down to the buttons
    let y = Math.pow(sy, 0.8) * hump; x *= vert ? 1 - 0.1 * front : 1 - 0.05 * Math.sin(Math.PI * front); if (!vert && x > 0) x *= 0.94; // narrower at the buttons; a right-hand mouse, its right side a little in
    if (vert) x -= y * lean * 0.9;
    p.setXYZ(i, x, y, z); }
  geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.min.x + bb.max.x) / 2, 0, 0); geo.scale(W / (bb.max.x - bb.min.x), H / bb.max.y, D / 2); geo.translate(0, 0, -D / 2); geo.computeVertexNormals();
  group.userData.mouseBody = vert ? null : geo; group.userData.mouseSize = { W, D, H };
  { let hy = -1; const hp = geo.attributes.position; for (let i = 0; i < hp.count; i++) if (hp.getY(i) > hy) { hy = hp.getY(i); group.userData.hump = new V3(hp.getX(i), hy, hp.getZ(i)); } } // the top of the hump: where the palm rests
  part('몸체', 'Body'); own(geo, mats.foam);
  part('바닥', 'Base'); own(new THREE.CylinderGeometry(0.5, 0.5, 0.003, 48).scale(W * 0.92, 1, D * 0.94).translate(vert ? W * 0.04 : 0, 0.0015, -D / 2), dark);
  let top = new V3(), best = -1; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i); if (z < -D * 0.66 && z > -D * 0.8 && Math.abs(x) < W * 0.1 && p.getY(i) > best) { best = p.getY(i); top.set(0, best, z); } } // the wheel: between the buttons, toward the front
  if (best < 0) top.set(0, H * 0.6, -D * 0.72);
  group.userData.wheel = vert ? null : new V3(top.x, top.y - 0.007, top.z);
  part('휠', 'Wheel'); own(new THREE.CylinderGeometry(0.011, 0.011, 0.007, 24).rotateZ(Math.PI / 2 - (vert ? Math.atan(lean) : 0)).translate(top.x, top.y - 0.007, top.z), dark);
  if (!vert) { part('버튼', 'Buttons'); group.userData.sideBtns = []; for (const [zc, l] of [[-D * 0.38, 0.018], [-D * 0.56, 0.016]]) { own(new RoundedBoxGeometry(0.004, 0.009, l, 2, 0.0015).translate(-W * 0.47, H * 0.5, zc), dark); group.userData.sideBtns.push([new V3(-W * 0.47, H * 0.5, zc), new V3(0.002, 0.0045, l / 2)]); } } // thumb buttons on the left
  part();
}
/* a monitor: a base, a neck behind, a panel 16:9 with its bezel (flat, or curved to the set radius) and the dark screen */
const monCount = () => (S.source === 'box' && S.look === 'monitor' ? clamp(parseInt(dv('mcount'), 10) || 1, 1, 3) : 1);
let MON_BARE = false; // a monitor on an arm: no stand of its own
const MON_TOE = deg(25), MON_GAP = 0.004; // side monitors turned in, a hair apart at the edges
/* one monitor, or two (meeting in the middle, both turned in) or three (the middle one straight, the outer two turned in) */
function monitorGeo(group, W, D, H) {
  const n = monCount(); if (n === 1) return monitorOne(group, W, D, H);
  const bz = clamp(+dv('bezel') / 1000, 0.002, 0.03), zp = -Math.min(D * 0.38, 0.09); // the screen's plane, as in one
  const side = (sx, x0) => { const P = new THREE.Group(), C = new THREE.Group(); P.position.set(x0, 0, zp); P.rotation.y = -sx * MON_TOE; C.position.set(sx * W / 2, 0, -zp); P.add(C); group.add(P); monitorOne(C, W, D, H); }; // pivoting on its inner edge
  if (n === 2 || dv('mcount') === '3u') { side(-1, -MON_GAP / 2); side(1, MON_GAP / 2); }
  if (dv('mcount') === '3u') { // the third on a pole behind the pair, centred above them, tipped down toward the eyes
    const pH = W * 0.5625 + 2 * bz, lift = Math.max(0.02, H - pH - 0.012), yb = 0.012 + lift + pH + 0.03, t = deg(12), zq = zp - 0.06;
    const P = new THREE.Group(); P.position.set(0, yb, zq); P.rotation.x = t; group.add(P); const C = new THREE.Group(); C.position.set(0, -0.012 - lift, -zp); P.add(C);
    MON_BARE = true; try { monitorOne(C, W, D, H); } finally { MON_BARE = false; }
    const own = meshIn(group), pm = mats.stemBlack, top = yb + pH / 2, zpole = zq - 0.06;
    own(new THREE.CylinderGeometry(0.018, 0.018, top, 20).translate(0, top / 2, zpole), pm); // the pole
    own(new RoundedBoxGeometry(0.1, 0.03, 0.04, 2, 0.008).translate(0, top - 0.02, (zpole + zq) / 2), pm); // the bracket to the panel's back
    own(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 40).translate(0, 0.006, zpole), pm); // its base
  }
  else if (n === 3) { monitorOne(group, W, D, H); side(-1, -(W / 2 + MON_GAP)); side(1, W / 2 + MON_GAP); }
  const f = group.userData.focus; group.userData.focus = new V3(0, f ? f.y : H / 2, zp);
}
function monitorOne(group, W, D, H) {
  const own = meshIn(group), bz = clamp(+dv('bezel') / 1000, 0.002, 0.03), pH = W * 0.5625 + 2 * bz, lift = Math.max(0.02, H - pH - 0.012), curved = S.style === 'curved', R = curved ? +dv('curve') / 1000 : 0;
  const th = Math.min(R ? 0.5 : 0.4, W / R || 0), sag = R ? R * (1 - Math.cos(th / 2)) : 0, zp = -Math.min(D * 0.38, 0.09) - sag, pm = mats.foam, st = dv('stand'), bd = Math.min(D * 0.95, 0.24), bw = Math.min(W * 0.42, 0.3), dark = mats.stemBlack;
  const yc = 0.012 + lift + pH / 2; group.userData.focus = new V3(0, yc, zp);
  part('받침', 'Stand');
  if (MON_BARE) {} // on an arm
  else if (st === 'round') own(new THREE.CylinderGeometry(bd / 2, bd / 2 * 1.02, 0.012, 56).translate(0, 0.006, -D / 2), pm);
  else if (st === 'v') for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.03, 0.012, bd, 2, 0.004).rotateY(s * 0.55).translate(s * bw * 0.25, 0.006, -D / 2 - 0.01), pm);
  else own(new RoundedBoxGeometry(bw, 0.012, bd, 2, 0.004).translate(0, 0.006, -D / 2), pm);
  const nz = zp - 0.04; if (!MON_BARE) own(new RoundedBoxGeometry(0.05, yc - 0.012, 0.024, 2, 0.006).translate(0, 0.012 + (yc - 0.012) / 2, nz), pm); // the neck, up to the panel's middle
  own(new RoundedBoxGeometry(0.11, 0.11, 0.02, 2, 0.005).translate(0, yc, zp - (curved ? 0.024 : 0.026)), pm); // the mount on the panel's back that the neck (or the arm) holds
  part('패널', 'Panel');
  if (!curved) {
    own(new RoundedBoxGeometry(W, pH, 0.022, 2, 0.004).translate(0, yc, zp - 0.011), pm);
    part('화면', 'Screen'); own(new THREE.PlaneGeometry(W - 2 * bz, pH - 2 * bz).translate(0, yc, zp + 0.0006), userImgMat('screen', W - 2 * bz, pH - 2 * bz) || screenMat);
  } else {
    const cz = zp + R, back = new THREE.MeshStandardMaterial({ color: pm.color, roughness: 0.88, side: THREE.DoubleSide }), sc = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.2, metalness: 0.1, side: THREE.BackSide });
    back.color = pm.color;
    for (const r of [R, R + 0.018]) own(new THREE.CylinderGeometry(r, r, pH, 64, 1, true, Math.PI - th / 2, th).translate(0, yc, cz), back); // the shell, front and back
    for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.006, pH, 0.0185).rotateY(-s * th / 2).translate(s * (R + 0.009) * Math.sin(th / 2), yc, cz - (R + 0.009) * Math.cos(th / 2)), pm); // its ends, closing the gap between the two skins
    part('화면', 'Screen'); const ts = th * (W - 2 * bz) / W, sg = new THREE.CylinderGeometry(R - 0.0008, R - 0.0008, pH - 2 * bz, 64, 1, true, Math.PI - ts / 2, ts).translate(0, yc, cz), uv = sg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); // seen from inside: the image the right way round
    const im = userImgMat('screen', W - 2 * bz, pH - 2 * bz); if (im) { const c = im.clone(); c.side = THREE.BackSide; own(sg, c); } else own(sg, sc);
  }
  part();
}
/* a linear pendant: H is the ceiling; a bar (round or square in section) W long hangs the cord length below it, on one or two cords from a canopy */
function pendantGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, bt = clamp(+dv('barT') / 1000, 0.008, H * 0.5), drop = clamp(+dv('drop') / 1000, 0.05, H - bt - 0.05), yTop = H - drop, y0 = yTop - bt, cyl = dv('bform') === 'cyl', cm = stemMat(), sm = dv('smat') || 'solid';
  group.userData.focus = new V3(0, y0 + bt / 2, cz);
  part('바', 'Bar');
  const body = shadeMat(sm === 'fabric' || sm === 'paper' || sm === 'glass' ? sm : sm), glow = dv('glow');
  if (cyl) own(new THREE.CylinderGeometry(0.5, 0.5, 1, 40).rotateZ(Math.PI / 2).scale(W, bt, D).translate(0, y0 + bt / 2, cz), body);
  else own(new RoundedBoxGeometry(W, bt, D, 2, Math.min(0.003, bt / 4, D / 4)).translate(0, y0 + bt / 2, cz), body);
  part('발광면', 'Diffuser'); const lw = W * 0.96, ld = D * (cyl ? 0.55 : 0.8);
  own(new THREE.PlaneGeometry(lw, ld).rotateX(Math.PI / 2).translate(0, y0 - 0.0008, cz), bulbMat); // the light strip underneath
  if (glow === 'updown') own(new THREE.PlaneGeometry(lw, ld).rotateX(-Math.PI / 2).translate(0, yTop + 0.0008, cz), bulbMat);
  if (glow === 'all' && !cyl) for (const s of [-1, 1]) own(new THREE.PlaneGeometry(lw, bt * 0.6).translate(0, y0 + bt / 2, cz + s * (D / 2 + 0.0008)).rotateY(s > 0 ? 0 : Math.PI), bulbMat);
  const n = +dv('cords'), xs = n === 1 ? [0] : [-W * 0.38, W * 0.38], cd = clamp(+dv('canD') / 1000, 0.02, Math.max(0.03, W)), ch = 0.025, can = dv('canopy');
  part('줄', 'Cords'); for (const x of xs) own(new THREE.CylinderGeometry(0.0012, 0.0012, drop, 6).translate(x, yTop + drop / 2, cz), cm);
  part('천장 덮개', 'Canopy');
  if (can === 'bar') own(new THREE.BoxGeometry(W, ch, Math.min(D, 0.06)).translate(0, H - ch / 2, cz), cm);
  else for (const x of xs) own((can === 'cube' ? new THREE.BoxGeometry(cd, ch, cd) : new THREE.CylinderGeometry(cd / 2, cd / 2 * 0.92, ch, 40)).translate(x, H - ch / 2, cz), cm);
  part();
}
/* an arm floor lamp: a base and pole, an arm pivoting on top (reaching forward, a counterweight behind), a shade hanging at its end.
   W, D, H follow from the parts (set in the details); a change in W, D or H scales the whole lamp */
/* a desk task lamp in its side view (x along the arm, y up): the base disc, the lower arm up from a pivot on it, the upper arm balanced
   on the lower arm's top (a short tail behind, springs down from it), the head on a knuckle at the tip, its shade (or a bare LED head) tilted down */
function taskLamp() {
  const g = (k) => (+dv(k) || 0) / 1000, la = deg(+dv('lowA') || 0), ua = deg(+dv('upA') || 0), ha = deg(+dv('headA') || 0), shade = dv('shade') !== 'off';
  const R = 0.115, bh = 0.022, P0 = [0, bh + 0.035], L1 = g('lowL') || 0.48, L2 = g('upL') || 0.6, tl = Math.min(0.2, L2 * 0.28);
  const P1 = [P0[0] - L1 * Math.sin(la), P0[1] + L1 * Math.cos(la)], u = [Math.cos(ua), Math.sin(ua)], P2 = [P1[0] + L2 * u[0], P1[1] + L2 * u[1]], T = [P1[0] - tl * u[0], P1[1] - tl * u[1]];
  const d = [Math.cos(-ha), Math.sin(-ha)], kn = 0.035, hl = shade ? 0.13 : 0.07, hr = shade ? 0.078 : 0.026, H0 = [P2[0] + kn * d[0], P2[1] + kn * d[1]], H1 = [H0[0] + hl * d[0], H0[1] + hl * d[1]];
  const ex = (p, r) => [p[0] - r, p[0] + r, p[1] - r, p[1] + r], pts = [ex(H0, hr), ex(H1, hr), ex(P2, 0.02), ex(P1, 0.02), ex(T, 0.02), [-R, R, 0, bh]];
  const xmin = Math.min(...pts.map((p) => p[0])), xmax = Math.max(...pts.map((p) => p[1])), ymax = Math.max(...pts.map((p) => p[3]));
  return { W: xmax - xmin, D: 2 * R, H: Math.max(ymax, 0.05), x0: -(xmin + xmax) / 2, R, bh, P0, P1, P2, T, u, d, H0, H1, hl, hr, shade };
}
function taskLampGeo(group, W, D, H) {
  const A = taskLamp(), kx = W / A.W, ky = H / A.H, kz = D / A.D, cz = -D / 2, fm = frameMatOf(dv('fmat'), steel), V = (p) => new V3(p[0], p[1], 0);
  const g = new THREE.Group(); g.position.set(A.x0 * kx, 0, cz); g.scale.set(kx, ky, kz); group.add(g); const G = meshIn(g);
  const rod = (a, b, r, m = fm) => { const m3 = new THREE.Mesh(tubeGeo, m); seg(m3, V(a), V(b), r); m3.castShadow = true; m3.userData.own = true; g.add(m3); };
  const knuckle = (p, r = 0.016) => G(new THREE.CylinderGeometry(r, r, 0.03, 20).rotateX(Math.PI / 2).translate(p[0], p[1], 0), fm);
  part('받침', 'Base'); G(filletLathe(A.R, A.R * 0.97, A.bh, 0.004, 56), fm); G(new THREE.CylinderGeometry(0.014, 0.018, A.P0[1] - A.bh, 20).translate(0, A.bh + (A.P0[1] - A.bh) / 2, 0), fm); knuckle(A.P0);
  part('팔', 'Arm'); for (const z of [-0.008, 0.008]) { const m = new THREE.Mesh(tubeGeo, fm); seg(m, V(A.P0).setZ(z), V(A.P1).setZ(z), 0.0045); m.castShadow = true; m.userData.own = true; g.add(m); } // the lower arm: two thin rods
  knuckle(A.P1, 0.013); rod(A.T, A.P2, 0.0075); // the upper arm, its tail behind the joint
  for (const z of [-0.012, 0.012]) { const m = new THREE.Mesh(tubeGeo, fm); seg(m, V(A.T).setZ(z), new V3(A.P0[0] - 0.03, A.P0[1] + 0.07, z), 0.0018); m.userData.own = true; g.add(m); } // the balancing springs
  knuckle(A.P2, 0.014);
  part(A.shade ? '갓' : '헤드', A.shade ? 'Shade' : 'Head'); const ax = new V3(A.d[0], A.d[1], 0), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, -1, 0), ax), mid = V(A.H0).addScaledVector(ax, A.hl / 2);
  rod(A.P2, A.H0, 0.007);
  if (A.shade) { const sm = shadeMat(dv('smat') || 'solid'), sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, A.hr, A.hl, 48, 1, true), sm); sh.quaternion.copy(q); sh.position.copy(mid); sh.castShadow = true; sh.userData.own = true; g.add(sh);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 32), sm); cap.quaternion.copy(q); cap.position.copy(V(A.H0)); cap.userData.own = true; g.add(cap);
    { const e = V(A.H0).addScaledVector(ax, A.hl * 0.45 - 0.02); rod(A.H0, [e.x, e.y, e.z], 0.009); } // the socket down to the bulb
    part('전구', 'Bulb'); const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 14), bulbMat); b.position.copy(V(A.H0).addScaledVector(ax, A.hl * 0.45)); b.userData.own = true; g.add(b); }
  else { const hd = new THREE.Mesh(new THREE.CylinderGeometry(A.hr, A.hr, A.hl, 32), fm); hd.quaternion.copy(q); hd.position.copy(mid); hd.castShadow = true; hd.userData.own = true; g.add(hd); // a bare LED head
    part('전구', 'Bulb'); const led = new THREE.Mesh(new THREE.CircleGeometry(A.hr * 0.82, 32), bulbMat); led.quaternion.setFromUnitVectors(new V3(0, 0, 1), ax); led.position.copy(V(A.H1).addScaledVector(ax, 0.001)); led.userData.own = true; g.add(led); }
  group.userData.focus = new V3((A.x0 + A.H1[0]) * kx, A.H1[1] * ky, cz);
  part();
}
function armLamp() {
  const g = (k) => +dv(k) / 1000, a = deg(+dv('armA')), bd = g('baseD'), bh = g('baseH'), ph = g('poleH'), L = g('armL'), B = g('backL'), hd = g('headD'), hh = g('headH');
  const py = bh + ph, tip = [L * Math.cos(a), py + L * Math.sin(a)], tail = [-B * Math.cos(a), py - B * Math.sin(a)], cw = B > 0 ? Math.max(0.04, g('armT') * 3) : 0;
  const xmin = Math.min(-bd / 2, tail[0] - cw / 2), xmax = Math.max(bd / 2, tip[0] + hd / 2), ymax = Math.max(tip[1] + 0.03, tail[1] + cw / 2, py + 0.03);
  return { W: xmax - xmin, D: Math.max(bd, hd), H: ymax, x0: -(xmin + xmax) / 2, a, bd, bh, ph, L, B, hd, hh, py, tip, tail, cw };
}
function armLampGeo(group, W, D, H) {
  const own = meshIn(group), A = armLamp(), kx = W / A.W, ky = H / A.H, kz = D / A.D, cz = -D / 2, sq = dv('form') === 'cube', pm = stemMat(), at = (+dv('armT') / 1000), pt = (+dv('poleT') / 1000);
  const g = new THREE.Group(); g.position.set(A.x0 * kx, 0, cz); g.scale.set(kx, ky, kz); group.add(g); const G = meshIn(g);
  const rr = (+dv('rad') || 0) / 1000; part('받침', 'Base'); G(sq ? (rr > 0.0002 ? new RoundedBoxGeometry(A.bd, A.bh, A.bd, 4, Math.min(rr, A.bh / 2, A.bd / 2) * 0.999) : new THREE.BoxGeometry(A.bd, A.bh, A.bd)).translate(0, A.bh / 2, 0) : filletLathe(A.bd / 2, A.bd / 2 * 0.97, A.bh, rr, 56), pm);
  part('기둥', 'Pole'); G(sq ? new THREE.BoxGeometry(pt, A.ph, pt).translate(0, A.bh + A.ph / 2, 0) : new THREE.CylinderGeometry(pt / 2, pt / 2, A.ph, 24).translate(0, A.bh + A.ph / 2, 0), pm);
  G(new THREE.SphereGeometry(Math.max(pt, at) * 0.75, 20, 14).translate(0, A.py, 0), pm); // the pivot
  part('팔', 'Arm'); const len = A.L + A.B, mid = (A.L - A.B) / 2;
  G((sq ? new THREE.BoxGeometry(len, at, at) : new THREE.CylinderGeometry(at / 2, at / 2, len, 20).rotateZ(Math.PI / 2)).rotateZ(A.a).translate(mid * Math.cos(A.a), A.py + mid * Math.sin(A.a), 0), pm);
  if (A.B > 0) { part('추', 'Counterweight'); G((sq ? new THREE.BoxGeometry(A.cw, A.cw, A.cw) : new THREE.SphereGeometry(A.cw / 2, 24, 16)).translate(A.tail[0], A.tail[1], 0), pm); }
  part('갓', 'Shade'); const [tx, ty] = A.tip, hr = A.hd / 2, tr = Math.max(at * 0.9, hr * 0.28), sm = shadeMat(dv('smat') || 'metal');
  G(new THREE.CylinderGeometry(at * 0.6, at * 0.6, 0.03, 12).translate(tx, ty - 0.015, 0), pm); // the neck the shade hangs from
  G((sq ? new THREE.CylinderGeometry(tr * 1.414, hr * 1.414, A.hh, 4, 1, true).rotateY(Math.PI / 4) : new THREE.CylinderGeometry(tr, hr, A.hh, 48, 1, true)).translate(tx, ty - 0.03 - A.hh / 2, 0), sm);
  G((sq ? new THREE.BoxGeometry(tr * 2, 0.004, tr * 2) : new THREE.CylinderGeometry(tr, tr, 0.004, 32)).translate(tx, ty - 0.03, 0), sm); // its closed top
  { const br = Math.min(0.03, hr * 0.4), sl = A.hh * 0.45 - br * 0.6; G(new THREE.CylinderGeometry(0.01, 0.01, sl, 16).translate(tx, ty - 0.03 - sl / 2, 0), pm); } // the socket down to the bulb
  part('전구', 'Bulb'); G(new THREE.SphereGeometry(Math.min(0.03, hr * 0.4), 20, 14).translate(tx, ty - 0.03 - A.hh * 0.45, 0), bulbMat);
  group.userData.focus = new V3(A.x0 * kx + tx * kx, (ty - A.hh / 2) * ky, cz);
  part();
}
function mushroomGeo(group, W, D, H) { // the shade (head) and the stem each sized on its own in the details; W, D, H follow from them
  const own = meshIn(group), hd = +dv('headD') / 1000, hh = mushForm() === 'sphere' ? hd : +dv('headH') / 1000, sd = +dv('stemD') / 1000, sl = +dv('stemH') / 1000, bh = (+dv('baseH') || 0) / 1000, bd = bh > 0 ? +dv('baseD') / 1000 : 0, cz = -D / 2;
  const wide = Math.max(hd, sd, bd), kx = W / wide, kz = D / wide, ky = H / (bh + sl + hh), capH = hh * ky, stemR = (sd / 2) * Math.min(kx, kz), y0 = bh * ky, sh = sl * ky + capH * 0.25; // the stem runs up a little inside the shade
  const form = dv('hform') || 'dome';
  if (bh > 0) { const r = (bd / 2) * Math.min(kx, kz); part('받침', 'Base'); own(filletLathe(r, r * 0.96, y0, (+dv('rad') || 0) / 1000, 48).translate(0, 0, cz), stemMat()); } // a base under the stem, if set
  part('기둥', 'Stem'); own(new THREE.CylinderGeometry(stemR * 0.88, stemR, sh, 40).translate(0, y0 + sh / 2, cz), stemMat());
  lampShadeParts(own, form, hd * kx, hd * kz, capH, H - capH, cz, shadeMat(dv('smat') || 'fabric'), dv('pleat') === 'on' && form !== 'cube');
  part('스위치', 'Switch'); own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 20).rotateX(Math.PI / 2).translate(0, y0 + Math.min(sl * ky * 0.5, 0.06), cz + stemR * (1 - 0.12 * Math.min(sl * ky * 0.5, 0.06) / Math.max(sh, 0.001)) + 0.0015), mats.trim); // the button, low on the stem's front
}
function pouchGeo(group, W, D, H) {
  const own = meshIn(group), bev = Math.min(D * 0.45, 0.02);
  own(plateGeo(W, H, D, Math.min(0.03, H * 0.25), bev, 6).translate(0, 0, -D), mats.foam); // stood up: its face W x H, the depth through it, every edge puffed round
  own(new THREE.BoxGeometry(W - 2 * bev, 0.004, 0.004).translate(0, H - 0.0005, -D / 2), mats.tire); // the zip
  own(new RoundedBoxGeometry(0.012, 0.022, 0.004, 2, 0.0015), mats.trim).position.set(W / 2 - bev - 0.012, H - 0.012, 0.0005); // its pull
}
/* lamps: a floor lamp (weighted disc, thin pole, drum shade) or a table lamp (round base, stem, tapered shade); a warm bulb inside;
   the switch is the control point (a pull chain under the floor lamp's shade, a button on the table lamp's base) */
/* an AI-made mockup: a few plain solids placed as the product is built (a lamp: base disc, stem, shade), all stretched with the overall size; metal parts steel grey.
   part sizes in mm at the size it was made (S.pbase); y its bottom, x its centre (right +), z its centre (front at 0, back negative) */
const PART_SHAPES = ['box', 'rbox', 'cyl', 'cone', 'ellip', 'dome'];
function partsGeo(group, W, D, H) {
  const pb = S.pbase, sx = W / (pb.w / 1000), sy = H / (pb.h / 1000), sz = D / (pb.d / 1000), own = meshIn(group);
  for (const p of S.parts) {
    const w = Math.max(0.001, (p.w / 1000) * sx), d = Math.max(0.001, (p.d / 1000) * sz), h = Math.max(0.001, (p.h / 1000) * sy), x = (p.x / 1000) * sx, y = (p.y / 1000) * sy, z = (p.z / 1000) * sz, mat = p.m ? mats.metal : mats.foam;
    if (p.s === 'dome') { // a half ball, flat underneath
      own(new THREE.SphereGeometry(0.5, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(w, 2 * h, d).translate(x, y, z), mat);
      own(new THREE.CircleGeometry(0.5, 40).rotateX(Math.PI / 2).scale(w, 1, d).translate(x, y, z), mat);
      continue;
    }
    const g = p.s === 'cyl' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 48).scale(w, h, d)
      : p.s === 'cone' ? new THREE.CylinderGeometry(0.5 * clamp(p.t ?? 0, 0, 1) + 0.0005, 0.5, 1, 48).scale(w, h, d)
      : p.s === 'ellip' ? new THREE.SphereGeometry(0.5, 40, 24).scale(w, h, d)
      : p.s === 'rbox' ? new RoundedBoxGeometry(w, h, d, 3, Math.min((p.r || 8) / 1000, w / 2, h / 2, d / 2) * 0.999)
      : new THREE.BoxGeometry(w, h, d);
    own(g.translate(x, y + h / 2, z), mat);
  }
}
function lampGeo(group, W, D, H, floor) {
  const own = meshIn(group), cz = -D / 2, R = W / 2, form = dv('hform') || (floor ? 'cyl' : 'taper'), open = OPEN_SHADE(form), ball = form === 'sphere';
  const bh = clamp(+dv('baseH') / 1000, 0.002, H * 0.5), shH = clamp(lampShadeMm() / 1000, 0.02, H - bh), br = +dv('baseD') / 2000, pr = +dv('stemD') / 2000;
  const top = H - shH * (open ? (floor ? 0.6 : 0.7) : ball ? 0.5 : 0.9); // the stem runs up into the shade, to the bulb holder
  group.userData.focus = new V3(0, H - shH / 2, cz); // zoom closes on the shade
  part('받침', 'Base'); own(filletLathe(br, br * (floor ? 0.92 : 0.9), bh, (+dv('rad') || 0) / 1000, 48).translate(0, 0, cz), stemMat());
  part('기둥', 'Stem'); own(new THREE.CylinderGeometry(pr, pr, top - bh + 0.002, 24).translate(0, bh - 0.001 + (top - bh + 0.002) / 2, cz), stemMat());
  const by = lampShadeParts(own, form, W, D, shH, H - shH, cz, shadeMat(dv('smat') || 'fabric'), dv('pleat') === 'on' && form !== 'cube');
  if (by != null) { part('살', 'Spokes'); const [rt, rb] = shadeR(form), r = (rb + (rt - rb) * 0.45) * 0.99; for (const a of [0, 2.1, 4.2]) own(new THREE.CylinderGeometry(0.003, 0.003, 1).scale(1, (2 * r) / Math.hypot(Math.cos(a) / W, Math.sin(a) / D), 1).rotateZ(Math.PI / 2).rotateY(a).translate(0, by, cz), stemMat()); } // the spokes from the bulb holder out to the shade, each side
  void R;
}
function cmpBuildOthers() { // each other size of the family: the product built at that size (its own preset's details over the ones set), taken out of the holder into a group of its own
  const r = S.row, m = rowMain(), off = rowOffsets(), out = [], K = ['pkey', 'preset', 'name', 'w', 'd', 'h', 'style', 'look', 'shape', 'det', 'ctrl', 'face', 'noHand', 'noCtrl', 'screen', 'action'], keep = {}; for (const k of K) keep[k] = S[k];
  const D0 = (roundBase() ? S.w : S.d) / 1000;
  CMP_IN = true;
  try { r.forEach((u, i) => { if (i === m) return; const pr = PRESETS[u.k]; if (!pr) return;
      Object.assign(S, { pkey: u.k, preset: u.k, name: pr.name, w: pr.w, d: pr.d, h: pr.h, style: pr.style || null, look: pr.look || null, shape: pr.shape, ctrl: pr.ctrl, face: pr.face, noHand: !!pr.noHand, noCtrl: !!pr.noCtrl, screen: !!pr.screen, action: pr.action, det: { ...keep.det, ...(pr.det || {}) } });
      buildProduct(); const g = new THREE.Group(), d = (roundBase() ? pr.w : pr.d) / 1000; g.userData.own = true; g.userData.unit = u.n; for (const c of [...holder.children]) g.add(c);
      g.position.set(off[i] / 1000, 0, S.place === 'wall' ? d - D0 : 0); out.push(g); }); } // on a wall: its back on the wall too
  finally { CMP_IN = false; Object.assign(S, keep); }
  return out;
}
function buildProduct() {
  const cmpG = cmpOn() && S.row && S.row.length > 1 ? cmpBuildOthers() : null; // the other sizes first; the one in use last, so all its marks are its own
  part(); // nothing named yet
  disposeGroup(holder);
  holder.userData = {};
  applyTheme(); // a white-by-default product (a ceramic, a t-shirt) takes its white, or back to orange
  const W = S.w / 1000, D = (roundBase() ? S.w : S.d) / 1000, Hh = S.h / 1000;
  BUILD_P = true;
  if (S.source === 'model' && modelInner) holder.add(modelInner);
  else if (isFurniture()) {
    DET_ON = true;
    const cu = S.shape === 'chair' && (furn() === 'chair' || furn() === 'office') ? ((S.det && S.det._cu) || 0) / 1000 : 0;
    try { (S.shape === 'chair' ? seatGeo : tableGeo)(holder, furn(), W, D, Hh - cu, mats.foam); if (cu) cushionOn(holder, W, D, Hh - cu, cu);
    const r = rowUnits();
    if (r && r.length > 1) { const off = rowOffsets(); r.forEach((u, i) => { if (i === rowMain()) return; const g = new THREE.Group(); g.position.x = off[i] / 1000; g.userData.own = true; holder.add(g); tableGeo(g, furn(), u.w / 1000, u.d / 1000, u.h / 1000, mats.foam); }); } } finally { DET_ON = false; }
  }
  else if (S.shape === 'cup') cupGeo(holder, S.style, W, Hh);
  else if (S.shape === 'ring') ringGeo(holder, S.w, S.d, S.h, S.ringSize);
  else if (S.shape === 'laptop') laptopGeo(holder, W, D, Hh);
  else if (S.look === 'keyboard' && S.shape === 'box') keyboardGeo(holder, W, D, Hh);
  else if (S.shape === 'headphone') { DET_ON = true; try { headphoneGeo(holder, W, D, Hh); } finally { DET_ON = false; } }
  else if (S.shape === 'earbud') earbudGeo(holder, S.w, S.d, S.h);
  else if (unfolded()) foldGeo(holder);
  else if (S.look === 'folderph' && S.shape === 'box') folderphGeo(holder, W, D, Hh); // an old clamshell, held as a phone
  else if (S.look === 'slidephone' && S.shape === 'box') slidephoneGeo(holder, W, D, Hh); // held as a phone (screen: true), drawn as itself
  else if (S.screen && S.shape === 'box') phoneGeo(holder, W, D, Hh);
  else if (S.look === 'case' && S.shape === 'box') caseGeo(holder, W, D, Hh);
  else if (S.look === 'purifier' && S.shape === 'box') purifierGeo(holder, W, D, Hh);
  else if (S.look === 'backpack' && S.shape === 'box') backpackGeo(holder, W, D, Hh);
  else if (S.look === 'luggage' && S.shape === 'box') luggageGeo(holder, W, D, Hh);
  else if (S.look === 'pouch' && S.shape === 'box') pouchGeo(holder, W, D, Hh);
  else if (S.look === 'tote' && S.shape === 'box') { DET_ON = true; try { toteGeo(holder, W, D, Hh); } finally { DET_ON = false; } }
  else if (S.look === 'hobo' && S.shape === 'box') { DET_ON = true; try { hoboGeo(holder, W, D, Hh); } finally { DET_ON = false; } }
  else if (S.look === 'parcel' && S.shape === 'box') parcelGeo(holder, W, D, Hh);
  else if (S.look === 'washer' && S.shape === 'box') washerGeo(holder, W, D, Hh);
  else if (S.look === 'door' && S.shape === 'box') doorGeo(holder, W, D, Hh);
  else if (S.look === 'window' && S.shape === 'box') windowGeo(holder, W, D, Hh);
  else if (S.look === 'dmirror' && S.shape === 'box') deskMirrorGeo(holder, W, D, Hh);
  else if (S.look === 'tv' && S.shape === 'box') tvGeo(holder, W, D, Hh);
  else if (S.look === 'shelf' && S.shape === 'box') shelfGeo(holder, W, D, Hh);
  else if (S.look === 'pillow' && S.shape === 'box') cushionPillowGeo(holder, W, D, Hh);
  else if (S.look === 'lightstick' && S.shape === 'box') lightstickGeo(holder, W, D, Hh);
  else if (S.look === 'dryer' && S.shape === 'box') dryerGeo(holder, W, D, Hh);
  else if (S.look === 'atm' && S.shape === 'box') atmGeo(holder, W, D, Hh);
  else if (S.look === 'parkpay' && S.shape === 'box') parkPayGeo(holder, W, D, Hh);
  else if (S.look === 'mailbox' && S.shape === 'box') mailboxGeo(holder, W, D, Hh);
  else if (S.look === 'cart' && S.shape === 'box') cartGeo(holder, W, D, Hh);
  else if (S.look === 'shoptrolley' && S.shape === 'box') shopTrolleyGeo(holder, W, D, Hh);
  else if (S.look === 'servebot' && S.shape === 'box') serveBotGeo(holder, W, D, Hh);
  else if (S.look === 'dishwasher' && S.shape === 'box') dishwasherGeo(holder, W, D, Hh);
  else if (S.look === 'powerstrip' && S.shape === 'box') powerStripGeo(holder, W, D, Hh);
  else if (S.look === 'wagon' && S.shape === 'box') wagonGeo(holder, W, D, Hh);
  else if (S.look === 'boxcart' && S.shape === 'box') boxCartGeo(holder, W, D, Hh);
  else if (S.look === 'handtruck' && S.shape === 'box') handTruckGeo(holder, W, D, Hh);
  else if (S.look === 'ladder' && S.shape === 'box') ladderGeo(holder, W, D, Hh);
  else if (S.look === 'umbrella' && S.shape === 'cyl') umbrellaGeo(holder, W, D, Hh);
  else if (S.look === 'umbrellaL' && S.shape === 'box') umbrellaLGeo(holder, W, D, Hh);
  else if (S.look === 'cane' && S.shape === 'box') caneGeo(holder, W, D, Hh);
  else if (S.look === 'piano' && S.shape === 'box') pianoGeo(holder, W, D, Hh);
  else if (S.look === 'djctrl' && S.shape === 'box') djGeo(holder, W, D, Hh);
  else if (S.look === 'padctrl' && S.shape === 'box') padGeo(holder, W, D, Hh);
  else if (S.look === 'retropc' && S.shape === 'box') retroPcGeo(holder, W, D, Hh);
  else if (S.look === 'console' && S.shape === 'box') consoleGeo(holder, W, D, Hh);
  else if (S.look === 'pos' && S.shape === 'box') posGeo(holder, W, D, Hh);
  else if (S.look === 'cardterm' && S.shape === 'box') cardTermGeo(holder, W, D, Hh);
  else if ((S.look === 'beer' || S.look === 'pet') && S.shape === 'cyl') drinkGeo(holder, W, Hh);
  else if (S.look === 'lightswitch' && dv('swform') !== ((S.det && S.det._sf) || 'wide')) { const sq = dv('swform') === 'square'; S.w = sq ? 86 : 70; S.h = sq ? 86 : 120; S.det = { ...S.det, _sf: dv('swform') }; } // the square plate is about 86 mm each way, the wide one 70 × 120
  else if (S.look === 'tocup' && S.shape === 'cyl') toCupGeo(holder, W, Hh);
  else if (S.look === 'lightswitch' && S.shape === 'box') lightSwitchGeo(holder, W, D, Hh);
  else if (S.look === 'mic' && S.shape === 'box') micGeo(holder, W, D, Hh);
  else if (S.look === 'spray' && S.shape === 'box') sprayGeo(holder, W, D, Hh);
  else if (S.look === 'shopbag' && S.shape === 'box') shopbagGeo(holder, W, D, Hh);
  else if (S.look === 'trophy' && S.shape === 'box') trophyGeo(holder, W, D, Hh);
  else if (S.look === 'medal' && S.shape === 'box') medalGeo(holder, W, D, Hh);
  else if (S.look === 'pinmic' && S.shape === 'box') pinMicGeo(holder, W, D, Hh);
  else if (S.look === 'headset' && S.shape === 'box') headsetGeo(holder, W, D, Hh);
  else if (S.look === 'boneph' && S.shape === 'box') bonePhGeo(holder, W, D, Hh);
  else if (S.look === 'earhook' && S.shape === 'box') earHookGeo(holder, W, D, Hh);
  else if (S.look === 'earbud' && S.shape === 'box') wiredBudGeo(holder, W, D, Hh);
  else if (S.look === 'racket' && S.shape === 'box') racketGeo(holder, W, D, Hh);
  else if (S.look === 'crate' && S.shape === 'box') crateGeo(holder, W, D, Hh);
  else if (S.look === 'phonebooth' && S.shape === 'box') phoneBoothGeo(holder, W, D, Hh);
  else if (S.look === 'evcharger' && S.shape === 'box') { evChargerGeo(holder, W, D, Hh); holder.userData.ctrlZ = 0.008; }
  else if (S.look === 'fuelpump' && S.shape === 'box') { fuelPumpGeo(holder, W, D, Hh); holder.userData.ctrlZ = 0.1; }
  else if (S.look === 'podium' && S.shape === 'box') podiumGeo(holder, W, D, Hh);
  else if (S.look === 'pingpong' && S.shape === 'box') pingpongGeo(holder, W, D, Hh);
  else if (S.look === 'tennis' && S.shape === 'box') tennisGeo(holder, W, D, Hh);
  else if (S.look === 'hoop' && S.shape === 'box') hoopGeo(holder, W, D, Hh);
  else if (S.look === 'goal' && S.shape === 'box') goalGeo(holder, W, D, Hh);
  else if (S.look === 'skateboard' && S.shape === 'box') skateGeo(holder, W, D, Hh);
  else if (S.look === 'ski' && S.shape === 'box') skiGeo(holder, W, D, Hh);
  else if (S.look === 'kick' && S.shape === 'box') kickGeo(holder, W, D, Hh);
  else if (S.look === 'watch' && S.shape === 'box') watchGeo(holder, W, D, Hh);
  else if (S.look === 'vending' && S.shape === 'box') vendingGeo(holder, W, D, Hh);
  else if (S.look === 'elevcall' && S.shape === 'box') elevCallGeo(holder, W, D, Hh);
  else if (S.look === 'doorlock' && S.shape === 'box') doorlockGeo(holder, W, D, Hh);
  else if (S.look === 'banner' && S.shape === 'box') bannerGeo(holder, W, D, Hh);
  else if (S.look === 'aboard' && S.shape === 'box') aboardGeo(holder, W, D, Hh);
  else if (S.look === 'signstand' && S.shape === 'box') signStandGeo(holder, W, D, Hh);
  else if (S.look === 'kiosk' && S.shape === 'box') kioskGeo(holder, W, D, Hh);
  else if (S.look === 'fmirror' && S.shape === 'box') fmirrorGeo(holder, W, D, Hh);
  else if (S.look === 'tshirt' && S.shape === 'box') teeGeo(holder, W, D, Hh);
  else if (S.look === 'bed' && S.shape === 'box') bedGeo(holder, W, D, Hh);
  else if (S.look === 'microwave' && S.shape === 'box') microwaveGeo(holder, W, D, Hh);
  else if (S.look === 'ricecooker' && S.shape === 'box') riceCookerGeo(holder, W, D, Hh);
  else if (S.look === 'humidifier' && S.shape === 'box') humidifierGeo(holder, W, D, Hh);
  else if (S.look === 'pan' && S.shape === 'box') { DET_ON = true; try { panGeo(holder, W, D, Hh); } finally { DET_ON = false; } }
  else if (S.look === 'pot' && S.shape === 'box') { DET_ON = true; try { potGeo(holder, W, D, Hh); } finally { DET_ON = false; } }
  else if (S.look === 'kettle' && S.shape === 'box') kettleGeo(holder, W, D, Hh);
  else if (S.look === 'fridge' && S.shape === 'box') fridgeGeo(holder, W, D, Hh);
  else if (S.look === 'standac' && S.shape === 'box') standAcGeo(holder, W, D, Hh);
  else if (S.look === 'wallac' && S.shape === 'box') wallAcGeo(holder, W, D, Hh);
  else if (S.look === 'frame' && S.shape === 'box') frameGeo(holder, W, D, Hh);
  else if (S.look === 'cushion' && S.shape === 'box') cushionGeo(holder, W, D, Hh);
  else if (S.look === 'snowman' && S.shape === 'box') snowmanGeo(holder, W, D, Hh);
  else if (S.look === 'teddy' && S.shape === 'box') teddyGeo(holder, W, D, Hh);
  else if (S.look === 'jar' && S.shape === 'box') jarGeo(holder, W, D, Hh);
  else if (S.look === 'trolley' && S.shape === 'box') trolleyGeo(holder, W, D, Hh);
  else if (S.look === 'stroller' && S.shape === 'box') strollerGeo(holder, W, D, Hh);
  else if (S.look === 'robot' && S.shape === 'box') robotGeo(holder, W, D, Hh);
  else if (S.look === 'speaker') speakerGeo(holder, W, D, Hh);
  else if (S.look === 'mushroom' && S.shape !== 'frame') mushroomGeo(holder, W, D, Hh);
  else if (S.look === 'pendant' && S.shape === 'box') pendantGeo(holder, W, D, Hh);
  else if (S.look === 'mouse' && S.shape === 'box') mouseGeo(holder, W, D, Hh);
  else if (S.look === 'monitor' && S.shape === 'box') monitorGeo(holder, W, D, Hh);
  else if (S.look === 'armlamp' && S.shape === 'box') armLampGeo(holder, W, D, Hh);
  else if (S.look === 'tasklamp' && S.shape === 'box') taskLampGeo(holder, W, D, Hh);
  else if (S.shape === 'glasses' || S.shape === 'sunglasses') { DET_ON = true; try { eyewearGeo(holder); } finally { DET_ON = false; } }
  else if (S.shape === 'helmet') helmetGeo(holder, W, D, Hh);
  else if (S.look === 'ledmask' && S.shape === 'box') ledMaskGeo(holder);
  else if (S.look === 'vr' && S.shape === 'box') vrGeo(holder, W, D, Hh);
  else if (S.look === 'cross' && S.shape === 'box') crossGeo(holder, W, D, Hh);
  else if (S.shape === 'cap') capGeo(holder);
  else if (S.look === 'floorlamp' && S.shape === 'box') lampGeo(holder, W, D, Hh, true);
  else if (S.look === 'tablelamp' && S.shape === 'box') lampGeo(holder, W, D, Hh, false);
  else if (S.look === 'coffee' && S.shape === 'box') coffeeGeo(holder, W, D, Hh);
  else if (S.look === 'airpurifier' && S.shape === 'box') airPurifierGeo(holder, W, D, Hh);
  else if (S.look === 'bin' && S.shape === 'box') binGeo(holder, W, D, Hh);
  else if (S.look === 'fwaste' && S.shape === 'box') fwasteGeo(holder, W, D, Hh);
  else if (S.shape === 'box' && NEWGEO[S.look]) NEWGEO[S.look](holder, W, D, Hh);
  else if (S.look === 'tumbler' && S.shape === 'cyl') tumblerGeo(holder, W, Hh);
  else if (S.shape === 'parts' && S.parts && S.pbase) partsGeo(holder, W, D, Hh);
  else if (S.shape === 'frame' || isProp()) propSolid(holder, W, D, Hh);
  else plainSolid(holder, W, D, Hh);
  if (storeRowOn() && rowUnits() && S.row.length > 1) { // the other storage units beside it (or on top), each built as the product itself
    const off = rowOffsets(), ys = unitYs(), m = rowMain(), f = S.look === 'shelf' ? shelfGeo : NEWGEO[S.look];
    if (f) S.row.forEach((u, i) => { if (i === m) return; const g = new THREE.Group(); g.position.set(off[i] / 1000, ys[i] / 1000, 0); holder.add(g); f(g, u.w / 1000, u.d / 1000, u.h / 1000); g.userData = { own: true, unit: u.n }; });
  }
  if (rowProp() && rowUnits() && S.row.length > 1) { // the other mockups beside the main one, each its own size
    const off = rowOffsets(), m = rowMain();
    const ys = unitYs(); S.row.forEach((u, i) => { if (i === m) return; const g = new THREE.Group(), w = u.w / 1000, d = (roundBase() ? u.w : u.d) / 1000, h = u.h / 1000; g.position.set(off[i] / 1000, ys[i] / 1000, S.place === 'wall' ? (d - D) / 2 : stacked() || u.top ? (d - D) / 2 : 0); g.userData.own = true; g.userData.unit = u.n; holder.add(g); propSolid(g, w, d, h); });
  }
  if (S.shape === 'box' && NEWGEO[S.look] && dv('mat') && dv('mat') !== 'solid' && detSpec().some((x) => x === MAT_ROW || (x.k === 'mat' && x.opts === MAT_ROW.opts))) { // a material picked for a product whose shape was built in the plain product colour: its body takes it
    const pm = propMat(); let has = false; holder.traverse((o) => { if (o.isMesh && o.material === pm) has = true; });
    if (pm && !has) holder.traverse((o) => { if (o.isMesh && o.material === mats.foam && !o.userData.keepCol) o.material = pm; }); }
  if (cmpG) for (const g of cmpG) holder.add(g);
  BUILD_P = false;
  matImgTile();
  { const f = isElec() && dv('fin'), fc = mats.foam.color, same = (m) => m && m !== mats.foam && m.color && m.color.equals(fc) && !m.map; // parts made in the product colour as materials of their own
    const fm = (m) => m && m.userData && m.userData.fin; // parts marked to take the finish though not in the product colour (a speaker's cloth, a cushion, a pan's coated body)
    if (f && !['solid', 'wood', 'glass', 'leather', 'glaze', 'cloth', 'mesh', 'img'].includes(f)) { const [r, mt] = finVals(), fin = (m) => { m.roughness = r; m.metalness = mt; if (mt > 0) { m.envMap = mats.metal.envMap; m.envMapIntensity = 0.9; } m.needsUpdate = true; return m; }, sw = (m) => (same(m) || fm(m) ? fin(m.clone()) : m); holder.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(sw) : sw(o.material); }); } // gloss or metal on those too
    if (['wood', 'glass', 'leather', 'glaze', 'cloth', 'mesh', 'img'].includes(f)) { const M = TOP_MAT[f], isF = (m) => m && (m === mats.foam || m === mats.trim || m.name === 'foam' || same(m) || fm(m)), sw = (m) => (!isF(m) ? m : m.side === THREE.FrontSide ? M : Object.assign(M.clone(), { side: m.side })); holder.traverse((o) => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(sw) : sw(o.material); }); } } // wood or glass: every product-colour part in it
  part(); // the names end with the product
  holder.scale.setScalar(S.scale);
  if (typeof deZfightSoon === 'function') deZfightSoon(holder);
}

/* cosmetics mockups. A squeeze tube standing on its cap, round at the cap and flattening to a crimped seal at the top; a pump bottle (the
   body round or square, the pump head as it is: collar, stem, head with its nozzle to the front); a lipstick-size case with its cap */
function squeezeTubeGeo(group, W, D, H) {
  const own = meshIn(group), capH = Math.min(0.03, H * 0.18), r0 = Math.min(W, D) / 2, crimp = Math.min(0.012, H * 0.08), bodyH = H - capH - crimp, n = 48, m = 28, pos = [], idx = [];
  own(new THREE.CylinderGeometry(r0 * 0.92, r0 * 0.98, capH, 40).translate(0, capH / 2, -D / 2), mats.trim);
  for (let j = 0; j <= m; j++) { const t = j / m, s = t * t * (3 - 2 * t), a = r0 + (W / 2 - r0) * s, b = r0 + (0.0012 - r0) * s, y = capH + t * bodyH;
    for (let i = 0; i < n; i++) { const u = (i / n) * Math.PI * 2; pos.push(a * Math.sin(u), y, -D / 2 + b * Math.cos(u)); } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + ((i + 1) % n); idx.push(p, q, p + n, q, q + n, p + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  own(g, Object.assign(propMat().clone(), { side: THREE.DoubleSide }));
  own(new RoundedBoxGeometry(W, crimp, 0.003, 2, 0.001).translate(0, H - crimp / 2, -D / 2), propMat()); // the crimped seal
  const Ht = bodyH + crimp, ti = userImgMat('cosm', W, Ht); if (ti) { // your image over the whole tube below the cap: its front and its back, each the whole picture, up through the crimped seal
    const vb = bodyH / Ht, nu = 32, nv = 32;
    for (const side of [0, 1]) { const P2 = [], U = [], I2 = [], u0 = side ? Math.PI / 2 : -Math.PI / 2;
      for (let j = 0; j <= nv; j++) { const t = j / nv, s2 = t * t * (3 - 2 * t), a = r0 + (W / 2 - r0) * s2 + 0.0004, b = r0 + (0.0012 - r0) * s2 + 0.0004, y = capH + t * bodyH;
        for (let i = 0; i <= nu; i++) { const u = u0 + (Math.PI * i) / nu; P2.push(a * Math.sin(u), y, -D / 2 + b * Math.cos(u)); U.push(i / nu, t * vb); } }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i; I2.push(p, p + 1, p + nu + 1, p + 1, p + nu + 2, p + nu + 1); } // wound to face outward
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g2.setIndex(I2); g2.computeVertexNormals();
      const m2 = new THREE.Mesh(g2, ti); m2.userData.own = true; m2.userData.decal = true; group.add(m2);
      const cg = new THREE.PlaneGeometry(W, crimp), uv = cg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, vb + uv.getY(k) * (1 - vb)); // the seal: the picture's top strip
      if (side) cg.rotateY(Math.PI); cg.translate(0, H - crimp / 2, -D / 2 + (side ? -1 : 1) * 0.0019);
      const m3 = new THREE.Mesh(cg, ti); m3.userData.own = true; m3.userData.decal = true; group.add(m3); }
  }
}
/* your image printed on a product: wrapped round a round body's front, flat on a square one's, or on a top */
function wrapDecal(group, slot, rTop, rBot, y, h, zc, th = deg(110)) { const im = userImgMat(slot, ((rTop + rBot) / 2) * th, h); if (!im) return; const d = new THREE.Mesh(new THREE.CylinderGeometry(rTop + 0.0004, rBot + 0.0004, h, 48, 1, true, -th / 2, th).translate(0, y, zc), im); d.userData.own = true; d.userData.decal = true; group.add(d); }
function frontDecal(group, slot, w, h, y, z) { const im = userImgMat(slot, w, h); if (!im) return; const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, y, z + 0.0004), im); d.userData.own = true; d.userData.decal = true; group.add(d); }
function topDecal(group, slot, w, d, y, zc, round) { const im = userImgMat(slot, w, d); if (!im) return; const g = new THREE.ShapeGeometry(round ? stadiumShape(w, d) : roundRect(w, d, Math.min(w, d) * 0.08), 24), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, p.getY(i) / d); g.applyMatrix4(ON_DECK).translate(0, y + 0.0003, zc + d / 2); const m = new THREE.Mesh(g, im); m.userData.own = true; m.userData.decal = true; group.add(m); }
const cosmeticBody = (W, D, h, round) => (round ? stadiumPlate(W, D, h, Math.min(0.006, Math.min(W, D) * 0.08)).applyMatrix4(ON_DECK) : new RoundedBoxGeometry(W, h, D, 3, Math.min(0.006, Math.min(W, D) * 0.1)).translate(0, h / 2, -D / 2));
function pumpGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('form') !== 'cube', m = Math.min(W, D), pumpH = Math.min(0.075, H * 0.36), bodyH = H - pumpH, cz = -D / 2;
  own(cosmeticBody(W, D, bodyH, round), propMat());
  const cr = Math.min(0.015, m * 0.24), collarH = Math.min(0.016, pumpH * 0.24); // the pump: as it comes, whatever the bottle
  own(new THREE.CylinderGeometry(cr, cr, collarH, 32).translate(0, bodyH + collarH / 2, cz), mats.trim);
  const stemH = pumpH * 0.42; own(new THREE.CylinderGeometry(cr * 0.42, cr * 0.42, stemH, 24).translate(0, bodyH + collarH + stemH / 2, cz), mats.trim);
  const hy = bodyH + collarH + stemH, hh = pumpH - collarH - stemH;
  own(new THREE.CylinderGeometry(cr * 1.1, cr * 1.1, hh, 36).translate(0, hy + hh / 2, cz), mats.trim); // the head you press: round
  own(new THREE.CylinderGeometry(cr * 0.28, cr * 0.32, cr * 2.4, 16).rotateX(Math.PI / 2).translate(0, hy + hh * 0.62, cz + cr * 2.1), mats.trim); // the nozzle, to the front
  if (round && Math.abs(W - D) < 0.002) wrapDecal(group, 'cosm', W / 2, W / 2, bodyH * 0.48, bodyH * 0.56, cz); else frontDecal(group, 'cosm', Math.min(W, D) * (round ? 0.6 : 0.8) * (W >= D ? W / Math.min(W, D) : 1) * 0.9, bodyH * 0.56, bodyH * 0.48, 0); // your label
}
function lipstickGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('form') !== 'cube', baseH = H * 0.58;
  own(cosmeticBody(W, D, baseH, round), mats.trim);
  own(cosmeticBody(W * 1.01, D * 1.01, H - baseH, round).translate(0, baseH, -D * 0.005), propMat()); // the cap
  own(cosmeticBody(W * 0.96, D * 0.96, 0.0012, round).translate(0, baseH - 0.0006, -D * 0.02), mats.tire); // the seam
  const bh = Math.min(0.006, H * 0.075); // a polished metal band round the top of the base, under the cap's rim, as on a real lipstick
  own(cosmeticBody(W * 1.006, D * 1.006, bh, round).translate(0, baseH - bh - 0.0008, D * 0.003), mats.metal);
  own(cosmeticBody(W * 0.94, D * 0.94, 0.0015, round).translate(0, 0, -D * 0.03), mats.metal); // and a thin metal foot ring it stands on
}
/* a cream jar: a thick glass body with the cream showing through, a short neck, a wide screw lid */
function creamGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('form') !== 'cube', lh = H * 0.36, bh = H - lh, R0 = (+dv('rad') || 0) / 1000;
  const cosmeticBody = (w, d, h, rd) => { const r = Math.max(0, Math.min(R0 * w / W, Math.min(w, d) / 2 - 0.0005, h / 2 - 0.0002)); return rd ? stadiumPlate(w, d, h, r).applyMatrix4(ON_DECK) : r <= 0 ? new THREE.BoxGeometry(w, h, d).translate(0, h / 2, -d / 2) : new RoundedBoxGeometry(w, h, d, 4, r).translate(0, h / 2, -d / 2); }; // sharp unless a corner radius is set
  own(cosmeticBody(W, D, bh * 0.97, round), mats.glass);
  own(cosmeticBody(W * 0.8, D * 0.8, bh * 0.8, round).translate(0, bh * 0.1, -D * 0.1), mats.paper); // the cream inside
  own(cosmeticBody(W * 0.9, D * 0.9, bh * 0.06 + 0.002, round).translate(0, bh * 0.95, -D * 0.05), mats.glass); // the neck
  own(cosmeticBody(W * 1.005, D * 1.005, lh, round).translate(0, bh, D * 0.0025), propMat()); // the lid
  topDecal(group, 'cosm', W * 0.86, D * 0.86, H, -D / 2, round); // your image on the lid
}
/* a tapered solid: square or round, the top (or bottom) drawn in by the draft angle on every side */
function trapGeo(group, W, D, H) {
  const round = dv('form') === 'cyl', top = dv('narrow') !== 'bottom', o = Math.min(H * Math.tan((+dv('draft') || 10) * Math.PI / 180), Math.min(W, D) * 0.48);
  const r = Math.max(0, (+dv('rad') || 0) / 1000), wb = top ? W : W - 2 * o, wt = top ? W - 2 * o : W, db = top ? D : D - 2 * o, dt = top ? D - 2 * o : D;
  if (round) { meshIn(group)(filletLathe(wb / 2, wt / 2, H, r).scale(1, 1, D / W).translate(0, 0, -D / 2), propMat()); return; } // round: the rims rounded
  meshIn(group)(loftRR(wb, db, wt, dt, H, r).translate(0, 0, -D / 2), propMat()); // square: its upright corners rounded
}
/* a tapered box with its upright corners rounded (r at the wider end, scaled at the narrower), capped top and bottom */
function loftRR(wb, db, wt, dt, H, r) {
  const n = 10, ring = (w, d, rr) => { const p = [], c = [[w / 2 - rr, d / 2 - rr, 0], [-w / 2 + rr, d / 2 - rr, Math.PI / 2], [-w / 2 + rr, -d / 2 + rr, Math.PI], [w / 2 - rr, -d / 2 + rr, Math.PI * 1.5]];
    for (const [cx, cz, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; p.push([cx + rr * Math.cos(a), cz + rr * Math.sin(a)]); } return p; };
  const rb = Math.min(r, wb / 2, db / 2), k = Math.min(wt / wb, dt / db), rt = Math.min(rb * k, wt / 2, dt / 2), B = ring(wb, db, rb), T = ring(wt, dt, rt), m = B.length, pos = [], idx = [];
  for (const [x, z] of B) pos.push(x, 0, z); for (const [x, z] of T) pos.push(x, H, z);
  for (let i = 0; i < m; i++) { const j = (i + 1) % m; idx.push(i, m + j, j, i, m + i, m + j); } // the sides: shared points, smooth round the corners
  const sides = new THREE.BufferGeometry(); sides.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sides.setIndex(idx); sides.computeVertexNormals();
  const cap = (pts, y, up) => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh, 4).rotateX(-Math.PI / 2).translate(0, y, 0); if (!up) { g.rotateX(Math.PI); g.translate(0, 2 * y, 0); } return g; };
  const parts = [sides.toNonIndexed(), cap(B, 0, false).toNonIndexed(), cap(T, H, true).toNonIndexed()];
  for (const g of parts) { if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); }
  return mergeGeos(parts);
}
function mergeGeos(list) { // flat lists of triangles, joined into one
  const P = [], N = []; for (const g of list) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return out;
}
/* home appliances: plain bodies in the mockup colour, the working parts dark */
const darkGloss = new THREE.MeshPhysicalMaterial({ color: 0x0e0f10, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
function drum(own, cx, cy, R) { // a front-loader's door: a dark ring and the glass porthole in it, a steel drum behind
  own(new THREE.CylinderGeometry(R, R, 0.03, 64).rotateX(Math.PI / 2).translate(cx, cy, 0.015), darkGloss);
  own(new THREE.CylinderGeometry(R * 0.74, R * 0.7, 0.006, 64).rotateX(Math.PI / 2).translate(cx, cy, 0.032), mats.glass);
  own(new THREE.CylinderGeometry(R * 0.68, R * 0.68, 0.004, 48).rotateX(Math.PI / 2).translate(cx, cy, -0.002), steel);
}
function washerGeo(group, W, D, H) {
  if (S.style === 'top') return topWasherGeo(group, W, D, H); if (S.style === 'dryer') return cdryerGeo(group, W, D, H);
  const own = meshIn(group), on = dv('dryer') === 'on', uh = on ? (H - 0.08) / 2 : H, r = Math.min(0.03, W * 0.05);
  const unit = (y0, h, panel) => {
    own(new RoundedBoxGeometry(W, h, D, 3, r).translate(0, y0 + h / 2, -D / 2), mats.foam);
    drum(own, 0, y0 + h * (panel ? 0.44 : 0.5), Math.min(W * 0.44, h * 0.31)); // a big door: about 53 cm across on a 60 cm machine
    if (panel) { // the top of the front: a drawer, the dial, a small display
      const py = y0 + h - Math.min(0.11, h * 0.13);
      own(new RoundedBoxGeometry(W * 0.22, 0.07, 0.006, 2, 0.003).translate(-W * 0.31, py, 0.003), mats.trim);
      own(new THREE.BoxGeometry(W * 0.18, 0.018, 0.004).translate(W * 0.27, py + 0.008, 0.002), darkGloss);
      own(new RoundedBoxGeometry(W * 0.22, 0.04, 0.004, 2, 0.002).translate(-W * 0.31, y0 + 0.07, 0.002), mats.trim); // the filter hatch, low down
    }
  };
  if (!on && dv('wact') === 'load') { // the door swung open, reached into for the laundry
    const cy = H * 0.44, R = Math.min(W * 0.44, H * 0.31); own(holedFront(W, H, D, r, 0, cy, R * 0.8), mats.foam); openPorthole(own, 0, cy, R); wDoorLeaf(group, own, 0, cy, R, 0);
    const py = H - Math.min(0.11, H * 0.13); own(new RoundedBoxGeometry(W * 0.22, 0.07, 0.006, 2, 0.003).translate(-W * 0.31, py, 0.003), mats.trim); own(new THREE.BoxGeometry(W * 0.18, 0.018, 0.004).translate(W * 0.27, py + 0.008, 0.002), darkGloss); own(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 40).rotateX(Math.PI / 2).translate(0, S.ctrl / 1000, 0.008), darkGloss);
    group.userData.ctrlPt = new V3(0, cy - R * 0.35, -0.07); return; }
  if (!on) { unit(0, H, true); own(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 40).rotateX(Math.PI / 2).translate(0, S.ctrl / 1000, 0.008), darkGloss); group.userData.ctrlZ = 0.016; return; } // the dial, at the set height (its face 16 mm out)
  unit(0, uh, false); unit(H - uh, uh, false);
  own(new RoundedBoxGeometry(W, 0.08, D - 0.01, 2, 0.004).translate(0, uh + 0.04, -D / 2), darkGloss); // the control strip between them
  own(new THREE.BoxGeometry(W * 0.3, 0.02, 0.004).translate(0, S.ctrl / 1000, 0.002), mats.trim); group.userData.ctrlZ = 0.004;
}
/* a room door: a frame (two jambs and a head), the leaf hung on the left jamb, a lever on the right; press it and the leaf swings toward you */
function doorGeo(group, W, D, H) {
  const jw = Math.max(0, (+dv('jamb') || 0) / 1000), gap = jw ? 0.006 : 0, own = meshIn(group), lw = W - 2 * jw - gap, lh = H - jw - (jw ? 0.006 : 0.003), lt = 0.04, zf = jw ? -(D - lt) / 2 : 0, m = mats.foam;
  const jm = frameMatOf(dv('fmat') || 'white', mats.paper); if (jw) { for (const sx of [-1, 1]) own(new THREE.BoxGeometry(jw, H, D).translate(sx * (W / 2 - jw / 2), H / 2, -D / 2), jm); own(new THREE.BoxGeometry(W, jw, D).translate(0, H - jw / 2, -D / 2), jm); } // the jambs and the head (none: a leaf on its own)
  const hx = -W / 2 + jw + gap / 2, leaf = new THREE.Group(); leaf.position.set(hx, 0, zf); group.add(leaf); const L = meshIn(leaf);
  L(new THREE.BoxGeometry(lw, lh, lt).translate(lw / 2, 0.003 + lh / 2, -lt / 2), m);
  const ly = S.ctrl / 1000;
  if (dv('dhandle') === 'panic') { // a panic bar across the push side: a channel on the leaf, the mechanism case at the latch end, a cap at the hinge end, and the round push bar in front that the hand presses in
    const x0 = Math.min(0.07, lw * 0.1), x1 = lw - 0.035, cw = x1 - x0, al = new THREE.MeshStandardMaterial({ color: 0xc3c7cb, roughness: 0.32, metalness: 0.75, envMap: mats.metal.envMap }), bar = new THREE.Group(); bar.position.set(0, ly, 0); leaf.add(bar);
    L(new RoundedBoxGeometry(cw, 0.055, 0.04, 2, 0.008).translate(x0 + cw / 2, ly, 0.02), al); // the channel
    L(new RoundedBoxGeometry(0.12, 0.085, 0.07, 3, 0.012).translate(x1 - 0.06, ly, 0.035), al); // the latch case
    L(new RoundedBoxGeometry(0.035, 0.07, 0.06, 2, 0.01).translate(x0 + 0.0175, ly, 0.03), al); // the end cap
    const b0 = x0 + 0.04, b1 = x1 - 0.125; meshIn(bar)(new THREE.CylinderGeometry(0.017, 0.017, b1 - b0, 24).rotateZ(Math.PI / 2).translate((b0 + b1) / 2, 0, 0.088), al); // the push bar, far enough off the channel for the fingers behind it
    for (const bx of [b0 + 0.03, b1 - 0.03]) meshIn(bar)(new THREE.BoxGeometry(0.02, 0.016, 0.05).translate(bx, 0, 0.063), al); // its arms into the channel
    group.userData.door = { g: leaf, max: deg(55), sign: 1, hinge: new V3(hx, 0, zf), lever: bar, push: true, rose: new V3(hx + b1 - 0.1, ly, zf + 0.088), release: true }; // pushed in, then the leaf pushed open
    group.userData.handle = new V3(hx + b1 - 0.1, ly, zf + 0.088); group.userData.handleAxis = 'x'; group.userData.handleR = 0.017;
    return;
  }
  const lx = lw - 0.07, lever = new THREE.Group(); lever.position.set(lx, ly, 0.004); leaf.add(lever); // the lever, on its rose
  L(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 32).rotateX(Math.PI / 2).translate(lx, ly, 0.004), steel);
  meshIn(lever)(new THREE.CylinderGeometry(0.0095, 0.0095, 0.12, 20).rotateZ(Math.PI / 2).translate(-0.055, 0, 0.05), steel);
  meshIn(lever)(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 16).rotateX(Math.PI / 2).translate(0, 0, 0.025), steel);
  group.userData.door = { g: leaf, max: deg(55), sign: 1, hinge: new V3(hx, 0, zf), lever, rose: new V3(hx + lx, ly, zf + 0.004), release: true }; // pushed a little way open, the hand going with the lever // pushed open, away from the person
  group.userData.handle = new V3(hx + lx - 0.07, ly, zf + 0.054); group.userData.handleAxis = 'x'; group.userData.handleR = 0.0095;
}
/* a sofa cushion: two faces sewn round the edge, plump in the middle and pinched to points at the corners; your image fills the front */
function cushionPillowGeo(group, W, D, H) {
  const N = 48, k = 0.07 * Math.min(1, H / W * 2, W / H * 2); // how far the sides draw in between the corners
  const face = (s) => {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1, x = (u * W / 2) * (1 - k * (1 - v * v)), y = H / 2 + (v * H / 2) * (1 - k * (1 - u * u)), t = (D / 2) * Math.pow((1 - u * u) * (1 - v * v), 0.42);
      pos.push(x, y, -D / 2 + s * t); uv.push(s > 0 ? (u + 1) / 2 : 1 - (u + 1) / 2, (v + 1) / 2);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (s > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const own = meshIn(group), mf = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide }); mf.color = mats.foam.color;
  part('앞면', 'Front'); own(face(1), userImgMat('pillow', W, H) || mf);
  part('뒷면', 'Back'); own(face(-1), mf);
  part('솔기', 'Seam'); const pts = []; for (let i = 0; i <= 200; i++) { const a = (i / 200) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(sn)), u = c / m, v = sn / m; pts.push(new V3((u * W / 2) * (1 - k * (1 - v * v)), H / 2 + (v * H / 2) * (1 - k * (1 - u * u)), -D / 2)); }
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, Math.min(0.003, D * 0.03), 6, true), mf);
  part();
}
/* system shelving: square-tube posts at every bay's corners, a framed shelf at every tier; the bottom tier open, or closed as a cabinet or a drawer */
function shelfGeo(group, W, D, H) {
  const own = meshIn(group), nb = +dv('bays'), nt = +dv('tiers'), pt = clamp(+dv('postT') / 1000, 0.008, 0.08), st = clamp(+dv('shelfT') / 1000, 0.003, 0.05), foot = +dv('foot') / 1000;
  const W0 = nb * (+dv('bayW') / 1000) + pt, H0 = foot + nt * (+dv('tierH') / 1000), kx = W / W0, ky = H / H0, bw = +dv('bayW') / 1000 * kx, th = +dv('tierH') / 1000 * ky, f = foot * ky;
  const fc = dv('fcol'), fm = fc === 'custom' ? customMat() : fc === 'black' ? mats.stemBlack : fc === 'metal' ? mats.frame : fc === 'white' ? whiteFrame() : mats.foam, sm = dv('mat') === 'solid' ? mats.foam : matOf(dv('mat')) || mats.foam, x0 = -W / 2 + pt / 2;
  if (dv('mount') === 'wall') return wallShelfGeo(own, W, D, H, nb, nt, pt, st, fm, sm, x0, bw);
  part('기둥', 'Posts'); for (let i = 0; i <= nb; i++) for (const z of [-pt / 2, -D + pt / 2]) own(new THREE.BoxGeometry(pt, H, pt).translate(x0 + i * bw, H / 2, z), fm);
  part('선반', 'Shelves');
  for (let j = 0; j <= nt; j++) { const y = Math.min(H - st / 2, f + j * th + (j === 0 ? st / 2 : -st / 2)); if (j === 0 && f < 0.001 && dv('bottom') === 'shelf') { /* on the floor */ }
    for (let i = 0; i < nb; i++) { const cx = x0 + (i + 0.5) * bw;
      own(new THREE.BoxGeometry(bw - pt, st, D - pt * 0.4).translate(cx, y, -D / 2), sm);
      for (const z of [-pt / 2, -D + pt / 2]) own(new THREE.BoxGeometry(bw - pt, pt * 0.6, pt).translate(cx, y - st / 2 - pt * 0.3, z), fm); } // the rails under its front and back
  }
  const bt = dv('bottom');
  if (bt !== 'shelf' && nt >= 1) { part('수납 모듈', 'Module'); const y0 = f + st, y1 = f + th - st, hh = y1 - y0, pm = mats.foam;
    for (let i = 0; i < nb; i++) { const cx = x0 + (i + 0.5) * bw, w = bw - pt - 0.004;
      own(new THREE.BoxGeometry(w, hh, 0.008).translate(cx, y0 + hh / 2, -D + pt + 0.004), pm); // its back
      for (const s of [-1, 1]) own(new THREE.BoxGeometry(0.008, hh, D - 2 * pt).translate(cx + s * (w / 2 - 0.004), y0 + hh / 2, -D / 2), pm); // its sides
      own(new THREE.BoxGeometry(w - 0.004, hh - 0.004, 0.016).translate(cx, y0 + hh / 2, -pt - 0.002), pm); // the door or drawer front
      if (bt === 'cabinet') own(new THREE.BoxGeometry(0.012, Math.min(0.12, hh * 0.5), 0.012).translate(cx + w / 2 - 0.04, y0 + hh / 2, -pt + 0.012), fm); // a bar pull by the edge
      else own(new THREE.BoxGeometry(Math.min(0.14, w * 0.4), 0.012, 0.012).translate(cx, y0 + hh * 0.72, -pt + 0.012), fm); }
  }
  part();
}
let WHITE_FRAME = null; const whiteFrame = () => WHITE_FRAME || (WHITE_FRAME = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.45, metalness: 0.05 })); // a powder-coated white frame
/* the wall version: flat rails screwed to the wall, one at each bay's edge; the shelves sit on brackets hooked into them, the top shelf just under the rails' top */
function wallShelfGeo(own, W, D, H, nb, nt, pt, st, fm, sm, x0, bw) {
  const rd = Math.max(0.008, pt * 0.5), th = (H - 0.12 * (H / Math.max(H, 0.001))) / Math.max(nt, 1), gap = 0.06; // rails 1 post wide, half as deep; the top shelf 12 cm under their top
  part('레일', 'Rails'); for (let i = 0; i <= nb; i++) own(new THREE.BoxGeometry(pt, H, rd).translate(x0 + i * bw, H / 2, -D + rd / 2), fm);
  part('선반', 'Shelves');
  for (let j = 0; j < nt; j++) { const y = H - gap - (nt - 1 - j) * th - st / 2;
    for (let i = 0; i < nb; i++) own(new THREE.BoxGeometry(bw - 0.006, st, D - rd - 0.004).translate(x0 + (i + 0.5) * bw, y, -(D - rd - 0.004) / 2), sm);
    part('브래킷', 'Brackets'); for (let i = 0; i <= nb; i++) { const bx = x0 + i * bw, bd = D - rd - 0.01, bh = Math.min(0.06, th * 0.4);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(bd, 0); sh.lineTo(bd, -0.008); sh.lineTo(0.02, -bh); sh.lineTo(0, -bh); sh.closePath(); // a tapering bracket under the shelf, deepest at the rail
      own(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(bx + 0.002, y - st / 2, -D + rd), fm); }
    part('선반', 'Shelves'); }
  const bt = dv('bottom'); // the lowest tier closed as a hung cabinet or drawer, sitting on its shelf and up to the next (or a tier's height)
  if (bt !== 'shelf') { part('수납 모듈', 'Module'); const yb = H - gap - (nt - 1) * th, y0 = yb, y1 = nt > 1 ? yb + th - st - 0.006 : yb + Math.min(th, 0.3) - st, hh = y1 - y0, dd = D - rd - 0.006, pm = mats.foam;
    if (hh > 0.04) for (let i = 0; i < nb; i++) { const cx = x0 + (i + 0.5) * bw, w = bw - pt - 0.004;
      own(new THREE.BoxGeometry(w, hh, 0.008).translate(cx, y0 + hh / 2, -D + rd + 0.006), pm); // its back
      for (const sd of [-1, 1]) own(new THREE.BoxGeometry(0.008, hh, dd - 0.02).translate(cx + sd * (w / 2 - 0.004), y0 + hh / 2, -D + rd + (dd - 0.02) / 2), pm); // its sides
      own(new THREE.BoxGeometry(w - 0.004, hh - 0.004, 0.016).translate(cx, y0 + hh / 2, -0.012), pm); // the door or drawer front
      if (bt === 'cabinet') own(new THREE.BoxGeometry(0.012, Math.min(0.12, hh * 0.5), 0.012).translate(cx + w / 2 - 0.04, y0 + hh / 2, 0.002), fm); // a bar pull by the edge
      else own(new THREE.BoxGeometry(Math.min(0.14, w * 0.4), 0.012, 0.012).translate(cx, y0 + hh * 0.72, 0.002), fm); } }
  part();
}
/* a TV: a thin panel (bezel round the dark screen), on two feet, a pedestal, or on the wall */
function tvGeo(group, W, D, H) {
  const own = meshIn(group), t = tvScreen(), k = S.scale, sh = (t.standH / 1000) * k, ph = H - sh, b = (t.b / 1000) * k, pt = Math.min(0.03, D * 0.5), pz = S.place === 'wall' ? -D + pt : -D * 0.55, dark = mats.foam; // the body and stand in the product colour
  part('패널', 'Panel'); own(new RoundedBoxGeometry(W, ph, pt, 2, 0.003).translate(0, sh + ph / 2, pz + pt / 2 - pt), dark);
  own(new RoundedBoxGeometry(W * 0.7, ph * 0.6, Math.max(0.005, D - pt - 0.002) * (S.place === 'wall' ? 0.3 : 0.5), 2, 0.004).translate(0, sh + ph * 0.45, pz - pt - 0.008), dark); // the back, a little thicker
  part('화면', 'Screen'); own(new THREE.PlaneGeometry(W - 2 * b, ph - 2 * b).translate(0, sh + ph / 2, pz + 0.0006), userImgMat('screen', W - 2 * b, ph - 2 * b) || screenMat);
  if (sh > 0) { part('받침', 'Stand');
    if (dv('stand') === 'pedestal') { own(new RoundedBoxGeometry(Math.min(0.5, W * 0.35), 0.012, D * 0.9, 2, 0.004).translate(0, 0.006, -D / 2), dark); own(new THREE.BoxGeometry(0.06, sh + 0.02, 0.02).translate(0, sh / 2, pz - pt - 0.01), dark); }
    else for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.02, 0.012, D * 0.95).translate(sx * W * 0.38, 0.006, -D / 2), dark); own(new THREE.BoxGeometry(0.02, sh + 0.03, 0.014).rotateX(0.25).translate(sx * W * 0.38, sh / 2 + 0.01, pz - pt * 0.5 - 0.01), dark); } }
  group.userData.focus = new V3(0, sh + ph / 2, pz);
  part();
}
/* a desk mirror: a base, a U-shaped fork (or a post) holding the mirror on a pivot at its middle, tilted to the set angle */
/* a cylinder (axis upright at z = za, from the floor to H, radius R) with everything on the front side of a plane (n·p > d) cut away:
   the side, the bottom and top discs clipped, and the flat cut face closing it; the side shaded round */
function clippedCylinder(R, za, H, n, d, N = 96) {
  const pos = [], nor = [], out = (p) => n.dot(p) - d, cap = [];
  const clip = (poly) => { const r = []; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], fa = out(A.p), fb = out(B.p); if (fa <= 0) r.push(A); if ((fa <= 0) !== (fb <= 0)) { const t = fa / (fa - fb), p = A.p.clone().lerp(B.p, t); r.push({ p, n: A.n.clone().lerp(B.n, t).normalize() }); cap.push(p); } } return r; };
  const fan = (poly) => { for (let i = 1; i + 1 < poly.length; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) { pos.push(v.p.x, v.p.y, v.p.z); nor.push(v.n.x, v.n.y, v.n.z); } };
  const ring = (y) => Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; return new V3(R * Math.sin(t), y, za + R * Math.cos(t)); });
  const lo = ring(0), hi = ring(H), rad = (p) => new V3(p.x, 0, p.z - za).normalize();
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; fan(clip([lo[i], lo[j], hi[j], hi[i]].map((p) => ({ p, n: rad(p) })))); }
  fan(clip(lo.slice().reverse().map((p) => ({ p, n: new V3(0, -1, 0) }))));
  fan(clip(hi.map((p) => ({ p, n: new V3(0, 1, 0) }))));
  if (cap.length >= 3) { // the cut face: its points round their middle, in the plane
    const c = cap.reduce((s, p) => s.add(p), new V3()).multiplyScalar(1 / cap.length), u = new V3(1, 0, 0).addScaledVector(n, -n.x).normalize(), w = new V3().crossVectors(n, u);
    const pts = cap.map((p) => ({ p, a: Math.atan2(p.clone().sub(c).dot(w), p.clone().sub(c).dot(u)) })).sort((x, y) => x.a - y.a).filter((q, i, arr) => !i || q.p.distanceToSquared(arr[i - 1].p) > 1e-12);
    for (let i = 0; i < pts.length; i++) { const A = pts[i].p, B = pts[(i + 1) % pts.length].p; for (const v of [c, A, B]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
function deskMirrorGeo(group, W, D, H) {
  const own = meshIn(group), m = propMat(), cz = -D / 2, cyl = dv('stand') === 'cyl', bh = cyl ? 0 : Math.min(0.018, H * 0.06), form = dv('form'), fork = dv('stand') === 'fork', a = deg(+dv('tilt') || 0);
  const mw = fork ? W - 0.03 : W, mh = Math.min(H - bh - 0.04, form === 'round' ? mw : mw * 1.13), mwF = form === 'round' ? mh : mw; // the glass sized by the width (its height in proportion), as tall as the height leaves room for over a short stand
  const py = H - mh / 2 - 0.004, ft = 0.008, fr = 0.006, rimD = clamp(+dv('mdepth') || 12, 12, 200) / 1000 - 0.012; // the pivot: the mirror's middle; rimD: the frame's rim standing out in front of the glass, the glass set back in it
  if (cyl) { // a cylinder behind and under the glass, its front cut away along the glass's back (so the cut follows the mirror's angle)
    const zb = -ft / 2 - 0.002, n = new V3(0, Math.sin(a), Math.cos(a)), R = (form === 'round' ? mh : mwF) / 2 + 0.012, za = cz + zb * Math.cos(a), d = n.dot(new V3(0, py, cz).addScaledVector(n, zb));
    part('본체', 'Body'); own(clippedCylinder(R, za, H, n, d), m);
    const yAt = (x, z) => (n.y > 0.01 ? Math.min(H, (d - n.z * z) / n.y) : H);
    group.userData.cylBody = { R, za, H, n, d }; // n, d: the front cut, n·p ≤ d inside
    group.userData.stand = { x: 0, y: 0, z: za, w: 2 * R, d: 2 * R, h: 0, round: true, base: { x: R * 0.55, y: yAt(R * 0.55, za - R * 0.45), z: za - R * 0.45 } }; // too big to grip: the palm rests on its top
  } else {
  part('받침', 'Base'); own((form === 'rect' ? new RoundedBoxGeometry(W * 0.8, bh, D, 3, Math.min(0.01, bh / 2)).translate(0, bh / 2, cz) : stadiumPlate(W * 0.8, D, bh, Math.min(0.005, bh / 3)).applyMatrix4(ON_DECK)), m);
  part('지지대', 'Stand');
  if (fork) { for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.008, py - bh + 0.01, 0.012).translate(sx * (mwF / 2 + 0.008), bh + (py - bh) / 2, cz), m); own(new THREE.BoxGeometry(mwF + 0.024, 0.008, 0.012).translate(0, bh + 0.004, cz), m); }
  else own(new THREE.CylinderGeometry(0.006, 0.007, py - bh - mh * 0.0, 20).translate(0, bh + (py - bh) / 2, cz - 0.01), m);
  }
  const g = new THREE.Group(); g.position.set(0, py, cz); g.rotation.x = -a; group.add(g); const G = meshIn(g);
  const shape = form === 'rect' ? roundRect(mwF, mh, 0.01) : (() => { const s = new THREE.Shape(); s.absellipse(0, mh / 2, mwF / 2, mh / 2, 0, Math.PI * 2, false, 0); return s; })();
  part('테', 'Frame'); G(new THREE.ExtrudeGeometry(shape, { depth: ft, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 64 }).translate(0, -mh / 2, -ft / 2), m);
  if (rimD > 0.0005) { // the rim round the glass, as deep as set, in front of it: outside flush with the frame's edge, inside on the glass's edge
    const cs = (w, h, r) => { const s = new THREE.Shape(); if (form === 'rect') { const x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); } else s.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false, 0); return s; };
    const o = cs(mwF + 0.004, mh + 0.004, 0.012); o.holes.push(cs(mwF - 2 * fr, mh - 2 * fr, 0.006));
    G(new THREE.ExtrudeGeometry(o, { depth: rimD, bevelEnabled: false, curveSegments: 64 }).translate(0, 0, ft / 2 + 0.0015), m);
  }
  part('거울', 'Mirror'); const inner = form === 'rect' ? roundRect(mwF - 2 * fr, mh - 2 * fr, 0.006) : (() => { const s = new THREE.Shape(); s.absellipse(0, (mh - 2 * fr) / 2, (mwF - 2 * fr) / 2, (mh - 2 * fr) / 2, 0, Math.PI * 2, false, 0); return s; })();
  const glass = planarMirror(new THREE.ShapeGeometry(inner, 64).translate(0, -(mh - 2 * fr) / 2, ft / 2 + 0.0026)); glass.userData.own = true; g.add(glass); // your face in it, as in a real mirror
  if (cyl) { /* sat on the cylinder's cut face: no pivot */ } else if (!fork) G(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 16).rotateX(Math.PI / 2).translate(0, 0, -ft / 2 - 0.01), m); // the pivot behind
  else for (const sx of [-1, 1]) G(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 16).rotateZ(Math.PI / 2).translate(sx * (mwF / 2 + 0.004), 0, 0), steel);
  { const zb = -ft / 2 - 0.002, zf = ft / 2 + 0.0015 + Math.max(0, rimD); group.userData.hug = { g, top: new V3(0, mh / 2 + 0.004, zf - Math.min(0.03, (zf - zb) / 2)), w: cyl ? 2 * group.userData.cylBody.R : mwF + 0.004, h: mh, zb, zf, mw: mwF + 0.004, rect: form === 'rect' }; } // for a hug: where the chin rests on top, how wide and deep the frame is
  group.userData.focus = new V3(0, py, cz);
  group.userData.handle = cyl ? new V3(group.userData.cylBody.R, H * 0.4, group.userData.cylBody.za) : fork ? new V3(mwF / 2 + 0.008, bh + (py - bh) * 0.5, cz + 0.007) : new V3(0, bh + (py - bh) * 0.5, cz - 0.003); // set by its stand, not by the glass
  if (!cyl) {
  group.userData.stand = fork ? { x: mwF / 2 + 0.008, y: bh, z: cz, w: 0.0105, d: 0.0145, h: Math.max(0.03, py - mh / 2 - bh - (form === "rect" ? 0.012 : 0)), round: false } : { x: 0, y: bh, z: cz - 0.01, w: 0.0155, d: 0.0155, h: Math.max(0.03, py - mh / 2 - bh - 0.006), round: true }; // the part the hand takes hold of
  group.userData.stand.base = { x: W * 0.4 - 0.035, y: bh, z: cz + D * 0.12 }; // and where a palm can rest on the base instead
  }
  part();
}
/* a window set in the wall: its outer frame flush with the wall's face, then 1, 2 or 4 sashes (side by side, stacked or 2×2), each a frame round its glass */
function windowGeo(group, W, D, H) {
  part('창틀', 'Frame');
  const own = meshIn(group), fc = dv('fcol'), m = fc === 'custom' ? customMat() : fc === 'black' ? mats.stemBlack : fc === 'wood' ? TOP_MAT.wood : fc === 'metal' ? mats.frame : fc === 'white' ? whiteFrame() : mats.foam;
  const ft = clamp(+dv('frameT') / 1000, 0.01, Math.min(W, H) * 0.3), st = clamp(+dv('sashT') / 1000, 0.008, Math.min(W, H) * 0.2), n = +dv('panes'), sp = dv('split');
  const bar = (w, h, d, x, y, z, mm = m) => own(new THREE.BoxGeometry(w, h, d).translate(x, y, z), mm);
  for (const sx of [-1, 1]) bar(ft, H, D, sx * (W - ft) / 2, H / 2, -D / 2); // the outer frame, through the wall's opening
  for (const y of [ft / 2, H - ft / 2]) bar(W - 2 * ft, ft, D, 0, y, -D / 2);
  bar(W - 2 * ft, 0.012, D * 0.6, 0, ft + 0.006, -D * 0.3); // a step at the bottom inside, where water runs off
  const cols = n === 1 ? 1 : n === 2 ? (sp === 'h' ? 1 : 2) : sp === 'grid' ? 2 : sp === 'h' ? 1 : 4, rows = n / cols;
  const iw = W - 2 * ft, ih = H - 2 * ft, cw = iw / cols, rh = ih / rows, sd = Math.min(0.05, D * 0.55);
  part('창살', 'Sash');
  const slideV = n === 2 && cols === 2, slideH = n === 2 && rows === 2, moves = []; // two side by side: they slide; two stacked: the lower one slides up (a sash window); one or four: each tilts open at the bottom, hung from its top
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -iw / 2 + cw * (i + 0.5), y = ft + rh * (j + 0.5), z = -D / 2 + (slideV ? (i % 2 ? -1 : 1) * sd * 0.5 : slideH ? (j ? -1 : 1) * sd * 0.5 : 0); // two sliding sashes sit one behind the other
    const sg = new THREE.Group(); group.add(sg); const S2 = meshIn(sg), sb = (w, h, d, bx, by, bz) => S2(new THREE.BoxGeometry(w, h, d).translate(bx, by, bz), m);
    for (const sx of [-1, 1]) sb(st, rh, sd, x + sx * (cw - st) / 2, y, z);
    for (const sy of [-1, 1]) sb(cw - 2 * st, st, sd, x, y + sy * (rh - st) / 2, z);
    part('유리', 'Glass'); S2(new THREE.BoxGeometry(Math.max(0.01, cw - 2 * st), Math.max(0.01, rh - 2 * st), 0.006).translate(x, y, z), mats.glass); part('창살', 'Sash');
    if (slideV) { if (i === 0) moves.push((e) => { sg.position.x = e * (cw - st) * 0.92; }); } // the front sash slides across over the back one
    else if (slideH) { if (j === 0) moves.push((e) => { sg.position.y = e * (rh - st) * 0.9; }); } // the lower sash slides up in front of the upper
    else { const ty = y + rh / 2, tz = z - sd / 2; for (const c of sg.children) c.geometry.translate(0, -ty, -tz); sg.position.set(0, ty, tz); moves.push((e) => { sg.rotation.x = e * deg(28); }); } // hung from its top, the bottom swung out
  }
  group.userData.canopy = { set: (e) => moves.forEach((f) => f(e)), dur: 1.4 }; // Play opens it, Play again shuts it
  if (dv('blind') === 'on') { // a venetian blind on the room side: a head rail at the top, slats 25 mm deep every 22 mm, tilted half open, down to the sill
    part('블라인드', 'Blind'); const bw = W - 2 * ft + 0.02, zb = 0.035, sm = frameMatOf(dv('fmat'), mats.foam), y1 = H - ft, y0 = ft + 0.01;
    own(new THREE.BoxGeometry(bw + 0.01, 0.045, 0.05).translate(0, y1 - 0.0225, zb), sm); // the head rail
    const parts = []; for (let y = y1 - 0.06; y > y0; y -= 0.022) parts.push([new THREE.BoxGeometry(bw, 0.0006, 0.025).rotateX(deg(35)), new THREE.Matrix4().makeTranslation(0, y, zb)]);
    if (parts.length) own(mergeGeo(parts), sm);
    own(new THREE.BoxGeometry(bw, 0.012, 0.028).translate(0, y0 + 0.006, zb), sm); // the bottom rail
    for (const sx of [-0.35, 0.35]) own(new THREE.CylinderGeometry(0.001, 0.001, y1 - y0, 4).translate(sx * bw, (y0 + y1) / 2, zb), sm); // the ladder cords
  }
  part();
}
/* a perforated vent: rows of small dark holes on white (a texture, made once) */
let VENT_MAT = null;
function ventMat() {
  if (VENT_MAT) return VENT_MAT;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a4b4d';
  for (let y = 6; y < 128; y += 10) for (let x = 6 + ((y / 10) % 2) * 5; x < 128; x += 10) { g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (VENT_MAT = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }));
}
/* a microwave: a box on little feet; the door with its dark window on the left, hinged on the left; the panel with a display on the right; a bar handle on the door's edge */
function microwaveGeo(group, W, D, H) {
  const own = meshIn(group), pw = W * 0.24, dw = W - pw - 0.006, ft = 0.008;
  // the body: a rounded shell with the oven cavity open behind the door (white enamel inside, a glass turntable on its floor)
  const z0 = -0.02, Db = D - 0.02, cx0 = -W / 2 + 0.022, cx1 = W / 2 - pw - 0.012, cy0 = ft + 0.028, cy1 = H - 0.03, cd = Math.max(0.1, Db - 0.05), r = 0.008;
  const outline = (sh) => { const x0 = -W / 2, x1 = W / 2, y0 = ft, y1 = H; sh.moveTo(x0 + r, y0); sh.lineTo(x1 - r, y0); sh.quadraticCurveTo(x1, y0, x1, y0 + r); sh.lineTo(x1, y1 - r); sh.quadraticCurveTo(x1, y1, x1 - r, y1); sh.lineTo(x0 + r, y1); sh.quadraticCurveTo(x0, y1, x0, y1 - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0); return sh; };
  const ring = outline(new THREE.Shape()), hole = new THREE.Path(); hole.moveTo(cx0, cy0); hole.lineTo(cx0, cy1); hole.lineTo(cx1, cy1); hole.lineTo(cx1, cy0); hole.lineTo(cx0, cy0); ring.holes.push(hole);
  own(new THREE.ExtrudeGeometry(ring, { depth: cd, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, z0 - cd), mats.foam);
  own(new THREE.ExtrudeGeometry(outline(new THREE.Shape()), { depth: Db - cd, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -D), mats.foam);
  const cw = cx1 - cx0, ch = cy1 - cy0, mx = (cx0 + cx1) / 2, mz = z0 - cd / 2;
  own(new THREE.BoxGeometry(cw - 0.001, ch - 0.001, cd - 0.001).translate(mx, cy0 + ch / 2, mz), new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.32, side: THREE.BackSide })); // the enamel walls, seen from inside (just inside the shell, so they win)
  own(new THREE.PlaneGeometry(cd * 0.32, ch * 0.42).rotateY(Math.PI / 2).translate(cx0 + 0.0008, cy0 + ch * 0.62, mz - cd * 0.12), ventMat()); // vent holes on the left wall
  own(new THREE.PlaneGeometry(cd * 0.22, ch * 0.3).rotateY(-Math.PI / 2).translate(cx1 - 0.0008, cy0 + ch * 0.62, mz - cd * 0.05), new THREE.MeshStandardMaterial({ color: 0xc9b99c, roughness: 0.9 })); // the mica cover on the right wall
  const tr = 0.45 * Math.min(cw, cd), ty = cy0 + 0.012;
  own(new THREE.TorusGeometry(tr * 0.62, 0.003, 8, 48).rotateX(Math.PI / 2).translate(mx, cy0 + 0.004, mz), mats.trim); // the roller ring under it
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 20).translate(mx, cy0 + 0.006, mz), mats.trim); // the drive hub
  own(new THREE.CylinderGeometry(tr, tr * 0.97, 0.006, 64).translate(mx, ty, mz), mats.glass); // the glass turntable
  own(new THREE.TorusGeometry(tr - 0.004, 0.004, 8, 64).rotateX(Math.PI / 2).translate(mx, ty + 0.004, mz), mats.glass); // its raised rim
  own(new THREE.BoxGeometry(pw - 0.008, H - ft - 0.02, 0.006).translate(W / 2 - pw / 2, ft + (H - ft) / 2, -0.017), mats.foam); // the panel
  own(new THREE.BoxGeometry(pw * 0.6, 0.028, 0.003).translate(W / 2 - pw / 2, H * 0.78, -0.013), darkGloss); // its display
  for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 16).rotateX(Math.PI / 2).translate(W / 2 - pw / 2, H * (0.62 - i * 0.08), -0.013), mats.trim);
  own(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 24).rotateX(Math.PI / 2).translate(W / 2 - pw / 2, S.ctrl / 1000, -0.013), mats.trim); // the start button, low on the panel
  const hx = -W / 2 + 0.002, door = new THREE.Group(); door.position.set(hx, 0, 0); group.add(door); const L = meshIn(door);
  L(new RoundedBoxGeometry(dw, H - ft - 0.012, 0.02, 2, 0.004).translate(dw / 2, ft + (H - ft) / 2, -0.01), mats.foam);
  L(new THREE.BoxGeometry(dw * 0.72, (H - ft) * 0.62, 0.003).translate(dw * 0.44, ft + (H - ft) * 0.52, 0.0005), darkGloss); // the window
  L(new RoundedBoxGeometry(0.02, (H - ft) * 0.55, 0.022, 2, 0.006).translate(dw - 0.022, ft + (H - ft) * 0.5, 0.008), darkGloss); // the handle
  L(new THREE.BoxGeometry(dw - 0.04, H - ft - 0.05, 0.003).translate(dw / 2, ft + (H - ft) / 2, -0.021), mats.cup); // inside, seen when open
  group.userData.door = { g: door, max: deg(95), sign: -1, hinge: new V3(hx, 0, 0), auto: true }; // the start button pressed, the door pops open
}
/* a rice cooker: a round white body swelling a little at the middle, a silver band round its top with the display, a domed lid hinged at the back
   with the steam knob on it and the opening button at its front; open, the steel inner pot shows */
function riceCookerGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, kz = D / W, bh = H * 0.66, cz = -D / 2, V2 = THREE.Vector2;
  const lathe = (pts, m, y = 0, k = kz) => { const g = new THREE.LatheGeometry(pts, 72); g.scale(1, 1, k); g.translate(0, y, cz); return own(g, m); };
  const prof = [new V2(0, 0), new V2(R * 0.82, 0), new V2(R * 0.93, bh * 0.06), new V2(R, bh * 0.35), new V2(R * 0.99, bh * 0.75), new V2(R * 0.96, bh), new V2(R * 0.71, bh), new V2(R * 0.71, bh * 0.25)], bm = mats.foam; // open in the middle, where the inner pot sits
  lathe(prof, bm); // in the product colour, the site orange until one is picked
  lathe([new V2(R * 0.965, bh - 0.002), new V2(R * 0.975, bh + 0.045), new V2(R * 0.8, bh + 0.045), new V2(R * 0.8, bh - 0.002)], steel); // the silver band
  own(new THREE.BoxGeometry(W * 0.3, 0.022, 0.003).translate(0, bh + 0.022, 0.003 - (D / 2) * 0.03), darkGloss); // the display on it, at the front
  own(new THREE.CylinderGeometry(0.028, 0.028, 0.004, 40).rotateX(Math.PI / 2).translate(0, bh * 0.45, 0.002 - D * 0.005), steel); // the dial on the front
  const y0 = bh + 0.045 - bh * 0.75, yT = bh + 0.045, pt = 0.0025, Rp = Math.min(W, D) / 2; // the inner pot: steel outside and rim, dark non-stick inside; always round, whatever the body's shape
  lathe([new V2(0, y0), new V2(Rp * 0.64, y0), new V2(Rp * 0.66, y0 + 0.006), new V2(Rp * 0.7, yT), new V2(Rp * 0.7 - pt, yT)], steel, 0, 1);
  lathe([new V2(Rp * 0.7 - pt, yT), new V2(Rp * 0.66 - pt, y0 + 0.009), new V2(Rp * 0.63, y0 + pt), new V2(0, y0 + pt)], new THREE.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.45, metalness: 0.2 }), 0, 1);
  const lid = new THREE.Group(), hz = cz - (D / 2) * 0.86, hy = bh + 0.045; lid.position.set(0, hy, hz); group.add(lid);
  { const hw = W * 0.3; own(new RoundedBoxGeometry(hw + 0.02, 0.026, (D / 2) * 0.13, 2, 0.006).translate(0, hy + 0.004, cz - (D / 2) * 0.9), bm); // the hinge housing on the body's back rim
    own(new THREE.CylinderGeometry(0.008, 0.008, hw, 20).rotateZ(Math.PI / 2).translate(0, hy + 0.008, hz), steel); // the hinge pin, the lid turns on it
    meshIn(lid)(new RoundedBoxGeometry(hw * 0.8, 0.014, (D / 2) * 0.12, 2, 0.005).translate(0, 0.007, (D / 2) * 0.06), bm); } // the lid's arm, from its back edge round the pin
  const lt = H - bh - 0.045, lg = new THREE.LatheGeometry([new V2(0, 0), new V2(R * 0.8, 0), new V2(R * 0.78, lt * 0.6), new V2(R * 0.55, lt * 0.95), new V2(0, lt)], 72); /* traced up from the bottom, so its faces point out (traced down they faced in and it looked see-through from above) */ lg.scale(1, 1, kz); lg.translate(0, 0, cz - hz);
  meshIn(lid)(lg, bm);
  meshIn(lid)(new THREE.CylinderGeometry(0.03, 0.034, 0.018, 40).translate(0, lt + 0.009, cz - hz - D * 0.08), bm); // the steam vent; no buttons on the lid: the controls are at the front
  group.userData.door = { g: lid, max: deg(80), axis: 'x', sign: -1, hinge: new V3(0, hy, hz), auto: true };
}
/* a trash bin: a slightly tapered drum or a square bin, open inside with a dark bag in it, under a lid hinged at the back that lifts
   when the button at its front is pressed */
function binGeo(group, W, D, H) {
  if (S.style && typeof BIN_STYLE !== 'undefined' && BIN_STYLE[S.style]) return BIN_STYLE[S.style](group, W, D, H); // a street, wheelie, park or swing-top bin
  const own = meshIn(group), sq = dv('form') === 'cube', lh = Math.min(0.045, H * 0.1), bh = H - lh, t = 0.004, cz = -D / 2, V2 = THREE.Vector2, kz = D / W;
  const bag = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.85, side: THREE.DoubleSide });
  const r = Math.min(0.045, W * 0.15, D * 0.15);
  const shell = (w, d, rr, h, m, y = 0) => { const o = roundRect(w, d, rr), i = roundRect(w - 2 * t, d - 2 * t, Math.max(rr - t, 0.002)).getPoints(12).map((p) => new V2(p.x, p.y + t)); o.holes.push(new THREE.Path(i)); return own(new THREE.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, y, cz + d / 2), m); };
  const lathe = (pts, m, y = 0) => { const g = new THREE.LatheGeometry(pts, 72); g.scale(1, 1, kz); g.translate(0, y, cz); return own(g, m); };
  const R = W / 2, R0 = R * 0.9;
  if (sq) {
    shell(W, D, r, bh, mats.foam); // the walls, open at the top
    own(new THREE.ExtrudeGeometry(roundRect(W - 2 * t, D - 2 * t, Math.max(r - t, 0.002)), { depth: 0.01, bevelEnabled: false }).applyMatrix4(ON_DECK).translate(0, 0, cz + D / 2 - t), mats.foam); // the floor
    shell(W - 2 * t - 0.002, D - 2 * t - 0.002, Math.max(r - t - 0.001, 0.002), bh - 0.03, bag, 0.01); // the bag inside
    shell(W + 0.002, D + 0.002, r + 0.001, 0.012, mats.trim, bh - 0.012); // the rim the bag folds over
  } else {
    lathe([new V2(0, 0), new V2(R0, 0), new V2(R, bh), new V2(R - t, bh), new V2(R0 - t, 0.01), new V2(0, 0.01)], mats.foam); // a wall with a thickness: the inside shows when the lid is up
    lathe([new V2(R0 - t - 0.002, 0.012), new V2(R - t - 0.002, bh - 0.02), new V2(R - t - 0.0025, bh - 0.02), new V2(R0 - t - 0.0025, 0.012)], bag); // the bag
    lathe([new V2(R - 0.002, bh - 0.012), new V2(R + 0.0015, bh - 0.012), new V2(R + 0.0015, bh + 0.001), new V2(R - t - 0.001, bh + 0.001)], mats.trim); // the rim, capping the wall's top edge (just above it: no flicker)
  }
  const hz = -D + 0.008, lid = new THREE.Group(); lid.position.set(0, bh, hz); group.add(lid); const lo = cz - hz; // hinged at the back
  const lg = sq ? new THREE.ExtrudeGeometry(roundRect(W + 0.004, D + 0.004, r + 0.002), { depth: lh - 0.006, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, 0.006, D / 2 + 0.002)
    : new THREE.LatheGeometry([new V2(0, 0), new V2(R + 0.003, 0), new V2(R + 0.003, lh * 0.55), new V2(R - 0.012, lh), new V2(0, lh)], 72).scale(1, 1, kz);
  meshIn(lid)(lg.translate(0, 0, lo), mats.foam);
  const bz = -topCtrlZ(D) - hz, op = dv('op'); // the button (or the sensor's window), on the lid's front
  if (op === 'button') meshIn(lid)(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 40).scale(1.5, 1, 1).translate(0, lh + (sq ? 0.008 : 0.002), bz), mats.trim);
  else if (op === 'sensor') { meshIn(lid)(new RoundedBoxGeometry(0.05, 0.004, 0.018, 2, 0.002).translate(0, lh + (sq ? 0.008 : 0.002), bz), new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.1, clearcoat: 1 })); meshIn(lid)(new THREE.CircleGeometry(0.0018, 12).rotateX(-Math.PI / 2).translate(0.03, lh + (sq ? 0.0085 : 0.0025), bz), new THREE.MeshBasicMaterial({ color: 0x3ddc84 })); }
  else { const pw = Math.min(0.16, W * 0.45), pd = new THREE.Group(); pd.position.set(0, 0.03, -0.01); group.add(pd); meshIn(pd)(new RoundedBoxGeometry(pw, 0.016, 0.07, 2, 0.006).translate(0, 0, 0.035), mats.trim); group.userData.pedal = { g: pd, at: new V3(0, 0.045, 0.04) };  group.userData.ctrlPt = new V3(0, bh + 0.002, cz);} // the pedal at its foot
  group.userData.door = { g: lid, max: deg(78), axis: 'x', sign: -1, hinge: new V3(0, bh, hz), auto: true };
}
/* a humidifier: a frosted shade that glows, round or square, on a white base with a button at the front */
function humidifierGeo(group, W, D, H) {
  const own = meshIn(group), sq = dv('form') === 'cube', bh = H * 0.28, glow = new THREE.MeshPhysicalMaterial({ color: 0xfff4e2, emissive: 0xffe2b8, emissiveIntensity: 0.55, roughness: 0.6, transparent: true, opacity: 0.92 });
  const body = (w, d, h, m) => own(sq ? new RoundedBoxGeometry(w, h, d, 4, Math.min(0.02, w * 0.12)).translate(0, h / 2, -D / 2) : new THREE.CylinderGeometry(w / 2, w / 2, h, 64).translate(0, h / 2, -D / 2), m);
  body(W, D, bh, mats.foam); const top = body(W * 0.99, D * 0.99, H - bh, glow); top.position.y = bh;
  own(new THREE.CylinderGeometry(W * 0.05, W * 0.05, 0.004, 24).translate(0, H + 0.001, -D / 2), mats.trim); // the mist outlet
  own(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 20).rotateX(Math.PI / 2).translate(0, S.ctrl / 1000, 0.0015), mats.trim); group.userData.ctrlZ = 0.003; // the button (its face 3 mm out)
}
/* a frying pan: a shallow pan with a flared wall, the handle pointing toward you */
let PAN_GLOSS = null;
const panBody = () => { if (dv('fin') !== 'gloss') return mats.foam; const m = (PAN_GLOSS ||= new THREE.MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 })); m.color = mats.foam.color; m.userData.fin = true; return m; }; // a pan's or pot's body: gloss (coated) by default, in the product's colour
/* a profile (r, y) turned round a rounded square instead of a circle: r is the half side at that height, the corners rounded at k·r */
function rsqLathe(pts, k = 0.28, per = 14) {
  const ring = []; for (let q = 0; q < 4; q++) { const a0 = (q * Math.PI) / 2; for (let i = 0; i < per; i++) ring.push([a0 + (i / per) * (Math.PI / 2), q]); } // corners, each a quarter turn
  const n = ring.length, pos = [], idx = [];
  for (const p of pts) { const r = p.x, rc = Math.max(1e-5, r * k), c = r - rc;
    for (const [a] of ring) { const qa = a % (Math.PI / 2), q = Math.floor(a / (Math.PI / 2) + 1e-6), sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1; const ang = a + Math.PI / 4 - Math.PI / 4; const cx = Math.cos(ang) >= 0 ? c : -c, cz2 = Math.sin(ang) >= 0 ? c : -c; pos.push(cx + rc * Math.cos(ang), p.y, cz2 + rc * Math.sin(ang)); } }
  for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = (j + 1) * n + i, d = (j + 1) * n + ((i + 1) % n); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function panGeo(group, W, D, H) {
  if (S.style === 'sauce') return saucepanGeo(group, W, D, H);
  if (S.style === 'wok') return wokGeo(group, W, D, H);
  const own = meshIn(group), R = W / 2, h = Math.min(H, 0.055), cz = -D + R, pts = [new THREE.Vector2(0, 0.003), new THREE.Vector2(R * 0.78, 0.003), new THREE.Vector2(R * 0.86, 0.006), new THREE.Vector2(R, h), new THREE.Vector2(R - 0.003, h), new THREE.Vector2(R * 0.84, 0.008), new THREE.Vector2(0, 0.008)];
  const body = panBody();
  const sq = dv('pform') === 'square';
  own((sq ? rsqLathe(pts, 0.22) : new THREE.LatheGeometry(pts, 72)).translate(0, 0, cz), body); // the body, in the product's colour: round, or a square with rounded corners
  own(sq ? new RoundedBoxGeometry(R * 1.6, 0.003, R * 1.6, 2, R * 0.3).translate(0, 0.0015, cz) : new THREE.CylinderGeometry(R * 0.8, R * 0.8, 0.003, 48).translate(0, 0.0015, cz), steel); // the base
  const hl = D - W, hy = h * 0.75; // the handle: out from the rim, rising a little
  own(sweepGeo([new V3(0, hy, cz + R - 0.01), new V3(0, hy + 0.01, cz + R + hl * 0.5), new V3(0, hy + 0.025, 0)].map((p) => new V3(p.z, p.y, 0)), rrectProfile(0.011, 0.016, 0.006)).rotateY(-Math.PI / 2), frameMat(mats.pad)); // the handle, in its own material
  group.userData.handle = new V3(0, hy + 0.02, -0.05); group.userData.handleAxis = 'z'; group.userData.handleR = 0.012; group.userData.handleRise = 0.015 / Math.max(hl * 0.5, 0.01); // rising toward its end
}
/* a wok: a deep bowl curving up from a small flat base to a rolled rim; a long wooden handle on a steel socket toward you, rising a little; a
   steel loop helper handle on the far side (inside D). D: the diameter plus both handles */
const WOK_HELP = 0.045;
function wokGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, h = Math.min(H, R * 0.62), cz = -D + WOK_HELP + R, t = 0.0022, V2 = THREE.Vector2, body = panBody(), N = 24, out = [], inn = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = R * (0.26 + 0.74 * u), y = 0.004 + (h - 0.004) * Math.pow(u, 1.75); out.push(new V2(x, y)); inn.push(new V2(x - t, y + t * 1.2)); } // the bowl, curving up ever steeper
  own(new THREE.LatheGeometry([new V2(0, 0), new V2(R * 0.24, 0.0005), ...out, ...inn.reverse(), new V2(0, 0.004 + t)], 96).translate(0, 0, cz), body);
  own(new THREE.TorusGeometry(R - t / 2, 0.0026, 8, 96).rotateX(Math.PI / 2).translate(0, h + 0.001, cz), body); // the rolled rim
  const hm = new THREE.MeshStandardMaterial({ color: 0x9a6a3e, roughness: 0.55 }), rise = Math.tan(deg(12)), y0 = h * 0.72, z0 = cz + R * 0.97 - 0.004, hl = -z0; // the wood
  const at = (dz) => new V3(0, y0 + dz * rise, z0 + dz); // along the handle, dz from the wall
  own(new THREE.CylinderGeometry(0.011, 0.013, 0.07, 18).rotateX(Math.PI / 2 - deg(12)).translate(...at(0.035).toArray()), steel); // the steel socket
  own(new RoundedBoxGeometry(0.032, 0.03, 0.012, 2, 0.004).translate(0, y0 - 0.002, z0 - 0.002), steel); // its riveted plate on the wall
  { const a = at(0.07), b = at(hl - 0.012), L = a.distanceTo(b); own(new THREE.CapsuleGeometry(0.0145, L - 0.029, 6, 18).rotateX(Math.PI / 2 - deg(12)).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), hm); } // the wooden grip
  { const hy = h * 0.8, uw = Math.pow((hy - 0.004) / (h - 0.004), 1 / 1.75), hz = cz - R * (0.26 + 0.74 * uw) + 0.002; /* its ends on the curving wall */ own(new THREE.TorusGeometry(0.024, 0.0042, 10, 32, Math.PI).rotateX(-Math.PI / 2 - deg(8)).translate(0, hy, hz), steel); } // the loop helper handle, over the far rim
  group.userData.handle = new V3(0, at(hl * 0.6 + 0.03).y, -0.06); group.userData.handleAxis = 'z'; group.userData.handleR = 0.0145; group.userData.handleRise = rise;
}
/* a saucepan: a pot's straight walls with a pour lip on each side, one long handle toward you (as a frying pan's, rising a little). The handle's
   shape follows its material: steel, a round tube riveted to the wall with a hanging ring at its end; anything else, a thick bakelite grip on a
   steel collar and bracket. A glass lid if set. D: the diameter plus the handle */
function saucepanGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, cz = -D + R, t = 0.0025, V2 = THREE.Vector2, body = panBody(), steelH = ['chrome', 'alu'].includes(dv('fmat') || 'chrome');
  const lip = (g, y0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = clamp((y - y0) / Math.max(H - y0, 0.001), 0, 1); if (u <= 0) continue; const a = Math.atan2(z, x), f = Math.pow(Math.max(0, Math.abs(Math.cos(a))), 24) * u * u, r = Math.hypot(x, z) || 1, k = 1 + (0.007 * f) / r; p.setXYZ(i, x * k, y - 0.003 * f, z * k); } g.computeVertexNormals(); return g; }; // the lips: the rim flared out and dipped a little at the left and right
  const ro = (y) => R * 0.98 + (R * 0.02 * (y - 0.004)) / (H - 0.004), ys = [H - 0.022, H - 0.015, H - 0.009, H - 0.004]; /* rings near the top, so only the rim flares into the lips, not the whole wall */
  const wall = [new V2(0, 0), new V2(R * 0.96, 0), new V2(R * 0.98, 0.004), ...ys.map((y) => new V2(ro(y), y)), new V2(R, H), new V2(R - t, H), ...ys.slice().reverse().map((y) => new V2(ro(y) - t, y)), new V2(R * 0.98 - t, 0.0065), new V2(R * 0.96 - t, 0.005), new V2(0, 0.005)];
  own(lip(new THREE.LatheGeometry(wall, 96), H - 0.022).translate(0, 0, cz), body);
  own(lip(new THREE.TorusGeometry(R - t / 2, 0.0028, 8, 96).rotateX(Math.PI / 2).translate(0, H, 0), H - 0.022).translate(0, 0, cz), body);
  own(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 0.003, 48).translate(0, 0.0015, cz), steel); // the base
  const hl = D - W, y0 = H * 0.72, z0 = cz + R - 0.002, rise = Math.tan(deg(14)), end = new V3(0, y0 + hl * rise, 0), hm = frameMat(mats.pad);
  if (steelH) { // a steel tube, flattened where it meets the wall on a riveted plate, a ring at the end to hang it by
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, y0 - 0.004, z0 + 0.004), new V3(0, y0 + 0.004, z0 + 0.03), new V3(0, y0 + 0.5 * hl * rise + 0.003, z0 + 0.5 * hl), new V3(0, end.y - 0.006, -0.026)]), 40, 0.0085, 14, false), hm);
    own(new THREE.SphereGeometry(0.0085, 14, 10).translate(0, end.y - 0.006, -0.026), hm);
    own(new RoundedBoxGeometry(0.024, 0.02, 0.003, 2, 0.0014).translate(0, y0 + 0.001, z0 + 0.001), hm);
    for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.0032, 0.0032, 0.003, 12).rotateX(Math.PI / 2).translate(sx * 0.009, y0 + 0.004, z0 - 0.0012), hm); // rivets, their heads inside the pot
    own(new THREE.TorusGeometry(0.0075, 0.0026, 8, 24).rotateX(Math.PI / 2 - deg(14)).translate(0, end.y - 0.004, -0.0105), hm); /* the hanging ring, out past the tube's end */
  } else { // bakelite: a thick rounded grip, a steel collar where it meets a short steel bracket on the wall
    const g0 = z0 + 0.04;
    own(new RoundedBoxGeometry(0.022, 0.012, 0.05, 2, 0.004).rotateX(-deg(14)).translate(0, y0 + 0.006, z0 + 0.02), steel);
    own(new THREE.CylinderGeometry(0.0105, 0.0105, 0.014, 20).rotateX(Math.PI / 2 - deg(14)).translate(0, y0 + 0.012, g0), steel);
    own(sweepGeo([new V3(g0 + 0.005, y0 + 0.013, 0), new V3(g0 + 0.5 * (-g0), y0 + 0.013 + 0.5 * (-g0) * rise, 0), new V3(-0.004, end.y - 0.002, 0)].map((p) => new V3(p.x, p.y, 0)), rrectProfile(0.013, 0.022, 0.007)).rotateY(-Math.PI / 2), hm);
  }
  group.userData.handle = new V3(0, end.y - 0.006, -0.06); group.userData.handleAxis = 'z'; group.userData.handleR = 0.011; group.userData.handleRise = rise; group.userData.handleSec = steelH ? [0.0085, 0.0085, 0.0085] : [0.0065, 0.011, 0.006]; // the grip's real section (half across, half deep, corner): a round steel tube, or a bakelite bar on edge
  if (dv('plid') === 'on') potLid(own, R, H, cz);
}
/* a pot: straight sides, a rolled rim, a loop handle on each side, no lid */
const POT_LOOP = 0.036, POT_LOOP_W = 0.05; // a side handle: a squared loop, its bar this far out from the pot's wall and straight across the fingers (±POT_LOOP_W), room inside for them hooked round it
/* the side handle's path, out from the wall (x 0) to its bar (x POT_LOOP) and back, round-cornered; z across */
function potLoopGeo(R = 1) {
  const L = POT_LOOP, w = POT_LOOP_W, rc = 0.012, P = [], rA = R * 0.996, e = Math.sqrt(Math.max(0, rA * rA - (w - 0.006) * (w - 0.006))) - R - 0.002 - 0.0015; // the ends run back into the curved wall (it falls away from x 0 at ±w)
  const arc = (cx, cz, a0, a1) => { for (let i = 0; i <= 6; i++) { const a = a0 + ((a1 - a0) * i) / 6; P.push(new V3(cx + rc * Math.cos(a), 0, cz + rc * Math.sin(a))); } };
  P.push(new V3(e, 0, -w)); P.push(new V3(e / 2, 0, -w)); arc(L - rc, -w + rc, -Math.PI / 2, 0); arc(L - rc, w - rc, 0, Math.PI / 2); P.push(new V3(e / 2, 0, w)); P.push(new V3(e, 0, w));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.05), 48, 0.006, 10, false);
}
/* a pot's lid: a low glass dome sitting in the rim, a steel band round it, a black knob */
function potLid(own, R, H, cz) {
    const dome = Math.min(0.025, R * 0.22), gl = new THREE.MeshPhysicalMaterial({ color: 0xd9e4e8, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const a = Math.atan2(R, (R * R - dome * dome) / (2 * dome)), rs = R / Math.sin(a); // a spherical cap R wide and dome high
    own(new THREE.SphereGeometry(rs, 64, 12, 0, Math.PI * 2, 0, a).translate(0, H + 0.004 + dome - rs, cz), gl);
    own(new THREE.TorusGeometry(R + 0.001, 0.004, 10, 72).rotateX(Math.PI / 2).translate(0, H + 0.004, cz), steel);
    own(new THREE.CylinderGeometry(0.017, 0.011, 0.022, 24).translate(0, H + 0.004 + dome + 0.011, cz), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 }));
}
function potGeo(group, W, D, H) {
  if (S.style === 'big') { // a commercial stockpot (about 70 L) on its own low gas stockpot range: a steel frame 45 cm high, a ring burner and a cast-iron trivet; the pot sits on the trivet
    const own0 = meshIn(group), st = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.35, metalness: 0.7 }), ci = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.8 }), sh = 0.45, fw = Math.max(W + 0.08, 0.5), cz0 = -W / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) own0(new THREE.BoxGeometry(0.035, sh - 0.02, 0.035).translate(sx * (fw / 2 - 0.02), (sh - 0.02) / 2, cz0 + sz * (fw / 2 - 0.02)), st); // the legs
    for (const y of [0.1, sh - 0.04]) { own0(new THREE.BoxGeometry(fw, 0.03, 0.03).translate(0, y, cz0 + fw / 2 - 0.02), st); own0(new THREE.BoxGeometry(fw, 0.03, 0.03).translate(0, y, cz0 - fw / 2 + 0.02), st); own0(new THREE.BoxGeometry(0.03, 0.03, fw).translate(fw / 2 - 0.02, y, cz0), st); own0(new THREE.BoxGeometry(0.03, 0.03, fw).translate(-fw / 2 + 0.02, y, cz0), st); } // the rails
    own0(new THREE.BoxGeometry(fw - 0.04, 0.008, fw - 0.04).translate(0, 0.1, cz0), st); // the drip tray shelf
    own0(new THREE.TorusGeometry(0.11, 0.018, 10, 40).rotateX(Math.PI / 2).translate(0, sh - 0.05, cz0), ci); own0(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24).translate(0, sh - 0.05, cz0), ci); // the ring burner
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; own0(new THREE.BoxGeometry(0.03, 0.025, fw * 0.62).rotateY(a).translate(0, sh - 0.0125, cz0), ci); } // the trivet's arms
    own0(new THREE.TorusGeometry(fw * 0.31, 0.012, 8, 48).rotateX(Math.PI / 2).translate(0, sh - 0.0125, cz0), ci);
    own0(new RoundedBoxGeometry(0.06, 0.06, 0.04, 2, 0.01).translate(fw / 2 - 0.08, sh - 0.12, cz0 + fw / 2 + 0.005), st); own0(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 16).rotateX(Math.PI / 2).translate(fw / 2 - 0.08, sh - 0.12, cz0 + fw / 2 + 0.035), ci); // the gas tap
    const pg = new THREE.Group(); pg.position.y = sh; group.add(pg); const sv = S.style; S.style = null; try { potGeo(pg, W, D, H - sh); } finally { S.style = sv; }
    if (group.userData.potHandles) group.userData.potHandles.forEach((p) => (p.y += sh)); return; }
  const own = meshIn(group), R = W / 2, cz = -W / 2, t = 0.0025, V2 = THREE.Vector2; // round: W is the diameter (D follows it)
  const wall = [new V2(0, 0), new V2(R * 0.96, 0), new V2(R * 0.98, 0.004), new V2(R, H), new V2(R - t, H), new V2(R * 0.98 - t, 0.0065), new V2(R * 0.96 - t, 0.005), new V2(0, 0.005)]; // a wall with a thickness: outside up, inside down, so the inside shows when you look in
  const body = panBody(); // gloss by default, as the pan
  own(new THREE.LatheGeometry(wall, 72).translate(0, 0, cz), body); // the body, in the product's colour
  own(new THREE.TorusGeometry(R - t / 2, 0.003, 8, 64).rotateX(Math.PI / 2).translate(0, H, cz), body);
  for (const sx of [-1, 1]) {
    own(potLoopGeo(R).rotateY(sx > 0 ? 0 : Math.PI).translate(sx * (R + 0.002), H * 0.82, cz), frameMat(mats.pad)); // side handles, looping outward, in the handle material
    for (const sz of [-1, 1]) { const rA = R * 0.996, a = Math.asin(Math.min(0.95, POT_LOOP_W / rA)), x = Math.cos(a) * rA, z = sz * Math.sin(a) * rA; // a riveted bracket where each end meets the wall, flat on it
      own(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 20).rotateZ(Math.PI / 2).rotateY(-sx * sz * a).translate(sx * (x + 0.0012 * Math.cos(a)), H * 0.82, cz + z + sz * 0.0012 * Math.sin(a)), frameMat(mats.pad)); }
  }
  group.userData.potHandles = [-1, 1].map((sx) => new V3(sx * (R + 0.002 + POT_LOOP), H * 0.82, cz));
  if (dv('plid') === 'on') potLid(own, R, H, cz);
}
/* a kettle: a tapered body (narrower at the top) on a power base, a flat lid with a knob, a squared loop handle on the right; on the left a
   long gooseneck spout from low on the body (drip) or a short V spout at the top (standard), the one thing that changes. Sizes in m from the
   details; the body's axis sits off centre so the whole kettle, spout to handle, is centred */
function kettleParts() {
  const goose = dv('spout') !== 'std', rb = +dv('bodyD') / 2000, rt = +dv('topD') / 2000, bh = +dv('bodyH') / 1000, base = dv('base') !== 'off';
  const y0 = base ? 0.016 : 0, lidH = 0.007, knobH = 0.017, r = (y) => rb + ((rt - rb) * (y - y0)) / bh;
  const span = Math.max(0.56 * bh, 0.095), hT = Math.min(Math.max(y0 + 0.86 * bh, y0 + 0.3 * bh + span), y0 + bh - 0.004), hB = Math.max(hT - span, y0 + 0.008), // the loop always tall enough for a fist
    hw = 0.008, hx = Math.max(r(hT), r(hB)) + 0.048; // the handle: its top and bottom, its bar's half thickness and centre out from the axis
  const left = goose ? rt + 0.112 : rt + 0.03, right = hx + hw, baseR = base ? rb + 0.004 : 0;
  return { goose, rb, rt, bh, base, y0, lidH, knobH, r, hT, hB, hw, hx, left, right, baseR, ax: (left - right) / 2 };
}
const kettleDims = () => { const k = kettleParts(); return { W: k.left + k.right, D: 2 * Math.max(k.rb, k.baseR), H: k.y0 + k.bh + k.lidH + k.knobH }; };
function kettleGeo(group, W, D, H) {
  const own = meshIn(group), k = kettleParts(), cz = -D / 2, ax = k.ax, body = dv('mat') === 'metal' ? TOP_MAT.metal : dv('mat') === 'glass' ? TOP_MAT.glass : mats.foam, pm = dv('partCol') === 'same' ? mats.foam : mats.stemBlack, V2 = THREE.Vector2;
  const top = k.y0 + k.bh, e = 0.008, s = 0.006; // the bottom edge's round, the shoulder's
  const prof = [new V2(0, k.y0), new V2(k.rb - e, k.y0)];
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); prof.push(new V2(k.rb - e + e * Math.sin(a), k.y0 + e - e * Math.cos(a))); }
  prof.push(new V2(k.r(top - s), top - s));
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); prof.push(new V2(k.rt - s + s * Math.cos(a), top - s + s * Math.sin(a))); }
  prof.push(new V2(0, top));
  part('몸통', 'Body'); own(new THREE.LatheGeometry(prof, 72).translate(ax, 0, cz), body);
  part('전원 받침', 'Power base'); if (k.base) own(new THREE.CylinderGeometry(k.baseR * 0.97, k.baseR, k.y0 - 0.0005, 72).translate(ax, (k.y0 - 0.0005) / 2, cz), pm); // the power base
  part('뚜껑', 'Lid'); own(new THREE.CylinderGeometry(k.rt - 0.004, k.rt - 0.004, k.lidH, 64).translate(ax, top + k.lidH / 2, cz), body); // a flat lid, a groove round it, a round knob
  own(new THREE.TorusGeometry(k.rt - 0.004, 0.0009, 6, 64).rotateX(Math.PI / 2).translate(ax, top + 0.0004, cz), mats.tire);
  own(new THREE.CylinderGeometry(0.0105, 0.0115, k.knobH - 0.003, 32).translate(ax, top + k.lidH + (k.knobH - 0.003) / 2, cz), pm);
  own(new THREE.CylinderGeometry(0.0125, 0.0105, 0.003, 32).translate(ax, top + k.lidH + k.knobH - 0.0015, cz), pm);
  part('주둥이', 'Spout'); // the spout, on the left
  const circ = (r) => Array.from({ length: 14 }, (_, i) => [r * Math.cos((i / 14) * 2 * Math.PI), r * Math.sin((i / 14) * 2 * Math.PI)]);
  if (k.goose) {
    const y = (f) => k.y0 + f * k.bh, P = [[-k.r(y(0.16)) + 0.004, y(0.16)], [-k.r(y(0.2)) - 0.009, y(0.22)], [-k.r(y(0.45)) - 0.016, y(0.45)], [-k.rt - 0.028, y(0.74)], [-k.rt - 0.046, y(0.92)], [-k.rt - 0.07, y(1.0)], [-k.rt - 0.093, y(0.97)], [-k.rt - 0.108, y(0.9)]];
    const pts = new THREE.CatmullRomCurve3(P.map(([x, yy]) => new V3(x, yy, 0)), false, 'catmullrom', 0.5).getPoints(48);
    own(sweepGeo(pts, circ(0.0052), (f) => 1 - 0.38 * f).translate(ax, 0, cz), body);
  } else {
    const yA = top - 0.004, rA = k.r(yA) - 0.004, pts = [new V3(-rA, yA - 0.004, 0), new V3(-rA - 0.012, yA - 0.001, 0), new V3(-k.rt - 0.03, yA + 0.004, 0)];
    own(sweepGeo(pts, [[0, -0.016], [0, 0.016], [0.026, 0]], (f) => 1 - 0.7 * f).translate(ax, 0, cz), body); // a V trough out over the rim, narrowing to its lip
  }
  part('손잡이', 'Handle'); // the handle, on the right: out from the top, down, back in near the bottom
  const rc = 0.012, hp = [[k.r(k.hT) - 0.006, k.hT], [k.hx - rc, k.hT]];
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); hp.push([k.hx - rc + rc * Math.sin(a), k.hT - rc + rc * Math.cos(a)]); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); hp.push([k.hx - rc + rc * Math.cos(a), k.hB + rc - rc * Math.sin(a)]); }
  hp.push([k.r(k.hB) - 0.006, k.hB]);
  own(sweepGeo(hp.map(([x, yy]) => new V3(x, yy, 0)), rrectProfile(k.hw, 0.01, 0.005)).translate(ax, 0, cz), pm);
  const gy = (k.hT + k.hB) / 2;
  group.userData.handle = new V3(ax + k.hx, gy, cz); group.userData.handleAxis = 'y'; group.userData.handleR = k.hw; group.userData.handleGap = k.hx - k.hw - k.r(gy); // the bar the hand closes round, and the room inside it
}
/* a pencil case: a soft rounded tube of fabric, a zip along the top, a pull at one end */
function pencaseGeo(group, W, D, H) {
  const own = meshIn(group), r = Math.min(D, H) * 0.42;
  own(new RoundedBoxGeometry(W, H, D, 6, r).translate(0, H / 2, -D / 2), propMat());
  own(new THREE.BoxGeometry(W - r * 1.2, 0.002, 0.004).translate(0, H + 0.0004, -D / 2), mats.tire); // the zip
  own(new RoundedBoxGeometry(0.006, 0.004, 0.018, 2, 0.0015).translate(W / 2 - r * 0.7, H + 0.002, -D / 2 + 0.009), steel); // its pull
}
/* a light stick: a long handle with a button, a collar, a clear globe that glows when it is switched on */
function lightstickGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, hr = W * 0.21, hh = H - 2 * R - 0.025, cz = -D / 2, cy = hh + 0.025 + R * 0.96; // the handle ~40 mm across on a 95 mm globe
  own(new THREE.CylinderGeometry(hr, hr * 1.04, hh, 40).translate(0, hh / 2, cz), mats.foam); // the handle in the product colour
  own(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 20).rotateX(Math.PI / 2).translate(0, hh * 0.72, cz - hr - 0.001), darkGloss); // the switch, on the side toward the body, under the thumb
  own(new THREE.CylinderGeometry(R * 0.62, hr * 1.1, 0.025, 40).translate(0, hh + 0.0125, cz), mats.foam); // the collar
  const lc = S.color ? new THREE.Color(S.color) : new THREE.Color(0xbfe9ff); // the light in the globe: the product colour when one is set
  const glow = new THREE.MeshPhysicalMaterial({ color: S.color ? lc.clone().lerp(new THREE.Color(0xffffff), 0.55) : 0xffffff, emissive: lc, emissiveIntensity: 0, roughness: 0.1, transmission: 0.2, transparent: true, opacity: 0.55, depthWrite: false });
  own(new THREE.SphereGeometry(R, 48, 32).translate(0, cy, cz), glow);
  own(new THREE.CylinderGeometry(0.006, 0.009, cy - R * 0.45 - (hh + 0.025), 16).translate(0, (cy - R * 0.45 + hh + 0.025) / 2, cz), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.5 })); // the LED post from the collar up to the core
  const li = userImgMat('lightstick', 1, 1);
  if (li) { const c = li.clone(); c.side = THREE.DoubleSide; own(new THREE.CircleGeometry(R * 0.66, 64).translate(0, cy, cz), c); } // your image on a round flat inside the globe
  else own(new THREE.SphereGeometry(R * 0.5, 32, 20).translate(0, cy, cz), new THREE.MeshStandardMaterial({ color: S.color ? lc.clone().lerp(new THREE.Color(0xffffff), 0.3) : 0xf4f4f4, emissive: S.color ? lc : 0xffffff, emissiveIntensity: S.color ? 0.35 : 0, roughness: 0.6 })).userData.core = true;
  group.userData.glow = [glow];
  group.traverse((o) => { if (o.userData && o.userData.core) group.userData.glow.push(o.material); });
}
/* a hair dryer, held by its handle (in the middle of its length) with the air going out at the far end (-z):
   salon  a long barrel, its back a vented grille, tapering to a flat nozzle; a pistol grip with two switches and its cord
   ring   a short open ring (the air comes out round the hole), on a straight round handle with the motor and a mesh filter in it */
function dryerLay(W, D, H) {
  const ring = S.style === 'ring', R = W / 2, ay = H - R; // the barrel or ring: its axis along z at ay
  const hw = ring ? W * 0.58 : W * 0.38, hd = ring ? hw : Math.min(D * 0.2, W * 0.5), hh = ay - (ring ? 0 : R * 0.4); // the handle: its width across, its depth along the barrel, its top (in the barrel)
  return { ring, R, ay, hw, hd, hh, hc: Math.min(hh * 0.52, ay - R - 0.05) };
}
function dryerGeo(group, W, D, H) {
  const own = meshIn(group), L = dryerLay(W, D, H), { R, ay } = L, cz = -D / 2, body = propMat();
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.55, metalness: 0.2 });
  const along = (g) => g.rotateX(-Math.PI / 2).translate(0, ay, 0); // a lathe about y laid along the barrel: its foot at z 0 (the back), its length toward -z
  const cord = (x0, y0, z0) => { const c = new THREE.CatmullRomCurve3([new V3(x0, y0, z0), new V3(x0, y0 - 0.04, z0 + 0.012), new V3(x0 + 0.01, y0 - 0.09, z0 + 0.05), new V3(x0 + 0.02, y0 - 0.12, z0 + 0.13)]); own(new THREE.TubeGeometry(c, 24, 0.0035, 10), dark); own(new THREE.CylinderGeometry(0.0075, 0.0055, 0.028, 18).translate(x0, y0 - 0.014, z0), dark); }; // the strain relief, then the cord falling away
  if (L.ring) {
    const ri = R * 0.48, e = 0.004, p = [[ri + e, 0], [R - e, 0], [R, e], [R, D - e], [R - e, D], [ri + e, D], [ri, D - e], [ri, e], [ri + e, 0]].map(([x, y]) => new THREE.Vector2(x, y));
    own(along(new THREE.LatheGeometry(p, 72)), body); // the ring: open through the middle
    own(along(new THREE.RingGeometry(ri + 0.0015, ri + 0.006, 72)).translate(0, 0, -D - 0.0003), dark); // the slot the air comes out of, round the hole at the front
    const hr = L.hw / 2, top = ay - R * 0.7;
    own(new THREE.CylinderGeometry(hr, hr, top, 48).translate(0, top / 2, cz), body); // the handle, up into the ring
    own(new THREE.CylinderGeometry(hr + 0.0012, hr + 0.0012, 0.05, 48, 1, true).translate(0, 0.03, cz), steel); // the filter round its foot
    for (let i = 0; i < 9; i++) own(new THREE.TorusGeometry(hr + 0.0013, 0.0007, 6, 48).rotateX(Math.PI / 2).translate(0, 0.009 + i * 0.0052, cz), dark); // its mesh, as fine rings
    own(new THREE.CylinderGeometry(hr, hr * 0.9, 0.006, 48).translate(0, 0.003, cz), body); // the cap at the foot
    own(new RoundedBoxGeometry(0.008, 0.016, 0.004, 2, 0.0015).translate(0, top - 0.035, cz + hr - 0.0008), dark); // the switches on the back of the handle, under the thumb
    own(new THREE.CylinderGeometry(0.003, 0.003, 0.004, 16).rotateX(Math.PI / 2).translate(0, top - 0.06, cz + hr), dark);
    cord(0, 0, cz);
    return;
  }
  const t = (f) => f * D, p = [[0, t(0.012)], [R * 0.9, 0], [R, t(0.03)], [R, t(0.56)], [R * 0.96, t(0.62)], [R * 0.66, t(0.78)], [R * 0.6, t(0.8)], [0, t(0.8)]].map(([x, y]) => new THREE.Vector2(x, y));
  own(along(new THREE.LatheGeometry(p, 64)), body); // the barrel, rounded at the back, tapering at the front
  own(along(new THREE.CircleGeometry(R * 0.78, 48).rotateX(Math.PI / 2)).translate(0, 0, 0.0002), dark); // the vented back
  for (let i = 1; i <= 4; i++) own(along(new THREE.TorusGeometry(R * 0.78 * i / 5, 0.0011, 6, 48).rotateX(Math.PI / 2)).translate(0, 0, 0.0012), body); // its grille
  own(new THREE.CylinderGeometry(R * 0.6, R * 0.62, t(0.2), 48).scale(1.25, 1, 0.42).rotateX(Math.PI / 2).rotateZ(0).translate(0, ay, -t(0.9)).scale(1, 1, 1), dark); // the nozzle, flattened to a slot
  const hw = L.hw, hd = L.hd, top = L.hh;
  own(new RoundedBoxGeometry(hw, top, hd, 4, Math.min(hw, hd) * 0.45).translate(0, top / 2, cz), body); // the pistol grip
  own(new RoundedBoxGeometry(hw * 0.5, 0.022, 0.004, 2, 0.0015).translate(0, top - 0.05, cz + hd / 2 - 0.0008), dark); // the two switches on its back, under the thumb
  own(new RoundedBoxGeometry(hw * 0.5, 0.016, 0.004, 2, 0.0015).translate(0, top - 0.08, cz + hd / 2 - 0.0008), dark);
  own(new THREE.TorusGeometry(0.009, 0.0022, 8, 24).translate(0, 0.012, cz + hd / 2 + 0.006), dark); // the hanging loop
  cord(0, 0, cz);
}
/* a handheld mic: a tapering handle, a band, a ball grille (a mesh over a dark foam) */
function micGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, cz = -D / 2, hh = H - W * 0.92, dark = new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.6 });
  own(new THREE.CylinderGeometry(W * 0.33, W * 0.24, hh, 40).translate(0, hh / 2, cz), mats.foam); // the handle
  own(new THREE.CylinderGeometry(W * 0.36, W * 0.34, W * 0.2, 40).translate(0, hh + W * 0.06, cz), steel); // the band under the head
  own(new THREE.SphereGeometry(R * 0.93, 32, 24).translate(0, H - R, cz), dark);
  own(new THREE.SphereGeometry(R, 24, 16).translate(0, H - R, cz), new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.8, roughness: 0.3, wireframe: true })); // the grille
  own(new RoundedBoxGeometry(W * 0.16, W * 0.34, 0.004, 2, 0.0015).translate(0, hh * 0.62, cz + W * 0.3 - 0.0005), dark); // the switch
  own(new THREE.CylinderGeometry(W * 0.2, W * 0.2, 0.004, 24).translate(0, 0.002, cz), steel); // the connector at the foot
}
/* a mist spray: a round bottle, a metal collar, a pump head with its nozzle toward the front; your image as the label round its front */
function sprayGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, cz = -D / 2, hb = H * 0.66, y2 = hb + H * 0.07, y3 = y2 + H * 0.06;
  const p = [[0, 0], [R - 0.003, 0], [R, 0.003], [R, hb], [R * 0.82, hb + H * 0.04], [R * 0.46, y2], [0, y2]].map(([x, y]) => new THREE.Vector2(x, y));
  own(new THREE.LatheGeometry(p, 48).translate(0, 0, cz), mats.foam); // the bottle
  const lab = userImgMat('cosm', Math.PI * R, hb * 0.72); if (lab) { const c = lab.clone(); c.side = THREE.DoubleSide; own(new THREE.CylinderGeometry(R + 0.0005, R + 0.0005, hb * 0.72, 48, 1, true, -Math.PI / 2, Math.PI).translate(0, hb * 0.48, cz), c); } // the label
  own(new THREE.CylinderGeometry(R * 0.46, R * 0.48, y3 - y2, 32).translate(0, (y2 + y3) / 2, cz), steel); // the collar
  own(new THREE.CylinderGeometry(R * 0.4, R * 0.42, H - y3, 32).translate(0, (y3 + H) / 2, cz), mats.trim); // the pump head
  own(new THREE.CylinderGeometry(0.0018, 0.0018, 0.003, 12).rotateX(Math.PI / 2).translate(0, H - (H - y3) * 0.45, cz + R * 0.4 + 0.001), darkGloss); // its nozzle
}
/* a paper carrier bag: an open box with a folded top, rope handles front and back drawn together over it, your image on the front */
function shopbagGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, drop = BAG_DROP.shopbag || 0.12, inside = new THREE.MeshStandardMaterial({ color: 0x3b3328, roughness: 0.9 });
  const m = mats.foam, t = 0.0015, bh = H * 0.08, fold = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.12, depthWrite: false }); // open at the top: thin walls, the paper's colour outside, dark inside
  own(new THREE.BoxGeometry(W, H, t).translate(0, H / 2, -t / 2), [m, m, m, m, m, inside]); own(new THREE.BoxGeometry(W, H, t).translate(0, H / 2, -D + t / 2), [m, m, m, m, inside, m]); // the front and the back
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, H, D - 2 * t).translate(sx * (W / 2 - t / 2), H / 2, cz), sx > 0 ? [m, inside, m, m, m, m] : [inside, m, m, m, m, m]); // the gusseted sides
  own(new THREE.BoxGeometry(W - 2 * t, t, D - 2 * t).translate(0, t / 2, cz), [m, m, inside, m, m, m]); // the base
  own(new THREE.PlaneGeometry(W - 2 * t, bh).rotateY(Math.PI).translate(0, H - bh / 2, -t - 0.0004), m); own(new THREE.PlaneGeometry(W - 2 * t, bh).translate(0, H - bh / 2, -D + t + 0.0004), m); for (const sx of [-1, 1]) own(new THREE.PlaneGeometry(D - 2 * t, bh).rotateY(-sx * Math.PI / 2).translate(sx * (W / 2 - t - 0.0004), H - bh / 2, cz), m); // the top turned in: the paper's own colour round the inside of the rim
  own(new THREE.BoxGeometry(W + 0.0004, 0.0008, D + 0.0004).translate(0, H - bh, cz), fold); // the crease where it turns in
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.0015, H * 0.9, 0.0015).translate(sx * W / 2, H * 0.47, cz), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.15 })); // the side folds
  const im = userImgMat('bag', W * 0.86, H * 0.7); if (im) own(new THREE.PlaneGeometry(W * 0.86, H * 0.7).translate(0, H * 0.46, 0.0006), im); // the print
  const rope = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.85 });
  // the rope: the two together over the fingers, flat across their width, so the hooked fingers close round them
  for (const zf of [-0.003, -D + 0.003]) { const z1 = cz + Math.sign(zf - cz) * 0.0035, fw = Math.min(0.046, W * 0.18), x0 = W * 0.2, c = new THREE.CatmullRomCurve3([new V3(-x0, H - 0.02, zf), new V3(-(x0 + fw) / 2 - 0.004, H + drop * 0.62, (zf + z1) / 2), new V3(-fw, H + drop - 0.002, z1), new V3(-fw * 0.4, H + drop, z1), new V3(fw * 0.4, H + drop, z1), new V3(fw, H + drop - 0.002, z1), new V3((x0 + fw) / 2 + 0.004, H + drop * 0.62, (zf + z1) / 2), new V3(x0, H - 0.02, zf)]); own(new THREE.TubeGeometry(c, 60, 0.0032, 8), rope); }
}
/* a trophy: a cup on a stem, on a stepped base */
function trophyGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, gold = propMat(), base = new THREE.MeshStandardMaterial({ color: 0x232326, roughness: 0.35 }); // the cup, stem and plate: the product colour, or the chosen material (wood, glass, chrome, matte metal)
  const noBase = dv('tbase') === 'off', bh = noBase ? 0 : H * 0.17, bw = Math.min(W * 0.62, D * 1.1), sh = H * 0.36, sr = 0.013 * Math.min(1.6, S.scale) / S.scale, R = Math.min(W * 0.3, D / 2), cy = bh + sh;
  if (!noBase) { own(new RoundedBoxGeometry(bw, bh, D * 0.95, 3, 0.004).translate(0, bh / 2, cz), base); // the base: one block
  own(new THREE.BoxGeometry(bw * 0.55, bh * 0.36, 0.002).translate(0, bh * 0.5, cz + D * 0.475 + 0.001), gold); } // the plate on its front
  else own(new THREE.CylinderGeometry(R * 0.5, R * 0.55, 0.006, 48).translate(0, 0.003, cz), gold); // no base: a thin foot to stand on
  const r0 = sr * 1.2, y0 = noBase ? 0.006 : bh, rAt = (y) => r0 + (R - r0) * ((y - y0) / (H - y0)) ** 2.2, wt = 0.0015, V = (x, y) => new THREE.Vector2(x, y); // one curved taper from the base to the rim: widening ever faster, never in or out
  const N = 40, out = [...Array(N + 1)].map((_, i) => { const y = y0 + ((H - y0) * i) / N; return V(rAt(y), y); }), yi = Math.max(cy, y0 + (H - y0) * 0.55), inn = [...Array(N + 1)].map((_, i) => { const y = H - ((H - yi) * i) / N; return V(Math.max(0.001, rAt(y) - wt), y); });
  const p = [V(0, y0), ...out, ...inn, V(0, yi - 0.002)]; // the outside, then the cup's hollow inside
  const cup = own(new THREE.LatheGeometry(p, 64).translate(0, 0, cz), gold); cup.material = gold;
}
/* a medal: a ribbon round the neck (made to this person's neck and chest), the disc hanging on the chest. Product frame: the body's, at the foot of the neck */
const MEDAL_COL = { gold: [0xd9ad45, 0.45], silver: [0xc9cdd3, 0.6], bronze: [0xb3743d, 0.45] };
function medalGeo(group, W, D, H) { // laid on this body: the ribbon over the tops of the shoulders round the back of the neck and down the chest, the disc resting on the chest
  const WH = S.look === 'whistle', own = meshIn(group), A = S.A || { neckR: 0.055, chestD: 0.2, H: 1.7 }, k = A.H / 1.7, r = W / 2, mc = MEDAL_COL[dv('mcol') || 'gold'], gold = mc ? new THREE.MeshStandardMaterial({ color: mc[0], metalness: mc[1], roughness: 0.3 }) : mats.foam, gap = 0.003;
  const topAt = (x, z) => { const p = torsoSkin(new V3(x, 0.3, z), new V3(x, -0.2, z)); return p ? p.y : null; }; // the skin's height under (x, z), from above
  const frontAt = (x, y) => { const p = skinAt(x, y, 1); return p ? p.z : null; };
  const drop = 0.15 * k, cy = -drop - 0.01 - r; let zc = A.chestD * 0.62 + 0.012; // the disc's middle; its back on the chest
  { let mz = -1; for (const x of [-r * 0.8, 0, r * 0.8]) for (const y of [cy - r * 0.8, cy, cy + r * 0.8]) { const z = frontAt(x, y); if (z != null) mz = Math.max(mz, z); } if (mz > -1) zc = mz + 0.002; }
  const M = new V3(0, -drop, zc), rx = A.neckR + 0.016, rz = A.neckR * 0.95 + 0.016, loop = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.42 + (1.16 * i) / 16), x = rx * Math.sin(a), z = rz * Math.cos(a), ty = topAt(x, z); loop.push(new V3(x, (ty ?? 0) + gap + 0.003, z)); } // round the back of the neck, left to right, on the tops of the shoulders
  const down = (P) => { const out = []; for (let i = 1; i < 24; i++) { const t = i / 24, p = P.clone().lerp(M, t), fz = frontAt(p.x, p.y), ty = topAt(p.x, p.z); if (fz != null && (p.z < fz + gap || p.y < P.y - 0.03)) p.z = fz + gap; /* hanging, it lies on the chest all the way down, not across the air in front of it */ if (ty != null && p.y < ty + gap) p.y = ty + gap; out.push(p); } return out; }; // straight down to the ring, lifted off the skin
  const L0 = loop[0], R0 = loop[loop.length - 1], pts = [M, ...down(L0).reverse(), ...loop, ...down(R0), M.clone()];
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = 120, pos = [], idx = [], wd = WH ? 0.004 : 0.011;
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n), ly = Math.min(...loop.map((q) => q.y)), up = clamp((p.y - (ly - 0.05)) / 0.05, 0, 1), out = new V3(p.x, 0, p.z - A.chestD * 0.1).normalize().lerp(new V3(0, 1, 0), up).normalize(), w = new V3().crossVectors(t, out).normalize().multiplyScalar(wd); /* lying flat: on the shoulders' tops its face up, on the chest its face forward */ const onSkin = (e) => { const dv2 = e.clone().sub(new V3(0, ly - 0.14, -A.chestD * 0.2)).normalize(), h = torsoSkin(e.clone().addScaledVector(dv2, 0.08), e.clone().addScaledVector(dv2, -0.08)); return h ? h.addScaledVector(dv2, gap) : e; }; /* pushed in or out along the line from a point deep in the chest under the neck: a smooth direction all the way over the shoulder, so the edges do not jump */ /* each edge laid down on the skin itself (not just the middle line), so neither edge stands off where the shoulder slopes or the neck rises */ const e1 = onSkin(p.clone().add(w)), e2 = onSkin(p.clone().sub(w)); pos.push(e1.x, e1.y, e1.z, e2.x, e2.y, e2.z); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const rib = (WH ? new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.7 }) : mats.foam).clone(); rib.side = THREE.DoubleSide; own(g, rib); // the ribbon, in the product colour (a whistle's lanyard black)
  if (WH) { const wg = new THREE.Group(); whistleGeo(wg, W, D, H); wg.rotation.set(-Math.PI / 2, Math.PI, 0, 'YXZ'); wg.position.set(0, -drop - 0.004, zc - 0.004); group.add(wg); return; } // a whistle on its lanyard: the ring at the top, the mouthpiece hanging down, lying on the chest
  own(new THREE.TorusGeometry(0.006, 0.0015, 8, 20).translate(0, -drop - 0.004, zc + D / 2), gold); // the ring the ribbon goes through
  own(new THREE.CylinderGeometry(r, r, D, 56).rotateX(Math.PI / 2).translate(0, cy, zc + D / 2), gold); // the disc
  own(new THREE.TorusGeometry(r * 0.86, 0.0012, 8, 56).translate(0, cy, zc + D + 0.0002), gold); // its rim line
}
/* mics worn for talking on camera or singing on stage */
const micBlack = () => new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.55 });
function furBall(r) { const g = new THREE.SphereGeometry(r, 24, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new V3().fromBufferAttribute(p, i), k = 1 + 0.18 * Math.sin(v.x * 900) * Math.sin(v.y * 1100 + v.z * 700); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; } // a shaggy windshield
/* a lavalier: product frame the body's, at the foot of the neck. 'clip': a transmitter with its mic and windshield clipped on the chest;
   'wired': a tiny mic at the collar, its cable down to the bodypack clipped on the waistband at the back (W x H x D: the pack or the transmitter) */
/* the torso's skin, measured: the ray from o toward t (both in the frame of the neck's base, the body's axes) hits the torso; returns that point
   in the same frame, or null when the body is not there to measure (no pose yet) */
const TORSO_RC = new THREE.Raycaster();
function torsoSkin(o, t) {
  if (!S.pose || !R.torso || !R.torso.geometry.attributes.position || !R.torso.visible && !human.visible) return null;
  human.updateMatrixWorld(true); R.torso.updateMatrixWorld(true); R.torso.geometry.computeBoundingSphere(); R.torso.geometry.computeBoundingBox();
  const nb = S.pose.P.neckBase, w = (v) => human.localToWorld(v.clone().add(nb)), a = w(o), d = w(t).sub(a).normalize();
  TORSO_RC.set(a, d); TORSO_RC.far = o.distanceTo(t) + 0.3; const side = R.torso.material.side; R.torso.material.side = THREE.DoubleSide;
  const h = TORSO_RC.intersectObject(R.torso, false)[0]; R.torso.material.side = side;
  return h ? human.worldToLocal(h.point.clone()).sub(nb) : null;
}
/* on the skin: the point at (x, y) on the chest (front > 0) or the back, lifted off it by gap; null if it cannot be measured */
const skinAt = (x, y, front, gap = 0) => { const p = torsoSkin(new V3(x, y, front * 0.5), new V3(x, y, 0)); return p ? p.add(new V3(0, 0, front * gap)) : null; };
/* round the waist at height y: the angle a from the front (0) toward the left side (+x) and on to the back (π), lifted off the skin by gap */
const skinRound = (a, y, gap = 0) => { const dir = new V3(Math.sin(a), 0, Math.cos(a)), c = new V3(0, y, -0.02), p = torsoSkin(c.clone().addScaledVector(dir, 0.5), c); return p ? p.addScaledVector(dir, gap) : null; };
function pinMicGeo(group, W, D, H) {
  const own = meshIn(group), A = S.A || { H: 1.7, chestD: 0.2, waistD: 0.18, waistW: 0.26, hipY: 0.9, shoulderY: 1.4 }, k = A.H / 1.7, blk = colOn() ? mats.foam : micBlack(); let zc = A.chestD * 0.56 + 0.006;
  if (S.style === 'clip') {
    const y = -0.065 * k - H / 2; { let zm = null; for (const dy of [-0.5, -0.25, 0, 0.25, 0.5]) for (const dx of [-0.4, 0, 0.4]) { const sk = skinAt(dx * W, y + dy * H, 1); if (sk && (zm === null || sk.z > zm)) zm = sk.z; } if (zm !== null) zc = zm + 0.003; } const z = zc + D / 2; // clipped high on the chest, a hand under the collarbones: its back on the shirt
    own(new RoundedBoxGeometry(W, H, D, 3, Math.min(W, D) * 0.25).translate(0, y, z), mats.foam); // the transmitter
    own(new THREE.BoxGeometry(W * 0.6, H * 0.7, 0.002).translate(0, y, zc - 0.0005), steel); // its clip behind
    own(furBall(W * 0.55).scale(1.05, 0.8, 0.9).translate(-W * 0.12, y + H / 2 + W * 0.28, z), new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 1 })); // the windshield over its mic
    for (let i = 0; i < 3; i++) own(new THREE.CircleGeometry(0.0012, 10).translate(-W / 2 + 0.004, y + H * 0.25 - i * 0.004, z + D / 2 + 0.0003), new THREE.MeshStandardMaterial({ color: [0x3ddc84, 0x3ddc84, 0xe0402e][i], emissive: [0x3ddc84, 0x3ddc84, 0xe0402e][i], emissiveIntensity: 0.8 })); // its lights
    return;
  }
  const my = -0.035 * k; zc = A.chestD * 0.4; { let zm = null; for (const dy of [-0.014, -0.008, 0, 0.008, 0.016]) for (const dx of [-0.006, 0, 0.006]) { const sk = skinAt(0.02 + dx, my + dy, 1); if (sk && (zm === null || sk.z > zm)) zm = sk.z; } if (zm !== null) zc = zm + 0.002; } const mz = zc + 0.007; // the highest point of the chest under the clip and the mic, so neither sinks into it // just under the collarbone, by the neck, on the shirt
  own(new RoundedBoxGeometry(0.008, 0.016, 0.004, 2, 0.0015).translate(0.02, my - 0.004, zc + 0.002), blk); // the clip
  own(furBall(0.0065).translate(0.02, my + 0.008, mz + 0.002), new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 1 })); // the mic in its foam
  const tor = A.torso || (A.shoulderY - A.hipY) * 1.05, wb = -0.84 * tor, wy = wb + H * 0.3, px = -0.05; let pz = -(A.waistD / 2 + D / 2 + 0.012); { let zb = null; for (const dy of [-0.5, -0.25, 0, 0.25, 0.5]) for (const dx of [-0.5, 0, 0.5]) { const sk = skinAt(px + dx * W, wy - H / 2 + 0.02 + dy * H, -1); if (sk && (zb === null || sk.z < zb)) zb = sk.z; } if (zb !== null) pz = zb - D / 2 - 0.005; } // the pack clipped on the waistband at the back: its top over the band, its face out from the back
  own(new RoundedBoxGeometry(W, H, D, 3, 0.006).translate(px, wy - H / 2 + 0.02, pz), mats.foam);
  own(new THREE.BoxGeometry(W * 0.5, H * 0.75, 0.003).translate(px, wy - H * 0.3, pz + D / 2 + 0.0015), steel); // its belt clip, between it and the back
  own(new THREE.CylinderGeometry(0.0025, 0.0025, 0.07, 10).translate(px + W * 0.32, wy + 0.02 + 0.035, pz), blk); // its aerial
  for (let i = 0; i < 2; i++) own(new THREE.CircleGeometry(0.0016, 10).rotateY(Math.PI).translate(px - W * 0.3 + i * 0.006, wy - 0.004, pz - D / 2 - 0.0004), new THREE.MeshBasicMaterial({ color: i ? 0xe0402e : 0x3ddc84 })); // its lights, on the outer face
  const g = 0.0035, fb = [new V3(0.02, my - 0.012, zc + 0.001), new V3(0.03, my - 0.1 * k, A.chestD * 0.56), new V3(0.06, wb + 0.06, A.waistD * 0.5 + 0.008), new V3(A.waistW / 2 + 0.01, wb + 0.03, 0), new V3(0.0, wb + 0.03, -(A.waistD / 2 + 0.012))]; // the guide by measures, if the body cannot be measured
  let pts = [new V3(0.02, my - 0.012, zc + 0.001)];
  { const y0 = my - 0.04 * k, y1 = wb + 0.07; for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push(skinAt(0.024 + 0.04 * t, y0 + (y1 - y0) * t, 1, g)); } } // straight down the front of the shirt, drifting to the side // down the front of the shirt
  for (let i = 1; i <= 8; i++) pts.push(skinRound(Math.atan2(0.07, 0.1) + (i / 8) * (Math.PI - Math.atan2(0.07, 0.1) - 0.25), wb + 0.035, g)); // round the left side at the waistband, to the back
  if (pts.some((p) => !p)) pts = fb;
  pts.push(new V3(px + W * 0.2, wy + 0.02, pz));
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  own(new THREE.TubeGeometry(c, 80, 0.0013, 6), blk); // the cable
}
const WATCH_UP = 0.038, watchWristR = () => { const A = S.A; if (!A) return 0.026; const pr = limbProfiles(A, PERSONAS[S.persona]).arm[1]; return profAt(pr, 1 - WATCH_UP / A.forearm) + 0.0008; }; // the forearm's radius where the band sits
/* a watch on the wrist (product frame: y along the forearm, z out of the back of the wrist): the band round the wrist, made to this person's, the case on top */
const dialMat = (() => { let m = null; return () => { if (m) return m; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#1d1e20';
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); const big = i % 5 === 0; g.fillRect(-(big ? 3 : 1), -122, big ? 6 : 2, big ? 22 : 8); g.restore(); } // the minute track, hour bars
  const hand = (a, l, w) => { g.save(); g.rotate(a); g.fillRect(-w / 2, -l, w, l + 14); g.restore(); }; hand(-Math.PI / 3 + 0.08, 62, 8); hand(Math.PI / 3, 96, 5); g.fillStyle = '#d9542b'; hand(Math.PI * 0.9, 104, 2); g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); // hour, minute, seconds hands
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); return m; }; })();
// the dial's picture is made with 12 at the top; the case turns it round the wrist with everything else
function watchGeo(group, W, D, H) {
  const own = meshIn(group), wr = watchWristR(), a = wr, b = wr, t = 0.0032, analog = S.style === 'analog', bw = Math.min(W, H) * (analog ? 0.5 : 0.55), round = S.style === 'round' || analog;
  const sh = new THREE.Shape(); sh.absellipse(0, 0, a + t, b + t, 0, Math.PI * 2, false); const hole = new THREE.Path(); hole.absellipse(0, 0, a, b, 0, Math.PI * 2, true); sh.holes.push(hole);
  const band = new THREE.ExtrudeGeometry(sh, { depth: bw, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -bw / 2).rotateX(-Math.PI / 2);
  own(band, new THREE.MeshStandardMaterial({ color: colOn() ? mats.foam.color : 0x2b2c2e, roughness: 0.7 })); // the band
  const z0 = b + t + D / 2, body = mats.trim, cs = new THREE.Group(); cs.rotation.z = -Math.PI / 2; group.add(cs); const cOwn = meshIn(cs); // the case turned so 12 o'clock runs round the wrist and the crown points to the hand
  if (round) cOwn(new THREE.CylinderGeometry(W / 2, W / 2, D, 64).rotateX(Math.PI / 2).translate(0, 0, z0), body); else cOwn(new RoundedBoxGeometry(W, H, D, 4, Math.min(W, H) * 0.2).translate(0, 0, z0), body); // the case
  if (analog) { const ft = z0 + D / 2; // a wristwatch: a steel bezel round a printed dial, hands at ten past ten, a domed glass over it, lugs to the band
    cOwn(new THREE.TorusGeometry(W * 0.46, W * 0.04, 12, 64).translate(0, 0, ft), steel); cOwn(new THREE.CircleGeometry(W * 0.44, 64).translate(0, 0, ft + 0.0003), dialMat());
    cOwn(new THREE.SphereGeometry(W * 0.44, 48, 12, 0, Math.PI * 2, 0, 0.35).rotateX(Math.PI / 2).translate(0, 0, ft - W * 0.44 * Math.cos(0.35) + 0.0006), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false })); // the glass
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) cOwn(new THREE.BoxGeometry(0.0022, W * 0.16, D * 0.6).translate(sx * W * 0.24, sy * W * 0.5, z0 - D * 0.1), body); // the lugs
    cOwn(new THREE.CylinderGeometry(0.0026, 0.0026, 0.004, 16).rotateZ(Math.PI / 2).translate(-W / 2 - 0.0018, 0, z0), steel); return; } // the crown at 3
  const im = userImgMat('screen', W * 0.84, H * 0.84) || darkGloss, ft = z0 + D / 2 + 0.0004;
  if (round) cOwn(fitUV(new THREE.CircleGeometry(W * 0.43, 64)).translate(0, 0, ft), im); else cOwn(fitUV(new THREE.ShapeGeometry(roundRect(W * 0.84, H * 0.84, Math.min(W, H) * 0.07), 10)).translate(0, -H * 0.42, ft), im); // the face, its corners softly rounded
  cOwn(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 16).rotateZ(Math.PI / 2).translate(-W / 2 - 0.0015, -H * 0.12, z0), steel); // the crown, at 3 o'clock
}
/* a rod between two points */
const rodGeo = (a, b, r, seg = 10) => { const d = new V3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); };
/* a supermarket cart (product frame: the push bar toward the person at +z, the basket ahead): a tapered wire basket, a lower tray, four castors */
function cartGeo(group, W, D, H) {
  const own = meshIn(group), wire = new THREE.MeshStandardMaterial({ color: 0xc8cbcf, metalness: 0.7, roughness: 0.35 }), paint = colOn() ? mats.foam : new THREE.MeshStandardMaterial({ color: 0xb4b8bd, metalness: 0.25, roughness: 0.5 }), red = mats.foam, r = 0.0028, hb = luggageHandle() / S.scale;
  // the basket: its back (by the person) a gate slanting in toward the bottom so carts nest, the floor shorter and narrower than the top
  const yb = H * 0.5, yt = Math.min(H * 0.88, hb - 0.08), zT0 = -0.07, zT1 = -D + 0.03, zB0 = zT0 - Math.min(0.12, D * 0.13), zB1 = zT1 + 0.05;
  const at = (u, t, side) => { const z0 = zB0 + (zT0 - zB0) * t, z1 = zB1 + (zT1 - zB1) * t, z = z0 + (z1 - z0) * u, hw = (W / 2 - 0.012) * (1 - 0.1 * u) * (0.92 + 0.08 * t); return new V3(side * hw, yb + (yt - yb) * t, z); };
  for (let i = 0; i <= 5; i++) { const t = i / 5, rr = i === 5 ? r * 2 : r; for (const s of [-1, 1]) own(rodGeo(at(0, t, s), at(1, t, s), rr), wire); own(rodGeo(at(0, t, -1), at(0, t, 1), rr), wire); own(rodGeo(at(1, t, -1), at(1, t, 1), rr), wire); } // the rails round it
  const nu = Math.max(6, Math.round(D / 0.05)); for (let i = 0; i <= nu; i++) { const u = i / nu; for (const s of [-1, 1]) own(rodGeo(at(u, 0, s), at(u, 1, s), r), wire); own(rodGeo(at(u, 0, -1), at(u, 0, 1), r), wire); } // the side wires, the floor's cross wires
  const nx = Math.max(6, Math.round(W / 0.045)); for (let i = 0; i <= nx; i++) { const x = -1 + 2 * i / nx, lerpX = (a, b) => a.clone().lerp(b, (x + 1) / 2); own(rodGeo(lerpX(at(0, 0, -1), at(0, 0, 1)), lerpX(at(0, 1, -1), at(0, 1, 1)), r), wire); own(rodGeo(lerpX(at(1, 0, -1), at(1, 0, 1)), lerpX(at(1, 1, -1), at(1, 1, 1)), r), wire); own(rodGeo(lerpX(at(0, 0, -1), at(0, 0, 1)), lerpX(at(1, 0, -1), at(1, 0, 1)), r), wire); } // the gate, the front, the floor's long wires
  for (const s of [-1, 1]) { const c = at(1, 1, s); own(new RoundedBoxGeometry(0.05, 0.045, 0.05, 2, 0.01).translate(c.x - s * 0.012, c.y - 0.012, c.z + 0.012), red); } // the bumper caps on the front corners
  // the chassis: legs crossing in an X under the basket, casters (the back ones further apart)
  const cy = 0.11, rz = -0.1, fz = -D + 0.12, rx = W / 2 - 0.04, fx = W / 2 - 0.11, tr = 0.016;
  for (const s of [-1, 1]) {
    own(rodGeo(new V3(s * fx, cy, fz), new V3(s * (W / 2 - 0.09), yb - 0.01, zB0 - 0.02), tr), paint); // from the front caster up to the basket's back
    own(rodGeo(new V3(s * rx, cy, rz), new V3(s * (W / 2 - 0.1), yb - 0.01, -D * 0.58), tr), paint); // from the back caster up to its middle
    own(rodGeo(new V3(s * (W / 2 - 0.09), yb - 0.01, zB0 - 0.02), new V3(s * (W / 2 - 0.1), yb - 0.01, -D * 0.58), 0.011), paint); // under the basket
  }
  own(rodGeo(new V3(-fx, cy, fz), new V3(fx, cy, fz), tr), paint); own(rodGeo(new V3(-rx, cy, rz), new V3(rx, cy, rz), 0.012), paint); // the cross tubes
  for (const [x, z] of [[-rx, rz], [rx, rz], [-fx, fz], [fx, fz]]) { own(new THREE.CylinderGeometry(0.018, 0.022, 0.02, 16).translate(x, cy - 0.015, z), paint); own(new THREE.BoxGeometry(0.03, 0.05, 0.03).translate(x, 0.075, z), wire); own(new THREE.CylinderGeometry(0.05, 0.05, 0.028, 20).rotateZ(Math.PI / 2).translate(x, 0.05, z - 0.012), mats.tire); } // the casters
  // the handle: two arms up from the gate's top corners to the bar, white with red ends
  for (const s of [-1, 1]) { const c = at(0, 1, s); own(rodGeo(c, new V3(s * (W / 2 - 0.03), hb, 0.05), 0.009), wire); own(new RoundedBoxGeometry(0.05, 0.04, 0.045, 2, 0.01).translate(s * (W / 2 - 0.03), hb, 0.05), red); }
  own(new THREE.CylinderGeometry(0.016, 0.016, W - 0.1, 24).rotateZ(Math.PI / 2).translate(0, hb, 0.05), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.5 })); // the bar
  own(new RoundedBoxGeometry(W * 0.55, 0.004, 0.18, 2, 0.002).rotateX(-0.35).translate(0, yt - 0.06, zT0 - 0.08), new THREE.MeshStandardMaterial({ color: 0xc8cbcf, metalness: 0.5, roughness: 0.4, transparent: true, opacity: 0.6 })); // the child seat flap, folded
}
/* a market trolley bag (the kind older people pull to the market): an aluminium frame up to a looped handle with a foam grip, two big
   wheels at the back, a fold-out foot at the front, the bag on the frame under a flap with a drawstring */
function shopTrolleyGeo(group, W, D, H) {
  const own = meshIn(group), al = new THREE.MeshStandardMaterial({ color: 0xd5d8dc, metalness: 0.75, roughness: 0.3 }), blk = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.75 }), white = new THREE.MeshStandardMaterial({ color: 0xf0f0ee, roughness: 0.6 });
  const hb = luggageHandle() / S.scale, wr = Math.min(0.1, H * 0.11), rx = W / 2 - 0.035, zr = -0.035, by0 = 0.035, by1 = Math.min(hb - 0.22, H * 0.68), bz0 = -0.047, bz1 = -D + 0.02, bw = W - 0.09;
  for (const sx of [-1, 1]) {
    own(rodGeo(new V3(sx * rx, wr * 0.6, zr), new V3(sx * rx * 0.75, hb - 0.08, zr + 0.03), 0.011), al); // the rails, closing in a little toward the top
    own(new THREE.CylinderGeometry(wr, wr, 0.035, 32).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.005), wr, zr), white); own(new THREE.CylinderGeometry(wr * 0.82, wr * 0.82, 0.038, 32).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.005), wr, zr), blk); // the wheel: a pale tyre, a dark hub
    for (let a = 0; a < 5; a++) own(new THREE.BoxGeometry(0.004, wr * 0.7, 0.014).rotateX(a * Math.PI * 2 / 5).translate(sx * (W / 2 + 0.016), wr, zr), new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 })); // its spokes
    own(rodGeo(new V3(sx * rx, wr * 0.6, zr), new V3(sx * (rx - 0.02), 0.02, bz1 + 0.02), 0.009), al); // the foot's side, out to the front
  }
  own(new THREE.CylinderGeometry(0.006, 0.006, W - 0.02, 12).rotateZ(Math.PI / 2).translate(0, wr, zr), al); // the axle
  own(rodGeo(new V3(-(rx - 0.02), 0.02, bz1 + 0.02), new V3(rx - 0.02, 0.02, bz1 + 0.02), 0.009), al); own(new RoundedBoxGeometry(bw * 0.8, 0.012, 0.05, 2, 0.005).translate(0, 0.028, bz1 + 0.04), blk); // the foot's front, a pad on it
  const loop = new THREE.CatmullRomCurve3([new V3(-rx * 0.75, hb - 0.08, zr + 0.03), new V3(-rx * 0.7, hb - 0.01, zr + 0.035), new V3(0, hb, zr + 0.035), new V3(rx * 0.7, hb - 0.01, zr + 0.035), new V3(rx * 0.75, hb - 0.08, zr + 0.03)]);
  own(new THREE.TubeGeometry(loop, 40, 0.011, 10), al); own(new THREE.CylinderGeometry(0.017, 0.017, rx * 1.1, 20).rotateZ(Math.PI / 2).translate(0, hb, zr + 0.035), blk); // the handle's loop, its foam grip
  const bag = new RoundedBoxGeometry(bw, by1 - by0, bz0 - bz1, 5, 0.05), p = bag.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / ((by1 - by0) / 2), z = p.getZ(i); p.setZ(i, z * (1 + 0.06 * (1 - y * y))); p.setX(i, p.getX(i) * (1 + 0.04 * (1 - y * y))); } bag.computeVertexNormals(); // soft, a little full in the middle
  own(bag.translate(0, (by0 + by1) / 2, (bz0 + bz1) / 2), mats.foam);
  own(new RoundedBoxGeometry(bw + 0.012, 0.035, bz0 - bz1 + 0.012, 3, 0.015).translate(0, by1 + 0.005, (bz0 + bz1) / 2), mats.foam); own(new RoundedBoxGeometry(bw + 0.014, (by1 - by0) * 0.22, 0.012, 3, 0.005).translate(0, by1 - (by1 - by0) * 0.1, bz1 - 0.004), mats.foam); // the flap over the top and down its front
  own(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 16).rotateX(Math.PI / 2).translate(0, by1 - (by1 - by0) * 0.17, bz1 - 0.012), blk); own(rodGeo(new V3(0, by1 - (by1 - by0) * 0.18, bz1 - 0.012), new V3(0.01, by1 - (by1 - by0) * 0.5, bz1 - 0.014), 0.0025), blk); // the drawstring and its toggle
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.03, 0.012, 0.004).translate(sx * rx * 0.85, by0 + (by1 - by0) * 0.75, zr - 0.012), blk); // the straps round the rails
}
/* a camping wagon: a fabric tub on a folding steel frame with X braces at the sides, four fat wheels, the pull handle stood up at the front */
const blackFrame = () => new THREE.MeshStandardMaterial({ color: 0x1f2022, metalness: 0.45, roughness: 0.45 });
function wagonGeo(group, W, D, H) {
  const own = meshIn(group), fr = blackFrame(), hb = luggageHandle() / S.scale, wr = Math.min(0.1, H * 0.16), y0 = wr + 0.06, z0 = -0.05, z1 = -D + 0.03, cx = W / 2 - 0.02;
  { const tw = W - 0.05, td = z0 - z1 - 0.02, th = H - y0 - 0.02, t = 0.012, zc = (z0 + z1) / 2, yc = y0 + th / 2, inner = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 1 }), seam = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 1 }); // the fabric tub, open and empty: four walls and a floor, the darker lining inside
    for (const sx of [-1, 1]) { own(new RoundedBoxGeometry(t, th, td, 2, 0.005).translate(sx * (tw / 2 - t / 2), yc, zc), mats.foam); own(new THREE.PlaneGeometry(td - 2 * t, th - t).rotateY(-sx * Math.PI / 2).translate(sx * (tw / 2 - t - 0.0006), yc + t / 2, zc), inner); }
    for (const sz of [-1, 1]) { own(new RoundedBoxGeometry(tw, th, t, 2, 0.005).translate(0, yc, zc + sz * (td / 2 - t / 2)), mats.foam); own(new THREE.PlaneGeometry(tw - 2 * t, th - t).rotateY(sz > 0 ? Math.PI : 0).translate(0, yc + t / 2, zc + sz * (td / 2 - t - 0.0006)), inner); }
    own(new RoundedBoxGeometry(tw, t, td, 2, 0.005).translate(0, y0 + t / 2, zc), mats.foam); own(new THREE.PlaneGeometry(tw - 2 * t, td - 2 * t).rotateX(-Math.PI / 2).translate(0, y0 + t + 0.0006, zc), inner); // the floor
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.BoxGeometry(0.003, th - 0.01, 0.003).translate(sx * (tw / 2 + 0.0005), yc, zc + sz * (td / 2 + 0.0005)), seam); // the piped corner seams
    own(new THREE.TorusGeometry(1, 0.006, 6, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4).scale(tw / Math.SQRT2, 1, td / Math.SQRT2).translate(0, y0 + th, zc), seam); // the binding round its top edge
    own(new RoundedBoxGeometry(0.16, 0.06, 0.003, 2, 0.002).translate(0, y0 + th * 0.55, z0 - 0.01 + 0.0015 - 0.0005), new THREE.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.95 })); } // a mesh pocket on its front
  for (const sx of [-1, 1]) {
    const x = sx * cx;
    for (const z of [z0, z1]) own(rodGeo(new V3(x, wr, z), new V3(x, H, z), 0.009), fr); // the corner posts
    own(rodGeo(new V3(x, H, z0), new V3(x, H, z1), 0.009), fr); own(rodGeo(new V3(x, y0, z0), new V3(x, y0, z1), 0.008), fr); // the top and bottom rails
    own(rodGeo(new V3(x + sx * 0.004, y0, z0), new V3(x + sx * 0.004, H, z1), 0.006), fr); own(rodGeo(new V3(x + sx * 0.004, H, z0), new V3(x + sx * 0.004, y0, z1), 0.006), fr); // the X brace
    for (const z of [z0 - 0.01, z1 + 0.01]) { own(new THREE.CylinderGeometry(wr, wr, 0.055, 28).rotateZ(Math.PI / 2).translate(sx * (cx + 0.035), wr, z), mats.tire); own(new THREE.CylinderGeometry(wr * 0.45, wr * 0.45, 0.058, 20).rotateZ(Math.PI / 2).translate(sx * (cx + 0.035), wr, z), fr); }
  }
  for (const z of [z0, z1]) own(rodGeo(new V3(-cx, H, z), new V3(cx, H, z), 0.009), fr);
  own(rodGeo(new V3(-cx, wr, z0 - 0.01), new V3(cx, wr, z0 - 0.01), 0.008), fr); own(rodGeo(new V3(0, wr, z0 - 0.01), new V3(0, hb - 0.08, 0.06), 0.011), fr); // the front axle; the pull handle pivoted on it, stood up
  const loop = new THREE.TorusGeometry(0.045, 0.011, 10, 28).translate(0, hb - 0.035, 0.065); own(loop, fr); // its D grip
}
/* a folding box cart: a ribbed crate on four casters, the telescopic handle out of its back */
function boxCartGeo(group, W, D, H) {
  const own = meshIn(group), al = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.7, roughness: 0.3 }), hb = luggageHandle() / S.scale, cr = 0.03, y0 = cr * 2 + 0.02, cz = -D / 2;
  { const t = 0.008, ch = H - y0, yc = y0 + ch / 2, inner = Object.assign(mats.foam.clone(), { color: mats.foam.color.clone().multiplyScalar(0.72) }); // the crate, open at the top: four ribbed walls and a floor, the inside a shade darker
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(t, ch, D, 2, 0.003).translate(sx * (W / 2 - t / 2), yc, cz), mats.foam);
    for (const sz of [-1, 1]) own(new RoundedBoxGeometry(W - 2 * t, ch, t, 2, 0.003).translate(0, yc, cz + sz * (D / 2 - t / 2)), mats.foam);
    own(new RoundedBoxGeometry(W - 2 * t, t, D - 2 * t, 2, 0.003).translate(0, y0 + t / 2, cz), mats.foam);
    for (const sx of [-1, 1]) own(new THREE.PlaneGeometry(D - 2 * t, ch - t).rotateY(-sx * Math.PI / 2).translate(sx * (W / 2 - t - 0.0006), yc + t / 2, cz), inner);
    for (const sz of [-1, 1]) own(new THREE.PlaneGeometry(W - 2 * t, ch - t).rotateY(sz > 0 ? Math.PI : 0).translate(0, yc + t / 2, cz + sz * (D / 2 - t - 0.0006)), inner);
    own(new THREE.PlaneGeometry(W - 2 * t, D - 2 * t).rotateX(-Math.PI / 2).translate(0, y0 + t + 0.0006, cz), inner);
    for (let i = 0; i < 5; i++) own(new THREE.BoxGeometry(W - 2 * t - 0.02, 0.003, 0.006).translate(0, y0 + t + 0.0015, cz - (D - 0.08) / 2 + i * (D - 0.08) / 4), mats.trim); // the floor ribs
    for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.003, 0.004, D - 0.04).translate(sx * (W / 2 - t - 0.0015), y0 + ch * 0.5, cz), mats.trim); // the fold hinges along the inside of the long walls
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.014, 0.012, D + 0.006, 2, 0.004).translate(sx * (W / 2 - 0.004), H - 0.006, cz), mats.foam);
    for (const sz of [-1, 1]) own(new RoundedBoxGeometry(W + 0.006, 0.012, 0.014, 2, 0.004).translate(0, H - 0.006, cz + sz * (D / 2 - 0.004)), mats.foam); } // the stiff top rim round the opening
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.004, (H - y0) * 0.55, 0.012).translate(sx * (W / 2 + 0.001), y0 + (H - y0) * 0.4, -0.04 - i * (D - 0.08) / 8), mats.trim); // the ribs on its sides
  own(new RoundedBoxGeometry(W * 0.34, 0.03, 0.006, 2, 0.002).translate(0, H - 0.06, -D - 0.002), mats.trim); // the hand slot
  for (const sx of [-1, 1]) for (const z of [-0.04, -D + 0.04]) { own(new THREE.CylinderGeometry(cr, cr, 0.022, 20).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.05), cr, z), mats.tire); own(new THREE.BoxGeometry(0.03, 0.03, 0.03).translate(sx * (W / 2 - 0.05), cr * 2 + 0.005, z), mats.trim); }
  for (const sx of [-1, 1]) own(rodGeo(new V3(sx * W * 0.3, y0 + 0.04, 0.008), new V3(sx * W * 0.3, hb, 0.008), 0.009), al); // the telescopic tubes, behind it
  own(new THREE.CylinderGeometry(0.014, 0.014, W * 0.6 + 0.03, 16).rotateZ(Math.PI / 2).translate(0, hb, 0.008), new THREE.MeshStandardMaterial({ color: 0x222224, roughness: 0.6 })); // the grip
}
/* a platform hand truck: a plastic deck on four casters, its U handle folded up at the near end */
function handTruckGeo(group, W, D, H) {
  const own = meshIn(group), tube = new THREE.MeshStandardMaterial({ color: 0xeeeeec, metalness: 0.3, roughness: 0.4 }), hb = luggageHandle() / S.scale, cr = 0.05, dy = H, cz = -D / 2;
  own(new RoundedBoxGeometry(W, 0.035, D, 3, 0.012).translate(0, dy - 0.0175, cz), mats.foam); // the deck
  for (let i = 0; i < 6; i++) own(new THREE.CylinderGeometry(0.01, 0.01, 0.002, 16).translate((i % 3 - 1) * W * 0.3, dy + 0.001, cz + (i < 3 ? -1 : 1) * D * 0.2), mats.trim); // its non-slip dots
  for (const sx of [-1, 1]) for (const z of [-0.07, -D + 0.07]) { own(new THREE.CylinderGeometry(cr, cr, 0.03, 24).rotateZ(Math.PI / 2).translate(sx * (W / 2 - 0.07), cr, z), mats.tire); own(new THREE.BoxGeometry(0.05, dy - 0.035 - cr, 0.05).translate(sx * (W / 2 - 0.07), cr + (dy - 0.035 - cr) / 2, z), tube); }
  const hx = W / 2 - 0.04, hz = -0.025;
  for (const sx of [-1, 1]) { own(rodGeo(new V3(sx * hx, dy, hz), new V3(sx * hx, hb - 0.06, hz), 0.012), tube); own(new RoundedBoxGeometry(0.05, 0.07, 0.04, 2, 0.008).translate(sx * hx, dy + 0.03, hz), steel); } // the uprights on their hinges
  const top = new THREE.CatmullRomCurve3([new V3(-hx, hb - 0.06, hz), new V3(-hx + 0.02, hb - 0.01, hz), new V3(0, hb, hz), new V3(hx - 0.02, hb - 0.01, hz), new V3(hx, hb - 0.06, hz)]); own(new THREE.TubeGeometry(top, 30, 0.012, 10), tube); // the bend at the top
  for (const f of [0.35, 0.65]) { const y = dy + (hb - dy) * f; own(rodGeo(new V3(-hx, y, hz), new V3(hx, y, hz), 0.009), tube); } // the cross bars
}
/* step ladders: 'S' a two-step stool with a top platform; the others A-frames, n treads up the front, the top cap at H */
const LADDER = { S: { n: 2 }, M: { n: 4 }, L: { n: 7 } };
function ladderLay(W, D, H) { const n = (LADDER[S.style] || LADDER.M).n, plat = S.style === 'S', dz = plat ? D * 0.25 : D * 0.32, td = plat ? 0.13 : 0.1; const treads = []; for (let i = 1; i <= n; i++) { const y = (H * i) / n, zf = -dz * (y / H); treads.push({ y, zf, d: i === n ? (plat ? D * 0.62 : 0.16) : td }); } const stand = plat ? treads[n - 1] : treads[Math.max(0, n - 3)]; return { n, dz, treads, stand }; }
function ladderGeo(group, W, D, H) {
  const own = meshIn(group), al = frameMat(mats.foam), L = ladderLay(W, D, H), rw = 0.028, x = W / 2 - rw / 2, plat = S.style === 'S';
  for (const sx of [-1, 1]) {
    own(rodGeo(new V3(sx * x, 0, -0.02), new V3(sx * (x - 0.03), H, -L.dz - 0.02), rw / 2), al); // the front rails
    own(rodGeo(new V3(sx * (x - 0.03), H, -L.dz - 0.08), new V3(sx * x, 0, -D + 0.02), rw / 2), al); // the back legs
    for (const z of [-0.02, -D + 0.02]) own(new RoundedBoxGeometry(0.04, 0.02, 0.05, 2, 0.006).translate(sx * x, 0.01, z), mats.tire); // the feet
    own(rodGeo(new V3(sx * (x - 0.01), H * 0.38, -0.02 - L.dz * 0.38), new V3(sx * (x - 0.01), H * 0.38, -D + 0.02 + (D - L.dz - 0.1) * 0.38), 0.004), steel); // the spreader
  }
  L.treads.forEach((t, i) => { const top = i === L.n - 1, w = W - 0.02 - (t.y / H) * 0.06; own(new RoundedBoxGeometry(w, top ? 0.04 : 0.025, t.d, 2, 0.006).translate(0, t.y - (top ? 0.02 : 0.0125), t.zf - t.d / 2 - 0.01), top && al !== mats.foam ? mats.foam : al); if (!top) own(new THREE.BoxGeometry(w - 0.01, 0.003, t.d - 0.02).translate(0, t.y + 0.001, t.zf - t.d / 2 - 0.01), mats.tire); }); // the treads (ribbed tops), the cap in the product colour
  if (!plat) { const g = new THREE.CatmullRomCurve3([new V3(-x + 0.03, H, -L.dz - 0.06), new V3(-x + 0.03, H + 0.32, -L.dz - 0.1), new V3(x - 0.03, H + 0.32, -L.dz - 0.1), new V3(x - 0.03, H, -L.dz - 0.06)], false, 'catmullrom', 0.05); own(new THREE.TubeGeometry(g, 40, 0.012, 10), al); } // the hand rail over the cap
}
const ladderOn = () => S.source === 'box' && ((['ladder', 'crate'].includes(S.look) && dv('climb') === 'on') || S.look === 'skateboard' || S.look === 'ski' || S.look === 'kick' || S.look === 'treadmill' || S.look === 'stepmill' || S.look === 'hover' || S.look === 'bscale' || S.look === 'stairs' || S.look === 'yacht') && S.mode === 'use' && !(S.A && S.A.seated); // stood on: a ladder or a crate when asked, a skateboard always
/* a restaurant POS: a touch screen on a stand, tilted back, a customer display behind it */
function posGeo(group, W, D, H) {
  const own = meshIn(group), dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.45 }), cz = -D / 2, sw = W, sh = Math.min(H * 0.62, W * 0.75), tilt = 0.32, yc = S.ctrl / 1000, zs = -D * 0.42;
  own(new RoundedBoxGeometry(W * 0.62, 0.035, D * 0.8, 3, 0.01).translate(0, 0.0175, cz), mats.foam); // the base
  own(new RoundedBoxGeometry(0.07, yc, 0.05, 2, 0.01).rotateX(-0.12).translate(0, yc / 2 + 0.02, zs - 0.045), mats.foam); // the stand, up into the screen's back
  const g = new THREE.Group(); g.position.set(0, yc, zs); g.rotation.x = -tilt; group.add(g); const so = meshIn(g);
  so(new RoundedBoxGeometry(sw, sh, 0.035, 3, 0.01).translate(0, 0, -0.0175), mats.foam); so(new THREE.PlaneGeometry(sw - 0.03, sh - 0.03).translate(0, 0, 0.0005), userImgMat('screen', sw - 0.03, sh - 0.03) || screenLit());
  own(new RoundedBoxGeometry(W * 0.5, W * 0.3, 0.025, 2, 0.006).rotateX(0.2).translate(0, H - W * 0.15, -D + 0.03), dark); // the customer display, facing away
  own(new RoundedBoxGeometry(0.06, H - W * 0.3 - 0.03, 0.03, 2, 0.008).translate(0, (H - W * 0.3) / 2 + 0.02, -D + 0.04), mats.foam);
  group.userData.ctrlZ = zs + 0.002; group.userData.ctrlTilt = tilt; // on the screen, at its middle, the marker lying on the tilted glass
}
/* a card terminal on the counter: a wedge, its keypad low at the front, the screen high at the back with the contactless mark; a card slot at its front */
let TAP_TEX = null;
function tapTex() { if (TAP_TEX) return TAP_TEX; const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#0d1a24'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(80, 140, 24 + i * 22, -0.75, 0.75); g.stroke(); } g.fillStyle = '#ffffff'; g.font = '600 30px Inter, Pretendard, sans-serif'; g.textAlign = 'center'; g.fillText('TAP', 150, 270); TAP_TEX = new THREE.CanvasTexture(c); TAP_TEX.colorSpace = THREE.SRGBColorSpace; return TAP_TEX; }
function payTex(port) { // a payment screen: the amount at the top, the ways to pay as tiles under it (or, upright, "insert the card" over a card picture)
  const k = port ? 'p' : 'l'; PAY_TEX[k] = PAY_TEX[k] || (() => { const c = document.createElement('canvas'); c.width = port ? 300 : 400; c.height = port ? 400 : 300; const g = c.getContext('2d'), w = c.width, h = c.height;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181b'; g.font = '700 26px Pretendard, Inter, sans-serif'; g.fillText('12,500원', 24, 52); g.font = '400 15px Pretendard, Inter, sans-serif'; g.fillStyle = '#7b8088'; g.fillText(port ? '총 결제금액' : '결제할게요', 24, 26);
    g.fillStyle = '#eef0f3'; g.fillRect(0, 74, w, 2);
    if (port) { g.fillStyle = '#16181b'; g.font = '600 20px Pretendard, Inter, sans-serif'; g.textAlign = 'center'; g.fillText('카드를 끝까지 넣어주세요', w / 2, 140); g.fillStyle = '#dfe3e8'; g.beginPath(); g.roundRect(w / 2 - 55, 180, 110, 170, 12); g.fill(); g.fillStyle = '#2f7cf6'; g.fillRect(w / 2 - 22, 330, 44, 20); g.beginPath(); g.moveTo(w / 2, 375); g.lineTo(w / 2 - 12, 360); g.lineTo(w / 2 + 12, 360); g.fill(); }
    else { const cols = ['#2f7cf6', '#f5a623', '#2f7cf6', '#27ae60', '#7b8088', '#7b8088']; for (let i = 0; i < 6; i++) { const x = 24 + (i % 3) * 122, y = 104 + Math.floor(i / 3) * 92; g.fillStyle = '#f3f5f8'; g.beginPath(); g.roundRect(x, y, 108, 78, 10); g.fill(); g.fillStyle = cols[i]; g.fillRect(x + 42, y + 18, 24, 18); g.fillStyle = '#3a3e44'; g.font = '500 13px Pretendard, Inter, sans-serif'; g.textAlign = 'center'; g.fillText(['카드', '현금', '간편결제', '상품권', '모바일', '포인트'][i], x + 54, y + 60); g.textAlign = 'left'; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  return PAY_TEX[k];
}
const PAY_TEX = {};
/* a card terminal, three kinds (by preset): 'keypad' a small desk unit lying down, a small screen at its back, a 4 x 4 keypad and the red, yellow and green
   keys in front, the chip slot across its nose (Ingenico Desk style); 'flat' a big touch screen laid back on a wedge base, the card slot under its front edge;
   'stand' the same screen stood up portrait on a small foot, the slot at the screen's foot. The finger presses the keys or the screen */
const cardKind = () => (S.pkey === 'cardtermF' ? 'flat' : S.pkey === 'cardtermU' ? 'stand' : 'keypad');
function cardTermGeo(group, W, D, H) {
  const own = meshIn(group), kind = cardKind(), dark = new THREE.MeshStandardMaterial({ color: 0x1e2023, roughness: 0.45 }), glass = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.15 }), V2 = THREE.Vector2;
  const prism = (pts, mat, bev = 0.004) => own(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new V2(z, y))), { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3 }).rotateY(-Math.PI / 2).translate(W / 2 - bev, 0, 0), mat); // a side profile (z back is −, y up) run across the width, its edges rounded
  if (kind === 'keypad') {
    const yf = H * 0.5, yb = H * 0.86, zs = -D * 0.8, a = Math.atan2(yb - yf, D * 0.8 - 0.004); // the top slopes up from the nose to the screen; behind it the printer hump
    prism([[-0.004, 0.004], [-0.004, yf - 0.004], [zs, yb], [-D + 0.012, H - 0.004], [-D + 0.004, H * 0.5], [-D + 0.004, 0.004]], mats.foam);
    own(new RoundedBoxGeometry(W * 0.9, 0.006, D * 0.1, 2, 0.002).translate(0, 0.003, -0.02), dark); // the nose's rubber lip, under the slot
    own(new THREE.BoxGeometry(W * 0.7, 0.003, 0.006).translate(0, yf * 0.42, -0.0015), dark); // the chip slot across the nose
    const T = (u, v) => new V3(0, yf + (yb - yf) * (u / (D * 0.8)) + 0.0045, -u).add(new V3(v, 0, 0)), rot = (g) => g.rotateX(-a); // a point on the sloping deck, u back from the nose, v across
    const key = (u, v, w, d, m, h = 0.004) => { const p = T(u, v); own(rot(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, d) * 0.28)).translate(p.x, p.y, p.z), m); };
    { const p = T(0.122, 0); own(rot(new RoundedBoxGeometry(W * 0.86, 0.003, 0.05, 2, 0.004)).translate(p.x, p.y - 0.002, p.z), glass); const sc = new THREE.Mesh(rot(new THREE.PlaneGeometry(W * 0.74, 0.04).rotateX(-Math.PI / 2)).translate(p.x, p.y + 0.0004, p.z), new THREE.MeshBasicMaterial({ map: payTex(false) })); sc.userData.own = true; group.add(sc); } // the small screen near the back, under black glass
    const kg = new THREE.MeshStandardMaterial({ color: 0x5b5f66, roughness: 0.55 }), kw = W * 0.2, kd = 0.0105, gx = W * 0.25;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) key(0.032 + r * 0.0148, (c - 1) * gx, kw, kd, kg); // 1–9, *, 0, #
    for (let c = 0; c < 4; c++) key(0.0925, (c - 1.5) * W * 0.21, W * 0.16, 0.0075, kg); // the menu keys under the screen
    [[0xd8342b, -1], [0xf2c230, 0], [0x2ea44f, 1]].forEach(([col, c]) => key(0.015, c * gx, kw, 0.0105, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }))); // cancel, correct, OK
    const p = T(0.032 + 0.0148, 0); group.userData.ctrlPt = new V3(0, p.y + 0.003, p.z); group.userData.ctrlTilt = Math.PI / 2 - a; // the finger on the keypad's middle (5)
  } else if (kind === 'flat') {
    const yl = H * 0.36, a = Math.atan2(H - yl, D * 0.82); // a wedge base, its top laid back about 30°: the screen on it, overhanging the front a little
    prism([[-0.012, 0.004], [-0.012, yl], [-D + 0.004, H - 0.01], [-D + 0.004, 0.004]], mats.foam);
    own(new THREE.BoxGeometry(W * 0.5, 0.004, 0.004).translate(0, yl * 0.45, -0.0105), dark); // the card slot in the base's front
    own(new RoundedBoxGeometry(W * 0.06, 0.004, 0.002, 1, 0.001).translate(0, 0.012, -0.0105), dark); // the speaker slit
    const L = Math.hypot(H - yl, D * 0.82) + 0.016, cy = (yl + H) / 2 + 0.004, cz = -0.012 - D * 0.41;
    const pg = new THREE.Group(); pg.position.set(0, cy, cz); pg.rotation.x = -(Math.PI / 2 - a); group.add(pg); const Pm = meshIn(pg);
    Pm(new RoundedBoxGeometry(W, L, 0.014, 4, 0.01).translate(0, 0, 0.007), mats.foam); // the screen's case
    Pm(new RoundedBoxGeometry(W - 0.022, L - 0.022, 0.002, 2, 0.006).translate(0, 0, 0.0142), glass);
    { const sc = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, L - 0.03), new THREE.MeshBasicMaterial({ map: payTex(false) })); sc.position.z = 0.0155; sc.userData.own = true; pg.add(sc); }
    pg.updateMatrix(); group.userData.ctrlPt = new V3(0, -L * 0.12, 0.016).applyMatrix4(pg.matrix); group.userData.ctrlTilt = Math.PI / 2 - a; // the finger on a tile low on the screen
  } else {
    const fh = 0.03, t = deg(16), pw = W, ph = (H - fh) / Math.cos(t), pd = 0.016; // a low foot, the portrait screen leant back 16° on it, a wedge behind holding it
    own(new RoundedBoxGeometry(W, fh, D, 3, 0.012).translate(0, fh / 2, -D / 2), mats.foam); // the foot
    const pg = new THREE.Group(); pg.position.set(0, fh - 0.004, -0.03); pg.rotation.x = -t; group.add(pg); const Pm = meshIn(pg);
    Pm(new RoundedBoxGeometry(pw, ph, pd, 4, 0.012).translate(0, ph / 2, -pd / 2), mats.foam); // the screen's case
    Pm(new RoundedBoxGeometry(pw - 0.02, ph * 0.78, 0.002, 2, 0.006).translate(0, ph * 0.56, 0.0002), glass);
    { const sc = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.03, ph * 0.74), new THREE.MeshBasicMaterial({ map: payTex(true) })); sc.position.set(0, ph * 0.56, 0.0014); sc.userData.own = true; pg.add(sc); }
    Pm(new THREE.BoxGeometry(pw * 0.55, 0.004, 0.004).translate(0, ph * 0.08, 0.0005), dark); // the card slot along its foot
    Pm(new THREE.CylinderGeometry(0.0025, 0.0025, 0.002, 16).rotateX(Math.PI / 2).translate(0, ph - 0.008, 0.0004), glass); // the camera
    { const bz = -0.03 - pd, bh = (H - fh) * 0.62, bd = Math.min(D - 0.05, 0.11); prism([[bz, fh - 0.004], [bz - bh * Math.tan(t) + 0.002, fh + bh], [bz - bd, fh - 0.004]], mats.foam, 0.003); } // the wedge holding it from behind
    pg.updateMatrix(); group.userData.ctrlPt = new V3(0, ph * 0.5, 0.002).applyMatrix4(pg.matrix); group.userData.ctrlTilt = t; // the finger on the screen's middle
  }
}
/* drinks: a brown beer bottle, a can, a big PET bottle (W x H, round) */
/* a takeaway cup: a tapered cup (paper, or clear PET with iced coffee in it), a rolled rim, a flat lid with a sip slot or a domed one with a
   round opening for a straw, and a corrugated cardboard sleeve round its middle; H includes the lid */
function toCupGeo(group, W, H) {
  const R = W / 2, V2 = THREE.Vector2, own = meshIn(group), cz = -R, clear = dv('cupm') === 'clear', dome = dv('lid') === 'dome';
  const lk = dv('lid'), lidH = lk === 'none' ? 0.003 : dome ? Math.min(R * 0.92, H * 0.34) : lk === 'hot' ? Math.min(0.022, H * 0.15) : lk === 'paper' ? Math.min(0.012, H * 0.09) : Math.min(0.013, H * 0.1), ch = H - lidH + 0.003, Rb = R * 0.68, rr = (y) => Rb + (R - 0.002 - Rb) * (y / ch); // the cup's height (the lid's skirt over its rim) and its radius going up
  const cupM = clear ? new THREE.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.05, transmission: 0.9, thickness: 0.004, transparent: true, opacity: 0.35, side: THREE.DoubleSide }) : mats.foam;
  own(new THREE.LatheGeometry([new V2(0, 0.002), new V2(Rb - 0.002, 0.002), new V2(Rb - 0.002, 0), new V2(Rb, 0), new V2(rr(ch - 0.004), ch - 0.004)], 64).translate(0, 0, cz), cupM); // the wall
  own(new THREE.TorusGeometry(R - 0.0015, 0.0017, 8, 64).rotateX(Math.PI / 2).translate(0, ch - 0.003, cz), cupM); // the rolled rim
  if (clear) { // iced coffee: the coffee, a creamier layer at the top, ice cubes in it
    const fy = ch * 0.82, inset = 0.0015, liq = (y0, y1, c, o) => own(new THREE.CylinderGeometry(rr(y1) - inset, rr(y0) - inset, y1 - y0, 48).translate(0, (y0 + y1) / 2, cz), new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 })); // opaque, so it shows through the clear wall
    liq(0.003, fy * 0.78, 0x3b2112, 0.92); liq(fy * 0.78, fy, 0x8a5a36, 0.85);
    const ice = new THREE.MeshStandardMaterial({ color: 0xe8eef0, roughness: 0.1, metalness: 0.1 });
    [[0.3, 0.2, 0.62], [-0.35, 0.1, 0.7], [0.05, -0.4, 0.66], [-0.1, 0.4, 0.78], [0.38, -0.25, 0.8]].forEach(([x, z, t], i) => own(new RoundedBoxGeometry(0.022, 0.02, 0.022, 2, 0.004).rotateY(i * 0.7).rotateX(i * 0.4).translate(x * R, fy * t, cz + z * R), ice));
  }
  if (dv('sleeve') === 'on') { // the sleeve: corrugated brown card round the middle, following the taper
    const y0 = clamp(+dv('slvY') / 1000, 0, ch - 0.02), y1 = clamp(y0 + +dv('slvH') / 1000, y0 + 0.01, ch - 0.006), k = 0.0022, kraft = new THREE.MeshStandardMaterial({ color: 0xa8784a, roughness: 0.9 });
    own(new THREE.CylinderGeometry(rr(y1) + k, rr(y0) + k, y1 - y0, 64, 1, true).translate(0, (y0 + y1) / 2, cz), kraft);
    for (const y of [y0, y1]) own(new THREE.TorusGeometry(rr(y) + k, 0.0012, 6, 64).rotateX(Math.PI / 2).translate(0, y, cz), kraft); // its cut edges
  }
  const lidM = (clear && lk === 'flat') || dome ? new THREE.MeshPhysicalMaterial({ color: 0xf4f8f9, roughness: 0.08, transmission: 0.85, transparent: true, opacity: 0.45, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.55 }); // a paper cup's flat lid is white plastic; a dome is clear
  const y0 = ch - 0.009, Rl = R + 0.0022;
  if (lk === 'hot') { // a hot-cup sip lid: a skirt over the rim, a raised ring round a recessed middle, the sip opening on a bump at its front edge
    const hm = new THREE.MeshStandardMaterial({ color: dv('lidc') === 'white' ? 0xf4f3ef : 0x26282a, roughness: 0.45 }), top = H, ring = top - 0.0015;
    own(new THREE.LatheGeometry([new V2(R - 0.002, y0), new V2(Rl, y0 + 0.001), new V2(Rl + 0.0008, ch + 0.002), new V2(Rl, ch + 0.004), new V2(R - 0.004, ch + 0.006), new V2(R - 0.006, ring - 0.003), new V2(R - 0.009, ring), new V2(R - 0.014, ring), new V2(R - 0.018, top - 0.008), new V2(0, top - 0.008)], 64).translate(0, 0, cz), hm); // the skirt, the step up, the raised ring, the well
    own(new RoundedBoxGeometry(R * 0.5, 0.004, 0.014, 2, 0.002).translate(0, top - 0.0005, cz + R - 0.011), hm); // the bump the lips go over
    own(new THREE.ShapeGeometry(ovalShape(0.0055, 0.0028, 2.2), 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0c0a08, roughness: 0.8 })).position.set(0, top + 0.0017, cz + R - 0.011); // the sip hole on it
  } else if (lk === 'paper') { // a moulded pulp lid: a tall plain skirt, a flat top inside a low rim, a tear-back tab over a keyhole opening
    const pm = new THREE.MeshStandardMaterial({ color: 0xe8dcc3, roughness: 0.95 });
    own(new THREE.LatheGeometry([new V2(R - 0.002, y0), new V2(Rl, y0 + 0.0005), new V2(Rl + 0.0006, H - 0.002), new V2(Rl - 0.0015, H), new V2(R - 0.004, H), new V2(R - 0.0055, H - 0.003), new V2(0, H - 0.003)], 64).translate(0, 0, cz), pm);
    const kh = new THREE.Shape(); kh.absarc(0, 0, 0.0055, Math.PI * 0.15, Math.PI * 0.85, true); kh.lineTo(-0.003, 0.009); kh.lineTo(0.003, 0.009); kh.closePath(); // the keyhole: a round opening, a slot toward the middle
    own(new THREE.ShapeGeometry(kh, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.8 })).position.set(0, H - 0.0028, cz + R - 0.016);
    own(new THREE.CylinderGeometry(0.0065, 0.0065, 0.0008, 24, 1, false, -Math.PI / 2, Math.PI).translate(0, H - 0.0024, cz + R - 0.026), pm); // the tab folded back toward the middle
  } else if (lk === 'none') { // an open paper cup: the inside of its wall shows
    own(new THREE.LatheGeometry([new V2(Rb - 0.0025, 0.0025), new V2(rr(ch - 0.004) - 0.0006, ch - 0.004)], 64).translate(0, 0, cz), new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.85, side: THREE.BackSide }));
} else if (!dome) {
    own(new THREE.LatheGeometry([new V2(R - 0.002, y0), new V2(Rl, y0 + 0.001), new V2(Rl, ch + 0.002), new V2(R - 0.001, H - 0.002), new V2(R - 0.006, H), new V2(R - 0.009, H - 0.004), new V2(R * 0.5, H - 0.004), new V2(0, H - 0.004)], 64).translate(0, 0, cz), lidM); // the skirt over the rim, a raised ring, the recessed top
    own(new THREE.ShapeGeometry(ovalShape(R * 0.22, 0.004, 2.4), 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d1611, roughness: 0.6 })).position.set(0, H + 0.0003, cz + R * 0.72); // the sip slot near the edge, toward the lips
  } else {
    const top = H, pts = [new V2(R - 0.002, y0), new V2(Rl, y0 + 0.001), new V2(Rl, ch + 0.003), new V2(R - 0.001, ch + 0.004)];
    const yb = ch + 0.009; pts.push(new V2(R - 0.0015, yb)); // a short straight collar, then a full round dome
    for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); pts.push(new V2(Math.max(0.0055, (R - 0.0015) * Math.pow(c, 0.85)), yb + (top - yb) * Math.pow(sn, 0.8))); } pts.push(new V2(0.0055, top), new V2(0.0055, top - 0.004));
    own(new THREE.LatheGeometry(pts, 64).translate(0, 0, cz), lidM); // the dome, a round hole at the top for the straw
    own(new THREE.TorusGeometry(R - 0.0015, 0.0012, 6, 64).rotateX(Math.PI / 2).translate(0, yb, cz), lidM); // the ridge where the dome starts
    if (dv('straw') !== 'off') { const sm = new THREE.MeshStandardMaterial({ color: dv('straw') === 'clear' ? 0xe9eef0 : 0x1f2022, roughness: 0.35, transparent: dv('straw') === 'clear', opacity: 0.7 }), sb = 0.012, st = H + Math.min(0.1, H * 0.55);
      own(new THREE.CylinderGeometry(0.0035, 0.0035, st - sb, 20, 1, true).translate(0, (st + sb) / 2, cz), Object.assign(sm, { side: THREE.DoubleSide })); } // the straw, down to the bottom and up out of the hole
  }
  if (S.pkey === 'pcupT') { const tea = new THREE.MeshStandardMaterial({ color: 0x8a4a1c, roughness: 0.2, transparent: true, opacity: 0.88 }); own(new THREE.CircleGeometry(rr(ch * 0.8) - 0.001, 40).rotateX(-Math.PI / 2).translate(0, ch * 0.8, cz), tea); // a tea bag steeping in hot water: the tea at 80 %
    own(new RoundedBoxGeometry(0.038, 0.05, 0.006, 2, 0.003).rotateX(0.25).rotateY(0.4).translate(-R * 0.15, ch * 0.4, cz + R * 0.1), new THREE.MeshStandardMaterial({ color: 0x6b3a1a, roughness: 0.95 })); // the bag down in it
    const rx = R - 0.002, sc = new THREE.CatmullRomCurve3([new V3(-R * 0.15, ch * 0.42 + 0.025, cz + R * 0.1), new V3(rx * 0.6, ch * 0.9, cz + R * 0.3), new V3(rx * 0.97, ch + 0.002, cz + R * 0.2), new V3(rx + 0.003, ch - 0.01, cz + R * 0.2), new V3(rx + 0.004, ch - 0.035, cz + R * 0.2)]); own(new THREE.TubeGeometry(sc, 30, 0.0005, 5), new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.9 })); // its string over the rim
    own(new THREE.BoxGeometry(0.022, 0.028, 0.0008).rotateY(Math.atan2(R * 0.2, rx) ).translate(rx + 0.0045, ch - 0.05, cz + R * 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })); } // the paper tag hanging outside
}
function drinkGeo(group, W, H) {
  const R = W / 2, V2 = THREE.Vector2, own = meshIn(group), cz = -R, lathe = (pts, m) => own(new THREE.LatheGeometry(pts, 56).translate(0, 0, cz), m);
  if (S.look === 'beer' && S.style === 'can') {
    const al = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, metalness: 0.8, roughness: 0.3, envMap: mats.metal.envMap || null });
    lathe([new V2(0, 0), new V2(R * 0.78, 0), new V2(R, H * 0.06), new V2(R, H * 0.9), new V2(R * 0.84, H * 0.985), new V2(R * 0.84, H), new V2(0, H - 0.004)], al);
    const lab = userImgMat('cosm', Math.PI * W, H * 0.8) || mats.foam; own(new THREE.CylinderGeometry(R + 0.0008, R + 0.0008, H * 0.8, 56, 1, true).translate(0, H * 0.48, cz), lab); // the printed body
    own(new RoundedBoxGeometry(R * 0.5, 0.002, R * 0.7, 2, 0.001).translate(0, H + 0.001, cz + R * 0.25), al); // the tab
    return;
  }
  const pet = S.look === 'pet', glass = pet ? new THREE.MeshPhysicalMaterial({ color: 0xdbeef5, roughness: 0.08, transmission: 0.85, thickness: 0.01, transparent: true, opacity: 0.55 }) : new THREE.MeshPhysicalMaterial({ color: 0x5a2c0c, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.94 });
  const nr = pet ? 0.0145 : 0.0135, sh = pet ? H * 0.62 : H * 0.55, nk = pet ? H * 0.9 : H * 0.8;
  const pts = [new V2(0, 0), new V2(R * 0.9, 0), new V2(R, H * 0.03), new V2(R, sh)]; for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push(new V2(R + (nr - R) * (0.5 - 0.5 * Math.cos(Math.PI * t)), sh + (nk - sh) * t)); } pts.push(new V2(nr, H - 0.012), new V2(0, H - 0.012));
  lathe(pts, glass);
  if (pet) { for (let i = 0; i < 3; i++) own(new THREE.TorusGeometry(R + 0.0005, 0.0015, 6, 48).rotateX(Math.PI / 2).translate(0, H * (0.12 + i * 0.12), cz), glass); own(new THREE.CylinderGeometry(R - 0.002, R - 0.002, H * 0.6 * 0.97, 48).translate(0, H * 0.3, cz), new THREE.MeshPhysicalMaterial({ userData: { noGlass: true }, color: 0xcfe8f2, transparent: true, opacity: 0.25, roughness: 0.1 })); } // the waisted ribs; the water in it
  else own(new THREE.CylinderGeometry(R * 0.97, R * 0.97, H * 0.5, 48).translate(0, H * 0.27, cz), new THREE.MeshStandardMaterial({ userData: { noGlass: true }, color: 0x2a1405, roughness: 0.3, transparent: true, opacity: 0.6 })); // the beer in it
  const lab = userImgMat('cosm', Math.PI * W, H * (pet ? 0.12 : 0.22)) || mats.foam; own(new THREE.CylinderGeometry(R + 0.0008, R + 0.0008, H * (pet ? 0.12 : 0.22), 56, 1, true).translate(0, pet ? H * 0.5 : H * 0.32, cz), lab); // the label
  own(new THREE.CylinderGeometry(nr + 0.0015, nr + 0.0015, pet ? 0.02 : 0.008, 28).translate(0, H - (pet ? 0.01 : 0.004), cz), pet ? mats.foam : new THREE.MeshStandardMaterial({ color: 0xc9a53a, metalness: 0.7, roughness: 0.35 })); // the cap (a crown cap on the bottle)
}
/* a plug in the hand, then pushed into a socket (its axis along +y, the pins at y 0) */
const PLUG_L = 0.042;
function plugMesh() {
  const g = new THREE.Group(), o = meshIn(g), w = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.45 });
  o(new THREE.CylinderGeometry(0.019, 0.018, 0.022, 28).translate(0, 0.011, 0), w); o(new THREE.CylinderGeometry(0.012, 0.016, 0.02, 24).translate(0, 0.032, 0), w); // the body, a grip behind it
  for (const sx of [-1, 1]) o(new THREE.CylinderGeometry(0.0024, 0.0024, 0.019, 10).translate(sx * 0.0095, -0.0095, 0), steel); // the pins
  o(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0, 0.042, 0), new V3(0, 0.09, 0.01), new V3(0.03, 0.16, 0.06), new V3(0.05, 0.22, 0.14)]), 20, 0.004, 8), w); // the cord
  return g;
}
/* a phone held flat in the palm, to tap on the card terminal */
function tapPhoneMesh() { const g = new THREE.Group(), o = meshIn(g); o(new RoundedBoxGeometry(0.008, 0.15, 0.072, 3, 0.003), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.35 })); return g; }
/* umbrellas and a cane. A folded umbrella: its canopy wrapped round the shaft, a strap round it, the handle at the bottom (W the canopy's
   width, H the whole) */
function umbrellaGeo(group, W, D, H) {
  const own = meshIn(group), R = W / 2, cz = -D / 2, hh = Math.min(0.1, H * 0.32), grip = new THREE.MeshStandardMaterial({ color: 0x222325, roughness: 0.7 }), V2 = THREE.Vector2;
  own(new THREE.CylinderGeometry(R * 0.55, R * 0.62, hh, 28).translate(0, hh / 2, cz), grip); // the handle
  const fold = new THREE.Group(); group.add(fold); const fo = meshIn(fold); // folded: the canopy wrapped round the shaft, strapped
  const pts = [new V2(0.004, hh), new V2(R * 0.9, hh + 0.01)]; for (let i = 1; i <= 8; i++) { const t = i / 8; pts.push(new V2(R * (0.9 + 0.1 * Math.sin(t * Math.PI * 0.6)) * (1 - 0.55 * t * t), hh + 0.01 + (H - hh - 0.03) * t)); } pts.push(new V2(0.003, H - 0.02));
  const g = new THREE.LatheGeometry(pts, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.05 * Math.cos(a * 8); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); // the pleats
  fo(g.translate(0, 0, cz), mats.foam);
  fo(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.02, 28).translate(0, hh + (H - hh) * 0.45, cz), mats.foam); // the strap
  fo(new THREE.CylinderGeometry(0.0035, 0.003, 0.03, 10).translate(0, H - 0.015, cz), steel); // the tip
  // opened (Play): the shaft pulled out of the handle to about twice the folded length, the canopy spread over it, about 95 cm across
  const L = Math.max(0.3, H * 1.75), ext = H * 2, cloth = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }); cloth.color = mats.foam.color;
  const shaft = own(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 12), steel), cap = own(new THREE.CylinderGeometry(0.0035, 0.003, 0.025, 10), steel);
  const rig = canopyRig(group, { at: new V3(0, H, cz), L, rise: L * 0.36, dome: 2.2, h0: 0.008, ribs: 8, u0: 0.012, sag: L * 0.02, cloth, ribMat: steel, ribR: 0.0022, runR: 0.009, runH: 0.03, runY: -L * 0.5, closed: 88 });
  const set = (s) => { const e = smooth01(s / 0.35), o = smooth01((s - 0.35) / 0.65), top = (H - 0.02) + (hh + ext - (H - 0.02)) * e, k = (H - hh - 0.03) / L + (1 - (H - hh - 0.03) / L) * e;
    fold.visible = s <= 0.01; rig.g.visible = shaft.visible = cap.visible = s > 0.01;
    rig.g.position.y = top; rig.g.scale.setScalar(k); rig.set(o); shaft.scale.y = top - hh; shaft.position.set(0, (top + hh) / 2, cz); cap.position.set(0, top + 0.0125, cz); };
  set(0); group.userData.canopy = { set, dur: 2.2 };
}
/* a long umbrella, furled, stood on its tip: the J of its handle at the top, curling to the side (ctrl: the top of the crook). On Play it is turned over
   in the hand by its crook, the tip up, and opened over the hand */
function umbrellaLGeo(group, W, D, H) {
  const R = Math.min(W, 0.07) / 2, cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: 0.45 }), V2 = THREE.Vector2, top = H - 0.18;
  const A = S.A, head = A ? (A.seated ? A.seatTop + A.H - A.hipY : A.H) / S.scale : 0, gy = H + 0.1, lift = A ? head + 0.2 - (H - 0.155) - gy : 0; // opened, lifted to chest height so the canopy clears the head
  const lifter = new THREE.Group(); group.add(lifter);
  const flip = new THREE.Group(); flip.position.set(0, H, cz); lifter.add(flip); const inner = new THREE.Group(); inner.position.set(0, -H, -cz); flip.add(inner); const own = meshIn(inner); // turned over round the crook's top, where the hand holds it
  own(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 10).translate(0, 0.03, cz), steel); // the ferrule
  const furl = new THREE.Group(); inner.add(furl);
  const pts = [new V2(0.004, 0.05)]; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new V2(R * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6 * (1 - 0.25 * t), 0.05 + (top - 0.05) * t)); } pts.push(new V2(0.006, top));
  const g = new THREE.LatheGeometry(pts, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.06 * Math.cos(a * 8); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  meshIn(furl)(g.translate(0, 0, cz), mats.foam); // the furled canopy
  own(new THREE.CylinderGeometry(0.006, 0.006, top + 0.03 - 0.06, 12).translate(0, (top + 0.03 + 0.06) / 2, cz), steel); // the shaft, from the tip up to the handle
  const r = 0.045, c = new THREE.CatmullRomCurve3([new V3(0, top + 0.02, cz), new V3(0, (top + 0.02 + H - r) / 2, cz), new V3(0, H - r, cz), new V3(r * 0.3, H - r * 0.1, cz), new V3(r, H, cz), new V3(r * 1.7, H - r * 0.1, cz), new V3(2 * r, H - r, cz), new V3(2 * r, H - r * 1.6, cz)]);
  own(new THREE.TubeGeometry(c, 48, 0.013, 14), wood); own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 14).translate(0, top + 0.022, cz), steel); // the crook (its straight about 11 cm, room for the fist), a metal collar where it meets the shaft
  const L = (top - 0.07) * 0.97, cloth = Object.assign(mats.foam.clone(), { side: THREE.DoubleSide }); cloth.color = mats.foam.color;
  const rig = canopyRig(inner, { at: new V3(0, 0.065, cz), L, rise: L * 0.34, dome: 2.2, h0: 0.01, ribs: 8, u0: 0.012, sag: L * 0.02, cloth, ribMat: steel, ribR: 0.0026, runR: 0.011, runH: 0.05, runY: -L * 0.5, closed: 88 });
  rig.g.rotation.x = Math.PI; // its canopy toward the tip
  const set = (s) => { const e = smooth01(s / 0.4), o = smooth01((s - 0.4) / 0.6); flip.rotation.x = Math.PI * e; lifter.position.y = lift * e; furl.visible = s <= 0.4; rig.g.visible = s > 0.4; rig.set(o); };
  set(0); group.userData.canopy = { set, dur: 2.4 };
  group.userData.grip = { p: new V3(0, gy + lift, cz), ax: new V3(0, 1, 0), r: 0.013 }; // opened, the fist round the straight of the crook, its hook below the hand
}
/* a walking cane: a rubber foot, a shaft, an offset handle along its top (ctrl: the handle) */
function caneGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, sh = mats.foam, rub = mats.tire;
  own(new THREE.CylinderGeometry(0.015, 0.017, 0.035, 20).translate(0, 0.0175, cz), rub);
  own(new THREE.CylinderGeometry(0.0105, 0.0105, H - 0.07, 16).translate(0, 0.035 + (H - 0.07) / 2, cz), sh);
  const c = new THREE.CatmullRomCurve3([new V3(0, H - 0.04, cz), new V3(0.005, H - 0.012, cz), new V3(0.04, H - 0.002, cz), new V3(W - 0.03, H - 0.006, cz), new V3(W - 0.01, H - 0.012, cz)]);
  own(new THREE.TubeGeometry(c, 30, 0.014, 14), new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.8 })); // the grip
}
/* an X stand (the x-y plane, centred at x 0, z zc): a tube pair crossing at the middle from each top corner to the opposite foot; feet and
   top arms run front to back, capped; a knob at the pivot */
function xStand(own, x0, y0, y1, zc, len, footL, mat) {
  const r = 0.012, gap = 0.035, cap = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.8 });
  for (const dz of [-gap / 2, gap / 2]) for (const s of [-1, 1]) own(rodGeo(new V3(-s * x0, y0 + r, zc + dz), new V3(s * x0, y1 - r, zc + dz), r), mat); // the crossing tubes
  for (const s of [-1, 1]) {
    own(new THREE.CylinderGeometry(r, r, footL, 12).rotateX(Math.PI / 2).translate(s * x0, y0 + r, zc), mat); // the foot
    own(new THREE.CylinderGeometry(r, r, len, 12).rotateX(Math.PI / 2).translate(s * x0, y1 - r, zc), mat); // the top arm
    for (const [L, y] of [[footL, y0 + r], [len, y1 - r]]) for (const e of [-1, 1]) own(new THREE.CylinderGeometry(r * 1.35, r * 1.35, 0.03, 12).rotateX(Math.PI / 2).translate(s * x0, y, zc + e * (L / 2 - 0.012)), cap); // rubber caps
  }
  own(new THREE.CylinderGeometry(0.022, 0.022, gap + 0.03, 16).rotateX(Math.PI / 2).translate(0, (y0 + y1) / 2, zc), cap); // the pivot knob
}
/* a keyboard bench: a padded top on an X stand */
function pBenchGeo(group, W, D, H, M) {
  const own = meshIn(group), pad = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.75 }), t = 0.06;
  own(new RoundedBoxGeometry(W, t, D, 3, 0.015).translate(0, H - t / 2, -D / 2), pad);
  xStand(own, W * 0.3, 0, H - t, -D / 2, D * 0.85, D + 0.06, steelBlack());
}
const steelBlack = () => new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.4, roughness: 0.45 });
/* instruments and controllers, all typed on: holder.userData.keyboard.home is where the hands go (spread: how far apart) */
function pianoGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, white = new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.35 }), black = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.3 });
  // a slim 88-key stage piano lying on a double-braced X stand, a music rest clipped on behind the keys, a sustain pedal on its cord
  const kd = 0.15, kz0 = -0.025, bh = 0.09, by = H - 0.02 - bh, cz = -D / 2; // the keys' depth, their front, the case's height (its top just under the keys) and its bottom
  own(new RoundedBoxGeometry(W, bh, D, 3, 0.012).translate(0, by + bh / 2, cz), body); // the case
  { const zb = kz0 - kd - 0.008; own(new RoundedBoxGeometry(W, 0.045, -D - zb, 3, 0.01).translate(0, H - 0.0175, (zb - D) / 2), body); // the panel behind the keys, a little above them
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.045, 0.04, kd + 0.02, 2, 0.008).translate(sx * (W / 2 - 0.0225), H - 0.02, kz0 - kd / 2), body); } // the cheeks at each end
  const n = 52, kw = (W - 0.1) / n;
  for (let i = 0; i < n; i++) own(new THREE.BoxGeometry(kw - 0.0012, 0.02, kd).translate(-W / 2 + 0.05 + kw * (i + 0.5), H - 0.01, kz0 - kd / 2), white);
  for (let i = 0; i < n - 1; i++) { const m = (i + 5) % 7; if (m === 2 || m === 6) continue; own(new THREE.BoxGeometry(kw * 0.58, 0.012, kd * 0.62).translate(-W / 2 + 0.05 + kw * (i + 1), H + 0.006, kz0 - kd * 0.31 - 0.04), black); } // the black keys in twos and threes (starting from A)
  { const wire = steelBlack(), rz = -D + 0.06, rw = Math.min(0.5, W * 0.38); // the music rest: a wire frame leaning back, a ledge along its foot
    own(new THREE.BoxGeometry(rw, 0.03, 0.05).translate(0, H + 0.015, rz), wire);
    const top = new V3(0, H + 0.26, rz - 0.06); for (const s of [-1, 1]) own(rodGeo(new V3(s * rw / 2, H + 0.03, rz), new V3(s * rw / 2, top.y, top.z), 0.003), wire);
    own(rodGeo(new V3(-rw / 2, top.y, top.z), new V3(rw / 2, top.y, top.z), 0.003), wire); }
  xStand(own, W * 0.27, 0, by, cz, D * 0.9, D + 0.12, steelBlack());
  own(new RoundedBoxGeometry(0.08, 0.035, 0.12, 2, 0.008).translate(0.18, 0.0175, 0.25), black); own(new RoundedBoxGeometry(0.06, 0.012, 0.08, 2, 0.004).rotateX(-0.12).translate(0.18, 0.042, 0.245), steel); // the sustain pedal on the floor under the right foot
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0.18, 0.02, 0.19), new V3(0.15, 0.01, 0.05), new V3(0.05, 0.05, cz), new V3(0.02, by * 0.6, cz - 0.02), new V3(0, by, -D + 0.02)]), 40, 0.003, 6), black); // its cord up to the back
  group.userData.keyboard = { home: new V3(0, H + 0.002, kz0 - 0.05), spread: 0.18 };
}
function djGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, top = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.5 }), cz = -D / 2;
  own(new RoundedBoxGeometry(W, H, D, 3, 0.012).translate(0, H / 2, cz), body);
  const jr = Math.min(W * 0.14, D * 0.27);
  for (const sx of [-1, 1]) { const x = sx * W * 0.3; own(new THREE.CylinderGeometry(jr, jr, 0.012, 48).translate(x, H + 0.006, cz - D * 0.08), steel); own(new THREE.CylinderGeometry(jr * 0.78, jr * 0.78, 0.004, 48).translate(x, H + 0.014, cz - D * 0.08), top); own(new THREE.CylinderGeometry(jr * 0.2, jr * 0.2, 0.006, 24).translate(x, H + 0.016, cz - D * 0.08), new THREE.MeshStandardMaterial({ color: 0x4fc3f7, emissive: 0x2a8fc0, emissiveIntensity: 0.6 })); // the jog wheels
    for (let i = 0; i < 8; i++) own(new RoundedBoxGeometry(0.022, 0.006, 0.022, 2, 0.003).translate(x + (i % 4 - 1.5) * 0.028, H + 0.003, -0.03 - Math.floor(i / 4) * 0.028), new THREE.MeshStandardMaterial({ color: [0xe84a5f, 0x2fc6a5, 0x4fa3ff, 0xf5b83d][i % 4], emissive: [0xe84a5f, 0x2fc6a5, 0x4fa3ff, 0xf5b83d][i % 4], emissiveIntensity: 0.35 })); } // the pads
  for (let i = -1; i <= 1; i += 2) { own(new THREE.BoxGeometry(0.004, 0.002, D * 0.32).translate(i * 0.025, H + 0.001, cz + 0.02), top); own(new RoundedBoxGeometry(0.016, 0.012, 0.01, 2, 0.002).translate(i * 0.025, H + 0.006, cz + 0.04), mats.trim); } // the channel faders
  own(new THREE.BoxGeometry(0.06, 0.002, 0.004).translate(0, H + 0.001, -0.03), top); own(new RoundedBoxGeometry(0.012, 0.012, 0.016, 2, 0.002).translate(0.008, H + 0.006, -0.03), mats.trim); // the crossfader
  for (let r = 0; r < 4; r++) for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 16).translate(sx * 0.025, H + 0.007, cz - D * 0.36 + r * 0.03), mats.trim); // the knobs
  group.userData.keyboard = { home: new V3(0, H + 0.004, cz - D * 0.08), spread: W * 0.3 };
}
function padGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, cz = -D / 2, pw = Math.min(W, D * 1.1) * 0.19, gap = pw * 0.14;
  own(new RoundedBoxGeometry(W, H, D, 3, 0.008).translate(0, H / 2, cz), body);
  const cols = [0xff5a5f, 0xffb13d, 0x4fd18b, 0x4aa8ff];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const col = cols[(r + c) % 4]; own(new RoundedBoxGeometry(pw, 0.008, pw, 2, 0.003).translate((c - 1.5) * (pw + gap), H + 0.003, -D * 0.6 + (r - 1.5) * (pw + gap) * 0.98 + 0.02), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, roughness: 0.8 })); } // the 4 x 4 pads, lit
  for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 16).translate((i - 1.5) * (pw + gap), H + 0.007, -D + 0.022), mats.trim); // the knobs
  group.userData.keyboard = { home: new V3(0, H + 0.004, -D * 0.6), spread: pw + gap };
}
/* a beige desktop computer from the 90s: the case lying flat, a CRT on it, the keyboard in front (W x D x H: the whole set) */
function retroPcGeo(group, W, D, H) {
  const own = meshIn(group), beige = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x3a3a38, roughness: 0.6 }), kd = 0.18, ch = Math.min(0.16, H * 0.3), cw = Math.min(W, 0.44), z0 = -kd - 0.04;
  own(new RoundedBoxGeometry(cw, ch, D - kd - 0.04, 2, 0.006).translate(0, ch / 2, z0 - (D - kd - 0.04) / 2), beige); // the case
  own(new RoundedBoxGeometry(cw * 0.36, 0.022, 0.006, 2, 0.002).translate(cw * 0.18, ch * 0.66, z0 + 0.002), dark); own(new RoundedBoxGeometry(cw * 0.36, 0.014, 0.006, 2, 0.002).translate(cw * 0.18, ch * 0.32, z0 + 0.002), dark); // the CD and floppy drives
  for (let i = 0; i < 7; i++) own(new THREE.BoxGeometry(cw * 0.3, 0.003, 0.004).translate(-cw * 0.28, ch * 0.2 + i * 0.012, z0 + 0.001), dark); // the vent slats
  own(new RoundedBoxGeometry(0.018, 0.018, 0.006, 2, 0.003).translate(-cw * 0.05, ch * 0.5, z0 + 0.002), new THREE.MeshStandardMaterial({ color: 0xd9d2bd, roughness: 0.5 })); // the power button
  const mh = H - ch - 0.03, mw = Math.min(cw * 0.95, mh * 1.15), mz = z0 - 0.04, mb = ch + 0.03;
  own(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 32).translate(0, ch + 0.015, mz - 0.14), beige); const nh = mh * 0.12 + 0.02; own(new THREE.CylinderGeometry(0.075, 0.095, nh, 32).translate(0, mb - 0.005 + nh / 2, mz - 0.14), beige); // the swivel foot, its neck up into the tube's housing
  own(new RoundedBoxGeometry(mw, mh, 0.06, 3, 0.012).translate(0, mb + mh / 2, mz - 0.03), beige); // the bezel
  own(new THREE.BoxGeometry(mw * 0.82, mh * 0.8, 0.2).translate(0, mb + mh * 0.52, mz - 0.16).scale(1, 1, 1), beige); const tube = new THREE.CylinderGeometry(mw * 0.82 * 0.7071, mw * 0.32, 0.13, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, (mh * 0.8) / (mw * 0.82), 1).translate(0, mb + mh * 0.52, mz - 0.26 - 0.065); own(tube, beige); // the tube's housing, narrowing to the back // the tube's housing behind
  const sw = mw * 0.76, shh = mh * 0.7; own(new THREE.PlaneGeometry(sw, shh).translate(0, mb + mh * 0.55, mz + 0.0005), userImgMat('screen', sw, shh) || new THREE.MeshStandardMaterial({ color: 0x3f7dcc, emissive: 0x2c6fc6, emissiveIntensity: 0.55, roughness: 0.2 })); // the screen
  for (let i = 0; i < 6; i++) own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 10).rotateX(Math.PI / 2).translate(-0.05 + i * 0.015, mb + mh * 0.09, mz + 0.002), dark); // its buttons under the glass
  own(new RoundedBoxGeometry(cw, 0.032, kd, 2, 0.006).rotateX(-0.06).translate(0, 0.02, -kd / 2), beige); // the keyboard
  const keys = new THREE.MeshStandardMaterial({ color: 0xf1ebda, roughness: 0.6 }), kw = 0.0175; for (let r = 0; r < 5; r++) for (let c = 0; c < 21; c++) { if (c === 15 || c === 16 && r < 4) continue; own(new RoundedBoxGeometry(kw - 0.002, 0.008, kw - 0.002, 1, 0.002).translate(-cw / 2 + 0.02 + c * kw * 1.08 + (c > 15 ? kw * 0.6 : 0), 0.04 + r * 0.0012, -0.03 - r * kw * 1.05), r === 0 && c > 4 && c < 12 ? keys : c > 16 ? keys : keys); }
  group.userData.keyboard = { home: new V3(-0.04, 0.046, -0.085), spread: 0.055 };
}
/* handheld game consoles: a brick with a screen over a D-pad and two buttons, or a wide slab with a controller on each side */
function consoleGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x232427, roughness: 0.45 }), btn = (x, y, r, m) => own(new THREE.CylinderGeometry(r, r, 0.004, 24).rotateX(Math.PI / 2).translate(x, y, 0.001), m);
  const dpad = (x, y, s) => { own(new RoundedBoxGeometry(s, s * 0.33, 0.006, 1, 0.0015).translate(x, y, 0.001), dark); own(new RoundedBoxGeometry(s * 0.33, s, 0.006, 1, 0.0015).translate(x, y, 0.001), dark); };
  if (S.style === 'hybrid') {
    const jw = Math.min(0.036, W * 0.15), sw = W - 2 * jw, m = new THREE.MeshStandardMaterial({ color: colOn() ? mats.foam.color : 0xf26b1d, roughness: 0.5 }), m2 = new THREE.MeshStandardMaterial({ color: colOn() ? mats.foam.color : 0x2fb8e6, roughness: 0.5 });
    own(new RoundedBoxGeometry(sw, H, D, 3, 0.004).translate(0, H / 2, cz), dark);
    const scw = sw - 0.012, sch = Math.min(H - 0.014, scw * 9 / 16); own(new THREE.PlaneGeometry(scw, sch).translate(0, H / 2, 0.0005), userImgMat('screen', scw, sch) || screenLit());
    for (const sx of [-1, 1]) { const x = sx * (sw / 2 + jw / 2); own(new RoundedBoxGeometry(jw, H, D, 4, jw * 0.45).translate(x, H / 2, cz), sx < 0 ? m : m2);
      own(new THREE.CylinderGeometry(0.0085, 0.0085, 0.008, 24).rotateX(Math.PI / 2).translate(x, H * (sx < 0 ? 0.7 : 0.38), 0.003), dark); // the stick
      for (const [dx, dy] of [[0, 0.011], [0, -0.011], [0.011, 0], [-0.011, 0]]) btn(x + dx, H * (sx < 0 ? 0.36 : 0.7) + dy, 0.0045, dark); } // its four buttons
    return;
  }
  own(new RoundedBoxGeometry(W, H, D, 3, 0.006).translate(0, H / 2, cz), mats.foam); // the brick
  own(new RoundedBoxGeometry(W * 0.86, H * 0.44, 0.003, 2, 0.004).translate(0, H * 0.7, 0.0003), new THREE.MeshStandardMaterial({ color: 0x4b4d57, roughness: 0.4 })); // the screen's bezel
  const sw = W * 0.6, sh = H * 0.33; own(new THREE.PlaneGeometry(sw, sh).translate(0, H * 0.7, 0.0022), userImgMat('screen', sw, sh) || new THREE.MeshStandardMaterial({ color: 0x9fb26a, roughness: 0.7 })); // the screen, the old greenish LCD
  dpad(-W * 0.24, H * 0.3, 0.026); btn(W * 0.3, H * 0.33, 0.0065, new THREE.MeshStandardMaterial({ color: 0x9a2a52, roughness: 0.4 })); btn(W * 0.14, H * 0.29, 0.0065, new THREE.MeshStandardMaterial({ color: 0x9a2a52, roughness: 0.4 })); // the D-pad, the A and B buttons
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.014, 0.004, 0.004, 1, 0.0015).rotateZ(0.45).translate(sx * 0.011, H * 0.14, 0.001), dark); // start and select
  for (let i = 0; i < 6; i++) own(new RoundedBoxGeometry(0.0025, 0.016, 0.002, 1, 0.001).rotateZ(-0.5).translate(W * 0.16 + i * 0.0045, H * 0.11, 0.0005), dark); // the speaker slots, on the face inside its rounded corner
}
/* the ear, measured off the head sculpt (product frame of a thing worn on the head: x out to the ears, y up, z forward): its root against
   the skull, its outer rim, its top and lobe, its front and back edges, and the opening of the ear canal */
const earOf = (A) => { const hw = A.headW / 2, hd = A.headD / 2, hh = A.headH; return { root: 1.0 * hw, out: 1.17 * hw, top: 0.045 * hh, bot: -0.2 * hh, zf: 0.2 * hd, zb: -0.15 * hd, canal: (s) => new V3(s * 1.06 * hw, -0.085 * hh, 0.07 * hd), hw, hd, hh }; };
/* a hook that rides in the crease behind the ear: from in front of its top, over it, and down behind it */
const earHook = (E, s, from) => new THREE.CatmullRomCurve3([from || new V3(s * E.root, E.top - 0.008, E.zf * 0.55), new V3(s * (E.root + 0.003), E.top + 0.003, E.zf * 0.1), new V3(s * (E.root + 0.003), E.top - 0.002, E.zb * 0.75), new V3(s * (E.root + 0.002), (E.top + E.bot) / 2, E.zb - 0.002), new V3(s * (E.root - 0.001), E.bot + 0.012, E.zb * 0.45)], false, 'centripetal'); // snug in the crease
const headA = () => S.A || { headW: 0.158, headD: 0.194, headH: 0.22 };
/* a headset mic: hooks over both ears, a thin band round the back of the head, a boom from the right ear along the cheek to the corner of the mouth */
const earHookFront = (E, s, pts) => new THREE.CatmullRomCurve3([...pts, new V3(s * (E.root + 0.003), E.bot + 0.55 * (E.top - E.bot), E.zf + 0.005), new V3(s * (E.root + 0.003), E.top - 0.004, E.zf * 0.6 + 0.003), new V3(s * (E.root + 0.003), E.top + 0.003, E.zf * 0.1), new V3(s * (E.root + 0.003), E.top - 0.002, E.zb * 0.75), new V3(s * (E.root + 0.002), (E.top + E.bot) / 2, E.zb - 0.002), new V3(s * (E.root - 0.001), E.bot + 0.012, E.zb * 0.45)], false, 'centripetal'); // up the front edge of the ear where it meets the cheek, over the top in the crease, down behind: round the auricle, never across it
function headsetGeo(group, W, D, H) { // a singer's ear-set mic: a thin hook over the right ear, a block at the jaw hinge, a boom along the cheek to a round mesh mic at the corner of the mouth; in-ear monitors in both ears, their cords down the back of the neck
  const own = meshIn(group), E = earOf(headA()), blk = colOn() ? mats.foam : micBlack(), r = 0.0016, mesh = new THREE.MeshStandardMaterial({ color: 0x9a9da2, roughness: 0.35, metalness: 0.6 });
  const kx = E.hw / 0.0792, ky = E.hh / 0.22, kz = E.hd / 0.0969, P3 = (x, y, z) => new V3(x * kx, y * ky, z * kz); // the face, measured off the sculpt (its 50th-percentile size), scaled to this head
  const s = -1, hb = new V3(s * (E.root + 0.007), E.bot + 0.004, E.zf + 0.006); // the block, in front of the lobe at the jaw hinge
  own(new THREE.TubeGeometry(earHookFront(E, s, [hb.clone().add(new V3(0, 0.008, 0))]), 48, r * 1.2, 8), blk); // the hook over the ear
  own(new RoundedBoxGeometry(0.009, 0.02, 0.012, 2, 0.003).translate(hb.x, hb.y, hb.z), blk); // the block the boom turns in
  const mic = P3(-0.032, -0.064, 0.124);
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hb.clone().add(new V3(0, -0.006, 0.004)), P3(-0.081, -0.066, 0.055), P3(-0.074, -0.072, 0.09), P3(-0.055, -0.071, 0.112), mic.clone().add(new V3(-0.009, -0.002, -0.002))]), 48, r, 8), blk); // the boom, along the jaw and just off the cheek
  const cap = new THREE.Group(); cap.position.copy(mic); cap.lookAt(mic.clone().add(new V3(0.6, 0.2, -0.75))); group.add(cap); const cm = meshIn(cap); // the mic's face toward the mouth
  cm(new THREE.CylinderGeometry(0.0072, 0.0072, 0.008, 24).rotateX(Math.PI / 2), blk); cm(new THREE.CircleGeometry(0.0062, 24).translate(0, 0, 0.0041), mesh); cm(new THREE.CircleGeometry(0.0062, 24).rotateY(Math.PI).translate(0, 0, -0.0041), mesh); // its round mesh head
  const iem = [];
  for (const sd of [-1, 1]) { // the in-ear monitors: a moulded shell in the bowl of each ear, a clear cord over the ear and down behind it
    const c = E.canal(sd), sh = c.clone().add(new V3(sd * 0.007, 0.002, 0.004));
    own(new THREE.SphereGeometry(1, 20, 14).scale(0.0075, 0.0105, 0.009).translate(sh.x, sh.y, sh.z), mats.foam);
    own(new THREE.TubeGeometry(earHookFront(E, sd, [sh.clone().add(new V3(sd * 0.003, 0.002, 0.004)), new V3(sd * (E.root + 0.007), sh.y + 0.003, E.zf + 0.003)]), 48, 0.0012, 6), new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.4 }));
    iem.push([new V3(sd * (E.root - 0.001), E.bot + 0.012, E.zb * 0.45), new V3(sd * E.hw * 0.75, -0.6 * E.hh, -0.35 * E.hd), new V3(sd * E.hw * 0.25, -1.05 * E.hh, -0.5 * E.hd)]); }
  const icol = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.4 }), micPts = [hb.clone().add(new V3(0, -0.01, -0.003)), new V3(-E.hw * 0.85, -0.6 * E.hh, -0.25 * E.hd), new V3(-E.hw * 0.2, -1.05 * E.hh, -0.5 * E.hd)];
  const back = beltPacks(group, own); // the body's frame here, and the two packs on the waistband at the back: the mic's transmitter (left), the monitors' receiver (right)
  if (back) { // each cord on down the back, on the shirt, to its pack
    const join = iem[0][2].clone().lerp(iem[1][2], 0.5).add(new V3(0, -0.012, 0)); // the monitors' two cords meet under the nape
    for (const c of iem) own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3([...c, join]), 30), 30, 0.0011, 6), icol);
    own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3([join, ...back.down(join, back.R)]), 60), 80, 0.0012, 6), icol);
    own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3([...micPts, ...back.down(micPts[2], back.L)]), 70), 90, 0.0012, 6), blk);
  } else { for (const c of iem) own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3(c), 30), 30, 0.0011, 6), icol); own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3(micPts), 30), 30, 0.0012, 6), blk); } // no body to measure: the cords stop behind the neck
}
/* bodypacks on the trouser waistband at the back, just over the buttocks (not the waist), for a mic worn on the head: built in the body's frame (the neck's base) and carried into the head's,
   with down(p, pack): a cord's way from p (head frame) down the back of the shirt to that pack's top. null when there is no pose to measure */
function beltPacks(group, own) {
  const A = S.A; if (!A || !S.pose || !R.torso) return null;
  human.updateMatrixWorld(true); group.updateMatrixWorld(true);
  const M = group.matrixWorld.clone().invert().multiply(human.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(S.pose.P.neckBase.x, S.pose.P.neckBase.y, S.pose.P.neckBase.z)), Mi = M.clone().invert(); // body (neck base) -> head
  const pw = 0.062, ph = 0.085, pd = 0.022, tor = A.torso || (A.shoulderY - A.hipY) * 1.05, wb = -0.84 * tor, wy = wb + ph * 0.3, cy = wy - ph / 2 + 0.02, steel = gMats().steel, blk = colOn() ? mats.foam : micBlack();
  const packs = {};
  for (const [key, px] of [['L', -0.065], ['R', 0.065]]) {
    let pz = -(A.waistD / 2 + pd / 2 + 0.012); { let zb = null; for (const dy of [-0.5, -0.25, 0, 0.25, 0.5]) for (const dx of [-0.5, 0, 0.5]) { const sk = skinAt(px + dx * pw, cy + dy * ph, -1); if (sk && (zb === null || sk.z < zb)) zb = sk.z; } if (zb !== null) pz = zb - pd / 2 - 0.005; } // clear of the back over its whole face (the hips swell out under the band)
    const put = (g) => own(g.applyMatrix4(M), key === 'L' ? mats.foam : blk);
    put(new RoundedBoxGeometry(pw, ph, pd, 3, 0.006).translate(px, cy, pz)); // the pack, its top over the band
    own(new THREE.BoxGeometry(pw * 0.5, ph * 0.75, 0.003).translate(px, wy - ph * 0.3, pz + pd / 2 + 0.0015).applyMatrix4(M), steel); // its belt clip, between it and the back
    own(new THREE.CylinderGeometry(0.0025, 0.0025, 0.07, 10).translate(px - Math.sign(px) * pw * 0.32, cy + ph / 2 + 0.035, pz).applyMatrix4(M), blk); // its aerial, on the outer corner
    for (let i = 0; i < 2; i++) own(new THREE.CircleGeometry(0.0016, 10).rotateY(Math.PI).translate(px - pw * 0.3 + i * 0.006, cy + ph * 0.36, pz - pd / 2 - 0.0004).applyMatrix4(M), new THREE.MeshBasicMaterial({ color: i ? 0xe0402e : 0x3ddc84 })); // its lights, on the outer face
    packs[key] = new V3(px + Math.sign(px) * pw * 0.18, cy + ph / 2, pz); // where its cord goes in, on its top
  }
  const down = (p, to) => { const s = p.clone().applyMatrix4(Mi), pts = [], y0 = Math.min(s.y - 0.03, -0.05), y1 = to.y + 0.03; // in the body's frame: from under the cord's end, straight down the back
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = s.x + (to.x - s.x) * t * t, y = y0 + (y1 - y0) * t, q = skinAt(x, y, -1, 0.004); if (q) pts.push(q); }
    pts.push(to.clone().add(new V3(0, 0.008, 0)), to.clone()); return pts.map((q) => q.applyMatrix4(M)); };
  return { L: packs.L, R: packs.R, down };
}
/* bone-conduction headphones: a pad on the cheekbone in front of each ear, a hook over it, the titanium band round the back of the head */
function bonePhGeo(group, W, D, H) {
  const own = meshIn(group), E = earOf(headA()), m = mats.foam, r = 0.0024, side = [];
  for (const s of [-1, 1]) {
    let pc = new V3(s * (E.root + 0.007), -0.06 * E.hh, E.zf + 0.014);
    { const hh = E.hh, c0 = new V3(0, HEAD_EGG.cy * hh, HEAD_EGG.cz * hh), d = pc.clone().sub(c0); d.x = s * Math.abs(d.x); d.normalize(); const sk = c0.clone().addScaledVector(d, eggRay(d.x, d.y, d.z) * hh); pc = sk.addScaledVector(new V3(s, 0, 0), 0.0068); } // pressed on the skin in front of the ear, over the cheekbone: that is how it is heard
    own(new THREE.SphereGeometry(1, 24, 16).scale(0.0075, 0.016, 0.012).translate(pc.x, pc.y, pc.z), m); // the transducer, on the bone
    const h = earHook(E, s, pc.clone().add(new V3(0, 0.012, -0.004))).points.slice(0, 3); // up and over the ear
    side.push([...h, new V3(s * (E.root + 0.002), (E.top + E.bot) / 2 - 0.008, E.zb - 0.006)]); // and on down behind it, already turning back toward the nape
  }
  const pts = [...side[0], new V3(-E.hw * 0.78, -0.25 * E.hh, -0.56 * E.hd), new V3(0, -0.32 * E.hh, -0.68 * E.hd), new V3(E.hw * 0.78, -0.25 * E.hh, -0.56 * E.hd), ...side[1].reverse()];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 240, r, 10), m); // one unbroken titanium band: pad, over the ear, round the nape, over the other ear, pad
  own(new RoundedBoxGeometry(0.012, 0.03, 0.01, 2, 0.004).translate(E.hw * 0.86, -0.25 * E.hh, -0.5 * E.hd), m); // the battery pod on the band
}
/* ear-hook earphones: a bud in each ear, its body just outside, a hook up over the ear and down behind it */
function earHookGeo(group, W, D, H) {
  const own = meshIn(group), E = earOf(headA()), m = mats.foam, dark = new THREE.MeshStandardMaterial({ color: 0x222326, roughness: 0.5 });
  for (const s of [-1, 1]) {
    const c = E.canal(s), body = c.clone().add(new V3(s * 0.012, 0.002, 0.002));
    own(new THREE.SphereGeometry(0.0055, 16, 12).translate(c.x - s * 0.001, c.y, c.z), dark); // the tip, in the canal
    own(new RoundedBoxGeometry(0.014, 0.026, 0.022, 3, 0.006).translate(body.x, body.y, body.z), m); // the body, outside the ear
    own(new THREE.TubeGeometry(earHookFront(E, s, [body.clone().add(new V3(-s * 0.002, 0.011, 0.004))]), 60, 0.0026, 10), m); // the hook: out of the top of the body, up the front edge of the ear, over and down behind it
  }
}
/* wired earbuds, as they used to be: a bud in each ear, the cords down beside the neck to a Y under the chin, one cord down the chest to the plug */
/* a cord's path kept off the body: each point that falls inside the torso or neck is moved out the shortest way, gap clear of the skin.
   pts in group's own frame; the body as posed now */
const CLR_RC = new THREE.Raycaster(), CLR_DIRS = [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[0.7,0,0.7],[-0.7,0,0.7],[0.7,0,-0.7],[-0.7,0,-0.7],[0,0.6,0.8],[0,-0.6,0.8]].map((d) => new V3(...d).normalize());
function clearOfBody(group, pts, gap = 0.003) {
  const ms = [R.torso, R.neck].filter((m) => m && m.geometry && m.geometry.attributes.position); if (!ms.length || !S.pose) return pts;
  human.updateMatrixWorld(true); group.updateMatrixWorld(true); const sides = ms.map((m) => m.material.side); ms.forEach((m) => { m.material.side = THREE.DoubleSide; m.geometry.computeBoundingSphere(); });
  const hits = (p, d, m) => { CLR_RC.set(p, d); CLR_RC.far = 1; return CLR_RC.intersectObject(m, false); };
  const out = pts.map((q) => { let p = group.localToWorld(q.clone());
    for (let it = 0; it < 3; it++) { let moved = false;
      for (const m of ms) { const h0 = hits(p, CLR_DIRS[0], m); if (h0.length % 2 === 0) continue; let best = null; // inside this part: out along the nearest way
        for (const d of CLR_DIRS) { const h = hits(p, d, m)[0]; if (h && (!best || h.distance < best.t)) best = { t: h.distance, d }; }
        if (best) { p.addScaledVector(best.d, best.t + gap); moved = true; } }
      if (!moved) break; }
    return group.worldToLocal(p); });
  ms.forEach((m, i) => { m.material.side = sides[i]; }); return out;
}
const cordOff = (group, curve, n = 48, gap = 0.003) => new THREE.CatmullRomCurve3(clearOfBody(group, curve.getPoints(n), gap)); // a cord's curve, kept off the body
function wiredBudGeo(group, W, D, H) {
  const own = meshIn(group), E = earOf(headA()), wm = mats.foam, hh = E.hh, r = 0.0011;
  const split = new V3(0, -1.4 * hh, 0.12);
  for (const s of [-1, 1]) {
    const c = E.canal(s), b = c.clone().add(new V3(s * 0.006, 0, 0.004));
    own(new THREE.SphereGeometry(0.0085, 20, 14).scale(0.8, 1, 1).translate(b.x, b.y, b.z), wm); // the bud, in the bowl of the ear
    own(new THREE.CylinderGeometry(0.0028, 0.0024, 0.02, 12).translate(b.x + s * 0.002, b.y - 0.012, b.z + 0.003), wm); // its stem
    own(new THREE.TubeGeometry(cordOff(group, new THREE.CatmullRomCurve3([new V3(b.x + s * 0.002, b.y - 0.022, b.z + 0.003), new V3(s * E.hw * 1.04, -0.42 * hh, 0.05 * E.hd), new V3(s * E.hw * 0.78, -0.85 * hh, 0.01), new V3(s * E.hw * 0.4, -1.2 * hh, 0.1), split])), 50, r, 6), wm);
  }
  own(new THREE.SphereGeometry(0.003, 10, 8).translate(split.x, split.y, split.z), wm); // the splitter
  const jc = cordOff(group, new THREE.CatmullRomCurve3([split, new V3(0.01, -1.9 * hh, 0.14), new V3(0.03, -2.4 * hh, 0.15), new V3(0.03, -2.7 * hh, 0.15)]), 40, 0.004), jack = jc.points[jc.points.length - 1]; own(new THREE.TubeGeometry(jc, 40, r * 1.2, 6), wm);
  own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.018, 12).translate(jack.x, jack.y - 0.009, jack.z), wm); own(new THREE.CylinderGeometry(0.0018, 0.0018, 0.014, 10).translate(jack.x, jack.y - 0.025, jack.z), steel); // the plug
}
/* rackets, held at the grip (H the whole length; the head at the top) */
function racketGeo(group, W, D, H) {
  if (S.style === 'bad' || S.style === 'ping') return racket2Geo(group, W, D, H);
  if (S.style === 'bat') { /* a baseball bat: knob, a thin handle wrapped in tape, a long taper out to the barrel, a cupped end (a 33-inch wood or aluminium bat) */
    const own = meshIn(group), cz = -D / 2, R = Math.min(W, D) / 2, rh = R * 0.37, prof = [[0, 0], [0.012, R * 0.62], [0.016, R * 0.64], [0.022, rh * 1.05], [0.03, rh], [0.27, rh * 1.06], [0.4, R * 0.55], [0.55, R * 0.88], [0.62, R * 0.98], [H - 0.012, R], [H - 0.004, R * 0.96], [H, R * 0.86]];
    const pts = prof.map(([y, r]) => new THREE.Vector2(r, y)); pts.push(new THREE.Vector2(R * 0.6, H - 0.006), new THREE.Vector2(0.001, H - 0.016)); // the cupped end
    own(new THREE.LatheGeometry(pts, 48).translate(0, 0, cz), Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7 }), { color: mats.foam.color }));
    own(new THREE.CylinderGeometry(rh * 1.12, rh * 1.12, 0.24, 24).translate(0, 0.03 + 0.12, cz), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.85 })); // the grip tape
    own(new THREE.CylinderGeometry(R * 0.66, R * 0.66, 0.004, 32).translate(0, 0.014, cz), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.6 })); // the knob's rim
    return; }
  const own = meshIn(group), cz = -D / 2, bug = S.style === 'bug', hl = bug ? H * 0.42 : H * 0.3, hdL = bug ? H - hl : H * 0.49, ry = H - hdL / 2, rw = W / 2, rh = hdL / 2; // a tennis racket: the head about half its length (34 of 68.5 cm), an open throat between it and the grip
  const frame = bug ? mats.foam : Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2 }), { color: mats.foam.color }), grip = new THREE.MeshStandardMaterial({ color: bug ? 0x2a2b2e : 0x1d1e20, roughness: 0.8 }); // a black wrapped grip
  own(new THREE.CylinderGeometry(0.014, 0.016, hl - 0.004, 12).translate(0, (hl + 0.012) / 2 - 0.004, cz), grip); own(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8).translate(0, 0.006, cz), grip); // the grip and its butt
  if (bug) own(new RoundedBoxGeometry(0.014, 0.01, 0.008, 2, 0.003).translate(0, hl * 0.6, cz + 0.016), new THREE.MeshStandardMaterial({ color: 0xd8262e, roughness: 0.4 })); // the zap button
  const ring = new THREE.Shape(); if (bug) { const a = rw, b = rh, rr = Math.min(rw, rh) * 0.42; ring.moveTo(-a + rr, -b); ring.lineTo(a - rr, -b); ring.quadraticCurveTo(a, -b, a, -b + rr); ring.lineTo(a, b - rr); ring.quadraticCurveTo(a, b, a - rr, b); ring.lineTo(-a + rr, b); ring.quadraticCurveTo(-a, b, -a, b - rr); ring.lineTo(-a, -b + rr); ring.quadraticCurveTo(-a, -b, -a + rr, -b); } else ring.absellipse(0, 0, rw, rh, 0, Math.PI * 2);
  const t = bug ? 0.012 : 0.01, hole = new THREE.Path(); if (bug) { const a = rw - t, b = rh - t, rr = Math.min(rw, rh) * 0.42 - t; hole.moveTo(-a, -b + rr); hole.quadraticCurveTo(-a, -b, -a + rr, -b); hole.lineTo(a - rr, -b); hole.quadraticCurveTo(a, -b, a, -b + rr); hole.lineTo(a, b - rr); hole.quadraticCurveTo(a, b, a - rr, b); hole.lineTo(-a + rr, b); hole.quadraticCurveTo(-a, b, -a, b - rr); hole.closePath(); } else hole.absellipse(0, 0, rw - t, rh - t, 0, Math.PI * 2, true); ring.holes.push(hole);
  own(new THREE.ExtrudeGeometry(ring, { depth: D * 0.7, bevelEnabled: false, curveSegments: 40 }).translate(0, ry, cz - D * 0.35), frame); // the head
  if (!bug) { for (const sx of [-1, 1]) own(tubeAlong([new V3(sx * 0.008, hl * 0.95, cz), new V3(sx * rw * 0.3, hl + (ry - rh - hl) * 0.55, cz), new V3(sx * rw * 0.62, ry - rh * 0.78, cz)], 0.008, 12), frame); own(new THREE.CylinderGeometry(0.012, 0.014, 0.03, 10).translate(0, hl + 0.005, cz), frame); } // the throat: two arms opening up into the head
  else own(new THREE.CylinderGeometry(0.012, 0.014, 0.04, 8).translate(0, hl + 0.01, cz), frame);
  if (bug) { // three layers of fine wire mesh (about 4 mm), clipped to the rounded head
    const a = rw - t, b = rh - t, rr = Math.max(0.001, Math.min(rw, rh) * 0.42 - t), ext = (u, A, B) => { const d = Math.abs(u) - (A - rr); return d <= 0 ? B : B - rr + Math.sqrt(Math.max(0, rr * rr - d * d)); }; // half-extent across at u
    const pts = [], sp = 0.004;
    for (const [dz, off] of [[-D * 0.22, 0], [0, sp / 2], [D * 0.22, 0]]) {
      for (let x = -a + sp / 2 + off; x < a; x += sp) { const hy = ext(x, a, b); pts.push(x, ry - hy, cz + dz, x, ry + hy, cz + dz); }
      for (let y = -b + sp / 2 + off; y < b; y += sp) { const hx = ext(y, b, a); pts.push(-hx, ry + y, cz + dz, hx, ry + y, cz + dz); }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x8d9196, transparent: true, opacity: 0.55 })));
    return;
  }
  const str = new THREE.MeshStandardMaterial({ color: bug ? 0xb9bcc0 : 0xf4f1e6, metalness: bug ? 0.7 : 0, roughness: 0.4 }), n = bug ? 22 : 16;
  for (let i = 1; i < n; i++) { const x = -rw + t + (2 * (rw - t) * i) / n, hy = bug ? rh - t : (rh - t) * Math.sqrt(Math.max(0, 1 - (x / (rw - t)) ** 2)); if (hy > 0.004) own(rodGeo(new V3(x, ry - hy, cz), new V3(x, ry + hy, cz), bug ? 0.0006 : 0.0008), str); }
  const m = bug ? 28 : 20; for (let i = 1; i < m; i++) { const y = -rh + t + (2 * (rh - t) * i) / m, hx = bug ? rw - t : (rw - t) * Math.sqrt(Math.max(0, 1 - (y / (rh - t)) ** 2)); if (hx > 0.004) own(rodGeo(new V3(-hx, ry + y, cz), new V3(hx, ry + y, cz), bug ? 0.0006 : 0.0008), str); } // the strings (a fly swatter: a fine wire grid)
}
/* a badminton racket (a long thin shaft, a small oval head strung tight, a towel grip) or a table-tennis bat (a round wooden blade, red rubber one side
   and black the other, a flared wooden handle) */
function racket2Geo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, ping = S.style === 'ping', grip = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.85 });
  if (ping) { const hl = Math.min(0.1, H * 0.38), br = Math.min(W / 2, (H - hl) / 2 + 0.01), by = H - br, wood = new THREE.MeshStandardMaterial({ color: 0xd8b07a, roughness: 0.55 });
    own(new THREE.CylinderGeometry(br, br, 0.0058, 48).rotateX(Math.PI / 2).translate(0, by, cz), wood); // the blade
    own(new THREE.CylinderGeometry(br - 0.002, br - 0.002, 0.002, 48).rotateX(Math.PI / 2).translate(0, by, cz + 0.004), mats.foam); own(new THREE.CylinderGeometry(br - 0.002, br - 0.002, 0.002, 48).rotateX(Math.PI / 2).translate(0, by, cz - 0.004), new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.7 })); // the rubbers: the product colour (red by tradition) one side, black the other
    own(new RoundedBoxGeometry(0.026, hl + 0.02, 0.022, 3, 0.008).translate(0, (hl + 0.02) / 2, cz), wood); own(new THREE.BoxGeometry(0.03, 0.012, 0.024).translate(0, hl + 0.008, cz), wood); // the handle, flared under the blade
    return; }
  /* a badminton racket: an isometric head (squared shoulders) of flat graphite with a bumper guard over its top and grommets round it, a T-joint into
     a thin tapered shaft with stripes in the product colour, a ferrule, an octagonal handle under a towel grip wound round it, a butt cap */
  const hl = Math.min(0.205, H * 0.31), hdL = Math.min(0.245, H * 0.37), hw = Math.min(W, 0.2), ry = H - hdL / 2, N = 2.6, carbon = new THREE.MeshPhysicalMaterial({ color: 0x1f2124, roughness: 0.3, metalness: 0.3, clearcoat: 0.8 }), frame = Object.assign(new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.15, clearcoat: 0.8 }), { color: mats.foam.color });
  const se = (a, b, t) => { const c = Math.cos(t), sn = Math.sin(t); return [a * Math.sign(c) * Math.abs(c) ** (2 / N), b * Math.sign(sn) * Math.abs(sn) ** (2 / N)]; }; // the head's outline: a superellipse
  const ft = 0.0075, fd = 0.0085, a0 = hw / 2, b0 = hdL / 2;
  { const sh = new THREE.Shape(), ho = new THREE.Path(); for (let i = 0; i <= 96; i++) { const [x, y] = se(a0, b0, (i / 96) * Math.PI * 2); i ? sh.lineTo(x, y) : sh.moveTo(x, y); } for (let i = 0; i <= 96; i++) { const [x, y] = se(a0 - ft, b0 - ft, -(i / 96) * Math.PI * 2); i ? ho.lineTo(x, y) : ho.moveTo(x, y); } sh.holes.push(ho);
    own(new THREE.ExtrudeGeometry(sh, { depth: fd, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 4 }).translate(0, ry, cz - fd / 2), frame); } // the frame, flat in section
  { const pts = []; for (let i = 0; i <= 24; i++) { const [x, y] = se(a0 + 0.0012, b0 + 0.0012, Math.PI * (0.18 + (0.64 * i) / 24)); pts.push(new V3(x, ry + y, cz)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0042, 6), new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.7 })); } // the bumper guard over the top
  { const gm = new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.5 }); for (let i = 0; i < 44; i++) { const t = (i / 44) * Math.PI * 2, [x, y] = se(a0 + 0.0008, b0 + 0.0008, t); if (Math.sin(t) > 0.55) continue; own(new THREE.SphereGeometry(0.0016, 6, 4).translate(x, ry + y, cz), gm); } } // grommets round the sides and bottom
  const tj = H - hdL + 0.004, tl = 0.034; own(new THREE.CylinderGeometry(0.0045, 0.006, tl, 12).translate(0, tj - tl / 2 + 0.006, cz), carbon); // the T-joint up into the frame
  const s0 = hl + 0.018, s1 = tj - tl + 0.006; own(new THREE.CylinderGeometry(0.0034, 0.0042, s1 - s0, 12).translate(0, (s0 + s1) / 2, cz), carbon); // the shaft, tapering toward the head
  for (const f of [0.35, 0.42]) own(new THREE.CylinderGeometry(0.0039, 0.0039, (s1 - s0) * 0.05, 12).translate(0, s0 + (s1 - s0) * f, cz), frame); // stripes on it
  own(new THREE.CylinderGeometry(0.0045, 0.0125, 0.02, 16).translate(0, hl + 0.008, cz), frame); // the ferrule (the cone from handle to shaft)
  own(new THREE.CylinderGeometry(0.0125, 0.0135, hl - 0.008, 8).translate(0, (hl - 0.008) / 2 + 0.006, cz), grip); // the octagonal handle under its towel grip
  { const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 2 * 9; pts.push(new V3(Math.cos(a) * 0.0127, 0.012 + t * (hl - 0.03), cz + Math.sin(a) * 0.0127)); } own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.0009, 4), new THREE.MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.95 })); } // the wrap's spiral ridge
  own(new THREE.CylinderGeometry(0.0145, 0.014, 0.008, 16).translate(0, 0.004, cz), carbon); own(new THREE.CylinderGeometry(0.0095, 0.0095, 0.001, 16).translate(0, 0.0003, cz), frame); // the butt cap and its end disc
  const str = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.4 }), a2 = a0 - ft - 0.0015, b2 = b0 - ft - 0.0015, ext = (u, A, B) => B * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / A, N)), 1 / N);
  for (let i = 1; i < 22; i++) { const x = -a2 + (2 * a2 * i) / 22, hy = ext(x, a2, b2); if (hy > 0.004) own(rodGeo(new V3(x, ry - hy, cz), new V3(x, ry + hy, cz), 0.00045, 4), str); }
  for (let i = 1; i < 26; i++) { const y = -b2 + (2 * b2 * i) / 26, hx = ext(y, b2, a2); if (hx > 0.004) own(rodGeo(new V3(-hx, ry + y, cz + 0.0006), new V3(hx, ry + y, cz + 0.0006), 0.00045, 4), str); } // the strings, mains and crosses
}
/* a milk crate: walls of a diagonal lattice between a solid ribbed top band (a hand hole in each side) and a solid bottom band, a lip round the top,
   ribbed corner posts, a grid floor; all one mesh in the product colour */
function crateGeo(group, W, D, H) {
  const t = 0.009, cw = 0.034, lip = 0.012, bandH = clamp(H * 0.3, 0.06, 0.1), botH = clamp(H * 0.17, 0.035, 0.06), parts = [];
  const add = (g, M) => parts.push(M ? g.applyMatrix4(M) : g);
  const panel = (L, M) => { // one side, built facing +z centred on z = 0 (its thickness t), then placed by M
    const hw = Math.min(0.125, L * 0.36), hh = Math.min(0.042, bandH * 0.5), hy = H - lip - bandH / 2 + 0.004; // the hand hole
    const sh = new THREE.Shape(); sh.moveTo(-L / 2, H - lip - bandH); sh.lineTo(L / 2, H - lip - bandH); sh.lineTo(L / 2, H - lip); sh.lineTo(-L / 2, H - lip); sh.closePath();
    const r = hh * 0.45, ho = new THREE.Path(); ho.moveTo(-hw / 2 + r, hy - hh / 2); ho.lineTo(hw / 2 - r, hy - hh / 2); ho.quadraticCurveTo(hw / 2, hy - hh / 2, hw / 2, hy - hh / 2 + r); ho.lineTo(hw / 2, hy + hh / 2 - r); ho.quadraticCurveTo(hw / 2, hy + hh / 2, hw / 2 - r, hy + hh / 2); ho.lineTo(-hw / 2 + r, hy + hh / 2); ho.quadraticCurveTo(-hw / 2, hy + hh / 2, -hw / 2, hy + hh / 2 - r); ho.lineTo(-hw / 2, hy - hh / 2 + r); ho.quadraticCurveTo(-hw / 2, hy - hh / 2, -hw / 2 + r, hy - hh / 2); sh.holes.push(ho);
    const P = []; P.push(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -t / 2)); // the top band with its hand hole
    P.push(new RoundedBoxGeometry(hw + 0.012, hh + 0.012, 0.004, 2, 0.003).translate(0, hy, t / 2 + 0.001)); // a raised rim round the hole (cut through below)
    P.push(new THREE.BoxGeometry(L, lip, t + 0.008).translate(0, H - lip / 2, 0)); // the lip
    P.push(new THREE.BoxGeometry(L, 0.006, t + 0.006).translate(0, H - lip - bandH + 0.003, 0)); P.push(new THREE.BoxGeometry(L, 0.004, t + 0.004).translate(0, hy + hh / 2 + 0.012, 0)); // the band's ribs
    for (let u = -L / 2 + cw + 0.02; u < L / 2 - cw - 0.01; u += 0.03) if (Math.abs(u) > hw / 2 + 0.015) P.push(new THREE.BoxGeometry(0.004, bandH - 0.004, t + 0.006).translate(u, H - lip - bandH / 2, 0)); // short upright ribs either side of the hole
    P.push(new THREE.BoxGeometry(L, botH, t).translate(0, botH / 2, 0)); P.push(new THREE.BoxGeometry(L, 0.006, t + 0.006).translate(0, botH - 0.003, 0)); P.push(new THREE.BoxGeometry(L, 0.008, t + 0.006).translate(0, 0.004, 0)); // the bottom band, its rib and foot
    const u0 = -L / 2 + cw, u1 = L / 2 - cw, y0 = botH, y1 = H - lip - bandH, sp = 0.05, bw = 0.008; // the lattice: bars both ways at 45°
    const bar = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); if (len < 0.006) return; P.push(new THREE.BoxGeometry(len + bw * 1.2, bw, t * 0.85).rotateZ(Math.atan2(dy, dx)).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)); };
    for (let c = u0 - y1; c <= u1 - y0; c += sp) { const ua = Math.max(u0, y0 + c), ub = Math.min(u1, y1 + c); if (ub > ua) bar([ua, ua - c], [ub, ub - c]); }
    for (let c = u0 + y0 + sp / 2; c <= u1 + y1; c += sp) { const ua = Math.max(u0, c - y1), ub = Math.min(u1, c - y0); if (ub > ua) bar([ua, c - ua], [ub, c - ub]); }
    P.push(new THREE.BoxGeometry(0.01, y1 - y0, t).translate(0, (y0 + y1) / 2, 0)); // a middle post down the lattice
    for (const g of P) add(g, M);
  };
  const T = (ry, x, z) => new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(ry));
  panel(W, T(0, 0, -t / 2)); panel(W, T(Math.PI, 0, -D + t / 2)); panel(D, T(-Math.PI / 2, -W / 2 + t / 2, -D / 2)); panel(D, T(Math.PI / 2, W / 2 - t / 2, -D / 2));
  for (const sx of [-1, 1]) for (const sz of [0, 1]) { const x = sx * (W / 2 - cw / 2 + 0.002), z = sz ? -D + cw / 2 - 0.002 : -cw / 2 + 0.002; // the corner posts, two ribs down each outer face
    add(new RoundedBoxGeometry(cw + 0.004, H, cw + 0.004, 2, 0.005).translate(x, H / 2, z));
    for (const o of [-0.009, 0.009]) { add(new THREE.BoxGeometry(0.005, H - 0.03, 0.004).translate(x + o, H / 2, sz ? -D - 0.002 : 0.002)); add(new THREE.BoxGeometry(0.004, H - 0.03, 0.005).translate(sx * (W / 2 + 0.002), H / 2, z + o)); }
  }
  for (let x = -W / 2 + cw; x <= W / 2 - cw + 1e-6; x += (W - 2 * cw) / Math.max(1, Math.round((W - 2 * cw) / 0.035))) add(new THREE.BoxGeometry(0.007, 0.012, D - 2 * t).translate(x, 0.01, -D / 2)); // the floor grid
  for (let z = -t - 0.03; z > -D + t + 0.01; z -= 0.035) add(new THREE.BoxGeometry(W - 2 * t, 0.012, 0.007).translate(0, 0.01, z));
  meshIn(group)(mergeG(parts), mats.foam);
}
/* a telephone booth: a frame with glass on three sides and a folding door, the payphone on the back wall */
function phoneBoothGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeef2, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.25, depthWrite: false }), post = 0.05, roof = 0.16;
  for (const [x, z] of [[-W / 2, 0], [W / 2, 0], [-W / 2, -D], [W / 2, -D]]) own(new THREE.BoxGeometry(post, H - roof, post).translate(x + (x < 0 ? post / 2 : -post / 2), (H - roof) / 2, z + (z < 0 ? post / 2 : -post / 2)), mats.foam);
  own(new RoundedBoxGeometry(W + 0.03, roof, D + 0.03, 3, 0.02).translate(0, H - roof / 2, cz), mats.foam); own(new THREE.BoxGeometry(W * 0.7, roof * 0.6, 0.004).translate(0, H - roof / 2, 0.017), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.4 })); // the roof and its lit sign
  own(new THREE.BoxGeometry(W, 0.04, D).translate(0, 0.02, cz), mats.trim); // the floor
  for (const [w, d, x, z] of [[0.006, D - post * 2, -W / 2 + post / 2, cz], [0.006, D - post * 2, W / 2 - post / 2, cz], [W - post * 2, 0.006, 0, -D + post / 2]]) { own(new THREE.BoxGeometry(w, H - roof - 0.35, d).translate(x, 0.3 + (H - roof - 0.35) / 2, z), glass); own(new THREE.BoxGeometry(Math.max(w, 0.02), 0.25, Math.max(d, 0.02)).translate(x, 0.165, z), mats.foam); } // the glass walls over a solid kick panel
  const dg = new THREE.Group(); dg.position.set(W / 2 - post, 0, 0); dg.rotation.y = -1.35; group.add(dg); const dd = meshIn(dg); dd(new THREE.BoxGeometry(W - post * 2, H - roof - 0.05, 0.03).translate(-(W - post * 2) / 2, (H - roof) / 2, 0), glass); dd(new THREE.BoxGeometry(0.03, H - roof - 0.05, 0.035).translate(-(W - post * 2) + 0.015, (H - roof) / 2, 0), mats.foam); dd(new THREE.BoxGeometry(0.03, H - roof - 0.05, 0.035).translate(-0.015, (H - roof) / 2, 0), mats.foam); // the door, swung open
  const ph = new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.5, roughness: 0.35 }), pw = 0.22, py = S.ctrl / 1000, pz = -D + post / 2 + 0.013 + 0.065;
  own(new THREE.BoxGeometry(pw + 0.08, 0.62, 0.01).translate(0, py + 0.02, -D + post / 2 + 0.008), mats.foam); // the panel the payphone is screwed to
  own(new RoundedBoxGeometry(pw, 0.42, 0.13, 3, 0.012).translate(0, py + 0.04, pz), ph); // the payphone
  own(new THREE.PlaneGeometry(pw * 0.6, 0.05).translate(0, py + 0.17, pz + 0.066), new THREE.MeshStandardMaterial({ color: 0x8fd18a, emissive: 0x3a7a36, emissiveIntensity: 0.5 })); // its display
  keyGrid(own, new THREE.MeshStandardMaterial({ color: 0x2b2c30, roughness: 0.4 }), 3, 4, 0.022, 0.006, 0.03, 0, 0, (g, x, y) => g.translate(x, py + y - 0.01, pz + 0.067)); // the keypad
  own(new RoundedBoxGeometry(0.008, 0.035, 0.008, 1, 0.002).translate(0.08, py + 0.12, pz + 0.066), new THREE.MeshStandardMaterial({ color: 0x111112 })); // the coin slot
  own(new THREE.CapsuleGeometry(0.018, 0.16, 6, 12).translate(-pw / 2 - 0.02, py + 0.05, pz + 0.02), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 })); // the handset on its hook
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-pw / 2 - 0.02, py - 0.04, pz + 0.02), new V3(-pw / 2 - 0.01, py - 0.18, pz + 0.05), new V3(-pw / 2 + 0.03, py - 0.15, pz + 0.066)]), 20, 0.005, 8), new THREE.MeshStandardMaterial({ color: 0x9ea2a8, metalness: 0.7, roughness: 0.3 })); // its armoured cord
  group.userData.ctrlZ = pz + 0.07;
}
/* an EV charger on its post: a tall body, a screen, the plug in its holster on the side, the cable looped */
function evChargerGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.45 }), sy = S.ctrl / 1000;
  own(new RoundedBoxGeometry(W, H, D, 4, 0.04).translate(0, H / 2, cz), mats.foam);
  own(new RoundedBoxGeometry(W * 0.86, 0.36, 0.01, 3, 0.012).translate(0, sy + 0.02, 0.002), dark); const sw = W * 0.72, sh = 0.18; own(new THREE.PlaneGeometry(sw, sh).translate(0, sy + 0.06, 0.008), userImgMat('screen', sw, sh) || screenLit()); // the screen
  own(new THREE.BoxGeometry(W * 0.5, 0.012, 0.004).translate(0, sy - 0.11, 0.008), new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x3ddc84, emissiveIntensity: 0.7 })); // its status light
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 24).rotateX(Math.PI / 2).translate(0, sy - 0.07, 0.006), dark); // the card reader
  const hx = W / 2 + 0.035, hy = sy - 0.28; own(new RoundedBoxGeometry(0.07, 0.12, 0.09, 2, 0.015).translate(hx, hy, cz + 0.02), dark); own(new RoundedBoxGeometry(0.045, 0.16, 0.06, 2, 0.015).rotateX(0.35).translate(hx, hy + 0.08, cz + 0.035), dark); // the holster, the connector in it
  const ex = W / 2 + 0.012, ey = 0.42, ez = cz - D * 0.2; own(new THREE.CylinderGeometry(0.024, 0.028, 0.02, 20).rotateZ(Math.PI / 2).translate(W / 2 + 0.008, ey, ez), dark); // the cable gland on the side, low down
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(hx, hy - 0.06, cz + 0.02), new V3(hx + 0.035, hy - 0.3, cz + 0.05), new V3(hx + 0.07, 0.2, cz + 0.06), new V3(hx + 0.06, 0.07, cz + 0.0), new V3(ex + 0.05, 0.12, ez - 0.02), new V3(ex + 0.03, 0.3, ez), new V3(ex, ey, ez)]), 80, 0.013, 10), dark); // the cable: down from the connector, a loop near the floor, back up into the gland; kept outside the body all the way
}
/* a fuel dispenser on its island: the price sign on top, the meter, a nozzle hung on each side by its hose */
function fuelPumpGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.45 }), white = new THREE.MeshStandardMaterial({ color: 0xf2f3f4, roughness: 0.4 }), ib = 0.15, ny = S.ctrl / 1000;
  own(new RoundedBoxGeometry(W + 0.3, ib, D + 0.4, 2, 0.03).translate(0, ib / 2, cz), new THREE.MeshStandardMaterial({ color: 0xd6d4ce, roughness: 0.8 })); // the island
  own(new RoundedBoxGeometry(W, H - ib - 0.295, D, 3, 0.02).translate(0, ib + (H - ib - 0.295) / 2, cz), white); // the body, the sign sitting on it
  own(new RoundedBoxGeometry(W + 0.04, 0.3, D * 0.5, 3, 0.02).translate(0, H - 0.15, cz), mats.foam); // the sign on top
  for (let i = 0; i < 3; i++) own(new THREE.PlaneGeometry(W * 0.22, 0.09).translate(-W * 0.3 + i * W * 0.3, H - 0.15, cz + D * 0.25 + 0.001), new THREE.MeshStandardMaterial({ color: 0x111, emissive: [0xff4433, 0x33ff66, 0xffcc33][i], emissiveIntensity: 0.6 })); // the prices
  own(new THREE.PlaneGeometry(W * 0.5, 0.26).translate(0, H - 0.6, 0.001), new THREE.MeshStandardMaterial({ color: 0x0f1a14, emissive: 0x2ea85a, emissiveIntensity: 0.35 })); // the meter
  keyGrid(own, new THREE.MeshStandardMaterial({ color: 0xd9dadc, roughness: 0.5 }), 3, 4, 0.024, 0.006, 0, 0, 0, (g, x, y) => g.translate(x, H - 0.92 + y, 0.004)); // the keypad
  own(new RoundedBoxGeometry(W * 0.9, 0.02, 0.06, 2, 0.008).translate(0, ib + 0.25, 0.02), mats.foam); // the stripe
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.12);
    own(new RoundedBoxGeometry(0.11, 0.16, 0.06, 2, 0.015).translate(x, ny, 0.03), dark); // the holster
    own(new RoundedBoxGeometry(0.035, 0.13, 0.05, 2, 0.01).rotateX(0.25).translate(x, ny + 0.02, 0.075), dark); own(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 10).rotateX(Math.PI / 2 - 0.5).translate(x, ny + 0.1, 0.1), steel); // the nozzle's grip and spout
    own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(x, ny - 0.07, 0.07), new V3(x + sx * 0.05, ny - 0.5, 0.18), new V3(x + sx * 0.12, ib + 0.12, 0.12), new V3(x + sx * 0.15, H - 0.45, 0.02)]), 50, 0.012, 8), dark); } // the hose, up to the top
}
/* a lectern: a tapered stand, its top sloping down toward the speaker with a lip for the papers; a gooseneck mic on it as an option */
function podiumGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.55 }), dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 }), slope = 0.18, hf = H - Math.tan(slope) * D;
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, hf - 0.04); s.lineTo(-D, H - 0.04); s.lineTo(-D, 0); s.closePath();
  own(new THREE.ExtrudeGeometry(s, { depth: W * 0.92, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(W * 0.46, 0, 0), mats.foam); // the body
  own(new THREE.BoxGeometry(W, 0.03, D / Math.cos(slope) + 0.02).rotateX(slope).translate(0, (hf + H) / 2 - 0.025, cz), wood); // the slanted top: low at the front, rising to the back, lying on the body
  own(new THREE.BoxGeometry(W * 0.9, 0.03, 0.02).translate(0, hf - 0.005, 0.012), wood); // the lip that stops the papers
  own(new THREE.BoxGeometry(W + 0.04, 0.05, D + 0.04).translate(0, 0.025, cz), dark); // the plinth
  const lg = new THREE.PlaneGeometry(W * 0.5, W * 0.3), li = userImgMat('screen', W * 0.5, W * 0.3); if (li) own(lg.rotateY(Math.PI).translate(0, H * 0.62, -D - 0.001), li); // a logo on the front, if one is set
  if (dv('pmic') !== 'off') { const b = new V3(W * 0.3, H - 0.02, -D + 0.08), tip = new V3(W * 0.12, H + 0.38, -0.02); own(new THREE.CylinderGeometry(0.03, 0.035, 0.03, 20).translate(b.x, b.y + 0.015, b.z), dark); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([b.clone().add(new V3(0, 0.03, 0)), b.clone().add(new V3(0, 0.25, 0.02)), new V3(W * 0.2, H + 0.4, -D * 0.4), tip]), 40, 0.005, 8), dark); own(new THREE.CylinderGeometry(0.011, 0.008, 0.06, 16).rotateX(Math.PI / 2 - 0.4).translate(tip.x, tip.y - 0.01, tip.z + 0.02), dark); } // the gooseneck mic, its head toward the speaker
}
/* sports: a ping-pong table, a tennis court, a basketball hoop, a football goal (looked at, at full size) */
function pingpongGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, white = new THREE.MeshBasicMaterial({ color: 0xffffff }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 });
  own(new THREE.BoxGeometry(W, 0.025, D).translate(0, H - 0.0125, cz), mats.foam);
  for (const [w, d, x, z] of [[W, 0.02, 0, -0.01], [W, 0.02, 0, -D + 0.01], [0.02, D, -W / 2 + 0.01, cz], [0.02, D, W / 2 - 0.01, cz], [0.003, D, 0, cz]]) own(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, H + 0.0012, z), Object.assign(white, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); // the lines (offset so they never flicker into the top)
  own(new THREE.BoxGeometry(W + 0.3, 0.1525, 0.004).translate(0, H + 0.076, cz), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, transparent: true, opacity: 0.6 })); own(new THREE.BoxGeometry(W + 0.3, 0.012, 0.006).translate(0, H + 0.15, cz), white); // the net
  for (const sx of [-1, 1]) for (const z of [-0.35, -D + 0.35]) own(new THREE.BoxGeometry(0.04, H - 0.024, 0.04).translate(sx * (W / 2 - 0.25), (H - 0.024) / 2, z), dark); // the legs, up to the top's underside
}
function tennisGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, white = new THREE.MeshBasicMaterial({ color: 0xffffff }), run = 3;
  own(new THREE.BoxGeometry(W + 2 * run, 0.01, D + 2 * run * 1.5).translate(0, 0.005, cz), new THREE.MeshStandardMaterial({ color: 0x3f7d55, roughness: 0.9 })); // the run-off round it
  const courtM = mats.foam.clone(); courtM.color = mats.foam.color; courtM.polygonOffset = true; courtM.polygonOffsetFactor = -2; courtM.polygonOffsetUnits = -2; white.polygonOffset = true; white.polygonOffsetFactor = -4; white.polygonOffsetUnits = -4; // seen from far off, the court and its lines stay on top of the run-off (no flicker between them)
  own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, 0.016, cz), courtM); // the court
  const L = (w, d, x, z) => own(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.022, z), white), s = W * (8.23 / 10.97) / 2, sl = 6.4;
  L(W, 0.05, 0, 0); L(W, 0.05, 0, -D); L(0.05, D, -W / 2, cz); L(0.05, D, W / 2, cz); L(0.05, D, -s, cz); L(0.05, D, s, cz); L(2 * s, 0.05, 0, cz - sl); L(2 * s, 0.05, 0, cz + sl); L(0.05, 2 * sl, 0, cz); L(0.05, 0.1, 0, -0.05); L(0.05, 0.1, 0, -D + 0.05); // the lines
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.04, 0.04, H, 12).translate(sx * (W / 2 + 0.914), H / 2, cz), new THREE.MeshStandardMaterial({ color: 0x2a5a3a })); // the posts
  const net = new THREE.PlaneGeometry(W + 1.83, 0.95), p = net.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 1 + (p.getY(i) > 0 ? (Math.abs(p.getX(i)) / ((W + 1.83) / 2)) * (H - 0.914) : 0));
  own(net.translate(0, 0.914 / 2 + 0.03, cz), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, transparent: true, opacity: 0.5, side: THREE.DoubleSide })); own(new THREE.BoxGeometry(W + 1.83, 0.05, 0.01).translate(0, 0.914, cz), white); // the net, sagging to 91.4 cm in the middle; its tape
}
function hoopGeo(group, W, D, H) {
  const own = meshIn(group), white = new THREE.MeshStandardMaterial({ color: 0xcfdbe3, transparent: true, opacity: 0.7, roughness: 0.15 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }), rim = 3.05 * (H / 3.95), rr = 0.2286, bz = -2 * rr - 0.15, pz = -D + 0.45;
  own(new RoundedBoxGeometry(1.0, 0.45, 0.9, 3, 0.05).translate(0, 0.225, -D + 0.45), mats.foam); // the base
  own(new THREE.BoxGeometry(0.12, rim + 0.1, 0.12).translate(0, (rim + 0.1) / 2 + 0.3, pz), dark); own(new THREE.BoxGeometry(0.22, 0.016, 0.22).translate(0, 0.458, pz), dark); // the pole, through a bolted foot plate on the base
  own(rodGeo(new V3(0, rim + 0.3, pz), new V3(0, rim + 0.1, bz - 0.029), 0.04), dark); own(rodGeo(new V3(0, rim - 0.2, pz), new V3(0, rim + 0.05, bz - 0.029), 0.035), dark); own(new THREE.BoxGeometry(0.3, 0.34, 0.02).translate(0, rim + 0.1, bz - 0.02), dark); // the arm out to the board, bolted to a plate on its back
  const bh = H - rim + 0.15, by = (H + rim - 0.15) / 2, edge = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 });
  own(new THREE.BoxGeometry(W - 0.06, bh - 0.06, 0.02).translate(0, by, bz), white); // the board, clear acrylic tinted so it reads on a white page
  for (const sy of [-1, 1]) own(new THREE.BoxGeometry(W, 0.03, 0.035).translate(0, by + sy * (bh / 2 - 0.015), bz), edge); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.03, bh, 0.035).translate(sx * (W / 2 - 0.015), by, bz), edge); // its frame
  for (const [w, h, y] of [[0.59, 0.05, rim + 0.025], [0.59, 0.05, rim + 0.45 - 0.025]]) own(new THREE.BoxGeometry(w, h, 0.005).translate(0, y, bz + 0.018), new THREE.MeshBasicMaterial({ color: 0xd8262e })); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.05, 0.45, 0.005).translate(sx * 0.27, rim + 0.225, bz + 0.018), new THREE.MeshBasicMaterial({ color: 0xd8262e })); // the square over the rim
  const rimM = new THREE.MeshStandardMaterial({ color: 0xe0561a, roughness: 0.4, metalness: 0.4 }), rc = bz + 0.15 + rr, f0 = bz + 0.01; // the rim's centre; the board's face
  own(new THREE.TorusGeometry(rr, 0.01, 10, 48).rotateX(Math.PI / 2).translate(0, rim, rc), rimM); // the rim
  own(new THREE.BoxGeometry(0.26, 0.14, 0.012).translate(0, rim - 0.06, f0 + 0.006), rimM); // the bracket's plate, bolted to the board
  for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.012, 0.012, rc - rr - f0 + 0.01).translate(sx * 0.07, rim - 0.004, (f0 + rc - rr) / 2), rimM); own(rodGeo(new V3(sx * 0.07, rim - 0.12, f0 + 0.01), new V3(sx * 0.05, rim - 0.005, rc - rr + 0.005), 0.007), rimM); } // the arms out to the rim and the braces under them
  own(new THREE.BoxGeometry(0.13, 0.008, rc - rr - f0).translate(0, rim - 0.006, (f0 + rc - rr) / 2), rimM); // the flange under the rim's back
  const net = new THREE.MeshStandardMaterial({ color: 0x8f959c, roughness: 0.9 }), nS = 12, nH = 0.42, top = (i) => new V3(Math.cos((i / nS) * Math.PI * 2) * rr, rim - 0.01, rc + Math.sin((i / nS) * Math.PI * 2) * rr);
  const at = (i, t) => { const a = (i / nS) * Math.PI * 2, r = rr * (1 - 0.4 * t); return new V3(Math.cos(a) * r, rim - 0.01 - nH * t, rc + Math.sin(a) * r); };
  for (let i = 0; i < nS; i++) for (const d of [1, -1]) { const pts = []; for (let k = 0; k <= 4; k++) pts.push(at(i + d * k * 0.5, k / 4)); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0035, 5), net); } // the net: cords crossing in diamonds, narrowing down
  own(new THREE.TorusGeometry(rr * 0.6, 0.004, 6, 32).rotateX(Math.PI / 2).translate(0, rim - 0.01 - nH, rc), net); // its bottom edge
}
function goalGeo(group, W, D, H) { // posts and crossbar (12 cm round) in the product's colour; the net on a box frame: a short flat roof, then sloping to the ground at the back
  const own = meshIn(group), r = 0.06, xs = W / 2 - r, dR = Math.min(0.9, D * 0.45), gy = 0.015, top = H - r;
  const stan = Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.5 }), { color: mats.foam.color }), netM = new THREE.LineBasicMaterial({ color: 0xa9aeb3, transparent: true, opacity: 0.85 });
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(r, r, H, 24).translate(sx * xs, H / 2, -r), mats.foam); // the posts
  own(new THREE.CylinderGeometry(r, r, W, 24).rotateZ(Math.PI / 2).translate(0, top, -r), mats.foam); // the crossbar
  for (const sx of [-1, 1]) own(new THREE.SphereGeometry(r, 20, 12).translate(sx * xs, top, -r), mats.foam); // the corners, rounded where post meets bar
  const yAt = (z) => (z >= -dR ? top : top + ((top - gy) * (z + dR)) / (D - dR)); // the net's top along the depth (z from -r to -D)
  for (const sx of [-1, 1]) { const x = sx * xs; // a net support each side: out along the roof, then down to the ground; a ground bar back to the post
    own(tubeAlong([new V3(x, top, -r), new V3(x, top, -dR + 0.1), new V3(x, top - 0.05, -dR - 0.02), new V3(x, gy, -D)], 0.022, 30), stan);
    own(rodGeo(new V3(x, gy, -r), new V3(x, gy, -D), 0.02), stan); }
  own(rodGeo(new V3(-xs, gy, -D), new V3(xs, gy, -D), 0.02), stan); own(rodGeo(new V3(-xs, top, -dR), new V3(xs, top, -dR), 0.012), stan); // the ground bar at the back; the roof's back rail
  const pts = [], cell = 0.12, L = (a, b) => pts.push(a, b);
  for (let x = -xs; x <= xs + 1e-6; x += cell) { L(new V3(x, top, -r), new V3(x, top, -dR)); L(new V3(x, top, -dR), new V3(x, gy, -D)); } // the roof and back panels, strings front to back
  for (let z = -r; z >= -dR; z -= cell) L(new V3(-xs, top, z), new V3(xs, top, z));
  const slope = Math.hypot(top - gy, D - dR); for (let t = cell; t < slope; t += cell) { const k = t / slope, y = top + (gy - top) * k, z = -dR + (-D + dR) * k; L(new V3(-xs, y, z), new V3(xs, y, z)); } // across, down the slope
  for (const sx of [-1, 1]) { const x = sx * xs; // the side panels: upright strings and level ones, cut along the net's top
    for (let z = -r - cell; z > -D; z -= cell) L(new V3(x, gy, z), new V3(x, yAt(z), z));
    for (let y = gy + cell; y < top; y += cell) { const zEnd = -dR - ((top - y) / (top - gy)) * (D - dR); L(new V3(x, y, -r), new V3(x, y, zEnd)); } }
  const ng = new THREE.BufferGeometry().setFromPoints(pts), nl = new THREE.LineSegments(ng, netM); nl.userData.own = true; group.add(nl); // the net
  own(new THREE.PlaneGeometry(W, 0.12).rotateX(-Math.PI / 2).translate(0, 0.002, -r), new THREE.MeshBasicMaterial({ color: 0xe6e8e9 })); // the goal line between the posts
}
/* a pair of skis, stood on: each under a foot (the person's own stance), the shovel curving up at the front, a slight tail kick, the sidecut narrow
   under the boot; a binding plate, toe and heel pieces round the sole (D the skis' length, H the top of the plate) */
function skiGeo(group, W, D, H) {
  const own = meshIn(group), A = S.A, k = S.scale || 1, gx = A ? A.hipX * 1.06 / k : W / 2 - 0.055, cz = -D / 2, t = 0.014, dark = new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.5 }), al = new THREE.MeshStandardMaterial({ color: 0xc3c7cc, roughness: 0.3, metalness: 0.5 });
  const wAt = (u) => { const a = Math.abs(u); return 0.075 + (u > 0 ? 0.045 : 0.03) * Math.pow(Math.min(1, a / 0.82), 2); }; // u: -1 tail .. 1 tip; the half widths from the sidecut
  for (const sx of [-1, 1]) { const x = sx * gx, N = 60, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = -1 + (2 * i) / N, z = cz + (u * D) / 2, rise = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2) * 0.06 : u < -0.9 ? Math.pow((-0.9 - u) / 0.1, 2) * 0.02 : 0, hw = (u > 0.93 ? wAt(0.93) * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.93) / 0.07, 2))) + 0.004 : wAt(u)) / 2;
      for (const [dx, dy] of [[-hw, 0], [hw, 0], [hw, t], [-hw, t]]) pos.push(x + dx, rise + dy, z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + ((j + 1) % 4), c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
    idx.push(0, 1, 2, 0, 2, 3); const e = N * 4; idx.push(e, e + 2, e + 1, e, e + 3, e + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); own(g, mats.foam); // the ski
    own(new RoundedBoxGeometry(0.07, H - t, 0.36, 2, 0.008).translate(x, t + (H - t) / 2, cz + 0.03), dark); // the binding plate under the sole
    own(new RoundedBoxGeometry(0.075, H + 0.045 - t, 0.06, 2, 0.012).translate(x, t + (H + 0.045 - t) / 2, cz + 0.03 + 0.18 + 0.025), al); own(new RoundedBoxGeometry(0.075, H + 0.055 - t, 0.08, 2, 0.012).translate(x, t + (H + 0.055 - t) / 2, cz + 0.03 - 0.18 - 0.035), al); // toe and heel pieces, standing on the ski past the plate's ends
    own(new THREE.BoxGeometry(0.004, 0.035, 0.05).translate(x + 0.042, t + 0.01, cz - 0.17), dark); own(new THREE.BoxGeometry(0.004, 0.035, 0.05).translate(x - 0.042, t + 0.01, cz - 0.17), dark); } // the brakes
}
/* a skateboard: a deck with kicked-up ends, the trucks, four wheels (W its length, across the person's feet) */
function skateGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, dy = H - 0.012, kick = 0.17, sh = new THREE.Shape(), hw = D / 2;
  const nS = Math.max(4, Math.round((W - 2 * hw) / 0.01)); sh.moveTo(-W / 2 + hw, -hw); for (let i = 1; i <= nS; i++) sh.lineTo(-W / 2 + hw + ((W - 2 * hw) * i) / nS, -hw); sh.absarc(W / 2 - hw, 0, hw, -Math.PI / 2, Math.PI / 2, false); for (let i = 1; i <= nS; i++) sh.lineTo(W / 2 - hw - ((W - 2 * hw) * i) / nS, hw); /* points along the straight edges, so the kicktails bend only at the ends and the middle stays flat */ sh.absarc(-W / 2 + hw, 0, hw, Math.PI / 2, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 20 }).rotateX(Math.PI / 2).translate(0, dy + 0.012, cz), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), e = x - (W / 2 - kick); if (e > 0) p.setY(i, p.getY(i) + e * e * 2.2); } g.computeVertexNormals(); // the kicktails
  own(g, mats.foam); own(new THREE.PlaneGeometry(W - 2 * kick, D - 0.01).rotateX(-Math.PI / 2).translate(0, dy + 0.0125, cz), new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 1 })); // the grip tape
  const wr = 0.027, tx = W / 2 - kick - 0.03;
  for (const sx of [-1, 1]) { own(new THREE.BoxGeometry(0.05, dy - wr + 0.001, 0.03).translate(sx * tx, (dy + wr + 0.001) / 2, cz), steel); own(new THREE.CylinderGeometry(0.008, 0.008, D + 0.01, 10).rotateX(Math.PI / 2).translate(sx * tx, wr, cz), steel); for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(wr, wr, 0.032, 20).rotateX(Math.PI / 2).translate(sx * tx, wr, cz + sz * (D / 2 + 0.01)), new THREE.MeshStandardMaterial({ color: 0xf1ecd8, roughness: 0.6 })); } // the trucks and wheels
}
/* a serving robot: a low round-cornered base, two slim pillars at the back, trays in tiers, a screen face on top */
function serveBotGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, white = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.4 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.5 }), s = H / 1.3;
  own(new RoundedBoxGeometry(W, 0.24 * s, D, 6, Math.min(W, D) * 0.3).translate(0, 0.12 * s, cz), white); own(new RoundedBoxGeometry(W + 0.006, 0.04 * s, D + 0.006, 6, Math.min(W, D) * 0.3).translate(0, 0.03 * s, cz), dark); // the base and its bumper
  for (const sx of [-1, 1]) own(new RoundedBoxGeometry(0.05, H - 0.26 * s, 0.05, 3, 0.02).translate(sx * W * 0.3, 0.12 * s + (H - 0.26 * s) / 2, -D + 0.07), white); // the pillars, down into the rounded base
  const ty = [0.48, 0.74, 1.0].map((y) => y * s), tw = W * 0.86, td = D * 0.8;
  for (const y of ty) { own(new RoundedBoxGeometry(tw, 0.025, td, 4, 0.03).translate(0, y, cz + 0.02), mats.foam); own(new THREE.CylinderGeometry(0.11, 0.09, 0.03, 32).translate(0, y + 0.028, cz + 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); } // the trays, each with a plate
  own(new RoundedBoxGeometry(W * 0.75, 0.2 * s, 0.12, 4, 0.04).translate(0, H - 0.1 * s, -D + 0.1), white); // the head
  const sw = W * 0.6, sh = 0.13 * s; own(new THREE.PlaneGeometry(sw, sh).translate(0, H - 0.1 * s, -D + 0.161), userImgMat('screen', sw, sh) || screenLit()); // its screen
  group.userData.ctrlZ = -0.05;
}
/* a built-in dishwasher under a worktop: a door panel with a handle and a control strip along its top edge; Play drops the door open on its foot hinge */
const DW_DOOR = { a: null };
function dishwasherGeo(group, W, D, H) {
  const ct = S.preset === 'dishwasherT' || H < 0.6, own = meshIn(group), inox = new THREE.MeshStandardMaterial({ color: 0xd3d6da, metalness: 0.3, roughness: 0.35 }), bi = !ct && typeof kitSlot === 'function' && kitSlot() === 'built', top = ct ? 0.02 : bi ? 0.004 : 0.04, kick = ct ? 0.022 : 0.1, dh = H - top - kick - 0.005;
  if (ct) { const sh = 0.015, dark = new THREE.MeshStandardMaterial({ color: 0x2b2c2e, roughness: 0.8 }); // a countertop one: its own cabinet round the tub, on four little feet
    own(new RoundedBoxGeometry(W, top + 0.004, D - 0.008, 2, 0.006).translate(0, H - (top + 0.004) / 2, -D / 2 - 0.004), mats.foam); for (const sx of [-1, 1]) own(new RoundedBoxGeometry(sh, H - kick, D - 0.02, 2, 0.004).translate(sx * (W / 2 - sh / 2), kick + (H - kick) / 2, -D / 2 - 0.01), mats.foam);
    own(new THREE.BoxGeometry(W, H - kick, sh).translate(0, kick + (H - kick) / 2, -D + sh / 2), mats.foam); own(new THREE.BoxGeometry(W - 2 * sh, 0.012, D - 0.03).translate(0, kick + 0.006, -D / 2 - 0.015), mats.foam);
    for (const sx of [-1, 1]) for (const z of [-0.05, -D + 0.05]) own(new THREE.CylinderGeometry(0.012, 0.014, kick, 16).translate(sx * (W / 2 - 0.05), kick / 2, z), dark); }
  else if (bi) own(new THREE.BoxGeometry(W - 0.01, top, D - 0.02).translate(0, H - top / 2, -D / 2), new THREE.MeshStandardMaterial({ color: 0x2b2c2e, roughness: 0.8 })); // in a kitchen: its own top only, under the kitchen's worktop
  else { own(new THREE.BoxGeometry(W + 0.04, top, D + 0.02).translate(0, H - top / 2, -D / 2 + 0.01), TOP_MAT.ceramic); // the worktop over it
    own(new THREE.BoxGeometry(W, kick - 0.004, 0.02).translate(0, (kick - 0.004) / 2, -0.06), new THREE.MeshStandardMaterial({ color: 0x2b2c2e, roughness: 0.8 })); } // the plinth
  const tz = -0.04, inner = (w, h, d, x, y, z) => own(new THREE.BoxGeometry(w, h, d).translate(x, y, z), inox);
  inner(W - 0.02, 0.01, D - 0.06, 0, kick, tz - (D - 0.06) / 2); inner(W - 0.02, 0.01, D - 0.06, 0, kick + dh, tz - (D - 0.06) / 2); inner(W - 0.02, dh, 0.01, 0, kick + dh / 2, -D + 0.02); for (const sx of [-1, 1]) inner(0.01, dh, D - 0.06, sx * (W / 2 - 0.015), kick + dh / 2, tz - (D - 0.06) / 2); // the tub
  const rack = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.5, roughness: 0.4 });
  for (const ry of [kick + 0.06, kick + dh * 0.55]) { const rw = W - 0.08, rd = D - 0.14, rz = tz - 0.02 - rd / 2; for (const [a, b] of [[new V3(-rw / 2, ry, rz - rd / 2), new V3(rw / 2, ry, rz - rd / 2)], [new V3(-rw / 2, ry, rz + rd / 2), new V3(rw / 2, ry, rz + rd / 2)], [new V3(-rw / 2, ry, rz - rd / 2), new V3(-rw / 2, ry, rz + rd / 2)], [new V3(rw / 2, ry, rz - rd / 2), new V3(rw / 2, ry, rz + rd / 2)], [new V3(-rw / 2, ry + 0.08, rz + rd / 2), new V3(rw / 2, ry + 0.08, rz + rd / 2)]]) own(rodGeo(a, b, 0.003), rack); for (const [a, b] of [[new V3(-rw / 2, ry + 0.08, rz - rd / 2), new V3(rw / 2, ry + 0.08, rz - rd / 2)], ...[-1, 1].flatMap((sx) => [[new V3(sx * rw / 2, ry + 0.08, rz - rd / 2), new V3(sx * rw / 2, ry + 0.08, rz + rd / 2)], ...[-1, 1].map((sz) => [new V3(sx * rw / 2, ry, rz + sz * rd / 2), new V3(sx * rw / 2, ry + 0.08, rz + sz * rd / 2)])])]) own(rodGeo(a, b, 0.003), rack); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.022, 0.008, rd).translate(sx * (W / 2 - 0.03), ry, rz), inox); for (let i = 1; i < 9; i++) own(rodGeo(new V3(-rw / 2 + rw * i / 9, ry, rz - rd / 2), new V3(-rw / 2 + rw * i / 9, ry, rz + rd / 2), 0.002), rack); } // the racks: a wire basket each (a rim on four corner posts), on a runner along either side of the tub
  const door = new THREE.Group(); door.position.set(0, kick, 0); door.rotation.x = deg(88) * (DW_DOOR.a ?? 0); group.add(door); group.userData.dwDoor = door; const od = meshIn(door);
  od(new RoundedBoxGeometry(W - 0.004, dh, 0.02, 2, 0.003).translate(0, dh / 2, -0.01), mats.foam); // the door panel, in the kitchen's colour
  od(new THREE.BoxGeometry(W - 0.004, 0.003, 0.018).translate(0, dh + 0.0015, -0.01), new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5 })); // the control strip on its top edge
  od(new RoundedBoxGeometry(W * 0.5, 0.025, 0.02, 3, 0.008).translate(0, dh - 0.06, 0.012), inox); // the handle
  od(new THREE.BoxGeometry(W - 0.06, dh - 0.06, 0.004).translate(0, dh / 2, -0.022), inox); // its inner face
  if (ct) { od(new RoundedBoxGeometry(W * 0.62, dh * 0.5, 0.004, 2, 0.01).translate(0, dh * 0.42, 0.0005), new THREE.MeshStandardMaterial({ color: 0x1c2126, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.82 })); } // a smoked window to watch the wash through
  group.userData.ctrlZ = 0.022; if (!ct) group.userData.ctrlPt = new V3(W / 2 - 0.07, kick + dh - 0.02, 0.022); // a built-in's start key at the right end of the door's top, by the person stood beside it
  if (ct) { const ry = H - (top + 0.004) / 2; for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.0042, 0.0042, 0.003, 16).rotateX(Math.PI / 2).translate(W / 2 - 0.028 - i * 0.02, ry, 0.0015 - 0.01), inox); // the buttons on the cabinet's top rail, clear of the door
    group.userData.ctrlPt = new V3(W / 2 - 0.028, ry, 0.004 - 0.01); }
}
/* a power strip lying flat: four round sockets with their earth clips, a lit main switch at the end, the cord out of it */
function powerStripGeo(group, W, D, H) {
  const own = meshIn(group), up = S.style === 'front', cz = -D / 2, body = mats.foam, face = new THREE.MeshStandardMaterial({ color: 0xe4e4e2, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.6 });
  own(new RoundedBoxGeometry(W, H, D, 4, Math.min(H, D) * 0.3).translate(0, H / 2, cz), body);
  const fw = up ? H : D, sw = Math.min(0.05, W * 0.16), n = 4, pitch = (W - sw - 0.03) / n, sr = Math.min(fw * 0.38, pitch * 0.42);
  const onFace = (g, x, out) => (up ? g.rotateX(Math.PI / 2).translate(x, H / 2, out) : g.translate(x, H - 0.0015 + out, cz)); // on the top, or on the front
  let best = null;
  for (let i = 0; i < n; i++) { const x = -W / 2 + 0.015 + pitch * (i + 0.5); own(onFace(new THREE.CylinderGeometry(sr, sr, 0.004, 40), x, up ? -0.0015 : 0), face); for (const sx of [-1, 1]) own(onFace(new THREE.CylinderGeometry(sr * 0.13, sr * 0.13, 0.005, 12), x + sx * sr * 0.5, up ? -0.0005 : 0.0005), dark); if (!best || Math.abs(x) < Math.abs(best)) best = x; }
  const sx = W / 2 - 0.012 - sw / 2, lit = new THREE.MeshStandardMaterial({ color: 0xd8432e, emissive: 0xd8432e, emissiveIntensity: 0.4, roughness: 0.4 }); own(up ? new RoundedBoxGeometry(sw * 0.7, H * 0.55, 0.008, 2, 0.003).rotateX(0.12).translate(sx, H / 2, 0.002) : new RoundedBoxGeometry(sw * 0.7, 0.008, D * 0.55, 2, 0.003).rotateZ(0.12).translate(sx, H + 0.002, cz), lit); // the lit switch
  const c = new THREE.CatmullRomCurve3([new V3(W / 2, H * 0.5, cz), new V3(W / 2 + 0.06, H * 0.3, cz), new V3(W / 2 + 0.14, 0.004, cz - 0.04), new V3(W / 2 + 0.3, 0.004, cz - 0.02)]); own(new THREE.TubeGeometry(c, 30, 0.004, 10), body); // the cord
  group.userData.switchPt = up ? new V3(sx, H / 2, 0.007) : new V3(sx, H + 0.007, cz); group.userData.ctrlPt = group.userData.switchPt.clone(); group.userData.ctrlTilt = up ? 0 : Math.PI / 2; // the control: the lit rocker switch, pressed on Play (its ring round it)
}
/* a wall light switch: a plate with two rockers */
/* a light switch: a plate and 1–4 rockers; wide (tall strips side by side, a locator light each) or square (a flat square plate, flat rockers split by a fine gap, 4 as 2×2);
   one rocker (the one the hand goes to) is a pivot that flips when pressed */
function lightSwitchGeo(group, W, D, H) {
  const own = meshIn(group), sq = dv('swform') === 'square', n = +(dv('gang') ?? 2), plate = new THREE.MeshStandardMaterial({ color: mats.foam.color, roughness: sq ? 0.55 : 0.4 }), rk = mats.trim; // the plate in the product colour (orange unless another is picked), the rockers a lighter tone
  const pd = sq ? D * 0.45 : D * 0.6;
  own(new RoundedBoxGeometry(W, H, pd, 3, sq ? 0.0015 : 0.004).translate(0, H / 2, -D + pd / 2), plate); // the plate on the wall
  const fr = sq ? 0.012 : Math.min(W, H) * 0.09, iw = W - 2 * fr, ih = H - 2 * fr, gap = sq ? 0.0012 : 0.003; // the window the rockers sit in
  const cols = sq && n === 4 ? 2 : n, rows = sq && n === 4 ? 2 : 1, rw = (iw - gap * (cols - 1)) / cols, rh = sq ? (ih - gap * (rows - 1)) / rows : ih * 0.86, z0 = -D + pd; // each rocker
  if (sq) own(new THREE.BoxGeometry(iw + 0.001, ih + 0.001, 0.0008).translate(0, H / 2, z0 + 0.0004), new THREE.MeshStandardMaterial({ color: 0x8c8a84, roughness: 0.8 })); // the dark gap round and between them
  const tilt = sq ? 0.025 : 0.06, rd = sq ? 0.0045 : D * 0.55, led = new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xffb347, emissiveIntensity: 0.6 });
  const pick = clamp(Math.round(+(dv('swAct') ?? n)) || n, 1, n) - 1, act = pick % cols, actRow = Math.floor(pick / cols); // the one the hand presses, as picked (reading order: left to right, top to bottom); by default the right one (the lower right of four)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -iw / 2 + rw / 2 + c * (rw + gap), y = H / 2 + (rows > 1 ? (r === 0 ? 1 : -1) * (rh + gap) / 2 : 0), on = (c + r) % 2 === 0;
    const g = new THREE.Group(); g.position.set(x, y, z0); group.add(g); const m = meshIn(g);
    m(new RoundedBoxGeometry(rw, rh, rd, 3, sq ? 0.0008 : 0.003).translate(0, 0, rd / 2 - 0.0015), rk); // the rocker, its pivot across its middle
    if (!sq) m(new THREE.BoxGeometry(Math.min(rw * 0.3, 0.008), 0.0025, 0.001).translate(0, rh * 0.36, rd - 0.0012), led); // its locator light
    else m(new THREE.BoxGeometry(Math.min(rw * 0.22, 0.008), 0.0007, 0.0004).translate(0, rh * 0.32, rd - 0.0013), new THREE.MeshStandardMaterial({ color: 0xb9b7b0, roughness: 0.6 })); // a fine line marking its top
    const a = on ? tilt : -tilt; g.rotation.x = a;
    if (c === act && r === actRow) { group.userData.rocker = { g, a }; group.userData.ctrlPt = new V3(x, y + rh * 0.25 * Math.sign(-a || 1), z0 + rd); }
  }
  group.userData.ctrlZ = D * 0.05;
}
/* public things with buttons at a set height (product frame: the front at z 0, the floor or wall mount at y 0) */
const pubMats = () => ({ steel: new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.35, metalness: 0.75 }), black: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.45 }), key: new THREE.MeshStandardMaterial({ color: 0xe9eaec, roughness: 0.4, metalness: 0.3 }), lit: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe7c2, emissiveIntensity: 0.6, roughness: 0.4 }) });
const keyGrid = (own, m, cols, rows, kw, gap, x0, y0, z, along = null) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = x0 + (c - (cols - 1) / 2) * (kw + gap), y = -(r - (rows - 1) / 2) * (kw + gap); const g = new RoundedBoxGeometry(kw, kw, 0.006, 2, 0.0015); if (along) along(g, x, y); else g.translate(x, y0 + y, z); own(g, m); } };
/* an ATM: a cabinet; a shelf sticking out at 90 cm with the keypad on its sloping top; the screen set back above it, tilted back; the card slot and the cash slot beside and below the screen */
function atmGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), M = mats.foam, s = H / 1.45, sh = 0.9 * s, back = 0.24 * s, sd = D - back;
  own(new RoundedBoxGeometry(W, sh, D, 3, 0.012).translate(0, sh / 2, -D / 2), M); // the lower cabinet, the shelf at its top
  own(new RoundedBoxGeometry(W, H - sh, sd, 3, 0.012).translate(0, sh + (H - sh) / 2, -back - sd / 2), M); // the upper part, set back
  own(new RoundedBoxGeometry(W * 0.92, 0.012, back * 0.96, 2, 0.004).translate(0, sh + 0.006, -back / 2), m.black); // the shelf's dark top
  keyGrid(own, m.key, 3, 4, 0.02 * s, 0.006 * s, -W * 0.12, 0, 0, (g, x, y) => g.rotateX(-Math.PI / 2 + 0.2).translate(x, sh + 0.016, -back * 0.5 + y)); // the keypad on the shelf
  for (let i = 0; i < 4; i++) own(new RoundedBoxGeometry(0.036 * s, 0.02 * s, 0.006, 2, 0.0015).rotateX(-Math.PI / 2 + 0.2).translate(W * 0.17, sh + 0.016, -back * 0.5 + (i - 1.5) * 0.026 * s), i === 0 ? new THREE.MeshStandardMaterial({ color: 0x2f9b57, roughness: 0.5 }) : i === 1 ? new THREE.MeshStandardMaterial({ color: 0xd8b62a, roughness: 0.5 }) : i === 2 ? new THREE.MeshStandardMaterial({ color: 0xc8402e, roughness: 0.5 }) : m.key); // confirm, correct, cancel
  const sy = sh + 0.27 * s, sw = W * 0.62, shh = 0.26 * s, g = new THREE.Group(); g.position.set(-W * 0.06, sy, -back); g.rotation.x = -0.18; group.add(g); const so = meshIn(g);
  so(new RoundedBoxGeometry(sw + 0.03, shh + 0.03, 0.02, 2, 0.006).translate(0, 0, -0.008), m.black); so(new THREE.PlaneGeometry(sw, shh).translate(0, 0, 0.0025), userImgMat('screen', sw, shh) || screenLit()); // the screen
  own(new RoundedBoxGeometry(0.07 * s, 0.035 * s, 0.01, 2, 0.003).translate(W * 0.36, sy + 0.04 * s, -back + 0.004), m.black); own(new THREE.BoxGeometry(0.05 * s, 0.003, 0.012).translate(W * 0.36, sy + 0.04 * s, -back + 0.006), m.lit); // the card slot, lit
  own(new RoundedBoxGeometry(0.2 * s, 0.03 * s, 0.012, 2, 0.004).translate(-W * 0.06, sh + 0.08 * s, -back + 0.004), m.black); // the cash slot under the screen
  own(new RoundedBoxGeometry(0.1 * s, 0.012 * s, 0.01, 2, 0.003).translate(W * 0.36, sy - 0.07 * s, -back + 0.004), m.black); // the receipt slot
  own(new RoundedBoxGeometry(W + 0.02, 0.05 * s, sd + 0.02, 2, 0.008).translate(0, H - 0.025 * s, -back - sd / 2), M); // the hood over the screen
  group.userData.ctrlZ = -back * 0.5; // the keypad, on the shelf
}
/* a car-park pay station: a slim cabinet on a plinth, its upper front tilted back with the touch screen at eye level; the card reader, cash, ticket
   and receipt slots and the help-call button on the face under it; a hood over the screen and a lit P sign on top (generic, the universal parking mark) */
/* a street post box: a steel box on a pedestal, its top rounded over, the letter slot under a rain hood at the front, the collection door below with its lock, a plate with the collection times */
/* nothing to operate on these (a rail or strap only held, a notebook written in, a cage looked into): no control point shown, though the hands still go where they go */
const NO_MARK = new Set(['rail', 'barre', 'strap', 'coatstand', 'crib', 'hamster', 'birdcage', 'rifle', 'recycle', 'notebook']);
const noMark = () => S.source === 'box' && (NO_MARK.has(S.look) || S.style === 'hoodbin');
function mailboxGeo(group, W, D, H) {
  const own = meshIn(group), body = mats.foam, dark = darkM(), steel = steelM(), cz = -D / 2;
  const ph = Math.min(0.32, H * 0.26), bh = H - ph, bw = W, bd = D * 0.92, r = bw / 2; // the pedestal, then the box with a half-round top
  own(new RoundedBoxGeometry(bw * 0.86, 0.03, bd * 0.86, 2, 0.008).translate(0, 0.015, cz), dark); // the foot plate bolted to the pavement
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) own(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 8).translate(sx * bw * 0.34, 0.036, cz + sz * bd * 0.34), steel);
  own(new RoundedBoxGeometry(bw * 0.5, ph, bd * 0.5, 2, 0.015).translate(0, ph / 2 + 0.02, cz), body); // the pedestal
  const sq = bh - r; // the straight part of the box under the rounded top
  own(new RoundedBoxGeometry(bw, sq + 0.02, bd, 3, 0.02).translate(0, ph + (sq + 0.02) / 2, cz), body);
  own(new THREE.CylinderGeometry(r, r, bd, 40, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, ph + sq, cz), body); // the rounded top
  own(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.012, 40, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, ph + sq, cz + bd / 2 - 0.004), body); // its front rim
  const fz = cz + bd / 2, sy = ph + sq - 0.05, sw = bw * 0.62; // the front face, the slot height
  own(new RoundedBoxGeometry(sw + 0.04, 0.06, 0.008, 2, 0.003).translate(0, sy, fz + 0.004), steel); // the slot's frame
  own(new THREE.BoxGeometry(sw, 0.018, 0.004).translate(0, sy, fz + 0.0085), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 })); // the slot
  { const hood = new THREE.CylinderGeometry(0.035, 0.035, sw + 0.06, 20, 1, true, 0, Math.PI / 2).rotateZ(Math.PI / 2).translate(0, sy + 0.012, fz); own(hood, Object.assign(body.clone(), { side: THREE.DoubleSide })); } // the rain hood over it
  const dh = sq * 0.55, dy = ph + 0.06 + dh / 2; // the collection door
  own(new RoundedBoxGeometry(bw * 0.78, dh, 0.008, 2, 0.003).translate(0, dy, fz + 0.004), body);
  for (const y of [dy - dh / 2 + 0.006, dy + dh / 2 - 0.006]) own(new THREE.BoxGeometry(bw * 0.78, 0.003, 0.002).translate(0, y, fz + 0.0085), dark); // its seams
  own(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16).rotateX(Math.PI / 2).translate(bw * 0.28, dy, fz + 0.012), steel); own(new THREE.BoxGeometry(0.003, 0.012, 0.002).translate(bw * 0.28, dy, fz + 0.0185), dark); // the lock
  const pl = texOnce('mailPlate', 256, 160, (x, w, h) => { x.fillStyle = '#f7f5ef'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('POST · 우편', w / 2, 36); x.font = '18px sans-serif'; ['수거시간 Collection', '평일 Mon–Fri 10:00 · 16:00', '토 Sat 11:00'].forEach((t, i) => x.fillText(t, w / 2, 72 + i * 28)); x.strokeStyle = '#222'; x.lineWidth = 3; x.strokeRect(4, 4, w - 8, h - 8); });
  own(new THREE.PlaneGeometry(bw * 0.5, bw * 0.31).translate(0, (sy + dy + dh / 2) / 2, fz + 0.0015), new THREE.MeshStandardMaterial({ map: pl, roughness: 0.6 })); // the collection-times plate
  { const em = texOnce('mailEmb', 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(14, 34, 100, 62); x.beginPath(); x.moveTo(14, 34); x.lineTo(64, 74); x.lineTo(114, 34); x.stroke(); });
    for (const sx of [-1, 1]) own(new THREE.PlaneGeometry(bd * 0.32, bd * 0.32).rotateY(sx * Math.PI / 2).translate(sx * (bw / 2 + 0.001), ph + sq * 0.7, cz), new THREE.MeshBasicMaterial({ map: em, transparent: true })); } // an envelope mark on each side
  group.userData.slot = new V3(0, sy, fz);
}
function parkPayGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), M = mats.foam, s = H / 1.65, pl = 0.08 * s, top = H - 0.2 * s, cy = (S.ctrl || 1250) / 1000;
  own(new RoundedBoxGeometry(W + 0.04, pl, D + 0.04, 2, 0.01).translate(0, pl / 2, -D / 2), m.black); // the plinth bolted to the floor
  own(new RoundedBoxGeometry(W, top - pl, D, 3, 0.014).translate(0, pl + (top - pl) / 2, -D / 2), M); // the cabinet
  const fy0 = cy - 0.2 * s, fy1 = top - 0.02, fh = fy1 - fy0, tilt = 0.2, g = new THREE.Group(); g.position.set(0, (fy0 + fy1) / 2, 0.004); g.rotation.x = -tilt; group.add(g); const so = meshIn(g);
  so(new RoundedBoxGeometry(W * 0.9, fh, 0.03, 2, 0.008).translate(0, 0, -0.015), m.black); // the tilted glass face
  const sw = W * 0.74, shh = sw * 0.62; so(new THREE.PlaneGeometry(sw, shh).translate(0, cy - (fy0 + fy1) / 2 + 0.01, 0.0015), userImgMat('screen', sw, shh) || screenLit()); // the touch screen, its middle at ctrl
  own(new RoundedBoxGeometry(W + 0.03, 0.035, D + 0.08, 2, 0.01).translate(0, top + 0.0175, -D / 2 + 0.04), M); own(new RoundedBoxGeometry(W * 0.86, 0.2 * s - 0.035, D * 0.5, 2, 0.01).translate(0, top + 0.035 + (0.2 * s - 0.035) / 2, -D * 0.3), M); // a thin hood over the screen, the sign box on it
  const pb = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2a5fb0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = 'bold 96px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('P', 64, 70); return c; })());
  own(new THREE.PlaneGeometry(0.13 * s, 0.13 * s).translate(0, top + 0.035 + (0.2 * s - 0.035) / 2, -D * 0.05 + 0.001), new THREE.MeshBasicMaterial({ map: pb })); // the lit P sign on the hood
  const fz = 0.002, y1 = fy0 - 0.06 * s; // the face under the screen
  own(new RoundedBoxGeometry(0.09 * s, 0.05 * s, 0.014, 2, 0.004).translate(-W * 0.24, y1, fz + 0.005), m.black); own(new THREE.BoxGeometry(0.065 * s, 0.003, 0.012).translate(-W * 0.24, y1 + 0.006, fz + 0.008), m.lit); // the card reader
  own(new RoundedBoxGeometry(0.09 * s, 0.035 * s, 0.014, 2, 0.004).translate(W * 0.2, y1, fz + 0.005), m.black); own(new THREE.BoxGeometry(0.06 * s, 0.003, 0.012).translate(W * 0.2, y1, fz + 0.008), m.lit); // the ticket slot
  own(new RoundedBoxGeometry(0.17 * s, 0.035 * s, 0.014, 2, 0.004).translate(-W * 0.1, y1 - 0.11 * s, fz + 0.005), m.black); // the note slot
  own(new RoundedBoxGeometry(0.1 * s, 0.018 * s, 0.012, 2, 0.003).translate(W * 0.22, y1 - 0.11 * s, fz + 0.004), m.black); // the receipt slot
  own(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 0.012, 24).rotateX(Math.PI / 2).translate(-W * 0.3, y1 - 0.22 * s, fz + 0.006), new THREE.MeshStandardMaterial({ color: 0xd8463a, roughness: 0.4 })); // the help-call button
  for (let i = 0; i < 5; i++) own(new THREE.BoxGeometry(0.06 * s, 0.003, 0.004).translate(-W * 0.12, y1 - 0.2 * s - i * 0.009 * s, fz + 0.002), m.black); // its speaker grille
  own(new RoundedBoxGeometry(0.2 * s, 0.11 * s, 0.05, 2, 0.008).translate(0, 0.5 * s, fz - 0.02), m.black); own(new RoundedBoxGeometry(0.18 * s, 0.006, 0.03, 1, 0.002).translate(0, 0.45 * s, fz + 0.005), m.steel); // the coin and change cup
  group.userData.ctrlZ = 0.01; // the screen, on the face
}
/* a drinks vending machine: rows of cans and bottles behind glass, a button under each, the pay panel down the right, the pick-up flap at the foot */
function vendingGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), M = mats.foam, s = H / 1.83, pw = 0.24 * s, gw = W - pw - 0.08 * s, gx = -W / 2 + 0.04 * s + gw / 2;
  const gy0 = 0.98 * s, gy1 = H - 0.12 * s, rz = 0.09, gl = gx - gw / 2, gr = gx + gw / 2; // the display window, set into the front by rz
  own(new RoundedBoxGeometry(W, H, D - rz, 3, 0.015).translate(0, H / 2, -rz - (D - rz) / 2), M); // the cabinet behind the window
  const fb = (x0, x1, y0, y1) => own(new THREE.BoxGeometry(x1 - x0, y1 - y0, rz + 0.01).translate((x0 + x1) / 2, (y0 + y1) / 2, -(rz + 0.01) / 2), M);
  fb(-W / 2, W / 2, 0, gy0); fb(-W / 2, W / 2, gy1, H); fb(-W / 2, gl, gy0, gy1); fb(gr, W / 2, gy0, gy1); // the frame round it
  own(new THREE.BoxGeometry(gw, gy1 - gy0, 0.006).translate(gx, (gy0 + gy1) / 2, -rz + 0.004), new THREE.MeshStandardMaterial({ color: 0xf6f7f8, roughness: 0.6 })); // the lit back of the display
  const rows = 4, cols = 6, rh = (gy1 - gy0) / rows, cw = gw / cols, cans = [0xc8402e, 0x2f6fb5, 0xe9e9e9, 0x2f9b57, 0xf0b429, 0x6b3fa0];
  for (let r = 0; r < rows; r++) {
    const y = gy0 + r * rh;
    own(new THREE.BoxGeometry(gw, 0.008, 0.06).translate(gx, y + 0.004, -0.04), m.steel); // the shelf
    for (let c = 0; c < cols; c++) { const x = gx - gw / 2 + cw * (c + 0.5), tall = (r + c) % 3 === 0, ch = tall ? Math.min(rh * 0.78, 0.2 * s) : Math.min(rh * 0.6, 0.123 * s), cr = tall ? 0.033 * s : 0.033 * s;
      own(new THREE.CylinderGeometry(cr, cr, ch, 20).translate(x, y + 0.008 + ch / 2, -0.05), new THREE.MeshStandardMaterial({ color: cans[(c + r * 2) % cans.length], roughness: 0.35, metalness: 0.4 }));
      own(new RoundedBoxGeometry(0.03 * s, 0.014 * s, 0.006, 2, 0.002).translate(x, y + 0.008 + 0.012 * s, -0.009), m.lit); } // the button under each, lit
  }
  own(new THREE.BoxGeometry(gw, gy1 - gy0, 0.004).translate(gx, (gy0 + gy1) / 2, -0.004), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false })); // the glass
  own(new THREE.BoxGeometry(gw + 0.02, 0.02, 0.008).translate(gx, gy0 - 0.01, -0.002), m.black);
  const px = W / 2 - 0.02 * s - pw / 2; own(new THREE.BoxGeometry(pw, 0.7 * s, 0.006).translate(px, 1.18 * s, -0.002), m.black); // the pay panel
  own(new RoundedBoxGeometry(0.1 * s, 0.05 * s, 0.006, 2, 0.003).translate(px, 1.42 * s, 0.002), screenLit()); // its small display
  own(new RoundedBoxGeometry(0.03 * s, 0.05 * s, 0.008, 2, 0.003).translate(px - 0.05 * s, 1.27 * s, 0.002), m.steel); own(new RoundedBoxGeometry(0.11 * s, 0.03 * s, 0.008, 2, 0.003).translate(px + 0.02 * s, 1.18 * s, 0.002), m.steel); // the coin slot, the note slot
  own(new RoundedBoxGeometry(0.08 * s, 0.08 * s, 0.006, 2, 0.006).translate(px, 1.05 * s, 0.002), m.key); // the card / tap pad
  own(new RoundedBoxGeometry(0.1 * s, 0.07 * s, 0.03, 2, 0.006).translate(px, 0.9 * s, -0.01), m.black); // the change cup
  own(new RoundedBoxGeometry(gw * 0.8, 0.18 * s, 0.012, 2, 0.006).translate(gx, 0.25 * s, -0.004), m.black); own(new THREE.BoxGeometry(gw * 0.8, 0.02, 0.016).translate(gx, 0.33 * s, 0), M); // the pick-up flap at the foot
  group.userData.ctrlZ = -0.005; // a button on the bottom row
}
/* an elevator call panel: a steel plate on the wall with an up and a down button */
function elevCallGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), r = Math.min(W, H / 2) * 0.24;
  own(new RoundedBoxGeometry(W, H, D, 2, 0.004).translate(0, H / 2, -D / 2), m.steel);
  for (const [y, up] of [[H * 0.62, 1], [H * 0.34, -1]]) {
    own(new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.003, 40).rotateX(Math.PI / 2).translate(0, y, 0.0015), m.lit); // the lit ring
    own(new THREE.CylinderGeometry(r, r, 0.007, 40).rotateX(Math.PI / 2).translate(0, y, 0.0035), mats.foam); // the button
    const t = new THREE.Shape(); t.moveTo(-r * 0.45, -up * r * 0.3); t.lineTo(r * 0.45, -up * r * 0.3); t.lineTo(0, up * r * 0.4); t.closePath();
    own(new THREE.ShapeGeometry(t).translate(0, y, 0.0072), m.black); // the arrow on it
  }
  group.userData.ctrlZ = 0.007;
}
/* a digital door lock on a door: the keypad up top, a handle (push-pull bar) below */
function doorlockGeo(group, W, D, H) {
  const own = meshIn(group), m = pubMats(), M = mats.foam;
  own(new RoundedBoxGeometry(W, H, D * 0.6, 3, Math.min(0.02, W * 0.3)).translate(0, H / 2, -D * 0.7), M); // the body
  const kh = H * 0.46, ky = H * 0.7; own(new RoundedBoxGeometry(W * 0.82, kh, 0.006, 2, 0.006).translate(0, ky, -D * 0.4 + 0.003), m.black); // the touch keypad
  keyGrid(own, m.lit, 3, 4, W * 0.16, W * 0.06, 0, ky, -D * 0.4 + 0.0065);
  own(new RoundedBoxGeometry(W * 0.5, H * 0.32, D * 0.5, 3, Math.min(W * 0.2, 0.012)).translate(0, H * 0.24, -D * 0.25), m.steel); // the push-pull handle
  group.userData.ctrlZ = -D * 0.4 + 0.009;
}
/* a banner stand: a heavy base, a tall frame, your image filling it */
function bannerGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), bh = 0.06, fw = 0.02, cz = -D / 2, ih = H - bh - 2 * fw - 0.02;
  own(new RoundedBoxGeometry(W, bh, D, 2, 0.006).translate(0, bh / 2, cz), fm);
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(fw, H - bh, 0.02).translate(sx * (W / 2 - fw / 2), bh + (H - bh) / 2, cz), fm);
  for (const y of [bh + 0.02 + fw / 2, H - fw / 2]) own(new THREE.BoxGeometry(W, fw, 0.02).translate(0, y, cz), fm);
  const im = userImgMat('banner', W - 2 * fw, ih) || mats.paper;
  own(new THREE.BoxGeometry(W - 2 * fw, ih, 0.002).translate(0, bh + 0.02 + fw + ih / 2, cz), [mats.paper, mats.paper, mats.paper, mats.paper, im, mats.paper]);
}
/* an A-board: two framed panels leaning together at the top, a stay between them, your image on the front */
const SIGN_SIZES = { A4: [210, 297], A3: [297, 420], A2: [420, 594] }; // the poster (mm, portrait)
/* a sign stand: a round weighted base, a telescoping pole with its locking collar, a black snap frame on top with the poster facing the person */
/* a bed: a mattress (single to king, 2 m long) on a frame, with a headboard or without, or the mattress alone on the floor; bedding over it */
const BED_SIZES = { S: 1000, SS: 1100, Q: 1500, K: 1600 }; // mattress widths (mm), Korean sizes
function bedLay() {
  const mw = (dv('bsize') === 'C' ? +dv('bmw') : BED_SIZES[dv('bsize')]) / 1000 || 1.1, ml = (+dv('bml') || 2000) / 1000, type = dv('btype') || 'head', mat = type === 'mat', head = type === 'head', fr = mat ? 0 : 0.035, st = mat ? 'none' : dv('bstore') || 'none', fh = mat ? 0 : Math.max(st === 'high' ? 0.45 : st === 'drawer' ? 0.25 : 0, (+dv('fh') || 200) / 1000), mt = (+dv('mt') || 250) / 1000, hs = head && dv('hshelf') === 'on', ht = head ? (hs ? 0.24 : 0.07) : 0;
  const top = fh + mt, bed = dv('bedding') !== 'off', hh = head ? Math.max((+dv('hh') || 1000) / 1000, top + 0.15) : 0;
  const dk = mat ? 'none' : dv('deck') || 'none', dw = (+dv('dkw') || 450) / 1000, bs = mat ? 'none' : dv('bside') || 'none', BS = 0.3, step = st === 'high' ? 0.36 : 0;
  const dl = (dk === 'L' || dk === 'both' ? dw : 0) + (bs === 'L' ? BS : 0) + step, dr = (dk === 'R' || dk === 'both' ? dw : 0) + (bs === 'R' ? BS : 0); // a platform's deck beside the mattress, left and/or right seen from the foot
  return { mw, ml, mat, head, fr, fh, mt, ht, top, bed, hh, dl, dr, st, hs, bs, BS, step, deck: dk !== 'none' ? dw : 0, dk, mx: (dl - dr) / 2, W: mw + 2 * fr + dl + dr, D: ml + 2 * fr + ht, H: Math.max(hh, top + (bed ? 0.15 : 0)) };
}
/* storage on a bed: drawers in the frame's sides, a high cabinet base with a step beside it, a bookshelf along one side */
const BOOK_COLS = [0x3c5a7a, 0xb04a3a, 0xe0c27a, 0x5d7d5a, 0x2f2f33, 0xd8d2c4];
function bookRow(group, x0, x1, y, z, hMax) { const own = meshIn(group); let x = x0, i = 0; while (x < x1 - 0.03) { const w = 0.025 + ((i * 7) % 4) * 0.006, h = hMax * (0.72 + ((i * 5) % 4) * 0.08); own(new THREE.BoxGeometry(w - 0.002, h, 0.17).translate(x + w / 2, y + h / 2, z), new THREE.MeshStandardMaterial({ color: BOOK_COLS[i % 6], roughness: 0.8 })); x += w; i++; } }
function bedStore(group, b, fm, cz) {
  const own = meshIn(group), pull = mats.metal || darkM(), L = b.ml + 2 * b.fr, xe = (sx) => b.mx + sx * (b.mw / 2 + b.fr);
  if (b.st === 'drawer' || b.st === 'high') { part('수납', 'Storage');
    const sides = b.deck ? [] : b.st === 'high' ? [1] : [-1, 1], n = b.st === 'high' ? 3 : 2, hgt = b.fh - 0.05; // drawers on the open sides (a deck covers them)
    for (const sx of sides) for (let i = 0; i < n; i++) { const dl = (L - 0.06) / n, z = -0.03 - dl * (i + 0.5);
      if (b.st === 'high' && sx === 1 && b.bs === 'R') continue;
      own(new RoundedBoxGeometry(0.02, hgt, dl - 0.012, 2, 0.004).translate(xe(sx) + sx * 0.008, 0.03 + hgt / 2, z), fm);
      own(new THREE.BoxGeometry(0.012, 0.014, Math.min(0.18, dl * 0.4)).translate(xe(sx) + sx * 0.024, 0.03 + hgt * (b.st === 'high' ? 0.85 : 0.6), z), pull); }
    if (b.st === 'high') { own(new RoundedBoxGeometry(b.mw + 2 * b.fr - 0.04, b.fh - 0.05, 0.02, 2, 0.004).translate(b.mx, 0.03 + (b.fh - 0.05) / 2, 0.008), fm); // a cabinet door across the foot end
      own(new THREE.BoxGeometry(0.2, 0.014, 0.012).translate(b.mx, b.fh - 0.08, 0.024), pull);
      const sx0 = -b.W / 2 + (b.bs === 'L' ? b.BS : 0), sw = b.step, h1 = b.fh / 2 + 0.01; // the step box beside the bed: two treads, a drawer in the low one
      own(new RoundedBoxGeometry(sw - 0.01, h1, 0.5, 2, 0.008).translate(sx0 + sw / 2, h1 / 2, -0.25), fm); own(new RoundedBoxGeometry(sw - 0.01, b.fh, 0.32, 2, 0.008).translate(sx0 + sw / 2, b.fh / 2, -0.5 - 0.16), fm);
      own(new THREE.BoxGeometry(0.16, 0.014, 0.012).translate(sx0 + sw / 2, h1 * 0.6, 0.006), pull); } }
  if (b.bs !== 'none') { part('책장', 'Bookshelf'); const sx = b.bs === 'L' ? -1 : 1, x0 = sx < 0 ? -b.W / 2 : b.W / 2 - b.BS, h = Math.min(1.2, b.top + 0.35), t = 0.018, n = Math.max(2, Math.round(h / 0.33)); // a bookshelf the bed's length along one side, its open face outward
    const xc = x0 + b.BS / 2; own(new THREE.BoxGeometry(t, h, L).translate(sx < 0 ? x0 + b.BS - t / 2 : x0 + t / 2, h / 2, cz), fm);
    for (const z of [-t / 2, -L + t / 2]) own(new THREE.BoxGeometry(b.BS, h, t).translate(xc, h / 2, z), fm);
    for (let i = 0; i <= n; i++) { const y = i === n ? h - t / 2 : 0.04 + i * ((h - 0.04) / n); own(new THREE.BoxGeometry(b.BS, t, L).translate(xc, y, cz), fm); }
    for (let i = 0; i < n; i++) { const y = 0.04 + i * ((h - 0.04) / n) + t / 2, gh = (h - 0.04) / n - t - 0.03; const g = new THREE.Group(); g.rotation.y = sx * Math.PI / 2; g.position.set(xc + sx * 0.02, 0, cz); group.add(g); bookRow(g, -L / 2 + 0.05 + i * 0.1, L / 2 - 0.3 - i * 0.2, y, 0, gh); } }
  part();
}
function bedGeo(group, W, D, H) {
  const b = bedLay(), own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), cloth = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.95 }), cz = -b.fr - b.ml / 2;
  const duvet = new THREE.MeshPhysicalMaterial({ color: prodCol(), roughness: 0.95, sheen: 0.4, sheenRoughness: 0.8 });
  if (!b.mat) {
    part('프레임', 'Frame');
    own(new THREE.BoxGeometry(b.W - 0.02, Math.max(0.02, b.fh - 0.03), b.ml + 2 * b.fr - 0.02).translate(0, b.fh / 2 + 0.015 - 0.015, cz), fm); // the base
    const rh = Math.min(0.08, b.mt * 0.35), ry = b.fh + rh / 2 - 0.01; // the rails round the mattress, a little up its sides
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(b.fr, b.fh + rh, b.ml + 2 * b.fr, 2, 0.008).translate(b.mx + sx * (b.mw + b.fr) / 2, (b.fh + rh) / 2, cz), fm);
    for (const z of [-b.fr / 2, -b.fr * 1.5 - b.ml]) own(new RoundedBoxGeometry(b.mw + 2 * b.fr, b.fh + rh, b.fr, 2, 0.008).translate(b.mx, (b.fh + rh) / 2, z), fm);
    if (b.deck) { const x0 = -b.W / 2 + (b.bs === 'L' ? b.BS : 0) + b.step, x1 = b.W / 2 - (b.bs === 'R' ? b.BS : 0); own(new RoundedBoxGeometry(x1 - x0, 0.02, b.ml + 2 * b.fr, 2, 0.006).translate((x0 + x1) / 2, b.fh - 0.01, cz), fm); }
    bedStore(group, b, fm, cz); // the deck's top board, wide enough to sit or set things on
    if (b.head && !b.hs) { part('헤드', 'Headboard'); own(new RoundedBoxGeometry(b.W, b.hh, b.ht, 4, 0.02).translate(0, b.hh / 2, -b.D + b.ht / 2), fm); }
    if (b.head && b.hs) { part('헤드', 'Headboard'); const z0 = -b.D, t = 0.018, sy = b.top + 0.04, hw = b.mw + 2 * b.fr, hx = b.mx; // a headboard with an open shelf along its top: the back panel, the cubby's floor and lid, dividers
      own(new THREE.BoxGeometry(hw, b.hh, t).translate(hx, b.hh / 2, z0 + t / 2), fm); own(new THREE.BoxGeometry(hw, sy, b.ht).translate(hx, sy / 2, z0 + b.ht / 2), fm);
      own(new THREE.BoxGeometry(hw, t, b.ht).translate(hx, b.hh - t / 2, z0 + b.ht / 2), fm); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(t, b.hh - sy, b.ht).translate(hx + sx * (hw / 2 - t / 2), sy + (b.hh - sy) / 2, z0 + b.ht / 2), fm);
      for (const f of [-1 / 6, 1 / 6]) own(new THREE.BoxGeometry(t, b.hh - sy, b.ht).translate(hx + f * hw, sy + (b.hh - sy) / 2, z0 + b.ht / 2), fm);
      bookRow(group, hx - hw / 2 + 0.06, hx - hw / 6 - 0.03, sy, z0 + 0.12, Math.min(0.24, b.hh - sy - 0.04)); }
  }
  part('매트리스', 'Mattress');
  const g0 = group.children.length;
  own(new RoundedBoxGeometry(b.mw, b.mt, b.ml, 4, Math.min(0.05, b.mt * 0.3)).translate(0, b.fh + b.mt / 2, cz), cloth);
  if (b.bed) {
    part('이불', 'Duvet'); const dl = b.ml * 0.7, dz = -b.fr - dl / 2, lie = S.mode === 'use' && S.posture !== 'sit' && !(S.A && S.A.seated); // over the foot and the middle, folded back below the pillows
    if (!lie) { own(new RoundedBoxGeometry(b.mw + 0.08, Math.min(0.3, b.mt * 0.6) + 0.05, dl, 4, 0.03).translate(0, b.top - Math.min(0.3, b.mt * 0.6) / 2 + 0.025, dz + 0.02), duvet);
      own(new RoundedBoxGeometry(b.mw + 0.06, 0.045, 0.22, 4, 0.02).translate(0, b.top + 0.04, -b.fr - dl + 0.12), duvet); } // the fold
    else { const tl = b.ml * 0.42; own(new RoundedBoxGeometry(b.mw + 0.06, 0.016, tl, 3, 0.007).translate(0, b.top + 0.002, -b.fr - tl / 2 + 0.02), duvet); own(new RoundedBoxGeometry(b.mw + 0.05, 0.03, 0.1, 3, 0.012).translate(0, b.top + 0.01, -b.fr - tl + 0.07), duvet); for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.012, Math.min(0.25, b.mt * 0.8), tl).translate(sx * (b.mw / 2 + 0.03), b.top - Math.min(0.25, b.mt * 0.8) / 2 + 0.008, -b.fr - tl / 2 + 0.02), duvet); } // someone lying on it: the duvet folded flat over the foot end, hanging down the sides, under the legs
    part('베개', 'Pillows'); const n = b.mw >= 1.4 ? 2 : 1, pw = n === 2 ? Math.min(0.6, b.mw / 2 - 0.08) : Math.min(0.6, b.mw - 0.3);
    for (let i = 0; i < n; i++) own(new RoundedBoxGeometry(pw, 0.12, 0.4, 4, 0.05).translate(n === 2 ? (i ? 1 : -1) * (pw / 2 + 0.04) : 0, b.top + 0.055, -b.fr - b.ml + 0.28), cloth);
  }
  if (b.mx) for (let i = g0; i < group.children.length; i++) group.children[i].position.x += b.mx; // the mattress and bedding sit beside the deck
  part();
  group.userData.bed = b;
}
/* a T-shirt on a hanger, hung on a wall hook: laid out from a size chart (chest across, length), the fit and the sleeves */
const TEE_SIZES = { 110: [340, 450], 130: [390, 510], 150: [440, 580], XS: [460, 640], S: [490, 670], M: [520, 700], L: [550, 720], XL: [580, 740], XXL: [610, 760] }; // chest across, flat; length from the shoulder (mm): kids' 110–150, then adults
const teeBody = () => anthro(PERSONAS[S.persona], S.height, S.bmi); // the person as they are now (the body S.A may lag a change)
function teeAuto(A = teeBody()) { // the size that fits this person: its chest round the body's, with about 10 cm to spare (regular fit)
  const a = A.chestW / 2, b = A.chestD / 2, round = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))) + 0.06, want = (round + 0.1) / 2 * 1000; // the model's chest runs a little slim: +6 cm
  const ks = Object.keys(TEE_SIZES); return ks.find((k) => TEE_SIZES[k][0] >= want - 8) || ks[ks.length - 1];
}
const TEE_FIT = { reg: { dc: 0, dl: 0, sh: 0.86 }, boxy: { dc: 60, dl: -40, sh: 1.0 }, over: { dc: 120, dl: 30, sh: 1.04 } }; // the chest and length added to the size chart, and the shoulders against the chest
function teeLay(size = dv('tsize') || 'auto', fit = dv('fit') || 'reg') {
  if (size === 'auto') size = teeAuto();
  const [c, l] = TEE_SIZES[size] || TEE_SIZES.M, f = TEE_FIT[fit] || TEE_FIT.reg, C = (c + f.dc) / 1000, Lg = (l + f.dl) / 1000, M = TEE_MESH, hook = 0.1;
  const kx = C / 0.52, ky = Lg / 0.7; // the draped shirt is a size M regular (52 cm across, 70 long), stretched to this one
  const W = 2 * Math.max(-M.lo[0], M.hi[0]) * kx + 0.01, D = (M.hi[2] - M.lo[2]) * kx + 0.03;
  return { C, Lg, Sh: C * f.sh, kx, ky, hook, W, D, H: Lg + hook, size, fit };
}
const teeMid = () => { const t = teeLay(), k = S.scale; return Math.round((teeBody().shoulderY + 0.02 - (t.Lg - t.H / 2) * k) * 1000); }; // hung with its neck at the person's shoulders, as if held up against them
const TEE_MAT = new THREE.MeshPhysicalMaterial({ roughness: 0.95, sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff) }), TEE_INB = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.BackSide }), TEE_SEAM = new THREE.MeshStandardMaterial({ roughness: 1 }), TEE_HANGER = new THREE.MeshStandardMaterial({ color: 0x1e1e20, roughness: 0.62 }), TEE_HOOK = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.35, metalness: 0.6 });
let TEE_GEO = null; // the draped cloth, unpacked once
function teeCloth() {
  if (TEE_GEO) return TEE_GEO;
  const M = TEE_MESH, bin = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)).buffer, q = new Int16Array(bin(M.p)), f = new Uint16Array(bin(M.f)), pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) { const a = i % 3; pos[i] = M.lo[a] + ((q[i] + 32768) / 65535) * (M.hi[a] - M.lo[a]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(f, 1)); geo.computeVertexNormals();
  return (TEE_GEO = geo);
}
function teeGeo(group, W, D, H) {
  const t = teeLay(), { Lg, kx, ky, hook } = t, M = TEE_MESH;
  const tc = S.color || '#f6f5f2'; TEE_MAT.color.set(tc); TEE_INB.color.set(tc).multiplyScalar(0.58); TEE_SEAM.color.set(tc).multiplyScalar(0.72); // white unless a colour is picked; the inside, seen through the neck and up the hem, darker
  const g = new THREE.Group(); g.scale.set(W / t.W, H / t.H, D / t.D); group.add(g); const G = meshIn(g); // stretched with the box if its size is typed in
  const zc = -t.D / 2, sx = kx, sy = ky, y0 = -M.lo[1] * sy, z0 = zc - ((M.lo[2] + M.hi[2]) / 2) * kx; // hem at 0, the shirt's middle at zc
  const put = (geo) => geo.scale(sx, sy, kx).translate(0, y0, z0);
  const cloth = put(teeCloth().clone()); cloth.computeVertexNormals();
  part('티셔츠', 'T-shirt'); G(cloth, TEE_MAT); G(cloth, TEE_INB); // the cloth, as the simulation left it hanging
  const P = cloth.attributes.position, at = (i) => new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i));
  part('목둘레', 'Neckline');
  const rib = (ids, sg) => { const pts = ids.map(at).map((v) => v.add(new THREE.Vector3(0, -0.004, sg * 0.0012))); G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0042, 8, false), TEE_MAT); };
  rib(M.nf, 1); rib(M.nb, -1); // the rib round the neck, rolled at its edge
  const u = USER_IMG.tee, pw = Math.min((+dv('prW') || 260) / 1000, t.C * 0.85), ph = u ? pw * u.h / u.w : pw, im = u && userImgMat('tee', pw, ph);
  if (im) { // your print, laid on the front as it hangs (each point dropped onto the cloth)
    part('프린트', 'Print');
    const nY = Math.min(...M.nf.map((i) => P.getY(i))), py = Math.max(ph / 2 + 0.02, nY - 0.02 - (+dv('prY') || 0) / 1000 - ph / 2);
    const front = new THREE.BufferGeometry(); front.setAttribute('position', P); front.setIndex(Array.from(cloth.index.array.subarray(M.tb * 3)));
    const fm = new THREE.Mesh(front, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), dn = new THREE.Vector3(0, 0, -1);
    const pl = new THREE.PlaneGeometry(pw, ph, 40, 40).translate(0, py, 0), pp = pl.attributes.position;
    for (let i = 0; i < pp.count; i++) { ray.set(new THREE.Vector3(pp.getX(i), pp.getY(i), 1), dn); const h = ray.intersectObject(fm)[0]; pp.setZ(i, h ? h.point.z + 0.0012 : z0); }
    pl.computeVertexNormals(); G(pl, im);
  }
  part('봉제선', 'Seams'); // stitching, laid on the cloth: each line drawn on the sewing pattern and dropped onto the front or the back
  const PT = M.pat, ray = new THREE.Raycaster(), panelOf = (from, to) => { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', P); g2.setIndex(Array.from(cloth.index.array.subarray(from, to))); return new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); };
  const FM = panelOf(M.tb * 3, cloth.index.count), BM = panelOf(0, M.tb * 3);
  const onCloth = (pts, sg) => { const runs = [[]]; for (const [x, y] of pts) { ray.set(new THREE.Vector3(x * sx, y0 + y * sy, sg), new THREE.Vector3(0, 0, -sg)); const h = ray.intersectObject(sg > 0 ? FM : BM)[0]; if (h) runs[runs.length - 1].push(h.point.add(new THREE.Vector3(0, 0, sg * 0.0011))); else if (runs[runs.length - 1].length) runs.push([]); } return runs.filter((q) => q.length > 1); }; // runs of points that land on the cloth
  const tube = (q, r) => G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), q.length * 2, r, 4, false), TEE_SEAM);
  const line = (pts, r = 0.00055, sgs = [1, -1]) => { for (const sg of sgs) for (const q of onCloth(pts, sg)) tube(q, r); };
  const run = (p0, p1, n = 24) => Array.from({ length: n + 1 }, (_, i) => [p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n]);
  const wave = (x, y) => 0.003 * clamp((0.5 - y) / 0.5, 0, 1) ** 3 * (1 + Math.sin(x * 2 * Math.PI / 0.14)); // the hem's unevenness, as built
  for (const o of [0.02, 0.026]) line(Array.from({ length: 61 }, (_, i) => { const x = -PT.c2 + 0.006 + (2 * PT.c2 - 0.012) * i / 60; return [x, o - wave(x, o)]; })); // the hem: a twin-needle stitch
  const da = deg(PT.ang), d = [Math.cos(da), -Math.sin(da)];
  for (const k of [1, -1]) {
    const m = ([x, y]) => [k * x, y], S0 = m(PT.sp), A0 = m(PT.a);
    for (const o of [0.02, 0.026]) line(run(m([PT.te[0] - d[0] * o, PT.te[1] - d[1] * o]), m([PT.be[0] - d[0] * o, PT.be[1] - d[1] * o]), 16)); // the sleeve's hem
    line(Array.from({ length: 21 }, (_, i) => { const u = i / 20, cx = A0[0] - k * 0.012, cy = A0[1] + 0.1; return [(1 - u) ** 2 * S0[0] + 2 * (1 - u) * u * cx + u * u * A0[0], (1 - u) ** 2 * S0[1] + 2 * (1 - u) * u * cy + u * u * A0[1]]; }), 0.0008); // the armhole, where the sleeve is set in
    line(run(m([PT.nx + 0.012, PT.l - 0.005]), m([PT.sp[0] - 0.004, PT.sp[1] - 0.005]), 16), 0.0007); // the shoulder seam
  }
  const RW = 0.018, neckLine = (dep) => Array.from({ length: 41 }, (_, i) => { const u = Math.PI * i / 40; return [-(PT.nx + RW) * Math.cos(u), PT.l - dep * Math.sin(u)]; });
  line(neckLine(PT.ndf + RW), 0.0006, [1]); line(neckLine(PT.l - PT.nzb + RW), 0.0006, [-1]); // the rib's stitching, front and back
  part('옷걸이', 'Hanger'); // a black suit hanger: its arms along the shoulder seams with the shirt hung over them, a raised block at the neck, a question-mark hook
  const SL = (PT.l - PT.sp[1]) / (PT.sp[0] - PT.nx), XE = 0.215; // (the same shape the cloth was wrapped over)
  const hang = (a) => { const ln = PT.l - SL * (a - PT.nx), b = (a < 0.025 ? 1 : a < 0.05 ? (1 - (a - 0.025) / 0.025) ** 2 : 0) * 0.02, u = clamp((a - (PT.nx - 0.01)) / 0.06, 0, 1), dv_ = 0.012 * u * u * (3 - 2 * u); return [ln - 0.0015 + b - dv_, ln - 0.024 - dv_, a < 0.05 ? 0.015 : 0.012 + 0.008 * ((a - 0.05) / (XE - 0.05)) ** 2]; };
  const NS = 96, ring = 24, bp = [], bi = [], se = (v) => Math.sign(v) * Math.abs(v) ** 0.6;
  for (let i = 0; i <= NS; i++) { const x = -XE + (2 * XE * i) / NS, [tp, bt, th] = hang(Math.abs(x)), cy = (tp + bt) / 2, hy = (tp - bt) / 2, e = Math.min(1, (XE - Math.abs(x)) / 0.012 + 0.35); // its ends rounded off
    for (let j = 0; j <= ring; j++) { const a = (j / ring) * Math.PI * 2; bp.push(x * sx, y0 + (cy + hy * e * se(Math.sin(a))) * sy, z0 + th * e * se(Math.cos(a)) * kx); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < ring; j++) { const p = i * (ring + 1) + j, q = p + ring + 1; bi.push(p, q, p + 1, p + 1, q, q + 1); }
  for (const [i0, flip] of [[0, true], [NS, false]]) { const c = bp.length / 3; let mx = 0, my = 0, mz = 0; for (let j = 0; j < ring; j++) { const k = (i0 * (ring + 1) + j) * 3; mx += bp[k]; my += bp[k + 1]; mz += bp[k + 2]; } bp.push(mx / ring, my / ring, mz / ring); for (let j = 0; j < ring; j++) { const p = i0 * (ring + 1) + j; flip ? bi.push(c, p + 1, p) : bi.push(c, p, p + 1); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); G(bg, TEE_HANGER);
  // the hook: a rod up out of the block's flat top, a kink, then round in a ring over to the left and down, a ball at its end
  const top = y0 + hang(0)[0] * sy, hz = z0, R = 0.026, cx = -0.004, cy = top + 0.032 + R * 0.72, a0 = deg(-42);
  const hk = [new THREE.Vector3(0, top - 0.006, hz), new THREE.Vector3(0, top + 0.012, hz), new THREE.Vector3(0.002, top + 0.024, hz)];
  for (let i = 0; i <= 30; i++) { const a = a0 + (i / 30) * (deg(196) - a0); hk.push(new THREE.Vector3(cx + R * Math.cos(a), cy + R * Math.sin(a), hz)); }
  G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hk), 80, 0.0024, 10, false), TEE_HOOK);
  const tip = hk[hk.length - 1]; G(new THREE.SphereGeometry(0.0045, 14, 10).translate(tip.x, tip.y, tip.z), TEE_HOOK);
  G(new THREE.CylinderGeometry(0.0034, 0.0034, 0.006, 16).translate(0, top + 0.0005, hz), TEE_HOOK); // the ferrule where the rod goes in
  const pz0 = -t.D, pl = Math.max(0.01, hz + 0.004 - pz0); G(new THREE.CylinderGeometry(0.004, 0.004, pl, 16).rotateX(Math.PI / 2).translate(cx, cy + R - 0.0024 - 0.004, pz0 + pl / 2), mats.stemBlack); // the peg in the wall, through the hook's ring
  part();
  group.userData.tee = t;
}
/* a full-length mirror: leaned on a back leg (its foot at the floor in front), or swung between two posts on feet; the glass a real mirror */
const FMIR_FD = 0.028, FMIR_POST = 0.032;
function fmirLay(W, H, tilt = +dv('tilt') || 0, stand = dv('stand')) { // where the glass sits, in the product's own frame (front at z 0): its bottom and top middles, and the depth the stand needs
  const easel = stand !== 'swing', a = deg(clamp(tilt, easel ? 3 : -15, 25)), fd = FMIR_FD, ft = clamp((+dv('ft') || 22) / 1000, 0.004, Math.min(W, H) * 0.3);
  if (easel) {
    const L = H / Math.cos(a), hy = L * 0.6, yh = hy * Math.cos(a) - fd * Math.sin(a), zh = -hy * Math.sin(a) - fd * Math.cos(a), legA = a + deg(8), zf = zh - yh * Math.tan(legA);
    const at = (y) => new V3(0, y * Math.cos(a), -y * Math.sin(a));
    return { easel, a, L, w: W, ft, d: Math.max(0.2, -zf + 0.02), hinge: new V3(0, yh, zh), foot: new V3(0, 0.012, zf), B: at(ft), T: at(L - ft), M: at(L / 2) };
  }
  const L = H - 0.12, py = 0.1 + L / 2, d = Math.max(0.36, 2 * ((L / 2) * Math.abs(Math.sin(a)) + fd) + 0.06), cz = -d / 2;
  const at = (y) => new V3(0, py + (y - L / 2) * Math.cos(a), cz - (y - L / 2) * Math.sin(a) + (fd / 2) * Math.cos(a));
  return { easel, a, L, w: W - 2 * FMIR_POST - 0.016, ft, d, py, B: at(ft), T: at(L - ft), M: at(L / 2) };
}
function fmirShape(form, w, h) {
  if (form === 'oval') { const s = new THREE.Shape(); s.absellipse(0, h / 2, w / 2, h / 2, 0, Math.PI * 2, false, 0); return s; }
  if (form === 'arch') { const s = new THREE.Shape(), r = Math.min(w / 2, h / 2); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; }
  return roundRect(w, h, form === 'round' ? Math.min(0.12, w * 0.22, h * 0.22) : Math.min(0.004, w * 0.05));
}
function fmirrorGeo(group, W, D, H) {
  const own = meshIn(group), f = fmirLay(W, H), form = dv('form') || 'rect', fm = frameMatOf(dv('fmat'), mats.foam), fd = FMIR_FD, ft = f.ft, L = f.L, w = f.w;
  const g = new THREE.Group(); group.add(g);
  if (f.easel) { g.position.set(0, 0, 0); g.rotation.x = -f.a; }
  else { g.position.set(0, f.py, -f.d / 2); g.rotation.x = -f.a; }
  const P = new THREE.Group(); P.position.set(0, f.easel ? 0 : -L / 2, f.easel ? 0 : fd / 2); g.add(P); const G = meshIn(P);
  part('프레임', 'Frame');
  G(new THREE.ExtrudeGeometry(fmirShape(form, w, L), { depth: fd - 0.006, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -fd), fm); // the body behind the glass
  const lip = fmirShape(form, w, L); // the rim round the glass, standing proud of it
  const hp = new THREE.Path(fmirShape(form, w - 2 * ft, L - 2 * ft).getPoints(64).map((pt) => new THREE.Vector2(pt.x, pt.y + ft))); lip.holes.push(hp);
  G(new THREE.ExtrudeGeometry(lip, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.006), fm);
  part('거울', 'Mirror');
  const glass = planarMirror(new THREE.ShapeGeometry(fmirShape(form, w - 2 * ft + 0.004, L - 2 * ft + 0.004), 64).translate(0, ft - 0.002, -0.004)); glass.userData.own = true; P.add(glass); // you, in it
  part('받침', 'Stand');
  if (f.easel) {
    const h = f.hinge, ft0 = f.foot, dy = h.y - ft0.y, dz = h.z - ft0.z, len = Math.hypot(dy, dz);
    own(new THREE.BoxGeometry(0.05, len, 0.018).rotateX(Math.atan2(dz, dy)).translate(0, (h.y + ft0.y) / 2, (h.z + ft0.z) / 2 - 0.009), fm); // the back leg
    own(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 16).rotateZ(Math.PI / 2).translate(0, h.y, h.z - 0.004), steel); // its hinge
    for (const sx of [-1, 1]) G(new THREE.BoxGeometry(0.04, 0.012, 0.02).translate(sx * (w / 2 - 0.04), 0.006, -fd / 2), mats.stemBlack); // rubber feet that keep it from sliding
  } else {
    const ph = f.py + 0.03, pz = -f.d / 2, px = W / 2 - FMIR_POST / 2;
    for (const sx of [-1, 1]) {
      own(new THREE.BoxGeometry(FMIR_POST, ph, FMIR_POST).translate(sx * px, ph / 2, pz), fm); // a post
      own(new RoundedBoxGeometry(FMIR_POST + 0.01, 0.03, f.d, 2, 0.008).translate(sx * px, 0.015, pz), fm); // its foot, front to back
      own(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 20).rotateZ(Math.PI / 2).translate(sx * (w / 2 + 0.008), f.py, pz), steel); // the pivot knob
    }
  }
  part();
  group.userData.focus = f.M.clone(); group.userData.fmir = { B: f.B.clone(), T: f.T.clone(), M: f.M.clone() };
}
/* a self-order kiosk (product frame: its front at z 0, the floor or counter at y 0). The screen in portrait, in a black bezel, tilted back
   on a hinge along its bottom edge; under it the payment unit: a QR scanner and the receipt slot on the left, the card terminal standing
   out on the right. With the stand: on a column over a flat base plate, the payment unit at about 95 cm; without: set straight on a counter */
const KIOSK_SCR = { 21: [0.268, 0.476], 24: [0.299, 0.531], 27: [0.336, 0.598], 32: [0.398, 0.708] }; // portrait display areas, m
function kioskLay() {
  const on = dv('kstand') !== 'off', [dw, dh] = KIOSK_SCR[dv('kscr')] || KIOSK_SCR[24], t = deg(clamp(+dv('ktilt') || 0, 0, 45));
  const sw = dw + 0.04, hs = dh + 0.09, st = 0.05, pmH = on ? 0.24 : 0.2, yP = on ? 0.95 : pmH, zf = 0.035, zp = -zf - 0.005; // the bezel round the display (a deeper chin below it); the hinge just behind the unit's front
  const W = sw, up = new V3(0, Math.cos(t), -Math.sin(t)), back = new V3(0, Math.sin(t), Math.cos(t)).negate();
  const top = new V3(0, yP, zp).addScaledVector(up, hs), topBack = top.clone().addScaledVector(back, st);
  const H = Math.max(top.y, topBack.y), D = on ? Math.max(0.5, -topBack.z + 0.08) : Math.max(0.3, -topBack.z + 0.04);
  const touch = new V3(0, yP, zp).addScaledVector(up, 0.05 + dh / 2); // the middle of the display
  return { on, dw, dh, sw, hs, st, pmH, yP, zf, zp, t, W, D, H, up, touch };
}
function kioskGeo(group, W0, D0, H0) {
  // size always from the screen, stand and tilt: the payment unit is exactly as wide as the screen
  const k = kioskLay(), W = k.W, D = k.D, own = meshIn(group), M = mats.foam, R = Math.max(0.0005, clamp(+dv('krad') || 0, 0, 40) / 1000), rb = (w, h, d, x, y, z, m, r = 0.01) => own(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.98).translate(x, y, z), m);
  const pmD = 0.2, y0 = k.yP - k.pmH;
  // the payment unit
  rb(W, k.pmH, pmD, 0, y0 + k.pmH / 2, -k.zf - pmD / 2, M, R); // the unit: as wide as the screen, its corners at the chosen radius
  const fz = -k.zf + 0.001, lx = -W * 0.24, rx = W / 2 - 0.022 - 0.055;
  const qy = y0 + k.pmH * 0.62; rb(0.07, 0.085, 0.006, lx, qy, fz, mats.trim, 0.008); rb(0.044, 0.044, 0.004, lx, qy + 0.006, fz + 0.002, darkGloss, 0.003); // the QR / barcode scanner: a dark window in a grey surround
  rb(0.12, 0.006, 0.004, lx, y0 + k.pmH * 0.2, fz, darkGloss, 0.002); rb(0.13, 0.012, 0.01, lx, y0 + k.pmH * 0.2 - 0.009, fz + 0.004, M, 0.004); // the receipt slot over its lip
  const tw = 0.11, th = k.pmH - 0.03, ty = y0 + k.pmH / 2; rb(tw, th, k.zf + 0.01, rx, ty, -k.zf / 2 - 0.005, M, R); // the card terminal, standing out of the front, inside the unit's outline
  rb(0.08, 0.012, 0.004, rx, ty + th / 2 - 0.002, -k.zf / 2, darkGloss, 0.002); // the card slot along its top
  rb(0.07, 0.05, 0.003, rx, ty + th * 0.18, 0.0005, darkGloss, 0.004); // its small landscape screen
  rb(0.06, 0.045, 0.003, rx, ty - th * 0.24, 0.0005, mats.trim, 0.012); // the tap-to-pay pad
  // the screen, hinged along its bottom edge and tilted back
  const g = new THREE.Group(); g.position.set(0, k.yP, k.zp); g.rotation.x = -k.t; group.add(g); const so = meshIn(g);
  so(new RoundedBoxGeometry(k.sw, k.hs, k.st, 3, Math.min(R, k.st / 2 - 0.001)).translate(0, k.hs / 2, -k.st / 2), darkGloss); // the black bezel
  so(new RoundedBoxGeometry(k.sw - 0.004, k.hs - 0.004, k.st * 0.7, 3, Math.min(R, k.st * 0.35 - 0.001)).translate(0, k.hs / 2, -k.st * 0.65), M); // the shell behind it, in the body's colour
  so(new THREE.PlaneGeometry(k.dw, k.dh).translate(0, 0.05 + k.dh / 2, 0.0006), userImgMat('screen', k.dw, k.dh) || screenLit()); // the display: your image, or lit
  so(new RoundedBoxGeometry(k.sw * 0.7, Math.min(0.3, k.hs * 0.45), 0.08, 3, Math.min(R, 0.039)).translate(0, Math.min(0.3, k.hs * 0.45) / 2, -k.st - 0.03), M); // the hinge housing behind its lower half
  group.userData.ctrlZ = k.touch.z; group.userData.ctrlTilt = k.t; // you touch the display, set back by the tilt
  if (!k.on) { rb(W, 0.012, Math.max(pmD, D - 0.02), 0, 0.006, -Math.max(pmD, D - 0.02) / 2, M, Math.min(R, 0.005)); return; } // a foot under it on the counter
  // the column and the base plate
  const cw = Math.min(W * 0.7, 0.3), cd = 0.16; rb(cw, y0 - 0.012, cd, 0, 0.012 + (y0 - 0.012) / 2, -k.zf - 0.03 - cd / 2, M, R);
  const bw = W, base = new THREE.Shape(); { const hw = bw / 2, fw = hw * 0.82, r = Math.max(0.002, Math.min(R, 0.06)); base.moveTo(-fw + r, 0); base.lineTo(fw - r, 0); base.quadraticCurveTo(fw, 0, fw + 0.004, -r); base.lineTo(hw, -D + r); base.quadraticCurveTo(hw, -D, hw - r, -D); base.lineTo(-hw + r, -D); base.quadraticCurveTo(-hw, -D, -hw, -D + r); base.lineTo(-fw - 0.004, -r); base.quadraticCurveTo(-fw, 0, -fw + r, 0); } // a plate wider at the back
  own(new THREE.ExtrudeGeometry(base, { depth: 0.012, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, 0.012, 0), M);
}
/* a park bench (seat frame: its front at z 0, H the seat's top): wooden slats across two cast-metal side frames (a third under a long one),
   the back of slats leaning back 15°, armrests on the side frames */
const BENCH_SD = 0.45; // the seat's depth, front to back
function benchGeo(group, W, D, H, M) {
  if (dv('bkind') === 'entry') return entryBenchGeo(group, W, D, H);
  const own = meshIn(group), iron = frameMatOf(dv('fmat'), mats.foam), wood = dv('bslat') === 'solid' ? M : TOP_MAT.wood;
  const back = dv('bback') !== 'off', arms = dv('barm') !== 'off', sd = Math.min(BENCH_SD, D - 0.03), bk = deg(15), bh = 0.42, st = 0.028;
  const bar = (a, b, w, t, m) => { const d = new V3().subVectors(b, a), l = d.length(); own(new RoundedBoxGeometry(w, l, t, 2, Math.min(w, t) * 0.3).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), m); };
  const ys = H - st, bz0 = -sd + 0.03, up = new V3(0, Math.cos(bk), -Math.sin(bk)), b0 = new V3(0, ys + 0.03, bz0), bTop = b0.clone().addScaledVector(up, bh);
  const frames = [-1, 1].map((s) => s * (W / 2 - 0.09)); if (W > 1.4) frames.push(0);
  for (const x of frames) { // a side frame: front leg, back leg (running on up as the back's support), the rail under the seat, a foot rail
    const side = Math.abs(x) > 0.01, fw = 0.045, ft = 0.035;
    bar(new V3(x, 0, -0.05), new V3(x, ys, -0.06), fw, ft, iron);
    bar(new V3(x, 0, -sd + 0.02), new V3(x, ys, bz0), fw, ft, iron);
    bar(new V3(x, ys - 0.02, -0.03), new V3(x, ys - 0.02, -sd + 0.01), ft, fw, iron);
    bar(new V3(x, 0.06, -0.07), new V3(x, 0.06, -sd + 0.04), 0.03, 0.025, iron);
    if (back) bar(b0.clone().setX(x), bTop.clone().setX(x).addScaledVector(up, 0.02), fw, ft, iron);
    if (arms && side) { const ay = H + 0.22; bar(new V3(x, ys, -0.06), new V3(x, ay, -0.08), 0.035, 0.03, iron); bar(new V3(x, ay, -0.02), new V3(x, ay, -sd + 0.05), 0.05, 0.035, iron); } // the armrest on its post
  }
  const n = 5, sw = (sd - 0.01) / n; // the seat slats, a little gap between, the front one rounded over
  for (let i = 0; i < n; i++) own(new RoundedBoxGeometry(W, st, sw - 0.012, 2, 0.008).translate(0, ys + st / 2, -0.005 - sw * (i + 0.5)), wood);
  if (back) for (let i = 0; i < 3; i++) { const c = b0.clone().addScaledVector(up, 0.11 + i * 0.12); own(new RoundedBoxGeometry(W, 0.095, 0.024, 2, 0.008).rotateX(-bk).translate(0, c.y + 0.02 * Math.sin(bk), c.z + 0.02 * Math.cos(bk)), wood); } // the back slats, on the front of the supports
}
function signStandGeo(group, W, D, H) {
  const own = meshIn(group), [a, b] = SIGN_SIZES[dv('ssize') || 'A3'], land = dv('sorient') === 'land', pw = (land ? b : a) / 1000, ph = (land ? a : b) / 1000, bw = 0.02, fd = 0.018, cz = -D / 2;
  const blk = frameMatOf(dv('fmat'), mats.foam), R = Math.min(W, D) / 2, fh = ph + 2 * bw, fw = pw + 2 * bw, fy = H - fh;
  own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(R - 0.01, 0), new THREE.Vector2(R, 0.012), new THREE.Vector2(R * 0.9, 0.032), new THREE.Vector2(0.03, 0.04), new THREE.Vector2(0, 0.04)], 64).translate(0, 0, cz), blk); // the base
  const mid = 0.04 + (fy - 0.04) * 0.48;
  own(new THREE.CylinderGeometry(0.016, 0.016, mid - 0.04, 24).translate(0, 0.04 + (mid - 0.04) / 2, cz), blk); // the lower tube
  own(new THREE.CylinderGeometry(0.012, 0.012, fy - mid + 0.03, 24).translate(0, mid + (fy - mid + 0.03) / 2, cz), blk); // the upper one, slid out to the height
  own(new THREE.CylinderGeometry(0.022, 0.02, 0.05, 24).translate(0, mid, cz), blk); // the locking collar
  const fr = [[0, fh / 2 - bw / 2, fw, bw], [0, -fh / 2 + bw / 2, fw, bw], [-fw / 2 + bw / 2, 0, bw, fh], [fw / 2 - bw / 2, 0, bw, fh]];
  for (const [x, y, w, h] of fr) own(new RoundedBoxGeometry(w, h, fd, 2, 0.004).translate(x, fy + fh / 2 + y, cz), blk); // the snap frame
  own(new THREE.BoxGeometry(pw, ph, 0.004).translate(0, fy + fh / 2, cz - 0.002), mats.paper); // the back board
  const im = userImgMat('sign', pw, ph) || mats.paper;
  own(new THREE.PlaneGeometry(pw, ph).translate(0, fy + fh / 2, cz + 0.0005), im); // the poster, under its clear cover
  own(new THREE.PlaneGeometry(pw, ph).translate(0, fy + fh / 2, cz + 0.004), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false }));
}
function aboardGeo(group, W, D, H) {
  const own = meshIn(group), fm = frameMatOf(dv('fmat'), mats.foam), fw = 0.022, sl = Math.atan2(D / 2, H), len = H / Math.cos(sl), cz = -D / 2;
  for (const s of [1, -1]) {
    const g = new THREE.Group(); g.position.set(0, H, cz); g.rotation.x = s * sl; group.add(g); const G = meshIn(g);
    for (const sx of [-1, 1]) G(new THREE.BoxGeometry(fw, len, fw).translate(sx * (W / 2 - fw / 2), -len / 2, 0), fm);
    for (const y of [-fw / 2, -len * 0.92]) G(new THREE.BoxGeometry(W, fw, fw).translate(0, y, 0), fm);
    const iw = W - 2 * fw, ih = len * 0.92 - fw * 1.5, front = s < 0, im = (front && userImgMat('aboard', iw, ih)) || mats.paper; // the panel leaning toward the person: its outer face carries the image
    G(new THREE.BoxGeometry(iw, ih, 0.003).translate(0, -fw - ih / 2, -s * 0.004), front ? [mats.paper, mats.paper, mats.paper, mats.paper, im, mats.paper] : mats.paper);
  }
  for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.008, 0.008, D * 0.55).translate(sx * (W / 2 - fw / 2), H * 0.45, cz), fm); // the stays
}
/* a four-door fridge: tall doors over short drawers in two columns, a dark seam between; the top right door swings open on its outer hinge */
function fridgeGeo(group, W, D, H) {
  const fd = dv('fdoor'), two = fd === '2' || fd === '2t', topZ = fd === '2t', W1 = W, G = two ? new THREE.Group() : group; // two doors: only the right column of the four-door (the fridge door above, the freezer below)
  if (two) { G.position.x = -W / 2; group.add(G); W *= 2; }
  const own = meshIn(G), dD = 0.05, body = D - dD, base = 0.05, split = base + (H - base) * (topZ ? 0.64 : 0.38), g = 0.004, cw = W / 2;
  // the fridge (behind the door that opens) and the freezer: the fridge above the freezer, or (a studio fridge) the small freezer on top
  const fy0 = topZ ? base : split, fy1 = topZ ? split : H, zy0 = topZ ? split : 0, zy1 = topZ ? H : split;
  const zf = -dD, wt = 0.03, cav = new THREE.MeshStandardMaterial({ color: 0xf3f4f5, roughness: 0.55 }), shelfM = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ec, roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false });
  if (topZ) own(new THREE.BoxGeometry(cw - 0.002, base, body).translate(cw / 2, base / 2, zf - body / 2), mats.foam); // under the fridge
  own(two ? new RoundedBoxGeometry(cw - 0.002, zy1 - zy0, body, 2, 0.006).translate(cw / 2, (zy0 + zy1) / 2, zf - body / 2) : new RoundedBoxGeometry(W - 0.004, split, body, 2, 0.006).translate(0, split / 2, zf - body / 2), mats.foam); // the freezer below
  if (!two) own(new RoundedBoxGeometry(cw - 0.002, H - split, body, 2, 0.006).translate(-cw / 2, split + (H - split) / 2, zf - body / 2), mats.foam); // behind the closed left door
  { // the fridge behind the right door: white walls, glass shelves, two crisper drawers at the bottom, a light at the top
    const x0 = 0.001, x1 = W / 2 - 0.002, cx = (x0 + x1) / 2, iw = x1 - x0 - 2 * wt, y0 = fy0, y1 = fy1 - 0.002, ih = y1 - y0 - 2 * wt, id = body - wt;
    own(new THREE.BoxGeometry(x1 - x0, y1 - y0, wt).translate(cx, (y0 + y1) / 2, -D + wt / 2), mats.foam); own(new THREE.BoxGeometry(iw, ih, 0.002).translate(cx, (y0 + y1) / 2, -D + wt + 0.001), cav); // back: the cabinet's own colour outside, white inside
    own(new THREE.BoxGeometry(x1 - x0, wt, body).translate(cx, y1 - wt / 2, zf - body / 2), mats.foam); own(new THREE.BoxGeometry(iw, 0.002, id).translate(cx, y1 - wt - 0.001, zf - id / 2 - 0.002), cav); // top
    own(new THREE.BoxGeometry(x1 - x0, wt, body).translate(cx, y0 + wt / 2, zf - body / 2), mats.foam); own(new THREE.BoxGeometry(iw, 0.002, id).translate(cx, y0 + wt + 0.001, zf - id / 2 - 0.002), cav); // floor
    for (const x of [x0 + wt / 2, x1 - wt / 2]) own(new THREE.BoxGeometry(wt, y1 - y0, body).translate(x, (y0 + y1) / 2, zf - body / 2), mats.foam);
    for (const x of [x0 + wt + 0.001, x1 - wt - 0.001]) own(new THREE.BoxGeometry(0.002, ih, id).translate(x, (y0 + y1) / 2, zf - id / 2 - 0.002), cav);
    const dh = Math.min(0.2, ih * 0.2); // crisper drawers
    for (const sx of [-1, 1]) own(new RoundedBoxGeometry(iw / 2 - 0.012, dh, id - 0.05, 2, 0.006).translate(cx + sx * (iw / 4), y0 + wt + dh / 2 + 0.004, zf - (id - 0.05) / 2 - 0.02), shelfM);
    const n = 3, sp = (ih - dh - 0.02) / (n + 1);
    for (let i = 1; i <= n; i++) own(new THREE.BoxGeometry(iw - 0.004, 0.006, id - 0.03).translate(cx, y0 + wt + dh + 0.02 + sp * i, zf - (id - 0.03) / 2 - 0.004), shelfM);
    own(new THREE.BoxGeometry(iw * 0.6, 0.008, 0.03).translate(cx, y1 - wt - 0.006, zf - id * 0.35), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 })); // the light
  }
  own(new THREE.BoxGeometry(two ? cw - 0.01 : W - 0.02, base, 0.02).translate(two ? cw / 2 : 0, base / 2, -dD - 0.02), darkGloss); // the toe kick
  own(new THREE.BoxGeometry(two ? cw - 0.005 : W - 0.01, 0.012, dD - 0.004).translate(two ? cw / 2 : 0, split, -dD / 2), darkGloss); // the line between doors and drawers
  const panel = (g2, w, h, x, y) => own(new RoundedBoxGeometry(w, h, dD - 0.004, 2, 0.004).translate(x, y, -dD / 2), mats.foam);
  if (!two) panel(G, cw - g, split - base - 0.012, -cw / 2, base + (split - base) / 2); panel(G, cw - g, (topZ ? H : split) - (topZ ? split : base) - 0.012, cw / 2, topZ ? (split + H) / 2 : base + (split - base) / 2); // lower doors (with the freezer on top: the freezer door)
  if (!two) panel(G, cw - g, H - split - 0.012, -cw / 2, split + (H - split) / 2); // the top left door
  const door = new THREE.Group(); door.position.set(W / 2, 0, 0); G.add(door);
  meshIn(door)(new RoundedBoxGeometry(cw - g, fy1 - fy0 - 0.012, dD - 0.004, 2, 0.004).translate(-cw / 2, (fy0 + fy1) / 2, -dD / 2), mats.foam);
  meshIn(door)(new THREE.BoxGeometry(cw - g - 0.02, fy1 - fy0 - 0.04, 0.004).translate(-cw / 2, (fy0 + fy1) / 2, -dD - 0.004), mats.cup); // the inner liner, seen when open
  for (let i = 0; i < 4; i++) { const y = fy0 + 0.08 + i * (fy1 - fy0 - 0.16) / 3.4; meshIn(door)(new THREE.BoxGeometry(cw - g - 0.07, 0.07, 0.07).translate(-cw / 2, y + 0.035, -dD - 0.04), shelfM); } // the door bins
  if (!two) own(new THREE.BoxGeometry(0.006, H - base - 0.01, dD - 0.01).translate(0, base + (H - base) / 2, -dD / 2), darkGloss); // the centre seam
  // bar handles by the seam, standing off the doors with room for the fingers: long on the upper doors, short at the top of the lower ones
  const FR_PULL = 0.048; // a fridge's bar handles stand well off the doors: a big hand's fingers round behind them clear of the door
  const uh = Math.min(topZ ? 0.2 : 0.42, (fy1 - fy0) * 0.4), lh = Math.min(0.22, (zy1 - Math.max(zy0, base)) * 0.5), hy = Math.min(H - 0.1, S.ctrl / 1000, fy1 - 0.04 - uh / 2), hx = 0.035;
  const pull = (g, x, y0, y1) => { const X = kit(g, mats.frame); X.rod(new V3(x, y0, FR_PULL), new V3(x, y1, FR_PULL), 0.006); for (const py of [y0 + 0.012, y1 - 0.012]) X.rod(new V3(x, py, -0.001), new V3(x, py, FR_PULL), 0.004); };
  pull(door, hx - W / 2, hy - uh / 2, hy + uh / 2); if (!two) pull(G, -hx, hy - uh / 2, hy + uh / 2); // the upper doors (the right one swings with its door)
  for (const sx of two ? [1] : [-1, 1]) { if (topZ) pull(G, sx * hx, split + 0.03, split + 0.03 + lh); else pull(G, sx * hx, split - 0.03 - lh, split - 0.03); } // short, by the line between the doors
  group.userData.door = { g: door, max: deg(70), hinge: new V3(W1 / 2, 0, 0), hold: true };
  group.userData.handle = new V3(two ? hx - W1 / 2 : hx, hy, FR_PULL); group.userData.handleR = 0.006;
}
/* a tower air conditioner: a slim column (square or round), dark vents down its front edges, a round display up top */
function standAcGeo(group, W, D, H) {
  const own = meshIn(group), round = dv('form') === 'cyl', base = 0.04, dy = S.ctrl / 1000, dr = Math.min(W * 0.36, 0.11);
  if (round) { own(stadiumPlate(W, D, H - base, Math.min(0.006, W / 10, D / 10)).applyMatrix4(ON_DECK).translate(0, base, 0), mats.foam); own(stadiumPlate(W * 0.92, D * 0.92, base).applyMatrix4(ON_DECK).translate(0, 0, -D * 0.04), darkGloss); } // round, or a stadium when deeper than wide
  else {
    own(new RoundedBoxGeometry(W, H - base, D, 3, 0.006).translate(0, base + (H - base) / 2, -D / 2), mats.foam);
    own(new THREE.BoxGeometry(W - 0.02, base, D - 0.02).translate(0, base / 2, -D / 2), darkGloss);
    for (const sx of [-1, 1]) own(new THREE.BoxGeometry(0.012, H * 0.62, 0.004).translate(sx * (W / 2 - 0.016), base + H * 0.38, 0.0015), darkGloss); // the vents down the front edges
  }
  const fz = round ? 0.0015 : 0.0015; // the display, round, on the front
  own(new THREE.CylinderGeometry(dr, dr, 0.006, 64).rotateX(Math.PI / 2).translate(0, dy, fz), mats.trim);
  own(new THREE.TorusGeometry(dr, 0.003, 8, 64).translate(0, dy, fz + 0.003), darkGloss);
}
/* a wall air conditioner: a long rounded body, the outlet underneath at the front, the vane over it swinging down and out when it runs */
function wallAcGeo(group, W, D, H) {
  const own = meshIn(group), vh = H * 0.22, bh = H - vh * 0.4;
  if (dv('form') === 'cyl') { // a round body: a long drum, its ends capped, the outlet and vane under its front
    own(stadiumPlate(D, bh, W, Math.min(0.004, D / 8, bh / 8)).rotateY(Math.PI / 2).translate(-W / 2, vh * 0.4, -D / 2), mats.foam); // round ends of a fixed radius: deeper or taller, it grows straight, not into an oval
  } else own(new RoundedBoxGeometry(W, bh, D, 4, Math.min(0.012, H * 0.06)).translate(0, vh * 0.4 + bh / 2, -D / 2), mats.foam);
  own(new THREE.BoxGeometry(W - 0.06, 0.01, D * 0.5).translate(0, vh * 0.4, -D * 0.3), darkGloss); // the outlet's dark mouth
  const vane = new THREE.Group(); vane.position.set(0, vh * 0.4 + vh * 0.55, 0.002); group.add(vane);
  meshIn(vane)(new RoundedBoxGeometry(W - 0.05, vh * 1.1, 0.008, 2, 0.003).translate(0, -vh * 0.55, -0.004), mats.foam);
  const ly = H * 0.7, rr = Math.min(D, bh) / 2, yc = vh * 0.4 + bh / 2, dy = Math.max(0, Math.abs(ly - yc) - Math.max(0, bh / 2 - rr)), lz = dv('form') === 'cyl' ? -rr + Math.sqrt(Math.max(0, rr * rr - dy * dy)) : 0; // on the round body, set back where its face curves away
  own(new THREE.BoxGeometry(0.03, 0.006, 0.003).translate(W * 0.36, ly, lz + 0.0015), mats.cup); // a small light
  group.userData.door = { g: vane, max: deg(55), axis: 'x', sign: -1, hinge: new V3(0, vane.position.y, 0), auto: true };
}
/* a picture frame: your picture in a frame (or on its own as a board), hung or stood on a table on a back leg */
const frameLeanMax = () => Math.floor((Math.atan(Math.max(0, 0.62 * S.h - 15) / (S.d + 0.32 * S.h)) * 180) / Math.PI); // its leg, from 62% up its back to the table, can prop it back only so far
function frameGeo(group, W, D, H) {
  const own = meshIn(group), on = dv('fon') !== 'off', t = on ? Math.min((+dv('ft') || 18) / 1000, Math.min(W, H) * 0.3) : 0, m = propMat(), table = S.place !== 'wall';
  const g = new THREE.Group(); group.add(g); const ownG = meshIn(g);
  const ln = deg(clamp(+(dv('lean') ?? 9), 0, frameLeanMax()));
  if (table && !laidFlat()) { g.position.set(0, 0, -D); g.rotation.x = -ln; g.position.z = -D * 0.2; } // leaning back a little (laid flat: as it is)
  if (on) { // four bars, mitred look kept simple: top and bottom full width, sides between
    ownG(new THREE.BoxGeometry(W, t, D).translate(0, H - t / 2, -D / 2), m); ownG(new THREE.BoxGeometry(W, t, D).translate(0, t / 2, -D / 2), m);
    for (const sx of [-1, 1]) ownG(new THREE.BoxGeometry(t, H - 2 * t, D).translate(sx * (W / 2 - t / 2), H / 2, -D / 2), m);
  }
  const iw = W - 2 * t, ih = H - 2 * t, im = userImgMat('frame', iw, ih) || new THREE.MeshStandardMaterial({ color: 0xeceae6, roughness: 0.9 });
  ownG(new THREE.BoxGeometry(iw, ih, 0.003).translate(0, H / 2, on ? -D * 0.55 : -0.0015), [mats.paper, mats.paper, mats.paper, mats.paper, im, mats.paper]); // the picture
  ownG(new THREE.BoxGeometry(iw, ih, 0.002).translate(0, H / 2, -D + 0.001), m); // the back board
  if (table && !laidFlat()) { // the leg behind: from the back, high up, down and back to the table, propping the frame as it leans
    const top = new V3(0, H * 0.62, -D - 0.002), zb = -D - H * 0.32, bot = new V3(0, Math.max(0.004, Math.tan(ln) * -zb), zb), v = top.clone().sub(bot);
    ownG(new THREE.BoxGeometry(Math.min(0.04, W * 0.2), v.length(), 0.004).rotateX(Math.atan2(v.z, v.y)).translate((top.x + bot.x) / 2, (top.y + bot.y) / 2, (top.z + bot.z) / 2), m);
  }
}
/* a cushion compact: a glossy black case; the lid lifts on its back hinge to a mirror, the cushion and its puff inside */
/* a snowman: its balls stacked on one axis, each sunk a little into the one below; scaled to the size boxes */
function snowmanGeo(group, W, D, H) {
  const own = meshIn(group), b = snowBalls(), kx = W / (Math.max(...b.d) / 1000), ky = H / (b.h / 1000), mat = propMat();
  b.d.forEach((d, i) => { // the bottom one cut flat underneath to stand on, the top one cut flat on top if asked (each closed with a disc)
    const dm = d / 1000, c = i ? 0 : b.c / 1000, t = i === b.d.length - 1 ? b.t / 1000 : 0;
    own(ballGeo(dm * kx, dm * kx, dm * ky, c * ky, t * ky).translate(0, (b.y[i] / 1000 - dm / 2 + c) * ky, -D / 2), mat);
  });
}
/* a sitting teddy bear (H from its seat to the top of its ears); up to 20 cm a keyring rides on its head: a little loop, a short chain, a split ring */
function teddyGeo(group, W, D, H) {
  const own = meshIn(group), cz = -D / 2, fur = mats.foam, pale = new THREE.MeshStandardMaterial({ color: mats.foam.color.clone().lerp(new THREE.Color(0xffffff), 0.32), roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x241c1a, roughness: 0.35 }), sx = W / (0.62 * H), sz = D / (0.55 * H);
  const S3 = (r, x, y, z, k = [1, 1, 1], m = fur) => own(new THREE.SphereGeometry(r, 32, 22).scale(k[0] * sx, k[1], k[2] * sz).translate(x * sx, y, cz + z * sz), m);
  const limb = (a, b, r, m = fur) => { const v = new V3().subVectors(b, a), g = new THREE.CapsuleGeometry(r, v.length(), 8, 20); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.clone().normalize())); g.translate((a.x + b.x) / 2 * sx, (a.y + b.y) / 2, cz + ((a.z + b.z) / 2) * sz); g.scale(1, 1, 1); return own(g, m); };
  S3(0.235 * H, 0, 0.28 * H, -0.02 * H, [1, 1.2, 0.86]); // the body, pear-round, sitting on its seat
  S3(0.15 * H, 0, 0.27 * H, 0.1 * H, [1, 1.1, 0.5], pale); // the tummy patch
  S3(0.2 * H, 0, 0.74 * H, 0, [1.05, 0.95, 0.95]); // the head
  for (const s of [-1, 1]) {
    S3(0.075 * H, s * 0.15 * H, 0.925 * H, -0.02 * H, [1, 1, 0.55]); // ears: their tops are its height
    S3(0.045 * H, s * 0.15 * H, 0.925 * H, 0.012 * H, [1, 1, 0.4], pale);
    S3(0.016 * H, s * 0.07 * H, 0.79 * H, 0.17 * H, [1, 1, 1], dark); // eyes
    limb(new V3(s * 0.19 * H, 0.48 * H, 0), new V3(s * 0.25 * H, 0.28 * H, 0.1 * H), 0.06 * H); // arms, resting forward
    limb(new V3(s * 0.11 * H, 0.1 * H, 0.04 * H), new V3(s * 0.15 * H, 0.08 * H, 0.2 * H), 0.075 * H); // legs straight out in front, sitting
    own(new THREE.CylinderGeometry(0.052 * H, 0.052 * H, 0.012 * H, 28).rotateX(Math.PI / 2).scale(sx, 1, sz).translate(s * 0.15 * H * sx, 0.08 * H, cz + 0.27 * H * sz + 0.003 * H), pale); // the foot pads
  }
  S3(0.085 * H, 0, 0.695 * H, 0.15 * H, [1, 0.78, 0.75], pale); // the muzzle
  S3(0.026 * H, 0, 0.725 * H, 0.21 * H, [1.2, 0.85, 0.8], dark); // the nose
  if (S.h > 200) return;
  // the keyring: sized as real ones are, whatever the bear's size (a 25 mm split ring, 7 mm links)
  const met = mats.metal, top = 0.928 * H, link = (y, rot) => own(new THREE.TorusGeometry(0.0032, 0.0008, 8, 20).scale(1, 1.45, 1).rotateY(rot).translate(0, y, cz - 0.004 * sz), met);
  own(new THREE.TorusGeometry(0.0028, 0.0009, 8, 20).rotateY(Math.PI / 2).translate(0, top + 0.002, cz - 0.004 * sz), met); // the loop sewn into the head
  for (let i = 0; i < 3; i++) link(top + 0.0068 + i * 0.0072, i % 2 ? 0 : Math.PI / 2);
  own(new THREE.TorusGeometry(0.0125, 0.0011, 10, 48).translate(0, top + 0.0068 + 3 * 0.0072 + 0.009, cz - 0.004 * sz), met); // the split ring
}
function cushionGeo(group, W, D, H) {
  if (S.style === 'shadow') return shadowGeo(group, W, D, H); // an eyeshadow palette
  const own = meshIn(group), sq = dv('form') === 'cube', bh = H * 0.56, lh = H - bh, rr = Math.max(0, (+dv('rad') || 0) / 1000), cm = propMat();
  const body = (w, d, h) => { const e = Math.min(rr, h / 2 - 0.0003, Math.min(w, d) / 2 - 0.0005); return sq ? (e > 0 ? new RoundedBoxGeometry(w, h, d, 4, e).translate(0, h / 2, -d / 2) : new THREE.BoxGeometry(w, h, d).translate(0, h / 2, -d / 2)) : stadiumPlate(w, d, h, Math.max(0.0001, e)).applyMatrix4(ON_DECK); }; // its edges rounded as set
  own(body(W, D, bh), cm);
  own(body(W * 0.84, D * 0.84, 0.002).translate(0, bh - 0.0015, -D * 0.08), new THREE.MeshStandardMaterial({ color: 0xe6c9ad, roughness: 0.95 })); // the cushion
  own(body(W * 0.8, D * 0.8, 0.004).translate(0, bh, -D * 0.1), new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.85 })); // the puff on it
  own(new THREE.BoxGeometry(W * 0.7, 0.0012, 0.012).translate(0, bh + 0.0046, -D / 2), darkGloss); // its strap (dark)
  const lid = new THREE.Group(); lid.position.set(0, bh, (-D + 0.004)); group.add(lid); // hinged at the edge away from the face, so the mirror opens toward it
  meshIn(lid)(body(W * 1.005, D * 1.005, lh).translate(0, 0, (D - 0.004) + D * 0.0025), cm);
  meshIn(lid)(body(W * 0.8, D * 0.8, 0.0012).translate(0, -0.0007, (D - 0.004) - D * 0.1), mats.metal); // the mirror inside
  { const mp = mirrorPane(W * 0.8 - 0.002, D * 0.8 - 0.002, !sq); mp.position.set(0, -0.0009, 0.5 * D - 0.004); lid.add(mp); } // its glass, reflecting the face over it
  topDecal(lid, 'cosm', W * 0.86, D * 0.86, lh, (D - 0.004) + D * 0.0025 - D / 2, !sq); // your image on the lid
  group.userData.door = { g: lid, max: deg(100), axis: 'x', sign: -1, hinge: new V3(0, bh, (-D + 0.004)), auto: true };
}
/* a corrugated parcel box: kraft board, the top flaps meeting along the middle under a strip of tape that runs down the front and back */
function parcelGeo(group, W, D, H) {
  const own = meshIn(group), tw = Math.min(0.05, W * 0.14), ov = Math.min(0.07, H * 0.3);
  own(new RoundedBoxGeometry(W, H, D, 2, 0.002).translate(0, H / 2, -D / 2), S.color ? Object.assign(mats.kraft.clone(), { color: new THREE.Color(S.color) }) : mats.kraft); // kraft, or the colour picked (a printed box)
  own(new THREE.BoxGeometry(W - 0.004, 0.0008, 0.0016).translate(0, H + 0.0002, -D / 2), mats.seam); // where the flaps meet
  own(new THREE.BoxGeometry(tw, 0.0006, D + 0.0012).translate(0, H + 0.0006, -D / 2), mats.tape); // tape over the seam
  for (const z of [0.0006, -D - 0.0006]) own(new THREE.BoxGeometry(tw, ov, 0.0006).translate(0, H - ov / 2, z), mats.tape); // down the front and back
}
/* a bowl turned on a lathe: a foot ring, the wall curving out to the rim (deep and round for rice, wider for soup, flared and shallow for the plate-like bowl), its inside following */
function bowlGeo(group, W, D, H) {
  if ((dv('btype') || 'plate') === 'plate') { // a plain dinner plate: a low foot ring, a flat well, a wide rim rising gently to the edge, the same thickness all through
    const R = W / 2, t = Math.min(0.0045, H * 0.2), fh = Math.min(0.006, H * 0.22), rw = R * 0.64, wy = fh + t, pts = [new THREE.Vector2(0, fh * 0.5), new THREE.Vector2(R * 0.4, fh * 0.5), new THREE.Vector2(R * 0.4, 0), new THREE.Vector2(R * 0.46, 0), new THREE.Vector2(R * 0.5, fh)];
    const rim = (u) => [rw + (R - rw) * u, wy - t + (H - wy + t) * (0.15 * u + 0.85 * u * u)];
    for (let i = 0; i <= 16; i++) { const [x, y] = rim(i / 16); pts.push(new THREE.Vector2(x, y)); }
    pts.push(new THREE.Vector2(R - t * 0.2, H + t * 0.15));
    for (let i = 16; i >= 0; i--) { const [x, y] = rim(i / 16); pts.push(new THREE.Vector2(x - t * 0.5, y + t)); }
    pts.push(new THREE.Vector2(0, wy));
    meshIn(group)(new THREE.LatheGeometry(pts, 96).translate(0, 0, -D / 2), propMat()); plateDecal(group, rw * 0.92, wy + 0.0004, -D / 2); return;
  }
  const R = W / 2, ty = dv('btype') || 'shallow', [fr, p] = { rice: [0.46, 2.4], soup: [0.42, 2], shallow: [0.5, 1.5] }[ty], rf = R * fr, fh = Math.min(0.008, H * 0.14), t = Math.min(0.004, R * 0.05), pts = [new THREE.Vector2(0, 0.003), new THREE.Vector2(rf * 0.86, 0.003), new THREE.Vector2(rf * 0.86, 0), new THREE.Vector2(rf, 0), new THREE.Vector2(rf, fh)];
  const r = (u) => rf + (R - rf) * (1 - Math.pow(1 - u, p));
  for (let i = 1; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(r(u), fh + u * (H - fh))); }
  pts.push(new THREE.Vector2(R - t, H));
  for (let i = 23; i >= 0; i--) { const u = i / 24, y = fh + t + u * (H - fh - t); pts.push(new THREE.Vector2(Math.max(0.001, r(u) - t), y)); }
  pts.push(new THREE.Vector2(0, fh + t));
  meshIn(group)(new THREE.LatheGeometry(pts, 72).translate(0, 0, -D / 2), propMat()); plateDecal(group, Math.max(0.005, rf - t) * 0.9, fh + t + 0.0004, -D / 2);
}
function plateDecal(group, r, y, zc) { const im = userImgMat('plate', 1, 1); if (!im) return; const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2).translate(0, y, zc), im); m.userData.own = true; m.userData.decal = true; group.add(m); } // your image in the middle of a plate or bowl
/* a glass jar: the body (round or square) narrowing at the shoulder to a short neck, a metal screw lid with fine ridges on it */
function jarGeo(group, W, D, H) {
  const own = meshIn(group), sq = dv('form') === 'cube', lh = Math.min(0.022, H * 0.15), neck = W * (sq ? 0.78 : 0.8), bh = H - lh;
  const body = sq ? new RoundedBoxGeometry(W, bh * 0.86, D, 4, Math.min(0.008, W * 0.1)).translate(0, bh * 0.43, -D / 2) : new THREE.CylinderGeometry(W / 2, W / 2, bh * 0.86, 64).translate(0, bh * 0.43, -D / 2);
  own(body, mats.glass);
  own(new THREE.CylinderGeometry(neck / 2, sq ? W * 0.5 : W / 2, bh * 0.1, sq ? 4 : 64, 1, true).rotateY(sq ? Math.PI / 4 : 0).scale(sq ? 1.41 * 0.72 : 1, 1, sq ? 1.41 * 0.72 : 1).translate(0, bh * 0.91, -D / 2), mats.glass); // the shoulder
  own(new THREE.CylinderGeometry(neck / 2, neck / 2, bh * 0.04 + 0.002, 48, 1, true).translate(0, bh * 0.98, -D / 2), mats.glass); // the neck
  own(new THREE.CylinderGeometry(neck / 2 + 0.003, neck / 2 + 0.003, lh, 64).translate(0, bh + lh / 2 - 0.001, -D / 2), mats.foam); // the lid, in the product's colour (the glass stays clear)
  for (let i = 0; i < 3; i++) own(new THREE.TorusGeometry(neck / 2 + 0.003, 0.0006, 6, 64).rotateX(Math.PI / 2).translate(0, bh + lh * (0.25 + i * 0.25), -D / 2), mats.foam); // its grip ridges
  if (sq) frontDecal(group, 'glass', W * 0.8, bh * 0.5, bh * 0.43, 0); else wrapDecal(group, 'glass', W / 2, W / 2, bh * 0.43, bh * 0.5, -D / 2); // your label
}
/* a storage trolley: four posts on castors, two to four trays between them, a push bar standing up behind at the handle height */
function trolleyGeo(group, W, D, H) {
  const own = meshIn(group), n = +dv('tiers') || 2, ch = Math.min(0.075, H * 0.1), pr = 0.009, m = propMat(), wr = ch * 0.42, hb = luggageHandle() / S.scale;
  for (const sx of [-1, 1]) for (const sz of [0, 1]) {
    const x = sx * (W / 2 - 0.02), z = -0.02 - sz * (D - 0.04);
    own(new THREE.CylinderGeometry(pr, pr, H - ch, 14).translate(x, ch + (H - ch) / 2, z), steel); // the post
    own(new THREE.CylinderGeometry(wr, wr, 0.02, 20).rotateZ(Math.PI / 2).translate(x, wr, z - 0.01), mats.tire); // the castor wheel
    own(new THREE.BoxGeometry(0.026, ch - wr, 0.016).translate(x, wr + (ch - wr) / 2 + 0.004, z), steel); // its fork
  }
  const one = n === 1, sp = (H - ch - 0.02) / n;
  for (let i = 0; i < n; i++) { // a tray: a bottom and a low rim (one tier: a single tray up top, no board over it)
    const rh = Math.min(0.09, sp * 0.4), y = one ? H - rh - 0.006 : ch + 0.02 + i * sp, tw = W - 0.03, td = D - 0.03;
    own(new RoundedBoxGeometry(tw, 0.006, td, 2, 0.0025).translate(0, y, -D / 2), m);
    for (const s of [-1, 1]) { own(new THREE.BoxGeometry(tw, rh, 0.004).translate(0, y + rh / 2, -D / 2 + s * (td / 2 - 0.002)), m); own(new THREE.BoxGeometry(0.004, rh, td).translate(s * (tw / 2 - 0.002), y + rh / 2, -D / 2), m); }
  }
  if (!one) own(new RoundedBoxGeometry(W - 0.012, 0.014, D - 0.012, 2, 0.004).translate(0, H - 0.007, -D / 2), m); // the top board across the posts
  const zb = 0.03; // the push bar on the side toward the person: two uprights off the front posts, the grip across
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.02); own(new THREE.CylinderGeometry(pr * 0.8, pr * 0.8, hb - H + 0.06, 12).translate(x, H - 0.06 + (hb - H + 0.06) / 2, zb), m); own(new THREE.CylinderGeometry(pr * 0.8, pr * 0.8, zb + 0.02, 12).rotateX(Math.PI / 2).translate(x, H - 0.06, (zb - 0.02) / 2), m); }
  own(new THREE.CylinderGeometry(0.014, 0.014, W - 0.04, 20).rotateZ(Math.PI / 2).translate(0, hb, zb), m); // the grip, in the trolley's material
}
/* reclining seats: where the backrest and the headrest's pad are (unscaled, in the product's frame), from the sliders */
const rotX = (v, a) => new V3(v.x, v.y * Math.cos(a) - v.z * Math.sin(a), v.y * Math.sin(a) + v.z * Math.cos(a));
function carseatFrame(W, D, H) {
  const rec = deg(+dv('recline') || 22), hh = (+dv('headH') || 0) / 1000, ha = deg(+dv('headA') || 0), piv = new V3(0, H - 0.06, -D + 0.1);
  const head = new V3(0, 0.62 + hh, 0.02), at = (y) => piv.clone().add(rotX(head.clone().add(rotX(new V3(0, y, 0.05), ha)), -rec));
  return { rec, hh, ha, piv, head, pad: at(0.1), padT: at(0.2), padB: at(0), wheels: dv('wheels') === 'on' };
}
function loungeFrame(W, D, H) {
  const rec = deg(+dv('recline') || 38), tilt = deg(+dv('tilt') || 0), ha = deg(+dv('headA') || 0), sp = new V3(0, H, -0.04), sd = Math.min(0.56, D - 0.24);
  const bp = sp.clone().add(rotX(new V3(0, -0.05, -sd), -tilt)), head = new V3(0, clamp((+dv('headH') || 470) / 1000, 0.4, 0.75), 0), at = (y) => bp.clone().add(rotX(head.clone().add(rotX(new V3(0, y, 0.05), ha)), -rec)), pad = at(0.15), padT = at(0.295), padB = at(0.005);
  const og = (+dv('otGap') || 0) / 1000;
  return { rec, tilt, ha, sp, sd, bp, head, pad, padT, padB, arms: dv('arms') !== 'off', arm: (+dv('armH') || 520) / 1000, ott: dv('ottoman') !== 'off', oz: og + 0.27, oh: 0.4 };
}
/* a car seat: a bucket with side bolsters, the backrest reclined, a headrest on two posts that slides up and tilts; on rails as in a car,
   or up on a mobility scooter's deck with four wheels and a tiller */
function carseatGeo(group, W, D, H, M) {
  const own = meshIn(group), f = carseatFrame(W, D, H), dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.6 }), fm = frameMat(dark), sd = D - 0.1, sz = -0.02 - sd / 2, iw = W * 0.6, bw = (W - iw) / 2;
  const rb = (w, h, d, x, y, z, m, r = 0.025) => own(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.98).translate(x, y, z), m);
  rb(iw, 0.09, sd, 0, H - 0.045, sz, M); // the seat cushion
  for (const s of [-1, 1]) rb(bw, 0.13, sd * 0.92, s * (iw + bw) / 2, H - 0.02, sz - 0.02, M, 0.04); // its side bolsters
  rb(W - 0.008, 0.06, sd + 0.04, 0, H - 0.12, sz - 0.01, dark, 0.02); // the shell under it (a hair narrower than the bolsters: no flicker on the sides)
  const bk = new THREE.Group(); bk.position.copy(f.piv); bk.rotation.x = -f.rec; group.add(bk); const bo = meshIn(bk);
  const brb = (w, h, d, x, y, z, m, r = 0.03) => bo(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.98).translate(x, y, z), m);
  brb(iw, 0.58, 0.09, 0, 0.32, 0.055, M); for (const s of [-1, 1]) brb(bw, 0.5, 0.15, s * (iw + bw) / 2, 0.28, 0.05, M, 0.05); brb(W - 0.008, 0.64, 0.05, 0, 0.32, -0.015, dark, 0.03); // the backrest, its bolsters, its shell
  const hd = new THREE.Group(); hd.position.copy(f.head); hd.rotation.x = f.ha; bk.add(hd); const ho = meshIn(hd);
  for (const s of [-1, 1]) { const len = f.hh + 0.08; ho(new THREE.CylinderGeometry(0.006, 0.006, len, 12).translate(s * 0.07, -len / 2 + 0.03, 0.02), steel); } // the posts, out by as far as it is raised
  ho(new RoundedBoxGeometry(W * 0.52, 0.2, 0.1, 3, 0.035).translate(0, 0.1, 0.05), M); // the pad
  if (!f.wheels) { // on rails, as bolted in a car
    group.userData.bikeBars = null;
    for (const s of [-1, 1]) { rb(0.035, 0.03, D + 0.1, s * W * 0.3, 0.015, -D / 2, fm, 0.005); for (const z of [-0.08, -D + 0.12]) { const h = Math.max(0.01, H - 0.15 - 0.03); rb(0.04, h, 0.05, s * W * 0.3, 0.03 + h / 2, z, fm, 0.005); } }
    return;
  }
  const dy = 0.2, dz0 = -D - 0.08, dz1 = 0.54; rb(W + 0.14, 0.05, dz1 - dz0, 0, dy - 0.025, (dz0 + dz1) / 2, fm, 0.02); // the deck the feet rest on
  for (const sx of [-1, 1]) for (const z of [dz0 + 0.13, dz1 - 0.1]) { own(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 32).rotateZ(Math.PI / 2).translate(sx * (W / 2 + 0.11), 0.11, z), mats.tire || dark); own(new THREE.CylinderGeometry(0.05, 0.05, 0.072, 20).rotateZ(Math.PI / 2).translate(sx * (W / 2 + 0.11), 0.11, z), steel); }
  own(new THREE.CylinderGeometry(0.03, 0.03, Math.max(0.01, H - 0.15 - dy), 20).translate(0, (dy + H - 0.15) / 2, sz), fm); // the seat post
  const t1 = new V3(0, H + 0.3, f.piv.z + 0.14 + 0.32), t0 = new V3(0, dy, dz1 - 0.14), kn = new V3(0, t1.y - 0.07, 0); // the tiller: a nearly upright column from just behind the front wheels, then a short stem leaning back to a bar over the lap, where the seated hands rest on it
  kn.z = Math.max(t1.z + 0.02, Math.min(t0.z, t0.z - Math.tan(deg(20)) * (kn.y - t0.y)));
  const rod = (a, b, r0, r1, m) => { const l = a.distanceTo(b); own(new THREE.CylinderGeometry(r0, r1, l, 16).rotateX(Math.atan2(b.z - a.z, b.y - a.y)).translate(0, (a.y + b.y) / 2, (a.z + b.z) / 2), m); };
  rod(t0, kn, 0.03, 0.036, fm); rod(kn, t1, 0.024, 0.03, fm); own(new THREE.SphereGeometry(0.03, 16, 12).translate(0, kn.y, kn.z), fm); // the column, the bend, the stem
  rb(W * 0.5 + 0.1, 0.16, 0.05, 0, dy + 0.11, t0.z + 0.03, fm, 0.02); // the front shield over the column's foot
  own(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 16).rotateZ(Math.PI / 2).translate(0, t1.y, t1.z), dark);
  rb(0.16, 0.06, 0.1, 0, t1.y + 0.02, t1.z + 0.02, dark, 0.02);
  for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 16).rotateZ(Math.PI / 2).translate(sx * 0.2, t1.y, t1.z), mats.tire || dark); // the grips
  group.userData.bikeBars = { x: 0.2, y: t1.y, z: t1.z, r: 0.018 }; // the hands on them, as on a bicycle's
}
/* a lounge chair: moulded plywood shells (seat, back, head) holding leather cushions, the arms on the seat, a five-star swivel base;
   the back reclines, the headrest tilts on it, the seat tips back; the ottoman in front on its own four-star base */
function loungeGeo(group, W, D, H, M) {
  const own = meshIn(group), f = loungeFrame(W, D, H), leather = dv('mat') === 'solid' ? M : TOP_MAT.leather; // the cushions in the product's colour
  const wv = dv('wood'), wood = wv === 'solid' ? M : new THREE.MeshStandardMaterial({ color: { walnut: 0x5a3a24, cherry: 0x8e4f2f, oak: 0xb98a58, ebony: 0x232020, white: 0xefece6 }[wv] || 0x5a3a24, roughness: wv === 'white' ? 0.4 : 0.5 }), alu = frameMat(steel), cr = clamp((+dv('crad') || 45) / 1000, 0.002, 0.05), sw = Math.min(W, 0.9) - 0.12;
  const rbIn = (o) => (w, h, d, x, y, z, m, r = 0.03) => o(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.98).translate(x, y, z), m);
  const rb = rbIn(own), zc = -D * 0.52;
  const star = (n, R, y0, x0, z0) => { for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n + (n === 4 ? Math.PI / 4 : 0), e = new V3(x0 + R * Math.sin(a), 0.03, z0 + R * Math.cos(a)); const m = new THREE.Mesh(tubeGeo, alu); seg(m, new V3(x0, y0, z0), e, 0.02); m.castShadow = true; m.userData.own = true; group.add(m); own(new THREE.CylinderGeometry(0.022, 0.024, 0.016, 16).translate(e.x, 0.008, e.z), new THREE.MeshStandardMaterial({ color: 0x222222 })); } };
  star(5, 0.38, 0.11, 0, zc); own(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 24).translate(0, 0.17, zc), alu); // the swivel base and its column
  const sg = new THREE.Group(); sg.position.copy(f.sp); sg.rotation.x = -f.tilt; group.add(sg); const s = rbIn(meshIn(sg));
  s(sw, 0.025, f.sd + 0.03, 0, -0.115, -f.sd / 2, wood, 0.012); s(sw - 0.04, 0.1, f.sd, 0, -0.05, -f.sd / 2, leather, cr); s(sw - 0.08, 0.006, 0.01, 0, 0.0, -f.sd * 0.55, new THREE.MeshStandardMaterial({ color: 0x0c0c0c })); // the seat shell, its cushion, a tuft seam
  own(new THREE.CylinderGeometry(0.05, 0.06, Math.max(0.02, f.sp.y - 0.13 - 0.25), 20).translate(0, 0.25 + Math.max(0.02, f.sp.y - 0.13 - 0.25) / 2, zc), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); // the spindle under the seat
  const bg = new THREE.Group(); bg.position.copy(f.bp); bg.rotation.x = -f.rec; group.add(bg); const b = rbIn(meshIn(bg));
  const bl = f.head.y; b(sw + 0.04, bl - 0.01, 0.025, 0, (bl - 0.01) / 2, -0.06, wood, 0.012); b(sw - 0.04, bl - 0.03, 0.1, 0, (bl - 0.01) / 2, 0, leather, cr); b(sw - 0.08, 0.006, 0.01, 0, (bl - 0.01) / 2, 0.051, new THREE.MeshStandardMaterial({ color: 0x0c0c0c })); // the back shell, its cushion
  const hg = new THREE.Group(); hg.position.copy(f.head); hg.rotation.x = f.ha; bg.add(hg); const h = rbIn(meshIn(hg));
  h(sw - 0.02, 0.3, 0.025, 0, 0.15, -0.06, wood, 0.012); h(sw - 0.08, 0.29, 0.1, 0, 0.15, 0, leather, cr); // the headrest shell and cushion
  for (const sx of [-1, 1]) { b(0.03, 0.07, 0.008, sx * sw * 0.25, bl - 0.03, -0.076, alu, 0.002); h(0.03, 0.07, 0.008, sx * sw * 0.25, 0.03, -0.076, alu, 0.002); } // the two metal straps behind, joining the headrest to the back
  if (f.arms && group === holder) group.userData.loungeArms = { ax: sw / 2 + 0.035, y: f.arm + 0.035, z: -0.17 }; // where a sitter's hands rest
  if (f.arms) for (const sx of [-1, 1]) { // the arms on the seat's sides, leather pads on plywood
    const ax = sx * (sw / 2 + 0.035), z0 = -0.12, z1 = -0.12 - 0.42; rb(0.09, 0.022, 0.44, ax, f.arm - 0.035, (z0 + z1) / 2, wood, 0.01); rb(0.08, 0.04, 0.42, ax, f.arm - 0.005, (z0 + z1) / 2, leather, 0.018);
    const m = new THREE.Mesh(tubeGeo, new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); seg(m, new V3(ax, f.arm - 0.045, -0.36), new V3(sx * (sw / 2 - 0.02), f.sp.y - 0.15, -0.38), 0.014); m.castShadow = true; m.userData.own = true; group.add(m);
  }
  if (!f.ott) return;
  const oz = f.oz, ow = Math.min(sw, 0.66); star(4, 0.3, 0.1, 0, oz); own(new THREE.CylinderGeometry(0.035, 0.04, 0.21, 20).translate(0, 0.185, oz), alu); // the ottoman on its own base, the column up into it
  const og = new THREE.Group(); og.position.set(0, f.oh, oz); og.rotation.x = deg(-4); group.add(og); const o = rbIn(meshIn(og));
  o(ow, 0.025, 0.53, 0, -0.105, 0, wood, 0.012); o(ow - 0.05, 0.1, 0.5, 0, -0.05, 0, leather, cr); o(ow - 0.09, 0.006, 0.01, 0, 0.0, 0, new THREE.MeshStandardMaterial({ color: 0x0c0c0c }));
}
/* a toilet against the wall (−D): a tapering pedestal, the bowl's rim, the seat ring on it at H, the lid up against the tank, a dual
   flush button on the tank's lid */
const TOILET_LID = { a: null }; // how far the lid is up (0 shut, 1 up against the tank), kept across rebuilds
/* a grab bar off the wall: a loop of 34 mm satin steel tube, upper and lower rails joined round the front, on a flange at the wall */
function grabBar(group, x, y, zw, len) {
  const own = meshIn(group), m = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, metalness: 0.75, roughness: 0.3 }), r = 0.017, gap = 0.1, zf = zw + len, pts = [];
  pts.push(new V3(x, y - gap, zw + 0.02)); for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; pts.push(new V3(x, y - gap / 2 + Math.sin(a) * gap / 2, zf - gap / 2 + Math.cos(a) * gap / 2)); } pts.push(new V3(x, y, zw + 0.02));
  const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1])); own(new THREE.TubeGeometry(path, 80, r, 12, false), m);
  own(new RoundedBoxGeometry(0.08, gap + 0.1, 0.02, 2, 0.006).translate(x, y - gap / 2, zw + 0.01), m); // the flange on the wall
}
function toiletGeo(group, W, D, H, M) { // a close-coupled toilet: a skirted bowl to the wall, a flat seat, its lid up against the tank, the tank on the back deck
  const own = meshIn(group), white = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.28 }), rw = W / 2, td = 0.19, rimY = H - 0.024, N = 72;
  const tankF = -D + td, hingeZ = tankF + 0.036, riw = rw * 0.6, ril = Math.max(0.11, Math.min(0.15, (-hingeZ - 0.1) / 2)), zcb = -(0.055 + ril); // the opening: an egg under the seat's hole
  const dShape = (hw, zf, zb, n = 6) => { const aF = Math.min(hw * 1.3, (zf - zb) * 0.6), zc = zf - aF, bB = zc - zb, out = []; // a D: round at the front, squared off at the back
    for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t); out.push(sn >= 0 ? [hw * c, zc + aF * sn] : [hw * Math.sign(c) * Math.abs(c) ** (2 / n), zc - bB * Math.abs(sn) ** (2 / n)]); } return out; };
  const egg = (w, l, zc) => Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; return [w * Math.cos(t), zc + l * Math.sin(t)]; });
  const geo = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const strip = (A, ya, B, yb, flip) => { const pos = [], idx = []; for (let i = 0; i < N; i++) pos.push(A[i][0], ya, A[i][1]); for (let i = 0; i < N; i++) pos.push(B[i][0], yb, B[i][1]);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; flip ? idx.push(i, N + i, j, j, N + i, N + j) : idx.push(i, j, N + i, j, N + j, N + i); } return geo(pos, idx); };
  // the body: a D in plan, drawn in toward the floor, its back flat to the wall
  const L = 14, rings = []; for (let k = 0; k <= L; k++) { const u = k / L, y = rimY * u; rings.push([y, dShape(rw * (0.74 + 0.26 * u ** 0.6), -0.006 - 0.055 * (1 - u ** 0.7), -D + 0.012)]); }
  const pos = [], idx = []; rings.forEach(([y, R]) => R.forEach(([x, z]) => pos.push(x, y, z)));
  for (let k = 0; k < L; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, p = k * N; idx.push(p + i, p + N + i, p + j, p + j, p + N + i, p + N + j); }
  own(geo(pos, idx), M);
  const rimOut = rings[L][1]; own(strip(rimOut, rimY, egg(riw, ril, zcb), rimY, true), M); // the deck round the opening, back under the tank
  own(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(riw - 0.002, 0.24, ril - 0.002).translate(0, rimY, zcb), Object.assign(M.clone(), { side: THREE.BackSide })); // the bowl, seen from inside
  own(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(riw * 0.5, 1, ril * 0.45).translate(0, rimY - 0.17, zcb + 0.02), new THREE.MeshStandardMaterial({ color: 0xbcd3dd, roughness: 0.08 })); // the water
  // the seat: a flat D with an egg-shaped hole, from the front of the rim back to the hinge
  const sOut = dShape(rw - 0.004, -0.004, hingeZ - 0.012, 5), sIn = egg(riw + 0.006, ril + 0.006, zcb), st = 0.026, M2 = M; // seat and lid: closed solids, every face wound outward: solid all round, seen from any side
  own(strip(sOut, rimY + 0.004 + st, sIn, rimY + 0.004 + st, true), M2); own(strip(sOut, rimY + 0.004, sIn, rimY + 0.004, false), M2); /* its top and underside */ own(strip(sOut, rimY + 0.004, sOut, rimY + 0.004 + st, true), M2); own(strip(sIn, rimY + 0.004, sIn, rimY + 0.004 + st, false), M2); // and its outer and inner edges
  for (const [bx, bz] of [[-rw * 0.55, -0.07], [rw * 0.55, -0.07], [-rw * 0.6, hingeZ - 0.06], [rw * 0.6, hingeZ - 0.06]]) own(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 12).translate(bx, rimY + 0.0015, bz), M2); // the bumpers it rests on
  for (const sx of [-1, 1]) { own(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 16).rotateZ(Math.PI / 2).translate(sx * rw * 0.42, rimY + 0.012, hingeZ), steel); } // the hinges
  // the lid, up: hinged at the seat's back, leaning a little back onto the tank's front edge
  const lid = new THREE.Group(); lid.position.set(0, rimY + 0.006 + st, hingeZ); lid.rotation.x = -deg(92) * (TOILET_LID.a ?? 0); group.add(lid); group.userData.toiletLid = lid; // shut by default; Play lifts it
  { // a moulded lid: a flat underside, a rounded edge, its top domed gently up to the middle
    const lOut = dShape(rw - 0.002, -0.002 - hingeZ, -0.008, 5), cz = (lOut[N / 4][1] + lOut[3 * N / 4][1]) / 2, lp = [], li = [];
    const prof = [[0.99, 0], [1, 0.006], [1, 0.02], [0.99, 0.027], [0.965, 0.032], [0.9, 0.037], [0.75, 0.041], [0.5, 0.043], [0.25, 0.044]]; // a 2 cm skirt round the edge, domed to 4.4 cm
    lp.push(0, 0, cz); prof.forEach(([f, y]) => lOut.forEach(([x, z]) => lp.push(x * f, y, cz + (z - cz) * f))); lp.push(0, 0.0445, cz);
    const top = 1 + prof.length * N;
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; li.push(0, 1 + j, 1 + i); li.push(top, 1 + (prof.length - 1) * N + i, 1 + (prof.length - 1) * N + j); }
    for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = 1 + k * N, b = a + N; li.push(a + i, a + j, b + i, a + j, b + j, b + i); }
    for (let i = 0; i < li.length; i += 3) { const t = li[i + 1]; li[i + 1] = li[i + 2]; li[i + 2] = t; } // wound outward (the faces were inside out: only the underside showed, the lid looked paper-thin)
    meshIn(lid)(geo(lp, li), M2); // the seat and lid in the product's colour, as the bowl
  }
  // the tank on the back deck: square-ish, its lid lipped over, a chrome lever on its front left
  const tw = Math.max(W * 0.94, 0.34), th = 0.36;
  own(new RoundedBoxGeometry(tw, th, td - 0.006, 4, 0.03).translate(0, rimY + th / 2, -D + td / 2 + 0.002), M);
  own(new RoundedBoxGeometry(tw + 0.012, 0.03, td + 0.006, 4, 0.012).translate(0, rimY + th + 0.012, -D + td / 2 + 0.002), M);
  const lv = new V3(-tw / 2 - 0.004, rimY + th - 0.055, tankF - 0.032), lt = new V3(-tw / 2 - 0.03, lv.y, tankF + 0.002); // on the tank's side, by its front corner, clear of the lid
  own(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 20).rotateZ(Math.PI / 2).translate(lv.x, lv.y, lv.z), steel);
  { const d = new V3().subVectors(lt, lv), l = d.length(); own(new RoundedBoxGeometry(0.012, 0.01, l, 2, 0.004).translate(0, 0, l / 2).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), d.normalize())).translate(lv.x, lv.y, lv.z), steel); } // the flush lever
  if (dv('bidet') === 'on') { // a bidet seat: its unit across the back of the seat, its control panel out at the right
    const bw = Math.min(tw, W * 0.92), bz0 = tankF + 0.004, bz1 = hingeZ + 0.03, by = rimY + 0.004;
    own(new RoundedBoxGeometry(bw, 0.075, bz1 - bz0 + 0.02, 4, 0.025).translate(0, by + 0.0375, (bz0 + bz1) / 2), M);
    own(new THREE.BoxGeometry(bw * 0.5, 0.004, 0.004).translate(0, by + 0.05, bz1 + 0.01), new THREE.MeshBasicMaterial({ color: 0x7fc7ff })); // its light strip
    const px = rw + 0.035, pz = zcb + 0.02, pl = 0.2; own(new RoundedBoxGeometry(0.05, 0.03, pl, 3, 0.01).translate(px, rimY + 0.03, pz), M); own(new RoundedBoxGeometry(0.03, 0.02, 0.05, 2, 0.006).translate(px - 0.02, rimY + 0.012, pz - pl / 2 + 0.03), M); // the side panel on its arm
    const bm = new THREE.MeshStandardMaterial({ color: 0x8f949a, roughness: 0.4 }); for (let i = 0; i < 4; i++) own(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16).translate(px, rimY + 0.046, pz - pl / 2 + 0.03 + i * 0.04), i === 0 ? new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.4 }) : bm); // its buttons, stop in red
  }
  if (DET_ON && dv('grab') === 'lwall') { const own = meshIn(group), m = new THREE.MeshStandardMaterial({ color: 0xd2d6da, metalness: 0.4, roughness: 0.3 }), r = 0.016, wx = 0.42, bx = wx - 0.065, y0 = 0.7, zb = -D + 0.15, zf = -D + 0.75, yt = 1.3; // an L-shaped bar on the side wall, 42 cm from the toilet's centre: 70 cm up along the side, rising at the front to 130 cm
    own(new THREE.BoxGeometry(0.012, 1.6, 1.2).translate(wx + 0.006, 0.8, -D + 0.6), new THREE.MeshStandardMaterial({ color: 0xe4e2dd, roughness: 0.9 })); // the side wall it is fixed to
    const path = new THREE.CurvePath(), c = 0.06; path.add(new THREE.LineCurve3(new V3(bx, y0, zb), new V3(bx, y0, zf - c))); path.add(new THREE.QuadraticBezierCurve3(new V3(bx, y0, zf - c), new V3(bx, y0, zf), new V3(bx, y0 + c, zf))); path.add(new THREE.LineCurve3(new V3(bx, y0 + c, zf), new V3(bx, yt, zf)));
    own(new THREE.TubeGeometry(path, 60, r, 12, false), m);
    for (const [y, z] of [[y0, zb], [y0, zf - 0.12], [yt, zf]]) { own(new THREE.CylinderGeometry(0.012, 0.012, wx - bx, 12).rotateZ(Math.PI / 2).translate((wx + bx) / 2, y, z), m); own(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 24).rotateZ(Math.PI / 2).translate(wx - 0.005, y, z), m); } // posts out from the wall, round flanges
    for (const [y, z] of [[y0, zb], [yt, zf]]) own(new THREE.SphereGeometry(r, 12, 8).translate(bx, y, z), m); } // capped ends
  else   if (DET_ON && dv('grab') && dv('grab') !== 'off') for (const sx of dv('grab') === 'both' ? [-1, 1] : [1]) grabBar(group, sx * 0.35, 0.7, -D, 0.72); // fold-down grab bars on the wall behind, 70 cm apart, 70 cm up
}
/* a bicycle, in the seat's frame (the rider faces +z, the front wheel's front at z 0, the back wheel's back at −D): the key points
   from its size. W the handlebar's width, D the length over the wheels, H the saddle's top off the ground */
const BIKE_WHEEL = { 12: { r: 0.155, len: 880 }, 14: { r: 0.18, len: 970 }, 16: { r: 0.205, len: 1100 }, 20: { r: 0.254, len: 1450 }, 24: { r: 0.305, len: 1600 }, 26: { r: 0.33, len: 1680 }, 27.5: { r: 0.345, len: 1720 }, '700c': { r: 0.35, len: 1740 } }; // the tyre's outside radius (m), the bike's length (mm)
function bikeFrame(W, D, H) {
  if (dv('cycle') === 'scooter') { // a step-through scooter: small wheels, the floorboard low between the front apron and the seat, the feet flat on it
    const r = 0.26, zf = -r - 0.06, zr = -D + r + 0.08, deck = 0.3, ha = deg(64), up = new V3(0, Math.sin(ha), -Math.cos(ha)), crown = new V3(0, r + 0.2, zf - 0.08), headTop = crown.clone().addScaledVector(up, 0.48);
    const saddle = new V3(0, H, zr + Math.max(0.3, (zf - zr) * 0.27)), bar = new V3(0, headTop.y + 0.07, headTop.z - 0.05), fz = Math.min(saddle.z + 0.5, zf - 0.38);
    return { scooter: true, r, zf, zr, deck, crown, headTop, saddle, seatTop: saddle.clone(), bar, W, bb: new V3(0, deck, fz), crank: 0, pedR: new V3(-0.11, deck + 0.012, fz), pedL: new V3(0.11, deck + 0.012, fz) };
  }
  if (dv('cycle') === 'jetski') { // a sit-down jet ski: the rider astride the long seat, the feet on the footwells either side, the bar on its column ahead
    const deck = 0.44, sz = -D * 0.56, saddle = new V3(0, H, sz), headTop = new V3(0, H + 0.12, sz + 0.62), bar = new V3(0, H + 0.2, sz + 0.6), fz = sz + 0.2;
    return { jet: true, r: 0.3, zf: 0, zr: -D, deck, crown: new V3(0, deck, sz + 0.75), headTop, saddle, seatTop: saddle.clone(), bar, W: 0.74, bb: new V3(0, deck, fz), crank: 0, pedR: new V3(-0.25, deck + 0.012, fz), pedL: new V3(0.25, deck + 0.012, fz) };
  }
  if (dv('cycle') === 'trike') { // a child's tricycle: pedals on the big front wheel's hub, two small wheels at the back, the saddle between
    const r = clamp(D * 0.17, 0.09, 0.16), rr = r * 0.62, zf = -r - 0.01, zr = -D + rr, crank = clamp(r * 0.5, 0.05, 0.075), bb = new V3(0, r, zf);
    const saddle = new V3(0, H, zf - Math.max(0.2, (D - r - rr) * 0.55)), seatTop = new V3(0, H - 0.07, saddle.z), up = new V3(0, Math.sin(deg(78)), -Math.cos(deg(78))), crown = new V3(0, r * 2 + 0.02, zf - 0.02), headTop = crown.clone().addScaledVector(up, clamp(H * 0.25, 0.06, 0.14));
    const bar = new V3(0, Math.max(headTop.y + 0.05, H + 0.14), headTop.z - 0.08), a = deg(-25);
    return { trike: true, r, rr, zf, zr, bb, crank, saddle, seatTop, crown, headTop, bar, W, pedR: new V3(-0.075, bb.y + crank * Math.sin(a), bb.z + crank * Math.cos(a)), pedL: new V3(0.075, bb.y - crank * Math.sin(a), bb.z - crank * Math.cos(a)) };
  }
  const spin = dv('cycle') === 'spin', bw = spin ? null : BIKE_WHEEL[dv('bwheel')], r = spin ? 0.3 : bw ? Math.min(bw.r, D * 0.24) : clamp(D * 0.2, 0.2, 0.345), zf = -r, zr = -D + r, wb = zf - zr, bb = new V3(0, r - 0.07, zr + Math.min(0.43, wb * 0.42)), sa = deg(73), crank = clamp(r * 0.5, 0.12, 0.172);
  const sy = H - 0.035, saddle = new V3(0, H, bb.z - (sy - bb.y) / Math.tan(sa) - 0.02), seatTop = new V3(0, sy - 0.06, bb.z - (sy - 0.06 - bb.y) / Math.tan(sa));
  const ha = deg(71), up = new V3(0, Math.sin(ha), -Math.cos(ha)), crown = new V3(0, r + 0.06, zf - 0.045), headTop = crown.clone().addScaledVector(up, clamp(0.1 + (H - 0.7) * 0.35, 0.09, 0.2));
  const bar = new V3(0, Math.max(headTop.y + 0.08, H + 0.03), headTop.z - 0.1), a = deg(-25);
  return { spin, r, zf, zr, bb, crank, saddle, seatTop, crown, headTop, bar, W, pedR: new V3(-0.1, bb.y + crank * Math.sin(a), bb.z + crank * Math.cos(a)), pedL: new V3(0.1, bb.y - crank * Math.sin(a), bb.z - crank * Math.cos(a)) }; // the right pedal forward and a little down, the left back and up
}
/* a bicycle: two spoked wheels, a diamond frame in the product's colour, the fork, a saddle on its post at the set height, a flat bar with
   black grips, the cranks and the chainring on the right */
function bikeGeo(group, W, D, H, M) {
  const own = meshIn(group), b = bikeFrame(W, D, H), dark = new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.6 }), tr = 0.016;
  const tube = (a, c, rad = tr, mat = M) => { const d = new V3().subVectors(c, a), L = d.length(); if (L < 1e-4) return; own(new THREE.CylinderGeometry(rad, rad, L, 16).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat); };
  if (b.trike) { trikeGeo(own, tube, b, W, H, M, dark); bikeAcc(group, own, b, W, H, dark); return; }
  if (b.scooter) { scooterGeo(group, own, tube, b, W, H, M, dark); return; }
  if (b.jet) { jetskiGeo(group, own, b, W, H, M, dark); return; }
  const wheel = (z) => {
    own(new THREE.TorusGeometry(b.r - 0.016, 0.016, 12, 64).rotateY(Math.PI / 2).translate(0, b.r, z), mats.tire); // the tyre
    own(new THREE.TorusGeometry(b.r - 0.036, 0.007, 8, 64).rotateY(Math.PI / 2).translate(0, b.r, z), steel); // the rim
    own(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 16).rotateZ(Math.PI / 2).translate(0, b.r, z), steel); // the hub
    const sp = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2, x = i % 2 ? 0.04 : -0.04, L = b.r - 0.04; sp.push([new THREE.CylinderGeometry(0.0012, 0.0012, Math.hypot(L, 0.04), 4).translate(0, Math.hypot(L, 0.04) / 2, 0).rotateZ(Math.atan2(x, L)).rotateX(t), new THREE.Matrix4().makeTranslation(x, b.r, z)]); }
    own(mergeGeo(sp), steel); // the spokes, laced to either side of the hub
  };
  const rear = new V3(0, b.r, b.zr), headLo = b.crown.clone().add(new V3(0, 0.02, 0));
  if (b.spin) { // an indoor exercise bike: the frame on two floor feet, a weighted flywheel under a guard ahead of the cranks, a resistance knob on the top tube
    for (const z of [b.zf + 0.04, b.zr + 0.05]) { own(new RoundedBoxGeometry(0.5, 0.05, 0.08, 3, 0.015).translate(0, 0.025, z), dark); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 16).translate(sx * 0.23, 0.006, z), mats.tire); } // the feet, levelling pads under them
    tube(new V3(0, 0.05, b.zr + 0.05), b.bb, tr * 1.3); tube(new V3(0, 0.05, b.zf + 0.04), headLo, tr * 1.4); // the rear leg up to the bracket, the front leg up to the head
    const fr = 0.2, fz = b.zf + 0.1, fy = fr + 0.08; own(new THREE.CylinderGeometry(fr, fr, 0.035, 48).rotateZ(Math.PI / 2).translate(0, fy, fz), steel); own(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 20).rotateZ(Math.PI / 2).translate(0, fy, fz), dark); for (const sx of [-1, 1]) own(new THREE.CylinderGeometry(fr + 0.02, fr + 0.02, 0.006, 48, 1, false, Math.PI * 0.15, Math.PI * 1.1).rotateZ(Math.PI / 2).translate(sx * 0.03, fy, fz), M); tube(new V3(0, 0.05, b.zf + 0.04), new V3(0, fy, fz), 0.012, dark); // the flywheel and its guard
    tube(new V3(0.04, b.bb.y, b.bb.z), new V3(0.04, fy, fz), 0.006, dark); // the belt
    const kn = b.headTop.clone().lerp(b.crown, 0.35); own(new THREE.CylinderGeometry(0.022, 0.022, 0.035, 20).rotateX(-Math.PI / 2 + 0.5).translate(kn.x, kn.y, kn.z - 0.03), new THREE.MeshStandardMaterial({ color: 0xd8382e, roughness: 0.4 })); // the resistance knob, on the back of the head tube under the bars, out of the knees' way
    { const st = b.headTop.clone().add(new V3(0, b.bar.y - b.headTop.y, 0.02)), cy = st.y + 0.13, cz = st.z + 0.02; own(rodGeo(st, new V3(0, cy - 0.04, cz), 0.012), dark); // the console's post up from the stem
      const g = new THREE.Group(); g.position.set(0, cy, cz); g.rotation.x = 0.55; group.add(g); const o = meshIn(g); // tipped back to face the rider
      o(new RoundedBoxGeometry(0.24, 0.16, 0.03, 3, 0.012).translate(0, 0, 0), dark); o(new THREE.PlaneGeometry(0.2, 0.12).rotateY(Math.PI).translate(0, 0.005, -0.0155), userImgMat('screen', 0.2, 0.12) || screenLit()); } // the console, its screen toward the saddle
  } else { wheel(b.zf); wheel(b.zr); }
  tube(b.bb, b.seatTop, tr); tube(b.bb, headLo, tr * 1.15); tube(b.seatTop.clone().add(new V3(0, -0.02, 0)), b.headTop.clone().add(new V3(0, -0.03, 0)), tr * 0.95); tube(b.crown, b.headTop, tr * 1.3); tube(b.crown.clone().add(new V3(-0.05, 0, 0)), b.crown.clone().add(new V3(0.05, 0, 0)), tr * 0.8); // seat tube, down tube, top tube, head tube, the fork's crown under it
  if (!b.spin) for (const s of [-1, 1]) { const ax = rear.clone().add(new V3(s * 0.065, 0, 0)); tube(b.bb.clone().add(new V3(s * 0.04, 0, 0)), ax, tr * 0.6); tube(b.seatTop.clone().add(new V3(s * 0.02, -0.02, 0)), ax, tr * 0.55); tube(b.crown.clone().add(new V3(s * 0.05, 0, 0)), new V3(s * 0.05, b.r, b.zf), tr * 0.7); } // stays and fork blades
  tube(b.seatTop, b.saddle.clone().add(new V3(0, -0.03, 0.02)), 0.0135, steel); // the seat post, out as far as the saddle height takes it
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.03, 0.005, 0.035, 0.08); sh.quadraticCurveTo(0.085, 0.2, 0.075, 0.27); sh.quadraticCurveTo(0, 0.29, -0.075, 0.27); sh.quadraticCurveTo(-0.085, 0.2, -0.035, 0.08); sh.quadraticCurveTo(-0.03, 0.005, 0, 0);
  own(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 12 }).applyMatrix4(ON_DECK).translate(0, H - 0.038, b.saddle.z + 0.13), dark); // the saddle, its nose forward
  tube(b.headTop, b.headTop.clone().add(new V3(0, b.bar.y - b.headTop.y, 0.02)), 0.014, dark); tube(b.headTop.clone().add(new V3(0, b.bar.y - b.headTop.y, 0.02)), b.bar, 0.014, dark); // the stem up, the bar swept back toward the rider
  const hw = W / 2; tube(new V3(-hw, b.bar.y, b.bar.z), new V3(hw, b.bar.y, b.bar.z), 0.012, dark); // the bar
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.017, 0.017, 0.13, 20).rotateZ(Math.PI / 2).translate(s * (hw - 0.065), b.bar.y, b.bar.z), mats.tire); // the grips
  group.userData.bikeBars = { x: hw - 0.07, y: b.bar.y, z: b.bar.z, r: 0.017 };
  own(new THREE.TorusGeometry(0.095, 0.004, 8, 48).rotateY(Math.PI / 2).translate(-0.055, b.bb.y, b.bb.z), steel); // the chainring, on the right
  own(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 20).rotateZ(Math.PI / 2).translate(0, b.bb.y, b.bb.z), dark); own(new THREE.CylinderGeometry(0.009, 0.009, 0.146, 12).rotateZ(Math.PI / 2).translate(0, b.bb.y, b.bb.z), dark); // the bottom bracket, its axle out to the cranks
  for (const [pd, s] of [[b.pedR, -1], [b.pedL, 1]]) { tube(new V3(s * 0.065, b.bb.y, b.bb.z), new V3(s * 0.065, pd.y, pd.z), 0.008, dark); own(new THREE.BoxGeometry(0.09, 0.022, 0.07).translate(pd.x + s * 0.01, pd.y, pd.z), dark); } // cranks and pedals
  if (b.spin) return;
  if (dv('btrain') === 'on' && b.r <= 0.26) { const tw = 0.06 + b.r * 0.12, tx = Math.max(0.16, b.r * 0.85); for (const s of [-1, 1]) { const ax = new V3(s * 0.06, b.r, b.zr), hub = new V3(s * tx, tw + 0.012, b.zr + 0.03); tube(ax, new V3(s * (tx - 0.02), b.r * 0.55, b.zr + 0.02), 0.009, steel); tube(new V3(s * (tx - 0.02), b.r * 0.55, b.zr + 0.02), hub, 0.009, steel); // the bracket out and down from the rear axle
      own(new THREE.TorusGeometry(tw - 0.012, 0.012, 10, 32).rotateY(Math.PI / 2).translate(hub.x, hub.y, hub.z), mats.tire); own(new THREE.CylinderGeometry(tw - 0.018, tw - 0.018, 0.016, 24).rotateZ(Math.PI / 2).translate(hub.x, hub.y, hub.z), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.5 })); } } // the training wheels, a centimetre off the ground
  bikeAcc(group, own, b, W, H, dark);
}
/* a child's tricycle: the front wheel with the pedals on its hub under a fork, a curved frame back to an axle with two small wheels, the saddle on it */
function trikeGeo(own, tube, b, W, H, M, dark) {
  const disc = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.5 }), wheel = (x, z, r, w) => { own(new THREE.TorusGeometry(r - w / 2, w / 2, 12, 48).rotateY(Math.PI / 2).translate(x, r, z), mats.tire); own(new THREE.CylinderGeometry(r - w * 0.8, r - w * 0.8, w * 0.7, 32).rotateZ(Math.PI / 2).translate(x, r, z), disc); own(new THREE.CylinderGeometry(r * 0.25, r * 0.25, w * 1.1, 20).rotateZ(Math.PI / 2).translate(x, r, z), M); };
  wheel(0, b.zf, b.r, 0.04); const rx = Math.min(W / 2 - 0.02, 0.24); for (const s of [-1, 1]) wheel(s * rx, b.zr, b.rr, 0.035);
  tube(new V3(-rx, b.rr, b.zr), new V3(rx, b.rr, b.zr), 0.012, steel); // the rear axle
  for (const s of [-1, 1]) tube(new V3(s * 0.035, b.r, b.zf), b.crown.clone().add(new V3(s * 0.035, 0, 0)), 0.012); tube(b.crown.clone().add(new V3(-0.035, 0, 0)), b.crown.clone().add(new V3(0.035, 0, 0)), 0.014); // the fork
  tube(b.crown, b.headTop, 0.019); // the head tube
  const mid = new V3(0, b.saddle.y - 0.11, b.saddle.z + 0.02), back = new V3(0, b.rr + 0.05, b.zr + 0.03);
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([b.crown.clone().lerp(b.headTop, 0.4), new V3(0, mid.y + 0.02, (b.crown.z + mid.z) / 2), mid, back]), 40, 0.02, 12, false), M); // the main tube, swept down to the back
  for (const s of [-1, 1]) tube(back, new V3(s * rx * 0.7, b.rr, b.zr), 0.014); // the rear stays out to the axle
  tube(mid, b.saddle.clone().add(new V3(0, -0.03, 0)), 0.013, steel); // the seat post
  own(new RoundedBoxGeometry(0.15, 0.04, 0.17, 3, 0.018).translate(0, b.saddle.y - 0.02, b.saddle.z + 0.01), dark); own(new RoundedBoxGeometry(0.15, 0.1, 0.03, 3, 0.012).rotateX(-0.25).translate(0, b.saddle.y + 0.04, b.saddle.z - 0.08), dark); // a seat with a low back
  const hw = W / 2 * 0.85, stemTop = new V3(0, b.bar.y, b.headTop.z); tube(b.headTop, stemTop, 0.013, steel); tube(stemTop, b.bar, 0.013, steel);
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-hw, b.bar.y + 0.02, b.bar.z - 0.04), new V3(-hw * 0.5, b.bar.y, b.bar.z), new V3(hw * 0.5, b.bar.y, b.bar.z), new V3(hw, b.bar.y + 0.02, b.bar.z - 0.04)]), 32, 0.011, 10, false), steel);
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 16).rotateZ(Math.PI / 2).rotateY(s * 0.4).translate(s * (hw - 0.03), b.bar.y + 0.015, b.bar.z - 0.03), mats.tire);
  holderBars(b, hw - 0.04);
  for (const [pd, s] of [[b.pedR, -1], [b.pedL, 1]]) { tube(new V3(s * 0.05, b.bb.y, b.bb.z), new V3(s * 0.05, pd.y, pd.z), 0.007, dark); own(new THREE.BoxGeometry(0.06, 0.018, 0.045).translate(pd.x + s * 0.005, pd.y, pd.z), dark); } // cranks on the front hub, pedals
}
/* a step-through motor scooter, panel by panel: small cast wheels, a telescopic fork under the front fender, the leg shield curving up from the floorboard to the
   headset (headlight, speedo, mirrors), the body swelling over the engine under a two-level seat, a grab rail and a tail light, the exhaust on the right */
/* a jet ski: a long hull with a pointed bow, a white lower hull and the product's colour on the deck, the seat down the middle, footwells either side, the bar on its column under a small cowl, the jet nozzle at the stern */
function jetskiGeo(group, own, b, W, H, M, dark) {
  const D = -b.zr, hw = W / 2, white = new THREE.MeshStandardMaterial({ color: 0xf2f3f4, roughness: 0.35 }), seatM = new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.8 });
  const plan = (k, cut) => { const sh = new THREE.Shape(); sh.moveTo(-hw * k * 0.86, D * cut); sh.lineTo(hw * k * 0.86, D * cut); sh.quadraticCurveTo(hw * k * 1.02, D * 0.6, hw * k, D * 0.42); sh.quadraticCurveTo(hw * k * 0.75, D * 0.06, 0, D * 0.01); sh.quadraticCurveTo(-hw * k * 0.8, D * 0.08, -hw * k, D * 0.42); sh.quadraticCurveTo(-hw * k * 1.02, D * 0.6, -hw * k * 0.86, D * cut); return sh; }; // y in the shape = distance back from the bow
  const lay = (g, y0) => g.rotateX(Math.PI / 2).scale(1, 1, 1).translate(0, y0, 0); // the shape's y becomes -z (back from the bow), its depth goes down
  const hull = new THREE.ExtrudeGeometry(plan(0.92, 1), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 24 }); lay(hull, 0.3); hull.scale(1, 1, -1); own(hull, white);
  const top = new THREE.ExtrudeGeometry(plan(1, 1), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3, curveSegments: 24 }); lay(top, b.deck); top.scale(1, 1, -1); own(top, M);
  const sl = Math.min(1.25, D * 0.42), sz0 = b.saddle.z; own(new RoundedBoxGeometry(0.25, H - b.deck, sl, 4, 0.1).translate(0, b.deck + (H - b.deck) / 2 - 0.02, sz0 - sl * 0.18), seatM); // the seat
  { const cl = 0.7, c0 = sz0 + sl * 0.32 + 0.02, ch = H - b.deck - 0.04; const cw = new THREE.Shape(); cw.moveTo(0, 0); cw.lineTo(cl, 0); cw.lineTo(cl, ch * 0.35); cw.quadraticCurveTo(cl * 0.55, ch * 1.05, 0.04, ch); cw.lineTo(0, ch * 0.9); own(new THREE.ExtrudeGeometry(cw, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 }).rotateY(-Math.PI / 2).translate(0.21, b.deck, c0), M); } // the sloping cowl before the seat, under the bar // the cowl before the seat, under the bar
  own(rodGeo(new V3(0, H - 0.02, b.bar.z - 0.12), new V3(0, b.bar.y - 0.02, b.bar.z), 0.03), dark); // the column
  own(new THREE.CylinderGeometry(0.014, 0.014, b.W, 16).rotateZ(Math.PI / 2).translate(0, b.bar.y, b.bar.z), dark); for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.019, 0.019, 0.13, 16).rotateZ(Math.PI / 2).translate(s * (b.W / 2 - 0.065), b.bar.y, b.bar.z), seatM); // the bar and grips
  own(new RoundedBoxGeometry(0.22, 0.08, 0.1, 2, 0.02).translate(0, b.bar.y + 0.03, b.bar.z + 0.06), dark); own(new THREE.PlaneGeometry(0.1, 0.045).rotateX(-0.6).translate(0, b.bar.y + 0.075, b.bar.z + 0.08), glowM(0x7fd1ff, 0.6)); // the dash
  own(new THREE.CylinderGeometry(0.07, 0.09, 0.2, 20).rotateX(Math.PI / 2).translate(0, 0.28, -D + 0.05), dark); // the jet nozzle
  for (const s of [-1, 1]) own(new RoundedBoxGeometry(0.045, 0.06, D * 0.4, 2, 0.015).translate(s * hw * 0.97, 0.42, -D * 0.6), white); // the rub rails, on the deck edge
  group.userData.bikeBars = { x: b.W / 2 - 0.065, y: b.bar.y, z: b.bar.z, r: 0.019 }; // the hands on the grips
}
function scooterGeo(group, own, tube, b, W, H, M, dark) {
  const alloy = new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.6, roughness: 0.35 }), glass = new THREE.MeshStandardMaterial({ color: 0xeef3f7, emissive: 0xfff6dc, emissiveIntensity: 0.35, roughness: 0.1 }), red = new THREE.MeshStandardMaterial({ color: 0xd8261a, emissive: 0x9a1208, emissiveIntensity: 0.5, roughness: 0.3 }), chrome = steel;
  const wheel = (z, r) => { own(new THREE.TorusGeometry(r - 0.045, 0.045, 14, 48).rotateY(Math.PI / 2).translate(0, r, z), mats.tire); own(new THREE.CylinderGeometry(r - 0.08, r - 0.08, 0.09, 32).rotateZ(Math.PI / 2).translate(0, r, z), alloy); for (let i = 0; i < 5; i++) own(new THREE.BoxGeometry(0.1, 0.03, r * 1.3).rotateX(i * Math.PI / 5).translate(0, r, z), alloy); own(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 20).rotateZ(Math.PI / 2).translate(0, r, z), chrome); };
  wheel(b.zf, b.r); wheel(b.zr, b.r);
  own(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 32).rotateZ(Math.PI / 2).translate(0.055, b.r, b.zf), chrome); // the front disc brake
  for (const s of [-1, 1]) tube(new V3(s * 0.06, b.r, b.zf), b.crown.clone().add(new V3(s * 0.06, 0, 0)), 0.02, chrome); // the fork legs
  const shell = (pts, w, bev, mat = M, smooth = true) => { const sh = new THREE.Shape(); if (smooth) { const c = new THREE.SplineCurve([...pts, pts[0]].map((p) => new THREE.Vector2(p[0], p[1]))); sh.setFromPoints(c.getPoints(pts.length * 12)); } else { sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); } return own(new THREE.ExtrudeGeometry(sh, { depth: w - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 10 }).rotateY(-Math.PI / 2).translate(w / 2 - bev, 0, 0), mat); }; // a side profile (z, y), given its width
  { const fe = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.15 + 0.62 * i / 12); fe.push([b.zf + Math.cos(a) * (b.r + 0.05), b.r + Math.sin(a) * (b.r + 0.05)]); } for (let i = 12; i >= 0; i--) { const a = Math.PI * (0.15 + 0.62 * i / 12); fe.push([b.zf + Math.cos(a) * (b.r + 0.025), b.r + Math.sin(a) * (b.r + 0.025)]); } shell(fe, 0.16, 0.01, M, false); } // the front fender
  const dk = b.deck, za = b.zf - 0.12, zs = b.saddle.z, top = b.headTop;
  shell([[za + 0.03, dk - 0.05], [za + 0.01, dk + 0.12], [za + 0.05, dk + 0.32], [top.z + 0.07, top.y - 0.14], [top.z + 0.02, top.y - 0.03], [top.z - 0.05, top.y - 0.07], [top.z - 0.06, top.y - 0.2], [za - 0.05, dk + 0.3], [za - 0.08, dk + 0.1], [za - 0.07, dk - 0.05]], 0.44, 0.04); // the leg shield, the apron up to the headset
  own(new RoundedBoxGeometry(0.36, 0.05, za - 0.06 - (zs + 0.2), 3, 0.02).translate(0, dk - 0.025, (za - 0.06 + zs + 0.2) / 2), M); own(new RoundedBoxGeometry(0.32, 0.006, za - 0.17 - (zs + 0.22), 2, 0.003).translate(0, dk + 0.002, (za - 0.17 + zs + 0.22) / 2), dark); // the floorboard, a rubber mat on it
  const yS = H - 0.07, zt = b.zr - 0.2;
  shell([[zs + 0.24, dk - 0.05], [zs + 0.21, dk + 0.08], [zs + 0.14, yS - 0.06], [zs - 0.05, yS - 0.005], [zt + 0.16, yS + 0.03], [zt + 0.01, yS - 0.01], [zt - 0.04, yS - 0.1], [b.zr - 0.02, b.r + 0.22], [b.zr + 0.15, b.r + 0.1], [zs - 0.05, dk - 0.07]], 0.42, 0.07); // the body over the engine, under the seat
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-0.18, yS + 0.01, zs - 0.15), new V3(-0.19, yS + 0.05, zt + 0.15), new V3(-0.12, yS + 0.06, zt - 0.02), new V3(0.12, yS + 0.06, zt - 0.02), new V3(0.19, yS + 0.05, zt + 0.15), new V3(0.18, yS + 0.01, zs - 0.15)]), 48, 0.012, 8, false), chrome); // the grab rail
  { const sp = [[zs + 0.13, yS - 0.01], [zs + 0.12, H - 0.035], [zs - 0.18, H - 0.022], [zs - 0.3, H + 0.025], [zt + 0.06, H + 0.035], [zt + 0.02, yS + 0.02]]; /* drawn 25 mm inside: the bevel rounds it out to the seat height */ const sh = new THREE.Shape(); sh.moveTo(...sp[0]); for (const p of sp.slice(1)) sh.lineTo(...p); own(new THREE.ExtrudeGeometry(sh, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4 }).rotateY(-Math.PI / 2).translate(0.14, 0, 0), dark); } // the seat: rider in front, a step up for a passenger
  own(new RoundedBoxGeometry(0.16, 0.05, 0.03, 2, 0.01).translate(0, yS - 0.04, zt - 0.09), red); // the tail light, standing out of the body's tail
  { const ex = new V3(0.2, b.r + 0.02, b.zr + 0.15); own(new THREE.CylinderGeometry(0.05, 0.045, 0.42, 20).rotateX(Math.PI / 2 - 0.12).translate(ex.x, ex.y + 0.04, ex.z + 0.02), alloy); tube(new V3(0.12, dk - 0.05, zs + 0.15), new V3(ex.x, ex.y + 0.06, ex.z + 0.2), 0.022, alloy); } // the exhaust on the right
  own(new RoundedBoxGeometry(0.1, 0.14, 0.32, 2, 0.02).translate(-0.17, b.r + 0.05, b.zr + 0.22), alloy); // the engine case on the left, by the rear wheel
  tube(new V3(-0.14, dk - 0.06, zs + 0.05), new V3(-0.22, 0.012, zs + 0.18), 0.012, alloy); // the side stand, down
  // the headset: a cowl round the bar with the headlight in front and the speedo facing the rider; the bar out to grips, levers and mirrors
  tube(b.crown, top, 0.03, alloy);
  own(new THREE.SphereGeometry(1, 32, 20).scale(0.17, 0.075, 0.13).translate(0, b.bar.y - 0.005, b.bar.z + 0.11), M); { const hz = b.bar.z + 0.2, hy = b.bar.y - 0.008; own(new THREE.CylinderGeometry(0.058, 0.062, 0.05, 32).rotateX(Math.PI / 2).translate(0, hy, hz + 0.02), chrome); own(new THREE.SphereGeometry(0.052, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1).rotateX(Math.PI / 2).translate(0, hy, hz + 0.045), glass); } // the cowl and its round headlight: a chrome bezel out of the cowl's nose, the domed lens in it
  own(new RoundedBoxGeometry(0.15, 0.07, 0.01, 2, 0.012).rotateX(-0.6).translate(0, b.bar.y + 0.055, b.bar.z + 0.03), new THREE.MeshStandardMaterial({ color: 0x14161a, emissive: 0x1d3a52, emissiveIntensity: 0.4, roughness: 0.2 })); // the speedo, tipped toward the rider
  const hw = W / 2 - 0.08; tube(new V3(-hw, b.bar.y, b.bar.z), new V3(hw, b.bar.y, b.bar.z), 0.012, chrome);
  for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 20).rotateZ(Math.PI / 2).translate(s * (hw - 0.065), b.bar.y, b.bar.z), mats.tire); tube(new V3(s * (hw - 0.14), b.bar.y + 0.01, b.bar.z + 0.02), new V3(s * (hw - 0.02), b.bar.y + 0.005, b.bar.z + 0.06), 0.006, alloy); // grips, brake levers
    const mb = new V3(s * (hw - 0.2), b.bar.y + 0.02, b.bar.z + 0.01), mt = new V3(s * (W / 2 - 0.02), b.bar.y + 0.26, b.bar.z + 0.03); tube(mb, mt, 0.006, chrome); own(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 24).scale(1.3, 1, 1).rotateX(Math.PI / 2).translate(mt.x, mt.y + 0.03, mt.z), dark); } // the mirrors on stalks
  holderBars(b, hw - 0.06);
}
/* a shared electric kick scooter, as the rental ones: a wide deck over its battery, a front hub-motor wheel under a raked stem with the headlight and a
   QR plate, a bar with a display in the middle, the throttle on the right and the brake lever on the left, a rear fender with the tail light, a side stand */
function kickGeo(group, W, D, H) {
  const own = meshIn(group), dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.7 }), alloy = new THREE.MeshStandardMaterial({ color: 0x45484d, metalness: 0.55, roughness: 0.35 }), M = mats.foam;
  const tube = (a, c, rad, mat = M) => { const d = new V3().subVectors(c, a), L = d.length(); if (L < 1e-4) return; own(new THREE.CylinderGeometry(rad, rad, L, 18).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat); };
  const rf = 0.13, rr = 0.12, zf = -D + rf + 0.02, zr = -rr - 0.03, dt = KICK.deck, dl0 = zf + 0.2, dl1 = zr - 0.08; // the deck from just behind the front wheel to over the back one
  const wheel = (z, r, motor) => { own(new THREE.TorusGeometry(r - 0.03, 0.03, 12, 40).rotateY(Math.PI / 2).translate(0, r, z), mats.tire); own(new THREE.CylinderGeometry(r - 0.045, r - 0.045, motor ? 0.07 : 0.04, 28).rotateZ(Math.PI / 2).translate(0, r, z), alloy); };
  wheel(zf, rf, true); wheel(zr, rr, false);
  own(new RoundedBoxGeometry(0.2, 0.07, dl1 - dl0, 4, 0.025).translate(0, dt - 0.035, (dl0 + dl1) / 2), M); own(new RoundedBoxGeometry(0.17, 0.004, dl1 - dl0 - 0.04, 2, 0.002).translate(0, dt + 0.001, (dl0 + dl1) / 2), dark); // the deck, its grip mat
  own(new RoundedBoxGeometry(0.16, 0.05, (dl1 - dl0) * 0.8, 3, 0.02).translate(0, dt - 0.09, (dl0 + dl1) / 2), dark); // the battery under it
  const neck = new V3(0, dt - 0.03, dl0 + 0.04), crown = new V3(0, rf + 0.12, zf + 0.02); tube(neck, crown, 0.03, M); tube(new V3(0.045, rf, zf), crown.clone().add(new V3(0.045, 0, 0)), 0.014, alloy); tube(new V3(-0.045, rf, zf), crown.clone().add(new V3(-0.045, 0, 0)), 0.014, alloy); tube(new V3(-0.06, rf, zf), new V3(0.06, rf, zf), 0.012, alloy); tube(crown.clone().add(new V3(-0.058, 0, 0)), crown.clone().add(new V3(0.058, 0, 0)), 0.02, alloy); // the neck forward from the deck, buried in it; the fork, its axle and crown
  const top = new V3(0, H - 0.02, zf + 0.17); tube(crown, top, 0.028, M); // the stem, raked back toward the rider
  { const fg = new THREE.TorusGeometry(rr + 0.012, 0.012, 8, 24, Math.PI * 0.55).rotateY(Math.PI / 2).rotateX(Math.PI * 0.05).translate(0, rr, zr); own(fg, M); const fp = fg.attributes.position; let tail = new V3(0, 0, -9); for (let i = 0; i < fp.count; i++) if (fp.getZ(i) > tail.z) tail.set(0, fp.getY(i), fp.getZ(i)); // the rear fender
    own(new RoundedBoxGeometry(0.06, 0.025, 0.022, 2, 0.006).translate(0, tail.y, tail.z + 0.006), new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff1a0a, emissiveIntensity: 0.9 })); // its tail light, on the fender's end
    for (const s of [-1, 1]) tube(new V3(s * 0.05, dt - 0.05, dl1 - 0.03), new V3(s * 0.05, rr, zr), 0.012, alloy); tube(new V3(-0.06, rr, zr), new V3(0.06, rr, zr), 0.012, alloy); } // the rear fork from the deck to the axle
  const sd = top.clone().sub(crown).normalize(), at = (t) => crown.clone().lerp(top, t);
  { const p = at(0.62); own(new RoundedBoxGeometry(0.1, 0.13, 0.012, 2, 0.006).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), sd)).translate(p.x, p.y, p.z - 0.032), new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.5 })); } // the QR plate on the stem's front
  { const p = at(0.86); own(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 20).rotateX(Math.PI / 2).translate(p.x, p.y, p.z - 0.04), dark); own(new THREE.CircleGeometry(0.02, 20).rotateY(Math.PI).translate(p.x, p.y, p.z - 0.056), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d8, emissiveIntensity: 1.1 })); } // the headlight
  const hw = W / 2; tube(new V3(-hw, H, top.z), new V3(hw, H, top.z), 0.013, alloy); own(new RoundedBoxGeometry(0.13, 0.04, 0.08, 3, 0.015).translate(0, H + 0.01, top.z), M); own(new RoundedBoxGeometry(0.09, 0.004, 0.05, 2, 0.002).rotateX(0.3).translate(0, H + 0.032, top.z + 0.005), new THREE.MeshStandardMaterial({ color: 0x101214, emissive: 0x204060, emissiveIntensity: 0.5 })); // the bar, the display pod in its middle
  for (const s of [-1, 1]) own(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 18).rotateZ(Math.PI / 2).translate(s * (hw - 0.06), H, top.z), mats.tire); // grips
  tube(new V3(-(hw - 0.13), H + 0.01, top.z + 0.01), new V3(-(hw - 0.02), H + 0.004, top.z + 0.06), 0.006, alloy); own(new RoundedBoxGeometry(0.03, 0.04, 0.012, 2, 0.004).translate(hw - 0.135, H - 0.01, top.z + 0.016), dark); // the brake lever (left), the thumb throttle (right) against the bar
  tube(new V3(-0.09, dt - 0.07, dl1 - 0.15), new V3(-0.16, 0.01, dl1 - 0.05), 0.008, alloy); // the side stand
  group.userData.kickBar = { y: H, z: top.z }; group.userData.ctrlPt = new V3(hw - 0.135, H - 0.01, top.z + 0.024); // the control: the thumb throttle on the right grip
}
const KICK = { deck: 0.15 }; // the deck's top off the ground (m)
function holderBars(b, x) { holder.userData.bikeBars = { x, y: b.bar.y, z: b.bar.z, r: 0.016 }; }
/* the add-ons people fit: a tail light on the seat post, or a turn-and-brake light with a remote on the left grip (arrows blink on Play), a front light, a bell */
function bikeAcc(group, own, b, W, H, dark) {
  const sp = b.seatTop.clone().lerp(b.saddle.clone().add(new V3(0, -0.03, 0.02)), 0.35), lt = dv('blight'), red = new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff1a0a, emissiveIntensity: 0.9, roughness: 0.3 }), hw = (b.trike ? W / 2 * 0.85 : W / 2);
  if (lt === 'rear') { own(new RoundedBoxGeometry(0.034, 0.07, 0.03, 2, 0.008).translate(sp.x, sp.y, sp.z - 0.03), dark); own(new RoundedBoxGeometry(0.026, 0.056, 0.004, 2, 0.002).translate(sp.x, sp.y, sp.z - 0.046), red); } // a small LED on the post, facing back
  else if (lt === 'signal') { own(new RoundedBoxGeometry(0.12, 0.065, 0.03, 3, 0.01).translate(sp.x, sp.y, sp.z - 0.03), dark); own(new RoundedBoxGeometry(0.03, 0.04, 0.004, 2, 0.002).translate(sp.x, sp.y, sp.z - 0.046), red); // the brake light in the middle
    const amb = new THREE.MeshStandardMaterial({ color: 0xffa21a, emissive: 0xff8a00, emissiveIntensity: 0.25, roughness: 0.3, side: THREE.DoubleSide }), arr = []; for (const s of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(s * 0.05, 0); tri.lineTo(s * 0.028, 0.016); tri.lineTo(s * 0.028, -0.016); tri.lineTo(s * 0.05, 0); const m = own(new THREE.ShapeGeometry(tri).rotateY(Math.PI).translate(sp.x, sp.y, sp.z - 0.0462), amb); arr.push(m); } // the turn arrows, either side
    const rx = -(hw - 0.15), bar = b.bar; own(new RoundedBoxGeometry(0.036, 0.022, 0.034, 2, 0.008).translate(rx, bar.y + 0.022, bar.z), dark); for (const k of [-1, 1]) own(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).translate(rx + k * 0.009, bar.y + 0.034, bar.z), new THREE.MeshStandardMaterial({ color: 0xffa21a, roughness: 0.4 })); // the remote by the left grip: left and right buttons
    if (group === holder) holder.userData.tick = (on) => { const blink = on && Math.floor(performance.now() / 380) % 2 === 0; amb.emissiveIntensity = blink ? 1.6 : 0.25; }; } // blinking while it is in use
  if (dv('bfront') === 'on') { const c = new V3(0.06, b.bar.y - 0.03, b.bar.z + 0.02); own(new THREE.CylinderGeometry(0.019, 0.019, 0.07, 20).rotateX(Math.PI / 2).translate(c.x, c.y, c.z + 0.02), dark); own(new THREE.CircleGeometry(0.016, 20).translate(c.x, c.y, c.z + 0.056), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6d8, emissiveIntensity: 1.2 })); own(new THREE.BoxGeometry(0.012, 0.03, 0.012).translate(c.x, c.y + 0.02, c.z), dark); } // a light under the bar, beside the stem, facing ahead
  if (dv('bbell') === 'on') { const x = hw - 0.16; own(new THREE.SphereGeometry(0.026, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(x, b.bar.y + 0.018, b.bar.z), steel); own(new THREE.BoxGeometry(0.01, 0.006, 0.03).translate(x - 0.02, b.bar.y + 0.012, b.bar.z + 0.022), dark); } // a bell by the right grip, its lever toward the thumb
}
/* a stroller: big back wheels under the bar, small swivel wheels at the front, a fabric seat reclined between them under a hood,
   a basket below; the push bar across the top at the handle height, out past the back wheels toward the person */
function strollerGeo(group, W, D, H) { // side on, as the photos: one straight tube from the front wheel up through the fold hub to a raked handle, a rear leg from the hub down to the back wheel (a triangle with the ground); the seat, its hood and the bumper bar hung on the hubs
  const own = meshIn(group), m = propMat(), fr = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.45, metalness: 0.35 }), lea = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.55 }), hb = luggageHandle() / S.scale, tr = 0.012;
  const rB = Math.min(0.14, H * 0.13), rF = rB * 0.78, zB = -rB - 0.03, zF = -D + rF + 0.01, xw = W / 2 - 0.035, zbar = 0.06;
  const tube = (a, b, r = tr, mat = fr) => { const d = new V3().subVectors(b, a), L = d.length(); if (L < 1e-4) return; own(new THREE.CylinderGeometry(r, r, L, 14).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat); };
  const ball = (p, r, mat = fr) => own(new THREE.SphereGeometry(r, 16, 12).translate(p.x, p.y, p.z), mat);
  const wheel = (x, z, r, w) => { own(new THREE.TorusGeometry(r - w * 0.5, w * 0.5, 14, 48).rotateY(Math.PI / 2).translate(x, r, z), mats.tire); own(new THREE.CylinderGeometry(r - w * 0.9, r - w * 0.9, w * 0.5, 32).rotateZ(Math.PI / 2).translate(x, r, z), fr); own(new THREE.CylinderGeometry(r * 0.3, r * 0.3, w * 0.9, 20).rotateZ(Math.PI / 2).translate(x, r, z), steel); };
  const F0 = new V3(0, rF + 0.06, zF + 0.03), B0 = new V3(0, hb, zbar), at = (y) => F0.clone().lerp(B0, (y - F0.y) / (B0.y - F0.y)); // the main line, front wheel to bar
  const hubY = Math.min(0.5, 0.48 * hb), hub0 = at(hubY);
  for (const s of [-1, 1]) {
    const X = (p, x = xw) => new V3(s * x, p.y, p.z), hub = X(hub0), top = X(at(hb - 0.03)), fFork = X(F0, xw - 0.03), rAx = new V3(s * xw, rB, zB);
    tube(fFork, hub); tube(hub, top); ball(hub, 0.028); // the front leg and the handle: one line through the fold hub
    tube(hub, X(new V3(0, rB + 0.04, zB), xw), tr * 1.05); tube(X(new V3(0, rB + 0.04, zB), xw), rAx, tr); // the rear leg down to the back wheel
    tube(X(new V3(0, F0.y, F0.z), xw - 0.03), X(new V3(0, rF, zF), xw - 0.03), tr * 0.9); own(new THREE.BoxGeometry(0.03, 0.05, 0.04).translate(s * (xw - 0.03), F0.y - 0.005, zF + 0.012), fr); // the swivel fork
    wheel(s * (xw + 0.012), zB, rB, 0.045); wheel(s * (xw - 0.03), zF, rF, 0.038);
    tube(X(at(0.5 * (F0.y + hubY)), xw), X(new V3(0, rB + 0.12, zB - 0.05), xw), tr * 0.7); // the basket's side rail, closing the triangle
  }
  tube(new V3(-xw, rB, zB), new V3(xw, rB, zB), tr * 0.9); tube(new V3(-(xw - 0.03), F0.y, F0.z), new V3(xw - 0.03, F0.y, F0.z), tr * 0.8); // axles
  // the handlebar: the two tubes bent in and joined across, leather-wrapped
  const hT = at(hb - 0.03), path = [new V3(-xw, hT.y, hT.z), new V3(-xw + 0.01, hb - 0.004, zbar - 0.005), new V3(-xw + 0.07, hb, zbar), new V3(0, hb + 0.004, zbar + 0.004), new V3(xw - 0.07, hb, zbar), new V3(xw - 0.01, hb - 0.004, zbar - 0.005), new V3(xw, hT.y, hT.z)];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 64, 0.016, 12, false), lea);
  if (S.style === 'pet') { // a pet stroller: a cabin on the hubs instead of the seat: a padded fabric tub, a mesh dome zipped over it (its front panel rolled up), a short lead clip inside
    const cw = 2 * xw - 0.08, cb = hub0.z + 0.17, cl = Math.min(0.58, D * 0.68), cz0 = cb - cl / 2, y0 = hubY + 0.03, th = 0.2, dh = Math.min(0.24, hb - y0 - 0.32), mesh = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    own(new RoundedBoxGeometry(cw, th, cl, 4, 0.04).translate(0, y0 + th / 2, cz0), m); // the tub
    own(new RoundedBoxGeometry(cw - 0.04, 0.03, cl - 0.04, 2, 0.012).translate(0, y0 + th + 0.013, cz0), new THREE.MeshStandardMaterial({ color: 0xece7de, roughness: 1 })); // the cushion lying in it, on the tub's floor level with its rim
    own(new RoundedBoxGeometry(cw, dh + 0.04, cl, 6, Math.min(0.1, dh * 0.45)).translate(0, y0 + th - 0.02 + (dh + 0.04) / 2, cz0), mesh); // the mesh dome
    const ry = y0 + th, pipe = (pts, r = 0.008) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 8, false), m);
    pipe([new V3(-cw / 2, ry, cb), new V3(-cw / 2, ry, cb - cl), new V3(cw / 2, ry, cb - cl), new V3(cw / 2, ry, cb)].map((v, i, a) => v), 0.009); // the zip seam round the tub's rim
    for (const f of [0.2, 0.55, 0.9]) { const z = cb - cl * f, R = Math.min(0.1, dh * 0.45); pipe([new V3(-cw / 2, ry, z), new V3(-cw / 2, ry + dh - R, z), new V3(-cw / 2 + R * 0.3, ry + dh - R * 0.3, z), new V3(0, ry + dh + 0.02, z), new V3(cw / 2 - R * 0.3, ry + dh - R * 0.3, z), new V3(cw / 2, ry + dh - R, z), new V3(cw / 2, ry, z)], 0.007); } // the dome's ribs
    own(new THREE.CylinderGeometry(0.03, 0.03, cw * 0.8, 16).rotateZ(Math.PI / 2).translate(0, ry + dh + 0.0, cb - cl - 0.005), m); // the front panel rolled up under its straps
    for (const s of [-1, 1]) tube(new V3(s * xw, hubY, hub0.z), new V3(s * (cw / 2 + 0.004), y0 + 0.06, cb - cl * 0.75), tr * 0.8); // arms from the hubs holding the tub's front
    const bk = new THREE.MeshStandardMaterial({ color: 0x2f3032, roughness: 0.95 }); own(new RoundedBoxGeometry(2 * xw, 0.1, Math.min(0.42, D * 0.45), 2, 0.02).translate(0, rB + 0.08, (zB + hub0.z) / 2 - 0.08), bk); // the basket underneath
    return;
  }
  // the seat on the hubs: a pan, the back reclined toward the one pushing (the child faces forward), a footrest, padded sides
  const sw = 2 * xw - 0.1, pz = hub0.z - 0.1, py = hubY + 0.07, back = deg(22);
  own(new RoundedBoxGeometry(sw, 0.06, 0.3, 3, 0.025).rotateX(-0.08).translate(0, py, pz), m);
  own(new RoundedBoxGeometry(sw, 0.46, 0.07, 3, 0.03).translate(0, 0.23, 0).rotateX(back).translate(0, py, pz + 0.14), m);
  own(new RoundedBoxGeometry(sw - 0.02, 0.22, 0.04, 3, 0.015).translate(0, -0.11, 0).rotateX(-0.55).translate(0, py - 0.01, pz - 0.15), m);
  for (const s of [-1, 1]) { own(new RoundedBoxGeometry(0.04, 0.16, 0.32, 3, 0.015).translate(s * (sw / 2 + 0.015), py + 0.07, pz + 0.02), m); tube(new V3(s * xw, hubY, hub0.z), new V3(s * xw, py + 0.13, pz - 0.2), tr * 0.8); } // its sides; the arm up to the bumper bar
  const bump = [new V3(-xw, py + 0.13, pz - 0.2), new V3(-xw + 0.04, py + 0.16, pz - 0.27), new V3(0, py + 0.17, pz - 0.3), new V3(xw - 0.04, py + 0.16, pz - 0.27), new V3(xw, py + 0.13, pz - 0.2)];
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bump), 40, 0.014, 10, false), lea); // the bumper bar in front of the child
  // the hood: fabric folded round a hinge on each side of the seat back, like a pram's — ribs fanning from behind the backrest up and forward over the child's head, open at the front
  const hl = 0.3, C = new V3(0, py + hl * Math.cos(back), pz + 0.14 + hl * Math.sin(back)); // the hinge, two thirds up the backrest: the hood covers its top
  const Rx = sw / 2 + 0.035, Ry = Math.min(0.245, Math.max(0.16, H * 0.23)), a0 = -back - 0.12, a1 = 0.95, NA = 24, NT = 28; // its half-width, its reach, from behind the back to well forward
  const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.62; // a squarish arch, so the hood clears the backrest's corners
  const hp = (a, t) => { const u = sq(Math.cos(t)), v = sq(Math.sin(t)); return new V3(u * Rx, C.y + v * Ry * Math.cos(a), C.z - v * Ry * Math.sin(a)); }; // t: round from one hinge over the top to the other; a: the rib's tilt, + forward
  const pos = [], idx = [];
  for (let i = 0; i <= NA; i++) { const a = a0 + (a1 - a0) * i / NA, bil = 1 + 0.03 * Math.sin(Math.PI * ((i * 4) % NA) / NA); for (let j = 0; j <= NT; j++) { const q = hp(a, Math.PI * j / NT); pos.push(q.x * bil, C.y + (q.y - C.y) * bil, C.z + (q.z - C.z) * bil); } } // a slight billow between the ribs
  for (let i = 0; i < NA; i++) for (let j = 0; j < NT; j++) { const k = i * (NT + 1) + j; idx.push(k, k + 1, k + NT + 1, k + 1, k + NT + 2, k + NT + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const hm = Object.assign(m.clone(), { side: THREE.DoubleSide }); own(hg, hm);
  const rib = (a, r = 0.006, mat = fr) => own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, j) => hp(a, Math.PI * j / 20))), 40, r, 8, false), mat);
  for (const f of [0.38, 0.7]) rib(a0 + (a1 - a0) * f); rib(a1, 0.011, hm); rib(a0, 0.008, hm); // two ribs inside; the front edge piped, the back edge closed down on the backrest
  const brim = Array.from({ length: 21 }, (_, j) => { const t = Math.PI * j / 20, q = hp(a1 + 0.12, t); return new V3(q.x * 1.02, q.y - 0.012, q.z); }); own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(brim), 40, 0.009, 8, false), hm); // a short visor past the front rib
  for (const s of [-1, 1]) { own(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 20).rotateZ(Math.PI / 2).translate(s * (Rx + 0.004), C.y, C.z), fr); tube(new V3(s * (Rx + 0.004), C.y, C.z), new V3(s * xw, hubY, hub0.z), tr * 0.6); } // the hinge buttons, and a strut down to the hub
  // the basket under the seat, inside the triangle
  const bk = new THREE.MeshStandardMaterial({ color: 0x2f3032, roughness: 0.95 }); own(new RoundedBoxGeometry(2 * xw, 0.1, Math.min(0.42, D * 0.45), 2, 0.02).translate(0, rB + 0.08, (zB + hub0.z) / 2 - 0.08), bk);
}
/* a book stood up: hard covers and a flat spine in the chosen material, the page block inset between them. The one being checked is made of
   two halves, split down the middle of its pages: the front one (front cover, half the pages, half the spine) on a hinge at the spine, so
   Play can open it flat; shut, the two read as one book */
function bookGeo(group, W, D, H) {
  const own = meshIn(group), m = propMat(), c = Math.min(0.0025, D * 0.12), inset = Math.min(0.004, W * 0.03);
  const im = group === holder ? userImgMat('book', W, H) : null; // your image on the front cover
  if (group !== holder) {
    own(new THREE.BoxGeometry(W, H, c).translate(0, H / 2, -c / 2), im ? [m, m, m, m, im, m] : m); own(new THREE.BoxGeometry(W, H, c).translate(0, H / 2, -D + c / 2), m); // front and back covers
    own(new THREE.BoxGeometry(c, H, D).translate(-W / 2 + c / 2, H / 2, -D / 2), m); // a flat spine, square to the covers
    own(new THREE.BoxGeometry(W - c - inset, H - 2 * inset, D - 2 * c).translate((c - inset) / 2, H / 2, -D / 2), mats.paper); // the pages
    return;
  }
  const pg = (D - 2 * c) / 2, piv = new THREE.Group(); piv.position.set(-W / 2, 0, -D / 2); group.add(piv);
  own(new THREE.BoxGeometry(W, H, c).translate(0, H / 2, -D + c / 2), m); own(new THREE.BoxGeometry(c, H, D / 2).translate(-W / 2 + c / 2, H / 2, -3 * D / 4), m); // the back cover and its half of the spine
  own(new THREE.BoxGeometry(W - c - inset, H - 2 * inset, pg).translate((c - inset) / 2, H / 2, -D + c + pg / 2), mats.paper); // its pages
  const ow = meshIn(piv); // the front half, about the hinge (at the spine, halfway through)
  ow(new THREE.BoxGeometry(W, H, c).translate(W / 2, H / 2, D / 2 - c / 2), im ? [m, m, m, m, im, m] : m); ow(new THREE.BoxGeometry(c, H, D / 2).translate(c / 2, H / 2, D / 4), m);
  ow(new THREE.BoxGeometry(W - c - inset, H - 2 * inset, pg).translate(c + (W - c - inset) / 2, H / 2, D / 2 - c - pg / 2), mats.paper);
  group.userData.bookFold = { g: piv, W, D, H, c };
}
/* a mockup solid by its kind: the main one and any set beside it */
function propSolid(group, W, D, H) { if (S.look === 'pencase') pencaseGeo(group, W, D, H); else if (S.look === 'cream') creamGeo(group, W, D, H); else if (S.look === 'parcel') parcelGeo(group, W, D, H); else if (S.look === 'book') bookGeo(group, W, D, H); else if (S.look === 'tube') squeezeTubeGeo(group, W, D, H); else if (S.look === 'pump') pumpGeo(group, W, D, H); else if (S.look === 'lipstick') lipstickGeo(group, W, D, H); else if (S.look === 'trap') trapGeo(group, W, D, H); else if (S.look === 'bowl') bowlGeo(group, W, D, H); else if (S.shape === 'frame') frameSolid(group, W, D, H); else plainSolid(group, W, D, H); }
/* a hollow cube: twelve square bars, their thickness set on its own */
function frameSolid(group, W, D, Hh) {
  const t = Math.min(dv('frameT') / 1000, W / 2, D / 2, Hh / 2), bars = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bars.push([new THREE.BoxGeometry(t, Hh, t), new THREE.Matrix4().makeTranslation(sx * (W - t) / 2, Hh / 2, -D / 2 + sz * (D - t) / 2)]);
  for (const y of [t / 2, Hh - t / 2]) { for (const sz of [-1, 1]) bars.push([new THREE.BoxGeometry(W - 2 * t, t, t), new THREE.Matrix4().makeTranslation(0, y, -D / 2 + sz * (D - t) / 2)]); for (const sx of [-1, 1]) bars.push([new THREE.BoxGeometry(t, t, D - 2 * t), new THREE.Matrix4().makeTranslation(sx * (W - t) / 2, y, -D / 2)]); }
  meshIn(group)(mergeGeo(bars), propMat());
}
/* a ball W x Hh x D (centred across), c cut off flat underneath and t off its top (each closed with a disc), standing on its cut at y 0 */
function ballGeo(W, D, Hh, c, t = 0) {
  const k = clamp(c / Hh, 0, 0.45), kt = clamp(t / Hh, 0, 0.45), th0 = kt > 0 ? Math.acos(clamp((0.5 - kt) / 0.5, -1, 1)) : 0, th1 = k > 0 ? Math.PI - Math.acos(clamp((0.5 - k) / 0.5, -1, 1)) : Math.PI;
  const parts = [[new THREE.SphereGeometry(0.5, 48, 32, 0, Math.PI * 2, th0, th1 - th0), new THREE.Matrix4()]];
  if (k > 0) parts.push([new THREE.CircleGeometry(Math.sqrt(Math.max(0, 0.25 - (0.5 - k) ** 2)), 48).rotateX(Math.PI / 2).translate(0, -(0.5 - k), 0), new THREE.Matrix4()]); // facing down
  if (kt > 0) parts.push([new THREE.CircleGeometry(Math.sqrt(Math.max(0, 0.25 - (0.5 - kt) ** 2)), 48).rotateX(-Math.PI / 2).translate(0, 0.5 - kt, 0), new THREE.Matrix4()]); // facing up
  return (parts.length > 1 ? mergeGeo(parts) : parts[0][0]).scale(W, Hh, D).translate(0, Hh / 2 - k * Hh, 0);
}
/* a disc (a stadium when deeper than wide) with a round hole through its middle, lying flat, its front at z 0 */
function holedDisc(W, D, Hh, holeD, b) {
  const sh = stadiumShape(Math.max(W - 2 * b, 0.0004), Math.max(D - 2 * b, 0.0004)), hole = new THREE.Path();
  hole.absarc(0, (D - 2 * b) / 2, Math.min(holeD / 2, Math.min(W, D) / 2 - 0.001) + b, 0, Math.PI * 2, true); sh.holes.push(hole); // the bevel eats into the hole as it rounds the edge: drawn that much wider
  return new THREE.ExtrudeGeometry(sh, { depth: Math.max(Hh - 2 * b, 0.0001), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 64 }).translate(0, b, b).applyMatrix4(ON_DECK);
}
const discHole = () => (S.source === 'box' && S.pkey === 'disc' && dv('hole') === 'on' ? +dv('holeD') / 1000 : 0); // a CD's 15 mm, or as set
/* a round profile turned on its axis: rb at the bottom, rt at the top (0: a point), its two rims rounded by r */
function filletLathe(rb, rt, H, r, seg = 72) {
  const V2 = THREE.Vector2, pts = [new V2(0, 0)], A = new V2(rb, 0), B = new V2(rt, H), side = B.clone().sub(A), L = side.length(), u = side.clone().normalize();
  const corner = (P, a, b, rad) => { // a rounded corner at P between the directions a (in) and b (out)
    const t = Math.min(rad, a.len * 0.48, b.len * 0.48); if (t <= 1e-5) { pts.push(P.clone()); return; }
    const p0 = P.clone().addScaledVector(a.dir, -t), p1 = P.clone().addScaledVector(b.dir, t);
    for (let i = 0; i <= 8; i++) { const k = i / 8, q = p0.clone().multiplyScalar((1 - k) ** 2).add(P.clone().multiplyScalar(2 * k * (1 - k))).add(p1.clone().multiplyScalar(k * k)); pts.push(q); }
  };
  corner(A, { dir: new V2(1, 0), len: rb }, { dir: u, len: L }, r);
  if (rt > 1e-5) { corner(B, { dir: u, len: L }, { dir: new V2(-1, 0), len: rt }, r); pts.push(new V2(0, H)); } else pts.push(new V2(0, H));
  return new THREE.LatheGeometry(pts, seg);
}
/* a cone: point up or turned over, its point cut flat at the chosen diameter, its rims rounded; deeper than wide stretches it */
function coneGeo(W, D, H) {
  const tr = Math.min((+dv('topD') || 0) / 2000, W / 2 - 0.0005), down = dv('flip') === 'down', r = (+dv('rad') || 0) / 1000;
  const g = down ? filletLathe(Math.max(tr, 0.0002), W / 2, H, r) : filletLathe(W / 2, Math.max(tr, 0), H, r);
  return g.scale(1, 1, D / W).translate(0, 0, -D / 2);
}
/* a plain box, cylinder (round ends, a longer middle when deeper), cone or sphere; a sheet of paper, with your image on its face */
function plainSolid(group, W, D, Hh) {
  const rr = ['cube', 'cyl', 'plinthp', 'disc'].includes(S.pkey) && S.source === 'box' ? Math.min((+dv('rad') || 0) / 1000, Math.min(W, D, Hh) / 2 - 0.0002) : null; // the cube, cylinder and disc: the chosen edge radius, 0 = sharp
  const pr = S.source === 'box' && S.pkey === 'plate' ? Math.min((+dv('rad') || 0) / 1000, Math.min(W, D) / 2 - 0.0002) : -1; // a plate: its corners rounded in plan
  const geo = pr >= 0 ? (pr > 0 ? plateGeo(W, D, Hh, pr, Math.min(0.0008, Hh / 4)).applyMatrix4(ON_DECK) : new THREE.BoxGeometry(W, Hh, D).translate(0, Hh / 2, -D / 2))
    : S.shape === 'cyl' && discHole() > 0 ? holedDisc(W, D, Hh, discHole(), rr != null ? Math.max(0.0001, rr) : Math.min(0.004, Math.min(W, D) * 0.05, Hh * 0.08))
    : S.shape === 'cyl' ? stadiumPlate(W, D, Hh, rr != null ? Math.max(0, rr) : Math.min(0.004, Math.min(W, D) * 0.05, Hh * 0.08)).applyMatrix4(ON_DECK)
    : S.shape === 'cone' ? coneGeo(W, D, Hh)
    : S.shape === 'sphere' ? ballGeo(W, D, Hh, sphereCut() / 1000, sphereCutTop() / 1000).translate(0, 0, -D / 2)
    : rr != null && rr <= 0 ? new THREE.BoxGeometry(W, Hh, D).translate(0, Hh / 2, -D / 2)
    : new RoundedBoxGeometry(W, Hh, D, rr != null ? 6 : 3, rr != null ? rr : Math.min(0.016, Math.min(W, D, Hh) * 0.12)).translate(0, Hh / 2, -D / 2);
  const m = new THREE.Mesh(geo, S.look === 'paper' ? (colOn() ? mats.foam : mats.paper) : propMat());
  m.castShadow = true; m.receiveShadow = true; m.userData.own = true;
  group.add(m);
  { const pi = (S.pkey === 'plate' || S.pkey === 'disc') && userImgMat('plate', W, D); // a plate or disc: your image on its top
    if (pi) { const sh = S.pkey === 'disc' ? stadiumShape(W, D) : roundRect(W, D, Math.max(pr, 0.0001));
      if (discHole() > 0) { const h = new THREE.Path(); h.absarc(0, D / 2, discHole() / 2, 0, Math.PI * 2, true); sh.holes.push(h); } // a CD's hole stays open
      const g = new THREE.ShapeGeometry(sh, 24), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, p.getY(i) / D);
      g.applyMatrix4(ON_DECK).translate(0, Hh + 0.0003, 0); const f = new THREE.Mesh(g, pi); f.userData.own = true; f.userData.decal = true; group.add(f); } }
  const im = S.look === 'paper' && userImgMat(paperSlot(), W, Hh);
  const cr = S.look === 'paper' ? Math.min((+dv('corner') || 0) / 1000, Math.min(W, Hh) / 2 - 0.0002) : 0, coat = S.look === 'paper' && S.pkey === 'photocard' ? (dv('coat') === 'holo' ? 'holo' : dv('fin') === 'gloss' ? 'gloss' : 'matte') : null; // gloss or matte from Material; the hologram film on top of it
  if (cr > 0) { m.geometry.dispose(); m.geometry = new THREE.ExtrudeGeometry(roundRect(W, Hh, cr), { depth: D, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -D); } // the corners rounded off
  const face = () => { const g = cr > 0 ? new THREE.ShapeGeometry(roundRect(W, Hh, cr), 12) : new THREE.PlaneGeometry(W, Hh).translate(0, Hh / 2, 0); if (cr > 0) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, p.getY(i) / Hh); } return g.translate(0, 0, 0.0002); };
  let fm = im; if (coat && coat !== 'matte') { const base = im || mats.paper; fm = new THREE.MeshPhysicalMaterial({ map: base.map || null, color: base.map ? 0xffffff : base.color, roughness: coat === 'gloss' ? 0.12 : 0.22, metalness: coat === 'holo' ? 0.35 : 0, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: coat === 'holo' ? 1 : 0, iridescenceIOR: 1.6, iridescenceThicknessRange: [120, 900] }); } // gloss: a clear shine; holographic: a rainbow sheen that shifts as it turns
  if (fm) { const f = new THREE.Mesh(face(), fm); f.userData.own = true; f.userData.decal = true; f.receiveShadow = true; group.add(f); } // your image printed on the sheet's face
}
/* beside the elevator call button: the elevator itself, its doors in an opening in the wall (to the person's left of the panel), a steel frame round them,
   and the car behind (seen through the doors when they are open); every size set in the details */
const elevOn = () => S.source === 'box' && S.look === 'elevcall' && S.place === 'wall' && dv('elev') !== 'off';
function elevBuild(g, E, P, w) {
  const mm = (k) => (+dv(k) || 0) / 1000, dw = mm('elDW'), dh = mm('elDH'), cw = Math.max(mm('elCW'), dw), cd = mm('elCD'), ch = Math.max(mm('elCH'), dh), gap = mm('elGap'), open = dv('elDoor') === 'open';
  const t = 0.12, zf = -P.D, zc = zf - t / 2, wh = Math.max(S.ceil.on ? S.ceil.h / 1000 : 2.6, ch + 0.25), dc = E.c - P.W / 2 - gap - dw / 2, x0 = dc - dw / 2, x1 = dc + dw / 2;
  const L = Math.min(E.c - w / 2, dc - cw / 2 - 0.4), R = Math.max(E.c + w / 2, dc + cw / 2 + 0.2), wm = mats.surfaceTop, m = pubMats();
  box(g, x0 - L, wh, t, (L + x0) / 2, wh / 2, zc, wm); box(g, R - x1, wh, t, (x1 + R) / 2, wh / 2, zc, wm); box(g, dw, wh - dh, t, dc, (dh + wh) / 2, zc, wm); // the wall, with the door opening through it
  const fw = 0.06, fz = zf + 0.006; box(g, fw, dh + fw, 0.012, x0 - fw / 2, (dh + fw) / 2, fz, m.steel); box(g, fw, dh + fw, 0.012, x1 + fw / 2, (dh + fw) / 2, fz, m.steel); box(g, dw + 2 * fw, fw, 0.012, dc, dh + fw / 2, fz, m.steel); // the frame round the doors
  box(g, dw + 2 * fw, 0.006, 0.09, dc, 0.003, zf - 0.03, m.steel); // the sill
  const lw = dw / 2, lz = zf - t - 0.02;
  if (!open) for (const sx of [-1, 1]) box(g, lw - 0.002, dh, 0.03, dc + sx * lw / 2, dh / 2, lz, m.steel); // the two leaves, shut
  else for (const sx of [-1, 1]) box(g, lw, dh, 0.03, dc + sx * (lw + lw / 2 - 0.02), dh / 2, lz - 0.035, m.steel); // slid aside behind the wall
  if (!open) return; // shut: the car behind the wall is not seen
  const zb = zf - t - 0.06, cz = zb - cd / 2, ct = 0.04, cm = mats.surface; // the car: inner size as set
  box(g, cw + 2 * ct, ct, cd + ct, dc, -ct / 2, cz - ct / 2, cm); box(g, cw + 2 * ct, ct, cd + ct, dc, ch + ct / 2, cz - ct / 2, cm); // floor and ceiling
  box(g, cw + 2 * ct, ch, ct, dc, ch / 2, zb - cd - ct / 2, cm); for (const sx of [-1, 1]) box(g, ct, ch, cd, dc + sx * (cw / 2 + ct / 2), ch / 2, cz, cm); // back and sides
  box(g, Math.max(0.001, (cw - dw) / 2), dh, 0.02, dc - dw / 2 - (cw - dw) / 4, dh / 2, zb + 0.01, cm); box(g, Math.max(0.001, (cw - dw) / 2), dh, 0.02, dc + dw / 2 + (cw - dw) / 4, dh / 2, zb + 0.01, cm); // the car's front either side of its doorway
  box(g, cw, ch - dh, 0.02, dc, (dh + ch) / 2, zb + 0.01, cm);
}
function buildSurface() { buildSurface0(); if (typeof deZfightSoon === 'function') deZfightSoon(surface); }
function buildSurface0() {
  disposeGroup(surface);
  surface.userData.desk = null;
  const P = dims(), E = rowExt(); // E: the row of mockups, when there is one
  if (barTable()) { const g = new THREE.Group(); tableGeo(g, 'bar', 1.0, 0.5, +dv('btH') / 1000, mats.surfaceTop, false); g.rotation.y = Math.PI; g.position.set(0, 0, (S.A ? S.A.hipZ : -0.2) + seatedEdge(+dv('btH') / 1000, 0.3)); surface.add(g); surface.userData.desk = g; return; } // the bar table the stool is pulled up to
  if (officeDesk()) { const g = new THREE.Group(); tableGeo(g, 'desk', 1.2, 0.7, +dv('deskH') / 1000, mats.surfaceTop, true); g.rotation.y = Math.PI; g.position.set(0, 0, officeDeskZ()); surface.add(g); surface.userData.desk = g; return; } // the desk the chair is pulled up to, facing it
  if (kitBuild(surface)) return; // a kitchen round it: the worktop, the cabinets, a fridge or a washer
  if (S.place === 'vanity') { // a bathroom: the wall, the ledge (젠다이) on it with the product, a mirror cabinet over it, the basin unit in front
    const w = Math.max(1.0, E.w + 0.5), vd = vanD(), h = SURF.vanity, z0 = EDGE, zb = z0 - vd, ws = 0.12, lvl = S.vanLvl || 0;
    box(surface, w + 0.6, Math.max(2.4, h + vanGap() + 0.9), ws, E.c, Math.max(2.4, h + vanGap() + 0.9) / 2, zb - ws / 2, mats.surfaceTop); // the wall
    box(surface, w, h, vd, E.c, h / 2, z0 - vd / 2, mats.surface); // the ledge, built up from the floor
    if (lvl < 1) { const cy = h + vanGap(), ch = 0.7, cd = 0.15;
      box(surface, Math.min(w, 0.9), ch, cd, E.c, cy + ch / 2, zb + cd / 2, mats.surface); // the mirror cabinet
      const gl = planarMirror(new THREE.PlaneGeometry(Math.min(w, 0.9) - 0.01, ch - 0.01)); gl.userData.own = true; gl.position.set(E.c, cy + ch / 2, zb + cd + 0.0015); surface.add(gl); } // its door a real mirror: the person (and what they hold) in it
    if (lvl < 2) { const sh = vanSink(), sw = Math.min(w, 0.8), sd = VAN_SINK_D, zf = z0 + sd, basin = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.25 });
      box(surface, sw, sh - 0.152, sd, E.c, 0.12 + (sh - 0.152) / 2, z0 + sd / 2, mats.surface); // the basin unit, its top just under the counter (never the same plane: that flickered)
      const bw = Math.min(0.5, sw * 0.7), bd = Math.min(0.34, sd * 0.7);
      { const tw = sw + 0.02, td = sd + 0.01, sh2 = new THREE.Shape(); sh2.moveTo(-tw / 2, -td / 2); sh2.lineTo(tw / 2, -td / 2); sh2.lineTo(tw / 2, td / 2); sh2.lineTo(-tw / 2, td / 2); sh2.closePath();
        const hole = new THREE.Path(); hole.absellipse(0, -0.015, bw / 2 - 0.002, bd / 2 - 0.002, 0, Math.PI * 2, true); sh2.holes.push(hole); // the counter, open over the bowl
        const top = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 0.03, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(E.c, sh - 0.03, z0 + sd / 2 + 0.005), basin); top.userData.own = true; surface.add(top); }
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(bw / 2, 0.14, bd / 2), new THREE.MeshStandardMaterial({ color: 0xe8e8e6, roughness: 0.3, side: THREE.DoubleSide }));
      bowl.position.set(E.c, sh - 0.001, z0 + sd / 2 + 0.02); surface.add(bowl);
      const th = vanTap(); box(surface, 0.03, th, 0.03, E.c, sh + th / 2, z0 + 0.03, steel); box(surface, 0.022, 0.022, 0.12, E.c, sh + th - 0.011, z0 + 0.09, steel); } // the tap, standing at the ledge's front
    return;
  }
  if (S.place === 'counter') {
    const hob = cookOn() && !S.cookOff, w = Math.max(1.1, E.w + 0.6) + (hob ? 0.45 : 0), d = Math.max(0.6, E.d + 0.07 + EDGE), h = SURF.counter, xc = E.c - (hob ? 0.22 : 0); // with the hob: longer to the left, for its other zones
    box(surface, w, h - 0.13, d, xc, 0.1 + (h - 0.13) / 2, EDGE - d / 2, mats.surface);
    box(surface, w, 0.1, d - 0.07, xc, 0.05, EDGE - 0.07 - (d - 0.07) / 2, mats.surface);
    box(surface, w + 0.02, 0.03, d + 0.02, xc, h - 0.015, EDGE - d / 2 + 0.01, mats.surfaceTop);
    if (cookOn() && !S.cookOff) { // an induction hob flush in the counter, the same for a pan or a pot: the product is moved onto its zone (cookDz)
      const glass = new THREE.MeshPhysicalMaterial({ color: 0x2c2e32, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, envMap: mats.metal.envMap || null, envMapIntensity: 0.9 }), iw = HOB.w, id = HOB.d, hz = hobZ(); // gloss glass, a shade lighter than a black pan
      const gw = 0.59, gx = E.c - 0.12; /* a typical 3-zone built-in hob, 590 x 520: the big zone right of centre, two small ones on its left */ box(surface, gw, 0.004, id, gx, h + 0.0005, hz, glass); // three zones: the big one the pan is on, two smaller on its left (back and front)
      for (const [x, z, r] of [[E.c, hz, HOB.zone / 2], [E.c - 0.26, hz - 0.12, 0.085], [E.c - 0.26, hz + 0.12, 0.075]]) { const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.003, r, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a8d92 })); ring.position.set(x, h + 0.0027, z); surface.add(ring); }
      /* no red glow round the pan: the zone is shown by its ring only */
      { const cw = Math.min(gw - 0.08, 0.5), ch = 0.045, cp = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: hobPanelTex(), transparent: true, depthWrite: false })); cp.position.set(gx, h + 0.0028, hz + id / 2 - 0.012 - ch / 2); surface.add(cp); } // the touch controls along the front edge (printed, not working)
    }
  } else if (atDesk()) {
    const dl = deskLayout(), g = new THREE.Group();
    g.position.set(-dl.xc, 0, -dl.zf);
    tableGeo(g, 'desk', dl.W, dl.D, SURF.desk, mats.surfaceTop, dl.pdisp ? false : dl.kbd ? 'mouse' : dl.mouse ? 'keys' : dl.mon ? 'nomon' : !dl.lap, dl.mouseX); // a shade darker than the floor-standing tables, so a white sheet on it shows
    surface.add(g);
    surface.userData.desk = g;
  } else if (S.place === 'wall') { // a plain wall, 120 mm thick, the product hung on its face
    const w = Math.max(2.4, E.w + 1.2);
    if (winLook()) { // the window sits in an opening through the wall, its frame flush with the face
      const t = Math.max(0.2, P.D + 0.06), y0 = SURF.wall, y1 = y0 + P.H, top = winFull() ? Math.max(y1, winWallH() / 1000) : S.ceil.on ? Math.max(S.ceil.h / 1000, y1 + 0.05) : Math.max(2.6, y1 + 0.3), x0 = E.c - P.W / 2, x1 = E.c + P.W / 2, L = E.c - w / 2, R = E.c + w / 2;
      box(surface, x0 - L, top, t, (L + x0) / 2, top / 2, -t / 2, mats.surfaceTop); box(surface, R - x1, top, t, (x1 + R) / 2, top / 2, -t / 2, mats.surfaceTop);
      if (y0 > 0.001) box(surface, P.W, y0, t, E.c, y0 / 2, -t / 2, mats.surfaceTop);
      if (top - y1 > 0.001) box(surface, P.W, top - y1, t, E.c, (y1 + top) / 2, -t / 2, mats.surfaceTop);
    } else if (elevOn()) elevBuild(surface, E, P, w);
    else { const wh = S.ceil.on ? S.ceil.h / 1000 : 2.6; box(surface, w, wh, 0.12, E.c, wh / 2, -P.D - 0.06, mats.surfaceTop); } // up to the ceiling, when there is one // a shade darker, so a white sheet on it shows
  } else if (S.place === 'plinth') { // a plain cube, its size set on its own
    const pl = plinthSize(), glass = S.surf && S.surf.plinthMat === 'glass', pm = glass ? TOP_MAT.glass : mats.surface; // solid, or glass
    const pr = Math.min(((S.surf && S.surf.plinthR) || 0) / 1000, Math.min(pl.w, pl.d) / 2 - 0.001);
    const put = (geo) => { const m = new THREE.Mesh(geo, pm); m.position.set(E.c, pl.h / 2, -E.d / 2); m.castShadow = !glass; m.receiveShadow = true; m.userData.own = true; surface.add(m); };
    if (S.surf && S.surf.plinthForm === 'cyl') { // a round plinth, W across (D the other way), its top and bottom rims rounded by the radius set
      const rw = pl.w / 2, r = Math.min(((S.surf && S.surf.plinthR) || 0) / 1000, rw - 0.001, pl.h / 2 - 0.001);
      if (r > 0.0005) { const pts = [new THREE.Vector2(0, -pl.h / 2)], n = 10; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * (Math.PI / 2); pts.push(new THREE.Vector2(rw - r + r * Math.cos(a), -pl.h / 2 + r + r * Math.sin(a))); } for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2); pts.push(new THREE.Vector2(rw - r + r * Math.cos(a), pl.h / 2 - r + r * Math.sin(a))); } pts.push(new THREE.Vector2(0, pl.h / 2));
        const g = new THREE.LatheGeometry(pts, 96).scale(1, 1, pl.d / pl.w); g.computeVertexNormals(); put(g); }
      else put(new THREE.CylinderGeometry(0.5, 0.5, 1, 96).scale(pl.w, pl.h, pl.d)); }
    else if (pr > 0 || glass) put(pr > 0 ? new RoundedBoxGeometry(pl.w, pl.h, pl.d, 6, pr) : new THREE.BoxGeometry(pl.w, pl.h, pl.d)); // rounded edges, as set
    else box(surface, pl.w, pl.h, pl.d, E.c, pl.h / 2, -E.d / 2, mats.surface); // centred under the product (or the row of mockups, fronts in line)
  } else if (S.place === 'table') {
    const os = orderSide(), w = os ? 1.3 : Math.max(1.0, E.w + 0.6), d = Math.max(0.7, E.d + 0.2 + EDGE), h = SURF.table, cx = os ? E.c + w / 2 + 0.02 : E.c; /* its left edge just right of the tablet's post, clamped there */ // a table-order tablet: the table runs on past the diner, the tablet out at its side
    box(surface, w, 0.03, d, cx, h - 0.015, EDGE - d / 2, mats.surfaceTop);
    for (const sx of [-1, 1]) for (const sz of [0, 1]) box(surface, 0.04, h - 0.03, 0.04, cx + sx * (w / 2 - 0.05), (h - 0.03) / 2, EDGE - 0.05 - sz * (d - 0.1), mats.surface);
    if (os) { const px = ORDER_SIDE * S.scale, pz = EDGE - 0.2, wm = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.35 }); // the diner's place: a plate, a rice bowl and a soup bowl in front of them, the space the tablet keeps clear of
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.018, 48), wm); pl.position.set(px, h + 0.009, pz); surface.add(pl);
      for (const [dx, r, hh] of [[-0.2, 0.06, 0.055], [0.2, 0.075, 0.06]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.6, hh, 40, 1, true), wm); b.material.side = THREE.DoubleSide; b.position.set(px + dx, h + hh / 2, pz + 0.12); surface.add(b); } }
  }
}

/* an induction hob's touch strip, printed on the glass: power and lock on the left, minus, a 0–9 slider and plus in the middle, a timer and
   the zone keys on the right; keys about 12–15 mm, as on real hobs (the canvas: 420 x 45 mm at 2.44 px a mm) */
let HOB_TEX = null;
function hobPanelTex() {
  if (HOB_TEX) return HOB_TEX;
  const W = 1024, H = 110, k = W / 420, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.strokeStyle = g.fillStyle = '#c9ccd1'; g.lineWidth = 2.2; g.lineCap = 'round'; const my = H / 2, mm = (v) => v * k;
  const power = (x) => { g.beginPath(); g.arc(x, my, mm(5.5), -Math.PI / 2 + 0.7, -Math.PI / 2 - 0.7 + Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x, my - mm(7)); g.lineTo(x, my - mm(1)); g.stroke(); };
  const lock = (x) => { g.strokeRect(x - mm(4.5), my - mm(1), mm(9), mm(7)); g.beginPath(); g.arc(x, my - mm(1), mm(3), Math.PI, 0); g.stroke(); };
  const timer = (x) => { g.beginPath(); g.arc(x, my + mm(0.5), mm(5.5), 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x, my + mm(0.5)); g.lineTo(x, my - mm(3)); g.moveTo(x, my + mm(0.5)); g.lineTo(x + mm(2.5), my + mm(2)); g.moveTo(x - mm(2), my - mm(6.5)); g.lineTo(x + mm(2), my - mm(6.5)); g.stroke(); };
  const zone = (x, on) => { g.beginPath(); g.arc(x, my, mm(5), 0, Math.PI * 2); g.stroke(); if (on) { g.beginPath(); g.arc(x, my, mm(2), 0, Math.PI * 2); g.fill(); } };
  power(mm(22)); lock(mm(50));
  const x0 = mm(120), x1 = mm(300); g.beginPath(); g.moveTo(x0 - mm(14), my); g.lineTo(x0 - mm(6), my); g.stroke(); // minus
  g.beginPath(); g.moveTo(x1 + mm(6), my); g.lineTo(x1 + mm(14), my); g.moveTo(x1 + mm(10), my - mm(4)); g.lineTo(x1 + mm(10), my + mm(4)); g.stroke(); // plus
  g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, my); g.lineTo(x1, my); g.stroke(); // the slider
  g.font = `500 ${Math.round(mm(4.2))}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
  for (let i = 0; i <= 9; i++) { const x = x0 + ((x1 - x0) * i) / 9; g.beginPath(); g.arc(x, my, i === 6 ? mm(1.8) : mm(1), 0, Math.PI * 2); g.fill(); g.fillText(String(i), x, my - mm(3)); } // set to 6
  g.lineWidth = 2.2; timer(mm(335));
  { const x0 = mm(356), y0 = my - mm(9), w = mm(46), hh = mm(18); g.lineWidth = 1.6; g.beginPath(); g.roundRect(x0, y0, w, hh, mm(2.5)); g.stroke(); // the zone keys laid out like the hob: two on the left, the big one on the right, lit
    for (const [cx, cy, r] of [[x0 + mm(10), y0 + mm(5), mm(3.2)], [x0 + mm(10), y0 + mm(13), mm(2.6)]]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#ff5a3c'; g.strokeStyle = '#ff5a3c'; g.beginPath(); g.arc(x0 + mm(31), y0 + mm(9), mm(5.5), 0, Math.PI * 2); g.stroke(); g.font = `600 ${Math.round(mm(6))}px system-ui, sans-serif`; g.textBaseline = 'middle'; g.fillText('6', x0 + mm(31), y0 + mm(9.4)); g.fillStyle = g.strokeStyle = '#c9ccd1'; }
  HOB_TEX = new THREE.CanvasTexture(c); HOB_TEX.colorSpace = THREE.SRGBColorSpace; HOB_TEX.anisotropy = 4; return HOB_TEX;
}
const CUP_STAND = { key: null, z: 0 };
/* a step stool under the person's feet: lifts them by its height (its height printed on its front) */
const ladderStand = () => { if (!ladderOn()) return null; const P = dims(); { const so = holder.userData.standOn; if (so && (S.look === 'treadmill' || S.look === 'stepmill' || S.look === 'hover' || S.look === 'bscale' || S.look === 'stairs' || S.look === 'yacht')) return { y: so.y * S.scale, z: so.z * S.scale, x: (so.x || 0) * S.scale }; } if (S.look === 'kick') { const kb = holder.userData.kickBar, A = S.A, arm = A ? A.upperArm + A.forearm : 0.58, z = kb ? clamp(kb.z * S.scale + arm * 0.74, kb.z * S.scale + 0.3, -0.3 * S.scale) : -0.33 * S.scale; return { y: (KICK.deck + 0.002) * S.scale, z }; } /* stood as far back from the bar as the arms like: elbows a little bent */ if (S.look !== 'ladder') return { y: P.H + 0.0015 * S.scale, z: -P.D / 2 }; /* the soles just on top: level with the deck they flicker into it */ const L = ladderLay(P.W / S.scale, P.D / S.scale, P.H / S.scale); return { y: L.stand.y * S.scale, z: (L.stand.zf - L.stand.d / 2 - 0.01) * S.scale }; }; // the tread stood on, its middle (product frame)
/* a top loader too high to lean into (a child): a step under the feet, high enough that the hips come up over the deck and the body leans over it, in 5 cm steps */
const washStep = () => { if (!(S.source === 'box' && S.look === 'washer' && S.style === 'top' && S.place === 'floor' && S.mode === 'use' && !carried() && dv('wact') === 'load' && S.A && !S.A.seated && S.posture !== 'sit')) return 0; const dk = dims().H - 0.12 * S.scale; return S.A.shoulderY >= dk + 0.34 ? 0 : Math.max(0.05, Math.ceil((dk + 0.02 - S.A.hipY) / 0.05 - 1e-6) * 0.05); };
const basinStep = () => { // a washbasin too high for the elbows (a child): a step stool in front, up in 5 cm steps till the elbows clear the rim
  if (!(S.source === 'box' && S.look === 'basin' && S.mode === 'use' && S.A && !S.A.seated && S.posture !== 'sit')) return 0; const rim = dims().H, el = S.A.shoulderY - S.A.upperArm; return el >= rim + 0.04 ? 0 : Math.min(0.35, Math.ceil((rim + 0.06 - el) / 0.05 - 1e-6) * 0.05); };
const stepH = () => { const ls = ladderStand(); if (ls) return ls.y; return (S.step || 0) > 0 && S.A && !S.A.seated && S.posture !== 'sit' ? S.step / 1000 : washStep() || basinStep(); };
const trayLift = () => (S.source === 'box' && (S.look === 'showerbooth' || S.look === 'phonebooth') && S.mode === 'use' && !carried() && S.place === 'floor' && S.A && !S.A.seated ? (S.look === 'phonebooth' ? 0.04 : 0.045) * S.scale : 0); // the booth's tray (45 mm) or the phone booth's floor (40 mm): stood on it, not sunk into it
let stepMesh = null, stepKey = '';
function layoutHuman() {
  GAP_NOW = null; layoutHuman0(); placeSpecial(); if (ladderStand()) GAP_NOW = null; // stood on the product: no distance to it to show or set
  { const sp = typeof sidePos === 'function' ? sidePos() : null; if (sp && sp !== 'center' && S.A && !carried() && (S.place === 'wall' || S.place === 'floor')) { const left = new V3(1, 0, 0).applyQuaternion(human.quaternion); human.position.addScaledVector(left, (sp === 'left' ? -1 : 1) * ((S.w / 2000) * S.scale + 0.25)); } } // the shelf to the person's left or right: they stand beside it
  const ls = ladderStand(), fr = S.A && S.A.seated && S.A.footrest && S.A.footrest.step ? S.A.footrest : null, h = ls ? 0 : fr ? fr.y : stepH();
  if (ls) human.position.set(ls.x || 0, ls.y, ls.z + 0.3 * S.A.footL); // on the ladder's tread, the balls of the feet on it
  else if (h && !fr) human.position.y += h;
  { const tl = trayLift(); if (tl) human.position.y += tl; } // standing in the shower booth: on its tray, not sunk into it
  const key = h ? `${Math.round(h * 1000)}|${L('발판', 'Step')}|${fr ? 's' : ''}` : '';
  if (key !== stepKey) {
    stepKey = key; if (stepMesh) { human.remove(stepMesh); stepMesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (m.map) m.map.dispose(); }); stepMesh = null; }
    if (h) {
      const w = 0.46, d = 0.34, c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w)); const g = c.getContext('2d');
      g.fillStyle = '#e6e3dc'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#e0561a'; g.font = `600 ${Math.min(64, c.height * 0.5)}px Inter, Pretendard, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${fr && !S.step ? L('발받침', 'Footrest') : L('발판', 'Step')} ${Math.round(h * 1000) / 10} cm`, 256, c.height / 2);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const side = new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.8 }), front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
      stepMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, new THREE.MeshStandardMaterial({ color: 0x9a978f, roughness: 0.9 }), side, front, side]); stepMesh.castShadow = stepMesh.receiveShadow = true;
      human.add(stepMesh);
    }
  }
  if (stepMesh) { if (fr) stepMesh.position.set(0, h / 2, fr.z + 0.03 + 0.1); else stepMesh.position.set(0, -h / 2, 0.04); }
}
function layoutHuman0() {
  const A = S.A, P = dims(), st = furn();
  surface.position.x = 0;
  if (carried()) { human.position.set(0, 0, 0); human.rotation.set(0, 0, 0); return; }
  if (atDesk()) { const dl = deskLayout(); human.position.set(-dl.xc, 0, -dl.zf + (A.chair === 'wheel' ? 0.22 : 0.2) + (S.torsoBack || 0)); human.rotation.set(0, Math.PI, 0); return; } // at the keyboard
  if (S.mode === 'compare') {
    const E = rowExt(), pl = S.supOff ? S.supPrev : S.place, top = pl === 'plinth' || pl === 'air' ? 0 : pl === 'counter' ? Math.max(1.1, E.w + 0.6) : pl === 'table' ? Math.max(1.0, E.w + 0.6) : 0; // the counter or table it stands on (or stood on, hidden)
    const near = (rowUnits() ? Math.max((rowSpan().left / 1000) * S.scale, S.place === 'plinth' && !isFurniture() ? plinthSize().w / 2 - E.c : 0) : S.place === 'plinth' ? Math.max(P.W, plinthSize().w) / 2 : P.W / 2) + (top ? 0.12 : 0); // the product sits just in from the end nearest the person, so its size reads against them
    if (top) surface.position.x = top / 2 - near - E.c;
    let z = A.seated ? -0.12 : -0.08;
    if (S.place === 'wall') { // beside a thing on the wall: the back (and a chair or wheelchair behind) stays in front of the wall's face
      const tk = torsoKeys(A, PERSONAS[S.persona]), body = Math.max(...tk.map((k) => k[2] - k[3]), 0.3 * A.footL, A.headD / 2 - basePose(A, PP(), 0).headCenter.z);
      const chair = A.chair === 'wheel' ? 0.32 : A.chair === 'prop' ? (A.propD || 0.5) - (A.seatEdge || 0) + 0.05 : 0;
      z = Math.max(z, wallFace() + Math.max(body, chair) + 0.025);
    }
    human.position.set(-(near + (top ? 0.12 : 0.3) + (A.chair === 'prop' && A.prop === 'sofa' ? 0.86 : A.seated ? 0.34 : A.shoulderHalf)), 0, z);
    human.rotation.set(0, 0, 0);
    return;
  }
  if (A.chair === 'product') { human.position.set(0, 0, A.hipZ); human.rotation.set(0, 0, 0); return; } // sitting on the product
  const toe = 0.75 * A.footL;
  let z;
  if (st) {
    if (A.seated) z = A.chair === 'wheel' ? (st === 'sink' || st === 'coffee' ? A.thigh + 0.16 : st === 'drawer' || st === 'wardrobe' ? A.thigh + 0.3 : 0.22) : { desk: 0.2, standing: 0.2, dining: 0.2, bar: 0.26, coffee: 0.38 + A.seatEdge }[st] ?? 0.2;
    else z = { desk: 0.05 + toe, standing: 0.05 + toe, dining: 0.05 + toe, bar: 0.04 + toe, coffee: 0.28 + toe, sink: toe - 0.03, drawer: 0.16 + toe, wardrobe: 0.3 + toe }[st] ?? 0.05 + toe;
    const dr = holder.userData.drawers;
    if (st === 'drawer' && dr && !drawerCols()) { const hy = product.localToWorld(new V3(0, drawerHandle(drawerCount(S.h / 1000) - 1), 0)).y, P0 = basePose(A, PP(), 0); let f = Math.max(A.waistD, A.hipD) / 2; for (let y = hy - 0.12; y <= hy + 0.061; y += 0.02) for (const u of [-0.1, 0, 0.1, 0.2]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0); z = Math.max(z, dr.pull * S.scale + f + 0.012 + A.hd.palmLen + 0.06); } // far enough back that the drawer, and the hand pulling it (palm and wrist behind the handle), stop short of the body
  } else if (A.seated) {
    const front = A.thigh + 0.14 + (A.chair === 'wheel' ? 0.07 : 0); // knees (a wheelchair's footrests further on)
    z = PL() === 'table' ? EDGE + 0.22 : PL() === 'counter' ? EDGE + front + 0.02 : PL() === 'plinth' ? Math.max(0, plinthSize().d / 2 - dims().D / 2) + front + 0.03 : PL() === 'wall' ? wallDist() + front : viewDistOn() ? viewDist() + front /* the set viewing distance, to the footrests or knees, as it is to a standing person's toes */ : gapUse(0.08) + front; // a plinth's face, or the set distance from the wall, before the knees and footrests
  } else z = PL() === 'wall' ? wallDist() + toe /* stood back far enough to take it all in, or as set */ : PL() === 'plinth' ? Math.max(0, plinthSize().d / 2 - dims().D / 2) + 0.06 + toe : PL() === 'vanity' ? EDGE + ((S.vanLvl || 0) < 2 ? VAN_SINK_D : 0) + 0.02 + toe /* in front of the basin, reaching over it to the ledge */ : PL() === 'counter' ? EDGE - 0.02 + toe + (S.source === 'box' && S.look === 'microwave' ? 0.08 : S.source === 'box' && S.look === 'blender' ? 0.12 : 0) /* a tall jar at the edge: a step back, the face clear of its top */ + Math.max(0, cookDz() - 0.02) /* a pan's handle out over the edge: a step back */ : PL() === 'table' ? EDGE + 0.03 + toe : (viewDistOn() ? viewDist() : gapUse((S.source === 'box' && S.style === 'drawer' && !drawerCols() ? dims().D * 0.62 + 0.06 : null) ?? APPLIANCE_GAP[S.source === 'box' && S.look] ?? (dims().H > 0.6 && S.look !== 'floorlamp' ? 0.03 : 0.1))) + toe; // up to a tall thing on the floor (a plinth): toes close
  if (!A.seated && !st && kitSlot()) z = kitStand(z, A);
  if (!A.seated && !st && PL() === 'floor' && S.source === 'box' && S.mode === 'use' && !carried() && (APPLIANCE_GAP[S.look] ?? 0) >= 0 && !viewDistOn()) { const P0 = basePose(A, PP(), 20), hr = 0.5 * (A.headD || A.headH * 0.95), hy = P0.headCenter.y - A.headH * 0.5; if (dims().H > hy) { const need = P0.headCenter.z + hr + 0.015; if (z < need) z = need; } } // up to a tall thing on the floor: a stooped head clear of its front // in a kitchen: clear of the worktop and the fridge or washer
  S.bellyPush = 0;
  if (!A.seated && !st && ['table', 'counter', 'vanity', 'plinth'].includes(PL())) { // the belly never through the edge of what it stands at: stood back if it would be
    const pl = PL(), van = pl === 'vanity' && (S.vanLvl || 0) < 2, ez = pl === 'plinth' ? Math.max(0, plinthSize().d / 2 - dims().D / 2) : EDGE + (van ? VAN_SINK_D : 0), eh = pl === 'plinth' ? plinthSize().h : van ? vanSink() : SURF[pl];
    const P0 = basePose(A, PP(), 0); let f = 0; for (let y = eh - 0.08; y <= eh + 0.021; y += 0.02) for (const u of [-0.1, -0.05, 0, 0.05, 0.1]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0);
    const need = ez + f + 0.008; if (f > 0 && z < need) { S.bellyPush = need - z; z = need; }
  } else if ((A.seated && !st && ['table', 'counter'].includes(PL()) && A.chair !== 'product') || ['desk', 'standing', 'dining', 'bar', 'coffee'].includes(st)) { // sitting at a table (or standing at one being checked): the belly clear of its edge too, the chair drawn back with the person
    const pl = PL(), ez = st ? 0 : EDGE, eh = st ? dims().H : SURF[pl];
    const P0 = basePose(A, PP(), 0); let f = 0; for (let y = eh - 0.08; y <= eh + 0.021; y += 0.02) for (const u of [-0.1, -0.05, 0, 0.05, 0.1]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0);
    const need = ez + f + 0.012; if (f > 0 && z < need) { S.bellyPush = need - z; z = need; }
  }
  if (!A.seated && !st && S.mode === 'use' && S.source === 'box' && S.look === 'washer' && S.style === 'top' && S.place === 'floor') { // a top loader leant over: the belly on its front edge, never through it
    const eh = dims().H - 0.12 * S.scale, P0 = basePose(A, PP(), 0); let f = 0; for (let y = eh - 0.1; y <= eh + 0.021; y += 0.02) for (const u of [-0.1, -0.05, 0, 0.05, 0.1]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0);
    const need = f + 0.01; if (f > 0 && z < need) { S.bellyPush = need - z; z = need; }
  }
  if (cupInHand() && !A.seated && S.mode === 'use') { // a cup held under the outlet: stood back far enough that the hand round it is clear of the belly
    const cy = Math.max(controlWorld().y - 0.084, SURF[S.place] + 0.052), by = controlWorld().y + 0.05, key = [S.persona, S.height, S.bmi, S.posture, cy.toFixed(4), by.toFixed(4)].join('|'); let fc = 0, fb = 0;
    if (CUP_STAND.key === key) z = Math.max(z, CUP_STAND.z); else {
    for (const fl of [0, 15, 30]) { const P0 = basePose(A, PP(), fl); const top = P0.shR.y - 0.02; for (const u of [-0.12, -0.06, 0, 0.06]) { for (let y = cy - 0.08; y <= Math.min(top, cy + 0.081); y += 0.04) fc = Math.max(fc, torsoFrontAt(A, P0, y, u) || 0); for (let y = by - 0.08; y <= Math.min(top, by + 0.081); y += 0.04) fb = Math.max(fb, torsoFrontAt(A, P0, y, u) || 0); } } // only the torso, up to the shoulders // however far it leans
    const need = Math.max(fc + 0.058 + 0.04 + A.hd.palmT + 0.05, fb + A.hd.palmLen + [].concat(A.hd.fingers[0].L).reduce((a, b) => a + b, 0) + 0.1); CUP_STAND.key = key; CUP_STAND.z = Math.min(need, z + 0.2); z = Math.max(z, CUP_STAND.z); } // the cup hand clear of the belly; the pressing hand, fingers out to the button on top, clear of the chest (worked out once per person and height)
  }
  if (S.mode === 'use' && !A.seated && !isFurniture() && S.place !== 'hand' && !cupInHand() && hasControls()) { // a control standing out in front of the product (a coffee machine's head): stood back so the hand pressing it is clear of the body
    const c = controlWorld(); if (c.z > 0.02 || (S.source === 'box' && S.look === 'ricecooker')) { let f = 0; for (const fl of [0, 15, 30]) { const P0 = basePose(A, PP(), fl), top = P0.shR.y - 0.02; for (let y = c.y - 0.1; y <= Math.min(top, c.y + 0.1); y += 0.04) for (const u of [-0.1, 0, 0.1]) f = Math.max(f, torsoFrontAt(A, P0, y, u) || 0); } z = Math.max(z, c.z + f + A.hd.palmLen + 0.08); }
  }
  let x = S.source === 'box' && S.look === 'bin' && S.style === 'ausbin' ? -dims().W / 4 : S.source === 'box' && S.look === 'fridge' ? -dims().W * 0.22 : S.source === 'box' && S.look === 'microwave' ? dims().W * 0.38 : S.source === 'box' && S.look === 'oven' && S.mode === 'use' ? dims().W / 2 + (S.A.seated ? Math.max(0.42, S.A.hipW + 0.07) / 2 + 0.11 : 0.12) : S.source === 'box' && S.look === 'dishwasher' ? (S.place === 'counter' ? dims().W / 2 + S.A.shoulderHalf * 0.85 + 0.02 : dims().W / 2 + (S.A.seated ? Math.max(0.42, S.A.hipW + 0.07) / 2 + 0.11 : 0.12)) : S.source === 'box' && (S.look === 'golfclub' || S.look === 'hstick') && S.mode === 'use' ? -(S.A.shoulderHalf * 0.6) : S.source === 'box' && (S.look === 'cane' || S.look === 'umbrellaL') && S.mode === 'use' ? -(S.A.shoulderHalf + 0.06) : orderSide() ? ORDER_SIDE * S.scale : 0; // at a fridge: in front of the left door, clear of the right one as it swings
  if (S.source === 'box' && S.look === 'safe' && holder.userData.handle && S.mode === 'use' && !A.seated && S.h >= 800) x = holder.userData.handle.x * S.scale - A.shJX + 0.06; // a safe: stood a little right of its handle, clear of the door's swing as far as can be
  if (S.source === 'box' && S.look === 'door' && holder.userData.handle) { const h = holder.userData.handle.clone().multiplyScalar(S.scale); x = h.x - (A.shJX + 0.105); z = Math.max(toe + 0.03, z + h.z - 0.004); } // a door of any size or depth: stood where its lever is just outside the right shoulder, as at a standard door
  if (PL() === 'wall' && S.surf && S.surf.wallX) x -= S.surf.wallX / 1000; // the product slid along the wall: the person stays where they were, so it sits to their side
  human.position.set(x, 0, z + (S.torsoBack || 0)); // torsoBack: a heavy build stood (or sat) back till the hands reach their goals clear of the belly
  human.rotation.set(0, Math.PI, 0);
  if (lyingOnBed()) { // on a bed: lying on the back on the mattress, the head on the pillow at the headboard, the feet toward the foot end
    const b = holder.userData.bed, k = S.scale; human.position.set(0, 0, 0); human.quaternion.setFromRotationMatrix(LIE_M); human.updateMatrixWorld(true);
    const bx = lieBox(), zTop = -(b.fr + b.ml - 0.04) * k, zPil = (-b.fr - b.ml + 0.48) * k; // the head end of the mattress; the pillow's front edge
    const zHead = zPil - S.A.headH - 0.01; // the neck at the pillow's edge, the whole head on it; a body longer than the mattress keeps its head there and its feet go over the foot end (the foot rail is below the mattress top), as a tall sleeper lies
    human.position.set((b.mx || 0) * k, b.top * k - 0.02 - bx.min.y, Math.max(zTop, zHead) - bx.min.z); // sunk a little into the mattress
  }
  if (typeof tentIn === 'function' && tentIn('lie')) { // in the tent: on the back on the pad, along the tent's length, the head to the left
    const k = S.scale, lay = (a) => { human.position.set(0, 0, 0); human.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeRotationY(Math.PI / 2 + a).multiply(LIE_M)); human.updateMatrixWorld(true); };
    lay(0); const L0 = lieBox(), len = L0.max.x - L0.min.x, a = tentLie(len); lay(a); S._tentFit = TENT_FIT; // longer than the tent: lain across it corner to corner, as far as the walls let
    const bx = lieBox(); human.position.set(-(bx.min.x + bx.max.x) / 2, (TENT_PAD + 0.002) * k - 0.01 - bx.min.y, -S.d / 2000 * k - (bx.min.z + bx.max.z) / 2);
  }
}
/* lying in the tent: the turn off its length (radians) that keeps the head, heels, shoulders and elbows under the walls: none if the body fits along it, else the least that does; if even corner to corner is too short, that and a note for the checks */
let TENT_FIT = null;
function tentLie(len) {
  const W = (S.w / 1000) * S.scale, D = (S.d / 1000) * S.scale, H = (S.h / 1000) * S.scale, f = (u, v) => Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.2));
  const sk = (len * S.A.shoulderHalf * 2) / S.A.H, pts = [[0.5, 0.1, 0.2], [0.33, sk / 2 + 0.03, 0.26], [0.15, sk / 2, 0.26]]; // along the body (fraction of its length from the middle), half its width there, its height there: head and heels, shoulders and elbows (both ends alike, so either way round)
  const room = (a) => { let m = 9; for (const [t, w, h] of pts) for (const e of [-1, 1]) for (const s of [-1, 1]) { const x = e * t * len * Math.cos(a) - s * w * Math.sin(a), z = e * t * len * Math.sin(a) + s * w * Math.cos(a); m = Math.min(m, H * f((2 * x) / W, (2 * z) / D) - h - 0.02); } return m; };
  const top = Math.atan2(D, W); let best = 0, bm = -9;
  for (let a = 0; a <= top + 1e-6; a += 0.01) { const m = room(a); if (m >= 0) { TENT_FIT = { a, ok: true }; return a; } if (m > bm) { bm = m; best = a; } }
  TENT_FIT = { a: best, ok: false, short: -bm }; return best;
}
/* the lying body's box at the origin: the meshes still hold the last frame's pose, from before a change of height, so the box is scaled to this
   height (lying straight, the body is 1.0034 statures long, head to heel) */
function lieBox() { const b = new THREE.Box3().setFromObject(human), len = Math.max(b.max.z - b.min.z, b.max.x - b.min.x), f = len > 0.3 ? (S.A.H * 1.0034) / len : 1; b.min.multiplyScalar(f); b.max.multiplyScalar(f); return b; }
const LIE_M = new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0)); // the body's up along −z (head to the headboard), its front up
/* the desk mirror hugged: the chest leans in to it, the chin rests on top of its frame (on the depth, a little in from its front), the arms go
   round it with the elbows down on the desk and the hands on its sides toward the back, the shoulders let go */
var HUG = null;
const hugOn = () => S.source === 'box' && S.look === 'dmirror' && dv('hug') === 'on' && S.mode === 'use' && !carried() && !!holder.userData.hug;
const hugChin = (P, A) => P.headCenter.clone().addScaledVector(P.neckDir, -0.56 * A.headH).addScaledVector(P.headFwd, 0.3 * A.headH); // under the jaw, at the front of the chin
const mirrorUse = () => S.source === 'box' && S.look === 'dmirror' && S.mode === 'use' && !carried() && !!holder.userData.hug;
// how many points of the person's head and chest would be inside the desk mirror: its frame (with the rim in front), its cylinder body
function mirrorHits(P, A) {
  const h = holder.userData.hug, cb = dv('stand') === 'cyl' && holder.userData.cylBody, m = 0.006, X = new V3(1, 0, 0), pts = [];
  const lo = HEAD_MESH.lo, hi = HEAD_MESH.hi, hc = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2), he = [0, 1, 2].map((i) => ((hi[i] - lo[i]) / 2) * 0.88); // the head as the ellipsoid in its box, a little in from the corners
  for (let i = 0; i < 14; i++) for (let j = 1; j < 7; j++) { const t = (i / 14) * 2 * Math.PI, f = (j / 7) * Math.PI;
    pts.push(P.headCenter.clone().addScaledVector(X, (hc[0] + he[0] * Math.sin(f) * Math.cos(t)) * A.headH).addScaledVector(P.neckDir, (hc[1] + he[1] * Math.cos(f)) * A.headH).addScaledVector(P.headFwd, (hc[2] + he[2] * Math.sin(f) * Math.sin(t)) * A.headH)); }
  pts.push(hugChin(P, A));
  const perp = new V3(0, -P.spine.z, P.spine.y);
  for (const [f, hw, hd, z0] of torsoKeys(A, PERSONAS[S.persona])) for (const t of [-1.1, -0.55, 0, 0.55, 1.1]) pts.push(P.pelvis.clone().addScaledVector(P.spine, f * A.torso).addScaledVector(X, hw * Math.sin(t)).addScaledVector(perp, z0 + hd * Math.cos(t)));
  human.updateMatrixWorld(true); h.g.updateMatrixWorld(true);
  let n = 0;
  for (const q of pts) {
    const w = human.localToWorld(q), g = h.g.worldToLocal(w.clone());
    if (g.z > h.zb - m && g.z < h.zf + m) { const u = g.x / (h.mw / 2 + m), v = g.y / (h.h / 2 + m); if (h.rect ? Math.abs(u) < 1 && Math.abs(v) < 1 : u * u + v * v < 1) { n++; continue; } }
    if (cb) { const l = holder.worldToLocal(w); if (l.y > -0.01 && l.y < cb.H + m && Math.hypot(l.x, l.z - cb.za) < cb.R + m && (!cb.n || cb.n.dot(l) <= cb.d + m)) n++; }
  }
  return n;
}
/* the desk mirror in use: the person sat as near as the mirror lets them, never with the head or chest in it (when they lean in to look, too).
   Hugging it: leaned so the chin comes down onto the frame's top (or as far as set with the stoop), sat as near as that lets them, the table's
   edge just clear of the body, then moved by the set offset */
function hugLayout() {
  HUG = null; if (!mirrorUse()) return;
  const A = S.A, h = holder.userData.hug, hug = hugOn(); holder.updateMatrixWorld(true);
  const top = h.g.localToWorld(h.top.clone()), want = top.y + 0.006, bowFor = (th) => -0.25 * th - 8 * Math.min(1, th / 10); // the head held up from the lean, the face forward
  const near = (P, z0) => { // as near as it lets them from z0: sat back just clear of it
    const at = (z) => { human.position.z = z; return mirrorHits(P, A) > 0; };
    if (!at(z0)) return z0;
    let lo = z0, hi = z0 + 1.6; if (at(hi)) return hi;
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (at(m)) lo = m; else hi = m; }
    return hi + 0.004; };
  let zH, P;
  if (hug) {
    const bw = S.bow || 0, pose = (th) => { HUG = { th, bow: bowFor(th) + bw }; return basePose(A, PP(), 0, 0); }; // a set head bow comes on top
    human.position.x = top.x;
    const place = (th) => { const Q = pose(th), c = hugChin(Q, A), z = near(Q, top.z + c.z); return { th, Q, z, miss: Math.hypot(c.y - want, z - c.z - top.z) }; }; // the chin no further in than over the frame's top; miss: how far it is from resting there
    let auto = 0;
    if (hugChin(pose(0), A).y > want) { let lo = 0, hi = 50; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (hugChin(pose(m), A).y > want) lo = m; else hi = m; } auto = (lo + hi) / 2; } // leaned till the chin comes down to it
    let best = place(auto);
    if (S.stoop == null && best.miss > 0.01) for (let t = auto + 2; t <= Math.min(60, auto + 30); t += 2) { const c = place(t); if (c.miss < best.miss - 0.002) best = c; } // the chest kept off by the frame's lower edge: leaned on further, the chin reaching over to it
    if (S.stoop == null) auto = best.th; else best = place(clamp(S.stoop, 0, 60));
    HUG = { th: best.th, bow: bowFor(best.th) + bw, auto }; P = best.Q; zH = best.z;
  } else { P = basePose(A, PP(), 0, 0); zH = near(P, human.position.z); }
  zH -= (dv('press') || 0) / 1000; // set to press in: the person further forward than just clear, the face into the mirror (to see the overlap)
  if (hug && ['table', 'counter'].includes(S.place)) { // the table's front edge just clear of the body where the body is below its top, then moved by the set offset (further: the person sits back with it)
    const deskY = SURF[S.place], perp = new V3(0, -P.spine.z, P.spine.y); let zf = -Infinity;
    for (const [f, , hd, z0] of torsoKeys(A, PERSONAS[S.persona])) { const q = P.pelvis.clone().addScaledVector(P.spine, f * A.torso).addScaledVector(perp, z0 + hd); if (q.y < deskY + 0.03) zf = Math.max(zf, q.z); }
    for (const L of P.legs) zf = Math.max(zf, L.knee.y + 0.07 > deskY - 0.035 ? L.knee.z + 0.06 : -Infinity); // knees too high to go under it: they meet its edge
    if (!Number.isFinite(zf)) zf = 0.12;
    const e0 = Math.max(0.012, zH - zf - 0.015), bk = S.surf && S.surf.back ? clamp(S.surf.back, -1000, 2000) / 1000 : 0, edge = Math.max(0, e0 + bk); HUG.edge0 = e0; // edge0: from there the slider runs back to the product flush with the edge
    zH = Math.max(zH, edge + zf + 0.015);
    if (Math.abs(edge - EDGE) > 1e-4) { EDGE = edge; buildSurface(); }
  }
  human.position.z = zH; human.updateMatrixWorld(true);
}
// the fingers of a hand round the cylinder body: each joint bent just enough to lie along the surface (or along the other hand's fingers,
// for the hand outside), never into it; the thumb up along the side, out of it
function wrapPose(HD, wr, q, cb, outer) {
  const a0 = human.worldToLocal(holder.localToWorld(new V3(0, 0, cb.za))), ax = human.worldToLocal(holder.localToWorld(new V3(0, 1, cb.za))).sub(a0).normalize();
  const rad = (p) => { const w = p.clone().applyQuaternion(q).add(wr).sub(a0); return w.addScaledVector(ax, -w.dot(ax)).length(); };
  const hp = flatPose(), gap = outer ? HD.palmT * 1.0 + 0.002 : 0.0015;
  HD.fingers.forEach((Fg, i) => {
    const need = cb.R + gap + Fg.r[0];
    for (let j = 0; j < 3; j++) {
      const tip = (a) => { hp.f[i][j] = a; return fingerPts(HD, hp)[i][j + 1]; };
      if (rad(tip(hp.f[i][j])) >= need) continue; // clear as it is
      let lo = hp.f[i][j], hi = lo; // bend back toward straight (or outward) until the joint's end is clear
      for (let k = 0; k < 20 && rad(tip(hi)) < need; k++) hi -= deg(6);
      for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (rad(tip(m)) >= need) hi = m; else lo = m; }
      hp.f[i][j] = hi;
    }
    for (let j = 0; j < 3; j++) { // then bend each joint in as far as it goes while every joint past it stays clear
      const ok = () => fingerPts(HD, hp)[i].slice(j + 1).every((p) => rad(p) >= need);
      for (let k = 0; k < 15; k++) { const was = hp.f[i][j]; hp.f[i][j] = was + deg(4); if (hp.f[i][j] > deg(95) || !ok()) { hp.f[i][j] = was; break; } }
    }
  });
  const tneed = cb.R + gap + HD.thumb.r[0] * 1.3;
  for (const tx of [0.15, 0, -0.15, -0.3, -0.45, -0.6, -0.8, -1]) { hp.tm = new V3(tx, 0.7, -0.7).normalize(); hp.t = [deg(4), deg(6)]; if (fingerPts(HD, hp)[4].slice(1).every((p) => rad(p) >= tneed)) break; }
  return hp;
}
function hugPose() {
  const A = S.A, P = basePose(A, PP(), 0, 0), h = holder.userData.hug, HD = A.hd; human.updateMatrixWorld(true); holder.updateMatrixWorld(true);
  const deskY = human.worldToLocal(holder.localToWorld(new V3(0, 0, 0))).y, arms = [], cb = dv('stand') === 'cyl' && holder.userData.cylBody;
  const sides = [-1, 1].map((gx) => human.worldToLocal(h.g.localToWorld(new V3(gx * (h.w / 2 + HD.palmT * 0.55), -h.h * 0.12, h.zb + Math.min(0.05, (h.zf - h.zb) * 0.3))))); // the palms on the frame's sides, toward its back
  const pr = limbProfiles(A, PERSONAS[S.persona]), rF = pr.arm[1][0][1] + 0.004, rU = pr.arm[0][0][1] + 0.004; // the forearm's and upper arm's thickness, kept off the body
  const deskElbow = (sh, wr, s) => { // the elbow on the desk: where the upper arm from the shoulder and the forearm to the wrist meet at its height, the one out to the side
    const ey = deskY + 0.045, ua = A.upperArm, fa = A.forearm, r1 = Math.sqrt(Math.max(0, ua * ua - (sh.y - ey) ** 2)), r2 = Math.sqrt(Math.max(0, fa * fa - (wr.y - ey) ** 2));
    const dx = wr.x - sh.x, dz = wr.z - sh.z, d = Math.hypot(dx, dz);
    if (!(sh.y - ey < ua && Math.abs(wr.y - ey) < fa && d > 1e-4 && d <= r1 + r2 && d >= Math.abs(r1 - r2))) return null;
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, r1 * r1 - a * a)), mx = sh.x + (a * dx) / d, mz = sh.z + (a * dz) / d;
    const c1 = new V3(mx + (hh * dz) / d, ey, mz - (hh * dx) / d), c2 = new V3(mx - (hh * dz) / d, ey, mz + (hh * dx) / d);
    return c1.x * s >= c2.x * s ? c1 : c2; };
  for (const s of [-1, 1]) {
    const sh = s < 0 ? P.shR : P.shL; let T = sides.find((v) => Math.sign(v.x) === s) || sides[s < 0 ? 0 : 1], fd = new V3(-s * 0.35, -0.15, 1).normalize(), pn = new V3(-s, 0, 0);
    let rc = null;
    if (cb) { // the cylinder body held round: the forearms low along its sides from the elbows on the desk, the hands on round its back as far as they
      // reach without the forearm or upper arm going into it, crossing behind it if they get that far, the left one outside the right, the palms to it
      const iq = human.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(holder.getWorldQuaternion(new THREE.Quaternion()));
      const sx = Math.sign(human.worldToLocal(holder.localToWorld(new V3(1, 0, cb.za))).x - human.worldToLocal(holder.localToWorld(new V3(0, 0, cb.za))).x) === s ? 1 : -1; // this hand's side, in the product's own frame
      const left = s > 0, rp = cb.R + HD.palmT * (left ? 1.75 : 0.75) + 0.002, y = Math.min(cb.H * 0.5, 0.035 + HD.palmW * 0.5 + (left ? HD.palmT * 0.6 : 0));
      const pen = (a, b, r) => { let v = 0; for (let k = 0; k <= 12; k++) { const l = holder.worldToLocal(human.localToWorld(a.clone().lerp(b, k / 12))); if (l.y > -0.02 && l.y < cb.H + r) v = Math.max(v, cb.R + r - Math.hypot(l.x, l.z - cb.za)); } return v; };
      let best = null;
      for (let dg = left ? 172 : 160; dg >= 20; dg -= 4) {
        const ph = deg(dg), T1 = human.worldToLocal(holder.localToWorld(new V3(sx * rp * Math.sin(ph), y, cb.za + rp * Math.cos(ph))));
        const fd1 = new V3(sx * Math.cos(ph), 0, -Math.sin(ph)).applyQuaternion(iq), pn1 = new V3(-sx * Math.sin(ph), 0, -Math.cos(ph)).applyQuaternion(iq);
        const w1 = T1.clone().addScaledVector(fd1, -HD.palmLen * 0.45), e1 = deskElbow(sh, w1, s), r1 = armIK(sh, w1, A, e1 ? e1.clone().sub(sh.clone().lerp(w1, 0.5)) : new V3(s * 0.6, -1, 0));
        const bad = Math.max(pen(r1.el, r1.wr, rF), pen(sh, r1.el, rU)) + r1.wr.distanceTo(w1) + (e1 ? 0 : 0.01);
        if (!best || bad < best.bad - 1e-4) best = { bad, rc: r1, fd: fd1, pn: pn1 };
        if (bad < 0.003) break; // the furthest round that fits
      }
      rc = best.rc; fd = best.fd; pn = best.pn;
    }
    if (!rc) { const wr = T.clone().addScaledVector(fd, -HD.palmLen * 0.45), el = deskElbow(sh, wr, s); rc = armIK(sh, wr, A, el ? el.clone().sub(sh.clone().lerp(wr, 0.5)) : new V3(s * 0.6, -1, 0)); }
    const F = handFrame(pn, fd); // the palm on the frame (or the body), the fingers on round its back
    arms.push({ ...rc, q: F.q, hp: cb ? wrapPose(HD, rc.wr, F.q, cb, s > 0) : restPose() });
  }
  return { P, arms };
}
const lyingOnBed = () => S.source === 'box' && (S.look === 'bed' || S.look === 'gbed') && !!holder.userData.bed && !S.A.seated && S.mode === 'use';
const lyingFlat = () => lyingOnBed() || (typeof tentIn === 'function' && tentIn('lie')); // on the back, the arms down the sides: in bed, or in the tent

function layoutProduct() {
  const P = dims();
  const scr = holder.children.find((m) => m.userData.screen);
  if (scr) { const k = handKind(), back = S.place === 'hand' && k !== 'sheet' && k !== 'face'; if (scr.userData.device) scr.rotation.y = back ? Math.PI : 0; else { scr.position.z = back ? -S.d / 1000 - 0.0002 : 0.0002; scr.rotation.y = back ? Math.PI : 0; } } // the screen faces the eyes
  holder.position.set(0, 0, 0); holder.rotation.set(0, 0, 0);
  if (plateHeld()) { holder.rotation.x = Math.PI / 2; holder.position.z = -dims().D; } // its top turned to face the eyes
  if (!carried()) {
    product.position.set(0, SURF[S.place] + kitLift(), cookDz()); product.rotation.set(0, 0, 0); holder.scale.setScalar(S.scale);
    if (laidFlat() && S.shape === 'ring') { const o = (ringD(S.ringSize) + 2 * S.d) / 1000; holder.position.set(0, S.w / 2000, -(o / 2 + S.h / 1000)); } // lying on its side, stone toward the person
    else if (laidFlat()) { product.rotation.x = -Math.PI / 2; product.position.y += dims().H; } // the sheet lies flat, its short edge toward the person
    else if (plateUp()) { product.rotation.x = Math.PI / 2; product.position.z -= dims().D; } // stood up flat against the wall
  }
  const show = !carried() && !isFurniture() && !typedOn() && !laidFlat();
  marker.visible = (show || (S.place === 'hand' && !isFurniture())) && hasControls() && !lookOnly() && !(S.source === 'box' && (S.look === 'door' || S.look === 'armrest' || noMark())); // a desk-clamp arm rest: nothing to press, the forearm just lies in it // held in the hand, the button still shows where it is
  spout.visible = show && isDispense();
  tray.visible = show && cupOnTray();
  button.visible = show && cupInHand() && S.mode === 'use';
  if (button.visible) { button.position.copy(buttonPoint()); button.rotation.set(frontButton() ? Math.PI / 2 : 0, 0, 0); }
  // the control marker, wherever the thing is: held in the hand too (it was left where the last product had it)
  if (fixedCtrl()) { marker.position.copy(holder.userData.ctrlPt).multiplyScalar(S.scale); marker.rotation.set(-(holder.userData.ctrlTilt || 0), 0, 0); ctrlFaceMarker(); } // its own control, where the model has it
  else if (S.face === 'top' && !(holder.userData.ctrlPt && S.source === 'box' && (NEWK.has(S.look) || S.look === 'powerstrip' || S.look === 'kick'))) { marker.position.set(0, P.H + 0.003, -topCtrlZ(P.D)); marker.rotation.set(-Math.PI / 2, 0, 0); }
  else if (S.action === 'dispense') { marker.position.set(0, ctrlM() - 0.024, 0.035); marker.rotation.set(-Math.PI / 2, 0, 0); }
  else if (lampCtrl()) { marker.position.copy(lampCtrl()).add(new V3(0, 0, 0.003)); marker.rotation.set(0, 0, 0); }
  else if (holder.userData.ctrlPt) { marker.position.copy(holder.userData.ctrlPt).multiplyScalar(S.scale); marker.rotation.set(-(holder.userData.ctrlTilt || 0), 0, 0); ctrlFaceMarker(); }
  else { const t = holder.userData.ctrlTilt || 0; marker.position.set(0, ctrlM() + 0.003 * Math.sin(t), (holder.userData.ctrlZ || 0) * S.scale + 0.003 * Math.cos(t)); marker.rotation.set(-t, 0, 0); ctrlFaceMarker(); } // on the control's own face (a screen set back and tilted: on the glass)
  if (!show) return;
  if (isDispense()) spout.position.set(0, ctrlM(), 0);
  if (cupOnTray()) { setTray(Math.min(P.W * 0.8, 0.17), 0.12); tray.position.set(0, 0, 0.025); }
  if (isDispense()) setSpoutLook();
}

/* the spot that matters on a piece of furniture: where the hand works (hand = true) or the reference shown in tags */
function furnPoint(hand) {
  const P = dims(), k = S.scale, x = hand ? (0.1 * S.A.H) / 1.6 : 0;
  switch (furn()) {
    case 'desk': case 'standing': return new V3(hand ? 0.08 * k : 0, P.H + (hand ? 0.022 * k : 0), -0.14 * k); // on the keyboard
    case 'dining': return new V3(hand ? 0.17 * k : 0, P.H, -0.2 * k); // beside the plate
    case 'coffee': return new V3(x, tableTop(), -0.06 * P.D - 0.06 * k + S.lift * LIFT_FWD * k); // just inside the near edge of the lifting panel
    case 'sink': { const sk = SINK(S.w / 1000, S.d / 1000); return new V3(hand ? 0.03 : 0, P.H - sk.depth * k + (hand ? 0.08 : 0), sk.bz * k + (hand ? 0.03 : 0)); } // in the bowl, where hands wash
    case 'wardrobe': return new V3(hand ? (holder.userData.wardrobe?.hx ?? 0.04) * k : 0, Math.min(1.1, (S.h / 1000) * 0.5) * k, hand ? 0.03 : 0.015); // a door handle
    case 'drawer': return new V3(drawerX() + (hand ? 0.03 : 0), drawerHandle(drawerCount(S.h / 1000) - 1) + (hand ? 0.012 : 0), hand ? 0.03 : 0.012); // the top drawer's handle
    case 'toilet': return new V3(0, P.H, -0.27 * S.scale); // the seat
    case 'carseat': case 'lounge': return new V3(0, P.H, -P.D / 2);
    case 'bike': { const b = bikeFrame(S.w / 1000, S.d / 1000, S.h / 1000); return new V3(0, P.H, b.saddle.z * S.scale); } // the saddle
    case 'bench': return new V3(0, P.H, -0.25 * S.scale);
    case 'chair': case 'stool': case 'pstool': case 'office': case 'armchair': case 'sofa': case 'beanbag': return new V3(0, P.H, -P.D / 2);
    default: return new V3(x, P.H, -Math.min(0.12, P.D / 3));
  }
}
/* the control is part of the model (its buttons made where the real product has them): Front / Top and the height slider do not move it */
const fixedCtrl = () => S.source === 'box' && !!holder.userData.ctrlPt && !isFurniture() && S.action !== 'dispense' && !coffeeLook();
function controlWorld() {
  const P = dims(), sy = SURF[S.place] + kitLift();
  if (isFurniture()) return furnPoint(false);
  if (typedOn() && (holder.userData.laptop || holder.userData.keyboard)) return keyboardPoint(); // you type on it
  if (S.look === 'luggage' && S.source === 'box') return new V3(0, sy + Math.max(luggageHandle(), (S.h / 1000 + 0.08) * S.scale), -P.D * 0.82); // the pulled-out trolley handle (never lower than it goes: 8 cm over the case)
  if (S.look === 'trolley' && S.source === 'box') return new V3(0, sy + luggageHandle(), 0.03); // the push bar
  if (S.look === 'kick' && S.source === 'box') { const kb = holder.userData.kickBar, cp = holder.userData.ctrlPt; if (cp) return new V3(cp.x * S.scale, sy + cp.y * S.scale, cp.z * S.scale); return new V3(0, sy + (kb ? kb.y : S.h / 1000) * S.scale, (kb ? kb.z : -P.D * 0.8) * S.scale); } // the thumb throttle on the right grip, where the hand is
  if (S.look === 'stroller' && S.source === 'box') return new V3(0, sy + luggageHandle(), 0.06); // the push bar, out past the back wheels
  if (S.look === 'cart' && S.source === 'box') return new V3(0, sy + luggageHandle(), 0.05); // the cart's bar
  if (S.look === 'rollator' && S.source === 'box') return new V3(0, sy + luggageHandle(), -0.02); // between its two grips
  if (S.look === 'shoptrolley' && S.source === 'box') return new V3(0, sy + luggageHandle(), 0.0); // the trolley bag's handle
  if (poleHeld()) { const g = holder.userData.grip, sat = g.two && S.A && S.A.seated; return g.p.clone().addScaledVector(g.ax, sat ? g.two : 0).multiplyScalar(S.scale).add(new V3(0, sy, 0)); } // seated (a wheelchair): one hand, lower down the pole, where the second hand would be // where the hand closes on the pole
  if (S.look === 'golfclub' && S.source === 'box') return new V3(0, sy + luggageHandle() - 0.012 * S.scale, -dims().D / 2); // the top of the grip
  if ((S.look === 'umbrellaL' || S.look === 'cane') && S.source === 'box') { const P2 = dims(); return new V3(S.look === 'cane' ? P2.W * 0.55 : 0.045 * 1.5 * S.scale, S.look === 'cane' ? sy + luggageHandle() - 0.012 * S.scale : sy + P2.H - 0.006 * S.scale, -P2.D / 2); } /* a long umbrella: the crook's own top, by its built height */ // the handle's top
  if (S.look === 'wagon' && S.source === 'box') return new V3(0, sy + luggageHandle() - 0.035 * S.scale, 0.065 * S.scale); // the wagon's D grip
  if ((S.look === 'boxcart' || S.look === 'handtruck') && S.source === 'box') return new V3(0, sy + luggageHandle(), (S.look === 'boxcart' ? 0.008 : -0.025) * S.scale); // the cart's grip bar
  if (S.look === 'powerstrip' && S.source === 'box' && holder.userData.switchPt) return holder.userData.switchPt.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // the back of the plug, pushed home in a socket
  if (S.look === 'door' && S.source === 'box' && holder.userData.handle) return holder.userData.handle.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a door: its lever (off to one side, further on a wide door)
  if (S.source === 'box' && S.look === 'dmirror' && holder.userData.handle) return holder.userData.handle.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a desk mirror: its stand
  if (S.source === 'box' && (S.look === 'kettle' || ((S.look === 'teapot' || S.look === 'moka') && holder.userData.handleAxis === 'y')) && holder.userData.handle) return holder.userData.handle.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a kettle: its handle
  if (S.source === 'box' && holder.userData.potHandles) return holder.userData.potHandles[1].clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a pot: the side handle by the right hand (facing it, +x), so the lean is enough for both hands
  if (fixedCtrl()) return holder.userData.ctrlPt.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a control made where the real thing has it: the hand goes there, whatever Front / Top says
  if (S.face === 'top') return new V3(0, sy + P.H, -topCtrlZ(P.D));
  if (coffeeLook() && S.face === 'front') return new V3(0, sy + ctrlM() + Math.max(0.02, (P.H - ctrlM()) * 0.55), 0.092); // a coffee machine's buttons on the front of the head, above the cup (not under it)
  if (lampCtrl()) return lampCtrl().add(new V3(0, sy, 0));
  if (S.source === 'box' && S.look === 'lightswitch' && holder.userData.ctrlPt) return holder.userData.ctrlPt.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a light switch: on the rocker picked, not the gap between two
  if (typeof ctrlOwn === 'function' && ctrlOwn()) return holder.userData.ctrlPt.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // batch I: the point each one sets
  if (S.source === 'box' && S.look === 'dishwasher' && holder.userData.ctrlPt) return holder.userData.ctrlPt.clone().multiplyScalar(S.scale).add(new V3(0, sy, 0)); // a countertop dishwasher's buttons on the cabinet's top rail, at its right end
  return new V3(0, sy + ctrlM(), (holder.userData.ctrlZ || 0) * S.scale); // on the control's own face (a dial stands off the front)
}
function targetWorld() {
  if (S.plan && S.plan.paint && S.pressLocal) return human.localToWorld(S.pressLocal.clone().add(new V3(0, 0, -0.18))); // painting: the hand, a brush's length back from the canvas
  const c = controlWorld(), sy = SURF[S.place] + kitLift();
  if (isFurniture()) return furnPoint(true);
  if (S.face === 'top') return c.add(new V3(0, 0.012, 0));
  if (cupInHand()) return new V3(0, Math.max(c.y - 0.085, sy + 0.052), 0.085); // hand beside a cup under the outlet
  return c.add(new V3(0, 0, 0.018));
}

/* a fist round a bottle-like thing (tumbler, glass, bottle): where it sits in the hand and how the fingers close round it */
/* the lowest point of a hand (palm and fingers, their thickness taken off) posed by hp at a grab goal, in the world */
function handLowY(HD, hp, gg) {
  const M = new THREE.Matrix4().compose(gg.W, gg.q, new V3(1, 1, 1)); human.updateMatrixWorld(true);
  let lo = Infinity; const at = (p, r) => { const w = human.localToWorld(p.clone().applyMatrix4(M)); lo = Math.min(lo, w.y - r); };
  for (const x of [-HD.palmT / 2, HD.palmT / 2]) for (const y of [0, HD.palmLen]) for (const z of [-HD.palmW / 2, HD.palmW / 2]) at(new V3(x, y, z), 0.004);
  HD.fingers.forEach((g, i) => digitPts(new V3(0, g.y, g.z), UP, FAX, g.L, hp.f[i]).forEach((q, j) => at(q, g.r[Math.min(j, g.r.length - 1)])));
  return lo;
}
/* a fist round something standing on a table, a counter or a plinth: round its middle, or higher up it if the hand would go into what it stands on
   (a lipstick: the fist rides up it till the little finger clears the top). Returns the grip and its goal */
function supportGrip(HD, P, cyl) {
  product.updateMatrixWorld(true);
  const top = S.place === 'hand' || (S.place === 'air' && !S.supOff) ? -Infinity : product.position.y + 0.004; // what it stands on (the floor too), a little air between
  let g, gg;
  for (let up = 0; up >= -1.5; up -= 0.05) { g = objectGrip(HD, P, cyl, up); gg = grabGoal(g); if (handLowY(HD, g.hp, gg) >= top) break; }
  return { g, gg };
}
function objectGrip(HD, P, cyl, up) {
  const sx = Math.max(P.W, P.D), sy = Math.min(P.W, P.D), flat = !cyl && sy / sx < 0.35, by = sy / 2;
  const yc = flat ? HD.palmLen - HD.fingers[1].r[0] - by : Math.max(0.62 * HD.palmLen, by + 0.2 * HD.palmLen + HD.thumb.r[0]);
  const off = new V3(HD.palmT / 2 + sx / 2 + 0.001, yc, -up * P.H);
  // the section's corners as the thing is made: a squeeze tube near oval, a square cosmetic bottle 6 mm, a mockup solid its set radius
  const box = S.source === 'box', cosm = box && ['pump', 'cream', 'lipstick', 'jar'].includes(S.look);
  const rc = box && S.look === 'tube' ? 0.85 * Math.min(sx / 2, by) : box && S.look === 'pencase' ? 0.84 * Math.min(sx / 2, by) : cosm ? Math.min(0.006, 0.1 * Math.min(sx, sy)) : isProp() ? Math.min((+dv('rad') || 0) / 1000 * S.scale, Math.min(sx / 2, by)) : (flat || (box && S.look === 'teddy') ? 0.08 : 0.22) * Math.min(sx / 2, by);
  if (!cyl) { // a flat face toward the palm stands on the pad at the thumb's root, not sunk into it
    const tc = new V3(0.24 * HD.palmT, 0.3 * HD.palmLen, -0.3 * HD.palmW), ts = new V3(0.44 * HD.palmT, 0.28 * HD.palmLen, 0.18 * HD.palmW);
    let pad = 0;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const y = yc - by + (2 * by * i) / 8, z = off.z - P.H / 2 + (P.H * j) / 8, k = 1 - ((y - tc.y) / ts.y) ** 2 - ((z - tc.z) / ts.z) ** 2; if (k > 0) pad = Math.max(pad, tc.x + ts.x * Math.sqrt(k) - HD.palmT / 2); }
    off.x += pad + (S.source === 'box' && S.look === 'trap' ? 0.004 : 0); // a tapered block's sloped faces lean out toward their foot
  }
  const shape = { kind: cyl ? 'c' : 'r', cx: off.x, cy: off.y, r: sx / 2, ax: sx / 2, by, rc, z0: off.z - P.H / 2, z1: off.z + P.H / 2 };
  return { kind: 'grip', hp: gripPose(HD, shape), off, swap: P.D > P.W };
}
/* how a hand-held thing is held:
   ring    on the ring finger, the hand raised to look at it
   handle  a mug or latte cup by its handle
   sheet   a big sheet (paper) in both hands, tipped toward the eyes
   face    a phone or tablet in one hand, screen toward the eyes, thumb on the front
   grip    a bottle-like thing in the fist (tumbler, glass)
   palm    a small compact thing on the open palm (an earbud case, a cube, a ball)
   box     anything too big for one hand, both hands on its sides */
/* a control point the model gives without its own tilt: the marker lies on the surface it sits on, whichever way that faces (a key on a flat top lies flat, a button on a front stands up).
   Found by probing the model from six sides at the point; the surface nearest the point wins. Cached per build */
function ctrlFaceMarker() {
  const ud = holder.userData; if (!marker.parent) return;
  const dg = ud.door && ud.door.g; if (dg && dg.parent === holder && ud.ctrlPt && ud.handle && ud.ctrlPt.distanceTo(ud.handle) < 1e-4) { // a control on a door or lid: the marker rides with it as it opens
    dg.updateMatrix(); const closed = new THREE.Matrix4().compose(dg.position, new THREE.Quaternion(), dg.scale); marker.position.copy(ud.ctrlPt.clone().applyMatrix4(closed.invert()).applyMatrix4(dg.matrix)).multiplyScalar(S.scale); marker.quaternion.copy(dg.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-(ud.ctrlTilt || 0), 0, 0))); }
  marker.updateMatrixWorld(true);
  const wp = marker.getWorldPosition(new V3()), key = wp.toArray().map((v) => v.toFixed(4)).join();
  if (ud._cnk !== key) { ud._cnk = key; ud._cn = null; holder.updateMatrixWorld(true); const ms = []; holder.traverse((o) => { if (o.isMesh && o.visible && o !== marker && !o.userData.noProbe && !(o.material && o.material.transparent)) ms.push(o); });
    const rc = new THREE.Raycaster(), off = 0.03, mn0 = new V3(0, 0, 1).applyQuaternion(marker.getWorldQuaternion(new THREE.Quaternion())); let best = null;
    for (const d of [[0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]].map((v) => new V3(...v))) { rc.set(wp.clone().addScaledVector(d, off), d.clone().negate()); rc.far = off * 2; const h = rc.intersectObjects(ms, false).find((x) => x.face); if (!h) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(d) < 0.2) continue; const err = Math.abs(h.distance - off), sc = err + 0.006 * (1 - n.dot(mn0)); if (!best || sc < best.sc) best = { err, sc, n }; } // ties go to the side the marker already faces
    if (best && best.err < 0.012) ud._cn = best.n; }
  if (!ud._cn) return; const mn = new V3(0, 0, 1).applyQuaternion(marker.getWorldQuaternion(new THREE.Quaternion())); if (mn.dot(ud._cn) > 0.75) return; // already lies on it
  const pq = marker.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), n = ud._cn.clone().applyQuaternion(pq).normalize();
  marker.quaternion.setFromUnitVectors(new V3(0, 0, 1), n); marker.position.addScaledVector(n, 0.002);
}
function handKind() {
  if (S.place !== 'hand' || !S.A) return null;
  const P = dims(), box = S.source === 'box', span = S.A.span;
  if (box && (S.look === 'comb' || S.look === 'hmirror')) return null; // held by the handle in a fist, however thin the head
  if (camHeld()) return 'cam'; // a camera up to shoot: the right hand round its grip, the index on the shutter
  if (box && S.shape === 'ring') return 'ring';
  if (box && S.shape === 'cup' && S.style !== 'glass') return 'handle';
  if (box && S.look === 'parcel') return 'box';
  if (box && S.look === 'console') return P.W > 0.13 ? 'sheet' : 'face'; // a handheld console: a narrow one in one hand like a phone; past 13 cm wide, in both hands, a thumb on each side's controls
  if (box && S.look === 'remote') return S.style === 'pendant' ? 'grip' : 'face'; // a TV or AC remote lies in the palm like a phone, the thumb on its keys; a crane pendant: one hand round its body
  if (box && (S.look === 'dryer' || S.look === 'tapegun')) return 'grip';
  if (box && S.look === 'rose') return S.style === 'b100' ? 'box' : 'grip'; // one rose or a bouquet: one hand round the stems; a hundred: carried in both hands // a hair dryer: by its handle
  if (box && (S.look === 'folderph' || S.look === 'slidephone')) return 'face'; // a clamshell held as the flip phone is: in the palm, its face to the eyes, the thumb on the keys
  if (box && S.look === 'dripbag') return 'grip';
  if (box && S.look === 'pbank' && S.style === 'plug') return 'grip'; /* the plug-in stub in the fist, the phone standing up out of it */ /* a drip-bag box: one hand round it, like a tall block */
  if (box && S.look === 'powerstrip') return 'grip'; // a power strip: one hand round the middle of the bar
  if (box && S.look === 'perfume') return 'palm'; // a perfume: stood on the open palm, shown, not hidden in a fist
  if (box && S.look === 'swimring') return P.W - 2 * P.D >= Math.max(S.A.chestW, S.A.hipW) + 0.01 ? 'tube' : 'box'; // too small to go on: carried in front on both palms // a swim ring or a buoy: worn round the waist, both hands holding it up from underneath
  if (box && S.look === 'pillow') return 'hug'; // a cushion: hugged to the chest // a parcel box: carried in both hands from underneath
  if (box && (S.look === 'tote' || S.look === 'hobo' || S.look === 'shopbag' || S.look === 'brief' || S.look === 'kbell' || S.look === 'iron')) return 'hang';
  if (box && S.look === 'cast' && S.style === 'arm') return 'watch'; // an arm cast sits on the forearm as a watch does
  if (box && S.look === 'cutl') return 'utensil'; // a spoon, fork, knife or chopsticks: held as in eating
  if (box && (S.look === 'syringe' || S.look === 'hfan' || GRIP_LAYS[S.look])) return 'grip';
  if (box && S.look === 'thunder') return 'bang'; // thundersticks: one in each fist
  if (box && S.look === 'bglove') return 'guard'; // boxing gloves: on both fists, held up in guard
  if (box && S.look === 'watch') return 'watch'; // on the wrist // a bag hanging from the hand by its handles
  if (box && S.look === 'pouch') return 'clutch'; // a pouch carried at the side, the hand over it, its back against the hip
  if (box && S.look === 'paper') return Math.max(P.W, P.H) > 0.32 ? 'sheet' : 'face';
  if (plateHeld()) return Math.max(P.W, P.H) > 0.24 ? 'sheet' : 'face'; // a plate or disc: one hand, both past 24 cm // an A4 sheet in one hand, a poster in two
  if (box && S.look === 'book') return Math.max(P.W, P.H) > 0.24 ? 'sheet' : 'face'; // a book in one hand; a big one (B5, A4) in both
  if (box && S.look === 'clipboard') return 'face'; // a clipboard: in the right hand, its edge in the palm, like an A4 sheet
  if (box && S.shape === 'box' && isFlat(P)) return S.screen ? (Math.min(P.W, P.H) <= 0.23 ? 'face' : 'sheet') : Math.max(P.W, P.H) > 0.17 ? 'sheet' : 'face';
  if (P.H >= 1.3 * Math.max(P.W, P.D) || (box && S.shape === 'cup')) return gripSize(P) > 0.5 * span ? 'box' : 'grip';
  return Math.max(P.W, P.D) <= 0.6 * span ? 'palm' : 'box';
}
const sheetHold = () => handKind() === 'sheet';
const boxHold = () => handKind() === 'box';
const isPhone = (P) => Math.max(P.W, P.H) <= 0.17;
/* a flat thing held up to look at, front face toward the eyes (body frame): a sheet about 42 cm away, a tablet 38, a phone 33 */
function faceFrame(P) {
  const D3 = dims(), sheet = handKind() === 'sheet', phone = !sheet && isPhone(D3);
  const card = cardLike(), [side, drop, dist] = card ? [-0.1, 0.1, 0.42] : S.source === 'box' && S.pkey === 'brochure' ? [0.02, 0.24, 0.3] : S.source === 'box' && S.look === 'console' && sheet ? [0, 0.36, 0.27] /* a handheld console: low and close, elbows bent, looked down at */ : sheet ? [0, 0.27, 0.33] : phone ? [-0.035, 0.21, 0.26] : [-0.03, 0.24, 0.3]; // a business card: held out at eye level to show it
  if (S.source === 'box' && S.look === 'remote') { // a remote: low in front, its top pointed ahead at the TV and a little up, its keys turned up toward the eyes
    const k = S.A ? S.A.H / 1.7 : 1, C = new V3(-0.02, P.eye.y - 0.42 * k, P.eye.z + 0.3 * k), n = P.eye.clone().sub(C).normalize().add(new V3(0, 0.9, 0)).normalize();
    const f = new V3(0, 0.3, 1).normalize(), Yp = f.addScaledVector(n, -f.dot(n)).normalize(), Xp = new V3().crossVectors(Yp, n);
    return { D3, n, Yp, Xp, origin: C.clone().addScaledVector(Yp, -D3.H * 0.62) }; }
  const C = new V3(side, P.eye.y - drop, P.eye.z + dist), n = P.eye.clone().sub(C).normalize();
  const Yp = UP.clone().addScaledVector(n, -n.dot(UP)).normalize(), Xp = new V3().crossVectors(Yp, n);
  return { D3, n, Yp, Xp, origin: C.clone().addScaledVector(Yp, -D3.H / 2) };
}
/* a business card held up to look at, as in a photo of one in the hand: pinched near its right end between the thumb's pad (on the face
   toward the eyes) and the index finger behind it, the other fingers curled in a loose fist below. Worked out in the right hand's frame
   (x out of the palm, y up the fingers, z toward the little finger). First, which way the card faces in the hand: the card is upright and
   faces the eyes, so each way gives the hand a place and a turn in the world; the ways that leave the hand straight on from the forearm
   (no bent wrist) and the forearm in a comfortable twist go on. Then the index finger's curl and the pinch: the card's back rests on the
   index finger, the thumb's tip on its face over it, and every other part of the hand stays behind the card or off its edges. */
let cardHoldMemo = null;
const cardWorld = (P) => { // the card's middle before the face, a little right of centre and below the eyes, facing them (body frame)
  const C = new V3(P.shR.x + 0.08, P.eye.y - 0.14, P.eye.z + 0.36), n = P.eye.clone().sub(C).normalize(), Yc = UP.clone().addScaledVector(n, -n.dot(UP)).normalize();
  return { C, n, Yc, Xc: new V3().crossVectors(Yc, n) };
};
const CARD_POLE = new V3(-0.7, -1, -0.35);
function cardHold(P) {
  const A = S.A, HD = A.hd, D3 = dims(), key = [HD.palmLen, HD.palmW, HD.palmT, HD.HL, D3.W, D3.H, D3.D, A.H, A.upperArm, A.forearm].map((v) => v.toFixed(5)).join('|');
  if (cardHoldMemo && cardHoldMemo.key === key) return cardHoldMemo;
  const pl = HD.palmLen, pw = HD.palmW, pt = HD.palmT, T = HD.thumb, tl = T.L[0] + T.L[1], W = D3.W, H = D3.H, thick = Math.max(D3.D, 0.0005);
  const cw = cardWorld(P), Mw = new THREE.Matrix4().makeBasis(cw.Xc, cw.Yc, cw.n);
  // 1. the card's facing in the hand (nf: its front, toward the thumb), judged by the arm it asks for: the bend at the wrist and the forearm's twist
  const nominal = new V3(0.7 * pt, 1.1 * pl, -0.55 * pw), ways = [];
  for (const phi of [0, 15, 30, 45, 60, 75, 90]) for (const chi of [0, 15, 30, 45, 60]) for (let psi = -80; psi <= 80; psi += 10) {
    const nf = new V3(Math.sin(deg(phi)) * Math.cos(deg(chi)), -Math.sin(deg(chi)), -Math.cos(deg(phi)) * Math.cos(deg(chi)));
    const Yc = UP.clone().addScaledVector(nf, -nf.dot(UP)).normalize().applyAxisAngle(nf, deg(psi)), Xc = new V3().crossVectors(Yc, nf);
    const Rm = Mw.clone().multiply(new THREE.Matrix4().makeBasis(Xc, Yc, nf).transpose()); // hand -> body
    const pin = cw.C.clone().addScaledVector(cw.Xc, W / 2 - 0.016).addScaledVector(cw.Yc, -H / 2 + 0.017), wr = pin.clone().sub(nominal.clone().applyMatrix4(Rm));
    const arm = armIK(P.shR, wr, A, CARD_POLE), f = wr.clone().sub(arm.el).normalize(), u = arm.el.clone().sub(P.shR).normalize();
    const yh = UP.clone().applyMatrix4(Rm), xh = new V3(1, 0, 0).applyMatrix4(Rm); xh.addScaledVector(f, -xh.dot(f)).normalize();
    const m = new V3().crossVectors(f, u); m.addScaledVector(f, -m.dot(f)).normalize(); // the palm's way with the forearm unturned (thumb up)
    const bend = Math.acos(clamp(yh.dot(f), -1, 1)) / deg(1), twist = Math.atan2(new V3().crossVectors(m, xh).dot(f), m.dot(xh)) / deg(1);
    const ws = -((bend / 18) ** 2) - Math.max(0, twist - 70, -40 - twist) / 10 - (Math.abs(twist) / 60) ** 2 - Math.max(0, wr.distanceTo(P.shR) / (A.upperArm + A.forearm) - 0.95) * 40;
    ways.push({ phi, chi, psi, nf, Yc, Xc, ws, bend, twist });
  }
  // 2. for a facing: the index finger's curl and the pinch. The card's back rests on whatever stands out most behind it (near the pinch on
  // the index finger), the thumb's tip lies on its face there, and nothing else of the hand comes through it
  const fist = [[70, 95, 55], [75, 98, 58], [78, 100, 60]].map((a) => a.map(deg)); // the other fingers in a loose fist below, the card upright or on its side alike
  const fit = (wy, curls) => {
    const { nf, Xc, Yc } = wy, cx = (p) => Xc.dot(p), cy = (p) => Yc.dot(p);
    let top = null;
    for (const [a1, b1, c1] of curls) {
      const f = [[deg(a1), deg(b1), deg(c1)], ...fist], fp = HD.fingers.map((F, i) => digitPts(new V3(0, F.y, F.z), UP, FAX, F.L, f[i]));
      const samp = []; // [point, radius, part]: the fingers, the palm's surface, the pad at the thumb's root
      fp.forEach((p, i) => { const r = HD.fingers[i].r; for (let j = 0; j < 3; j++) for (let k = 0; k <= 4; k++) samp.push([p[j].clone().lerp(p[j + 1], k / 4), r[j] * (j === 2 && k === 4 ? 0.9 : 1), i]); });
      for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1]) { const y = (1.02 * v - 0.02) * pl, zk = 0.8 + 0.2 * clamp(y / pl, 0, 1); for (const u of [-1, -0.5, 0, 0.5, 1]) for (const xx of [-1, 0, 1]) { if (xx === 0 && Math.abs(u) < 1) continue; samp.push([new V3((xx * pt) / 2, y, (u * zk * pw) / 2), 0.002, 5]); } }
      for (const [dx, dy, dz] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.7, 0, -0.7], [0.7, 0.7, 0], [0, 0.7, -0.7]]) samp.push([new V3((0.24 + 0.5 * dx) * pt, (0.3 + 0.3 * dy) * pl, (-0.3 + 0.2 * dz) * pw), 0.002, 6]);
      const idx = samp.filter((q) => q[2] === 0), F0 = HD.fingers[0];
      for (const tq of [0.6, 0.75, 0.9, 1.1, 1.3]) { // where the thumb presses: along the index finger (1 = its middle knuckle)
        const q = tq <= 1 ? fp[0][0].clone().lerp(fp[0][1], tq) : fp[0][1].clone().lerp(fp[0][2], Math.min(1, ((tq - 1) * F0.L[0]) / F0.L[1])), rq = tq <= 1 ? F0.r[0] : F0.r[1];
        for (const a of [0.013, 0.016, 0.02, 0.024]) for (const b of [0.014, 0.017, 0.021, 0.026]) { // the pinch this far in from the card's right end and its bottom
          const x1 = cx(q) + a, x0 = x1 - W, y0 = cy(q) - b, y1 = y0 + H, inside = (p, r) => cx(p) > x0 - r && cx(p) < x1 + r && cy(p) > y0 - r && cy(p) < y1 + r;
          let dBack = nf.dot(q) + rq;
          for (const [p, r] of samp) if (inside(p, r) && nf.dot(p) + r > dBack) dBack = nf.dot(p) + r;
          const gap = dBack - (nf.dot(q) + rq); // between the card and the index finger where the thumb presses
          if (gap > 0.004) continue;
          dBack += 0.0003;
          const dFront = dBack + thick, tip = q.clone().addScaledVector(nf, dFront + T.r[1] * 0.92 - nf.dot(q)), dist = tip.distanceTo(T.base);
          if (dist > tl * 0.96 || dist < tl * 0.55) continue;
          for (const pole of [nf.clone(), nf.clone().addScaledVector(Yc, 0.6), nf.clone().addScaledVector(Xc, 0.6)]) {
            const ik = ik2(T.base, tip, T.L[0], T.L[1], pole), th = [];
            for (let k = 2; k <= 5; k++) th.push([T.base.clone().lerp(ik.E, k / 5), T.r[0]]);
            for (let k = 1; k <= 5; k++) th.push([ik.E.clone().lerp(ik.W, k / 5), T.r[1]]);
            if (!th.every(([p, r]) => !inside(p, r * 0.7) || nf.dot(p) - r >= dFront - 0.0015)) continue; // the thumb over its face, not through it
            const d2 = ik.W.clone().sub(ik.E), up = Math.atan2(cy(d2), -cx(d2)) / deg(1); // the thumb's end on the card: up and to the left
            const tipI = fp[0][3], stick = Math.max(0, cy(tipI) + F0.r[2] - y1, x0 - cx(tipI) + F0.r[2]); // the index fingertip showing past the card
            const hidden = idx.filter(([p]) => inside(p, 0)).length / idx.length;
            const score = wy.ws * 1.5 - stick * 40 - gap * 150 - Math.abs(a - 0.016) * 40 - Math.abs(b - 0.018) * 40 - Math.abs(up - 45) / 60 - Math.abs(dist / tl - 0.78) * 2 + hidden * 0.4;
            if (!top || score > top.score) top = { score, f, nf, Xc, Yc, x0, y0, dFront, q, ik, info: { phi: wy.phi, chi: wy.chi, psi: wy.psi, bend: +wy.bend.toFixed(1), twist: +wy.twist.toFixed(1), idx: [a1, b1, c1], tq, a, b, gap: +(gap * 1000).toFixed(1), up: +up.toFixed(0), reach: +(dist / tl).toFixed(2) } };
          }
        }
      }
    }
    return top;
  };
  // the key pinch first (the card on the side of the curled index finger, the thumb on it); only if that cannot be had, every facing
  let best = null;
  const pick = (list, curls) => { for (const wy of list) { const t = fit(wy, curls); if (t && (!best || t.score > best.score)) best = t; } };
  pick(ways.filter((w) => w.phi <= 15 && w.chi <= 30 && w.psi >= -50 && w.psi <= -10), [[70, 75, 35], [55, 60, 30]]);
  if (!best) pick(ways.sort((x, y) => y.ws - x.ws).slice(0, 60), [[70, 75, 35], [55, 60, 30], [40, 40, 20], [25, 20, 10], [10, 8, 4]]);
  if (!best) return (cardHoldMemo = { key, ...cardHoldFallback() });
  const tm = best.ik.E.clone().sub(T.base).normalize(), d2 = best.ik.W.clone().sub(best.ik.E).normalize();
  let ax = new V3().crossVectors(tm, d2); if (ax.lengthSq() < 1e-10) ax = new V3().crossVectors(tm, best.nf); ax.normalize();
  const hp = { f: best.f, tm, tq: new V3().crossVectors(ax, tm), t: [0, Math.acos(clamp(tm.dot(d2), -1, 1))] };
  const org = best.Xc.clone().multiplyScalar(best.x0 + W / 2).addScaledVector(best.Yc, best.y0).addScaledVector(best.nf, best.dFront);
  const rel = new THREE.Matrix4().makeBasis(best.Xc, best.Yc, best.nf).setPosition(org);
  const pinch = new V3(best.Xc.dot(best.q) - best.x0 - W / 2, best.Yc.dot(best.q) - best.y0, 0); // where the thumb is, in the card's own frame
  return (cardHoldMemo = { key, hp, rel, relInv: rel.clone().invert(), pinch, score: best.score, info: best.info });
}
function cardHoldFallback() { // nothing cleared: the old edge hold
  const hp = showPose(), rel = new THREE.Matrix4().makeBasis(new V3(0, 0, -1), UP, new V3(1, 0, 0)).setPosition(S.A.hd.palmT / 2 + 0.003, S.A.hd.palmLen, 0);
  return { hp, rel, relInv: rel.clone().invert(), pinch: new V3(), score: -99 };
}
/* the card's place in the body frame (upright before the face, facing the eyes); the hand follows from the hold */
function cardGoal(P) {
  const c = cardHold(P), cw = cardWorld(P), D3 = dims(), org = cw.C.clone().addScaledVector(cw.Yc, -D3.H / 2);
  const M = new THREE.Matrix4().makeBasis(cw.Xc, cw.Yc, cw.n).setPosition(org).multiply(c.relInv), W = new V3(), q = new THREE.Quaternion(), sc = new V3();
  M.decompose(W, q, sc);
  return { F: { q }, W, hp: c.hp };
}
/* a hand on a side edge (s = -1 right, 1 left): palm on the back low on that side, fingers tipped in from straight up by a,
   the wrist set in from the edge so the thumb's root sits just outside it and can come round onto the front */
function edgeHand(f, s, g) {
  const HD = S.A.hd, inward = f.Xp.clone().multiplyScalar(s);
  const F = handFrame(f.n.clone(), f.Yp.clone().multiplyScalar(Math.cos(g.a)).addScaledVector(inward, Math.sin(g.a)));
  const W = f.origin.clone().addScaledVector(f.Yp, g.up).addScaledVector(f.Xp, -s * f.D3.W / 2).addScaledVector(inward, g.inset + (g.c1 ? CONS1.out : 0)).addScaledVector(f.n, (g.c1 ? CONS1.fwd : 0) - (f.D3.D + HD.palmT / 2 + 0.002 + (S.look === 'book' && S.source === 'box' && handKind() === 'sheet' ? 0.006 : 0))); // a big book held in both hands sits a little off the palms, so its bottom edge rides clear of the forearms
  return { F, W };
}
var REM_A = 30; // a remote: the hand runs along it, the fingers tipped up its length as they come round its far side
var CONS1 = { out: 0, fwd: 0, up: 0.25, tu: 0.3, ti: 0.95, qn: 0, qu: 0.1, qi: 1 }; // a console in one hand: where the hand sits, and the thumb laid across its face to the D-pad (metacarpal, tip: up and in)
var CONS_BY = { hybrid: { a: 60, up: -0.05 }, brick: { a: 6, up: -0.25 } }, consG = () => CONS_BY[S.style] || CONS_BY.brick; // a console's grip: how far the fingers tip in across its back, how high up its side the wrist comes (share of H)
function edgeGrip(kind) {
  const HD = S.A.hd, D3 = dims(), half = D3.W / 2, pl = HD.palmLen, pw = HD.palmW, reach = pl + HD.fingers[1].L.reduce((x, y) => x + y, 0), clear = 0.008 + D3.D;
  const at = (t) => 0.5 * pw * Math.cos(t) - 0.38 * pl * Math.sin(t) - clear;
  if (kind === 'face') { // one hand: a phone's fingers reach straight across its back and wrap the far edge; a tablet's spread up and in
    const phone = isPhone(D3), c1 = S.source === 'box' && S.look === 'console', rem = S.source === 'box' && S.look === 'remote', a = deg(rem ? REM_A : phone ? 90 : 85), g = { a, inset: at(a), up: c1 ? CONS1.up * D3.H : phone ? 0.2 * D3.H : 0.38 * D3.H - 0.45 * pl * Math.cos(a), phone, c1 }; // a console in one hand: the hand up level with its D-pad // a tablet: the hand wraps the middle of its side, fingers straight across its back
    g.inset -= thumbClear(g); // the hand set out from the edge just enough that the thumb comes round it without cutting into it
    return g;
  }
  if (S.source === 'box' && S.look === 'console') { // a console: each hand comes up from below its end, the palm round it, the fingers up and in across its back, the thumb on the controls
    const c = consG(), a = deg(c.a), g = { a, inset: at(a), up: c.up * D3.H, console: true }; g.inset -= thumbClear(g); return g; } // the fingers lie flat along its back: curled, they would come through so thin a thing
  let a = 0, inset = 0;
  for (const d of [25, 20, 15, 10, 5, 0]) { // two hands on a sheet: tip the fingers in only as far as the hands stay clear of each other
    a = deg(d); inset = at(a);
    if (inset + reach * Math.sin(a) <= half - 0.009 && inset + 0.5 * pl * Math.sin(a) + 0.5 * pw * Math.cos(a) <= half - 0.002) break;
  }
  inset = Math.min(inset, half - 0.002 - 0.5 * pl * Math.sin(a) - 0.5 * pw * Math.cos(a));
  const far = S.source === 'box' && S.look === 'book' && /^elder/.test(S.persona); // held out at arm's length (older eyes), the forearm comes in level under it: the hands further up its sides, its bottom corners clear below the wrists
  const g = { a, inset, up: Math.max(far ? 0.065 : 0.1 * D3.H, 0.5 * pw * Math.sin(a) + 0.01, 0.5 * pw) }; // high enough up its sides that a big hand's wrist stays clear of its bottom corners
  g.inset -= thumbClear(g); // both hands set out a little, so neither thumb cuts into the sheet's edge
  return g;
}
/* how much farther out the hand must sit so its thumb clears the edge it comes round: every part of the thumb that lies level with the
   sheet (within its thickness) must stay outside its edge; the parts on its face or behind it may lie over it (hand frame: the edge is
   g.inset in from the wrist, inward = (0, sin a, cos a); the sheet's back just off the palm, the paper lifted 2 mm more) */
function thumbClear(g) {
  const HD = S.A.hd, T = HD.thumb, D3 = dims(), tp = fingerPts(HD, edgePose(g))[4], inw = new V3(0, Math.sin(g.a), Math.cos(g.a));
  const back = HD.palmT / 2 + 0.002 + (S.look === 'paper' && S.source === 'box' && S.pkey !== 'card' ? 0.002 : 0), front = back + D3.D, shift = S.source === 'box' && S.pkey === 'brochure' ? 0.016 : 0;
  let need = -1;
  for (let k = 0; k + 1 < tp.length; k++) for (let t = 0; t <= 8; t++) {
    const p = tp[k].clone().lerp(tp[k + 1], t / 8), r = T.r[k] * (k === tp.length - 2 && t === 8 ? 0.9 : 1);
    if (p.x + r > back && p.x - r < front) need = Math.max(need, g.inset - shift + p.dot(inw) + r);
  }
  return need > 0 ? need + 0.001 : 0;
}
/* fingers along the back (a phone: wrapped round its far edge), the thumb round the near edge and lying on the front face */
function edgePose(g) {
  const HD = S.A.hd, T = HD.thumb, D3 = dims(), c = Math.cos(g.a), s = Math.sin(g.a);
  const h = (n, u, i) => new V3(n, u * c + i * s, i * c - u * s); // (toward the eyes, up the face, in toward the middle) in hand space
  const paper = S.look === 'paper' && S.source === 'box' && S.pkey !== 'card', front = D3.D + HD.palmT / 2 + 0.002 + (paper && !(g.a < deg(60)) ? 0.002 : 0); // front: the sheet's face as it rides (paper sits 2 mm off the palm), so the thumb's pad comes down on it, not into it
  const lift = paper && !(g.a < deg(60)) ? 0.007 : 0.002, e0 = clamp((front + T.r[0] + lift - T.base.x) / T.L[0], 0.3, 0.95), rest = Math.sqrt(1 - e0 * e0); // paper: the thumb arches up off the palm sooner and comes down on the face, so the sheet sits deeper in the hand (its edge nearer the thumb's root)
  const dx = paper && !(g.a < deg(60)) ? -clamp((T.r[0] + lift - T.r[1] - 0.0005) / T.L[1], 0, 0.6) : -0.05, ip = Math.sqrt(1 - dx * dx) / Math.hypot(0.5, 0.86); // the thumb's tip down onto the face
  const bro = S.source === 'box' && S.pkey === 'brochure', tm = (g.c1 ? h(e0, CONS1.tu * rest, CONS1.ti * rest) : bro ? h(e0, 0.6 * rest, 0.8 * rest) : h(e0, 0.86 * rest, 0.5 * rest)).normalize(), tq = (g.c1 ? h(CONS1.qn, CONS1.qu, CONS1.qi) : h(dx, 0.5 * ip, 0.86 * ip)).normalize(); // a brochure held near its edge: the thumb reaches further in across its face
  let f = HD.fingers.map(() => [deg(2), deg(3), deg(2)]);
  if (g.phone && !(unfolded() && foldKind() === 'book')) { // opening a foldable, the fingers lie straight along its back
    const x0 = HD.palmT / 2 + 0.002, shape = { kind: 'r', cx: x0 + D3.D / 2, cy: -g.inset + D3.W / 2, ax: D3.D / 2 + 0.0012, by: D3.W / 2 + 0.0012, z0: -(D3.H - g.up), z1: g.up };
    f = HD.fingers.map((F) => solveClear(shape, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [90, 105, 85]));
  }
  return { f, tm, tq, t: [0, tm.angleTo(tq)] };
}
/* small compact things rest on the open palm in front of the chest. A thin one (an earbud case) lies flat, its front up and its top toward
   the fingertips; anything chunkier (a cube, a ball) stands up with its front toward the person. The thumb rests along its side. */
function palmGrip(HD, P) {
  const flat = P.D < 0.6 * Math.min(P.W, P.H), up = flat ? P.D : P.H, along = flat ? P.H : P.D; // height off the palm, length along the fingers
  const jw = jointSizes(limbProfiles(S.A, PERSONAS[S.persona])).wr, x00 = HD.palmT / 2 + 0.001, clearW = Math.sqrt(Math.max(0, jw * jw - x00 * x00)) + 0.003; // the wrist ball stands up past the palm's heel: the thing starts beyond it
  const yc = Math.max(0.55 * HD.palmLen, Math.min(along / 2 + 0.1 * HD.palmLen, HD.palmLen), along / 2 + clearW);
  // it sits on the pad at the thumb's root where that rises under it, never sunk into it
  const tc = new V3(0.24 * HD.palmT, 0.3 * HD.palmLen, -0.3 * HD.palmW), ts = new V3(0.44 * HD.palmT, 0.28 * HD.palmLen, 0.18 * HD.palmW);
  let pad = 0;
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
    const y = yc - along / 2 + (along * i) / 8, z = -P.W / 2 + (P.W * j) / 8, k = 1 - ((y - tc.y) / ts.y) ** 2 - ((z - tc.z) / ts.z) ** 2;
    if (k > 0) pad = Math.max(pad, tc.x + ts.x * Math.sqrt(k) - HD.palmT / 2);
  }
  const x0 = HD.palmT / 2 + 0.001 + pad;
  const round = S.source === 'box' && S.shape === 'sphere';
  const disc = !flat && !round && S.source === 'box' && (['cyl', 'cup'].includes(S.shape) || (['cream', 'cushion', 'jar', 'pump', 'lipstick'].includes(S.look) && dv('form') !== 'cube')); // a round thing standing on the palm
  const cutB = round ? (sphereCut() / 1000) * S.scale : 0, cutT = round ? (sphereCutTop() / 1000) * S.scale : 0, shape = { kind: round ? 'c' : 'r', cx: x0 + (up + cutB + cutT) / 2 - cutB, cy: yc, r: Math.min(up + cutB + cutT, along) / 2, ax: up / 2, by: along / 2, z0: -P.W / 2, z1: P.W / 2 }; // a ball cut flat underneath (or on top): its middle that much nearer the palm, its sides as round as ever
  const f = HD.fingers.map((F) => solve(shape, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [12, 16, 10])); // an open, slightly cupped hand
  // the thumb rests along its side, its pad against it: never through it, never standing off in the air
  const C = new V3(x0 + up / 2, yc, 0), T = HD.thumb;
  const sd = (q) => {
    if (round) { const R = Math.min(up + cutB + cutT, along) / 2; return Math.max(q.distanceTo(new V3(x0 + R - cutB, yc, 0)) - R, x0 - q.x, q.x - (x0 + up)); } // a ball, its cut-off cap and top flat
    const dx = Math.abs(q.x - C.x) - up / 2;
    if (disc) { const dr = Math.hypot(q.y - yc, q.z) - Math.min(along, P.W) / 2; return Math.hypot(Math.max(dr, 0), Math.max(dx, 0)) + Math.min(Math.max(dr, dx), 0); }
    const dy = Math.abs(q.y - yc) - along / 2, dz = Math.abs(q.z) - P.W / 2;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0);
  };
  const reach = T.L[0] + T.L[1], hits = (hp, g = 0.92) => { const p = digitPts(T.base, hp.tm, new V3().crossVectors(hp.tm, hp.tq).normalize(), T.L, hp.t); for (let j = 0; j < 2; j++) for (let k = j ? 1 : 3; k <= 8; k++) if (sd(p[j].clone().lerp(p[j + 1], k / 8)) < T.r[j] * g) return true; return false; };
  // swing the near-straight thumb from lying out beside the palm in toward the object's upper middle; it stops where it first touches
  const away = new V3(0.35, 0.85, -0.4).normalize(), into = C.clone().add(new V3(up / 2, 0, 0)).sub(T.base).normalize(), pole = new V3(0.2, -0.3, -1).normalize();
  const yMax = S.source === 'box' && S.look === 'cushion' ? yc + along / 2 - 0.012 : Infinity; // a compact's lid stands open at the far end
  let hp = null;
  for (let k = 1; k >= -1.5 && !hp; k -= 0.04) { // from pointing right into it, swung back out to where it first rests against it
    const d = away.clone().lerp(into, k); if (d.lengthSq() < 1e-6) continue;
    const tip = T.base.clone().addScaledVector(d.normalize(), 0.965 * reach); // nearly straight, as a resting thumb is
    if (tip.y > yMax) tip.y = yMax;
    const cand = thumbIK(HD, tip, pole);
    if (!hits(cand, 1.02)) hp = cand;
  }
  if (!hp) hp = { tm: new V3(0.25, 0.9, -0.2).normalize(), tq: new V3(0.5, 0.3, 0.8).normalize(), t: [deg(5), deg(12)] };
  const rel = flat ? new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(0, 1, 0), new V3(1, 0, 0)).setPosition(x0 + P.D, yc - P.H / 2, 0)
    : new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(1, 0, 0), new V3(0, -1, 0)).setPosition(x0, yc - P.D / 2, 0);
  return { kind: 'palm', hp: { f, tm: hp.tm, tq: hp.tq, t: hp.t }, rel, x0, yc };
}
/* a pouch carried at the side: the arm hangs, the palm lies on the pouch's outer face with the fingers down along it, its back to the hip;
   its long side runs forward, a little ahead of the hand (hand frame: x palm normal, y to the fingertips, z to the little finger) */
/* a bag by its handles: the fingers hooked round them, the arm hanging, the bag below the hand */
function hangHold(HD, P) {
  const rr = S.look === 'kbell' ? kbTube() : S.look === 'iron' ? 0.0135 * (S.scale || 1) : 0.008, c = new V3(HD.palmT / 2 + rr + 0.002, 0.6 * HD.palmLen, 0), shape = { kind: 'c', cx: c.x, cy: c.y, r: rr, z0: -0.06, z1: 0.06 };
  const rp = restPose(), hp = { f: HD.fingers.map((F) => solve(shape, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [95, 105, 85])), tm: (S.look === 'kbell' ? new V3(-0.25, 0.55, -0.8) : S.look === 'iron' ? new V3(0.75, 0.45, -0.5) : new V3(0.4, 0.8, -0.45)).normalize(), tq: rp.tq, t: S.look === 'kbell' ? [deg(4), deg(6)] : S.look === 'iron' ? [deg(30), deg(40)] : [deg(8), deg(14)] }; // a thick kettlebell handle: the thumb laid back along the index side, off the bar
  const rel = new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(0, -1, 0), new V3(1, 0, 0)).setPosition(c.x + P.D / 2, c.y + bagTop(), c.z); // the handles' top at the fingers, the bag under the hand
  return { kind: 'hang', hp, rel };
}
function clutchHold(HD, P) {
  const x0 = HD.palmT / 2 + 0.002 + 0.18 * HD.palmT, bot = 0.92 * HD.palmLen; // its face on the pad at the thumb's root; its bottom edge just above the knuckles: the fingers curl round under it
  const shape = { kind: 'r', cx: x0 + P.D / 2, cy: bot - P.H / 2, ax: P.D / 2, by: P.H / 2, z0: -P.W, z1: P.W };
  const rp = restPose(), hp = { f: HD.fingers.map((F) => solve(shape, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [95, 100, 80])), tm: new V3(-0.05, 0.9, -0.43).normalize(), tq: rp.tq, t: [deg(2), deg(4)] }; // the thumb lies along the outer face, not into it
  const rel = new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(0, -1, 0), new V3(-1, 0, 0)).setPosition(x0, bot, 0); // held at its middle
  return { kind: 'clutch', hp, rel };
}
/* a mug or latte cup by its handle: the first finger (two for a mug) through it round the handle's outer bar, the others curled under, thumb on top */
function handleGrip(HD) {
  const hd = holder.userData.handle, k = S.scale;
  if (!hd) return objectGrip(HD, dims(), true, 0.1);
  const tube = hd.tube * k, Q = hd.bar.clone().multiplyScalar(k), hr = hd.hr * k, T = HD.thumb;
  // in hand space the handle's arc lies in the x-z plane (the cup's up toward -z, the thumb side), the bar nearest the palm, the cup beyond it
  const make = (zc) => {
    const F0 = HD.fingers[0], thru = [deg(90), deg(95), deg(40)], xm = F0.L[0] + 0.5 * F0.L[1] * Math.sin(thru[0] + thru[1]); // the finger(s) through it: out past the bar, down through the hole, the tip under it
    const rod = new V3(Math.max(HD.palmT / 2 + tube + 0.002, xm - (tube + hr) / 2), F0.y - F0.r[0] - tube - 0.002, zc), Ct = new V3(rod.x + hr, rod.y, zc), ax = Ct.x + hd.hx * k;
    const prof = hd.out.map(([r, y]) => [r * k, y * k]), cupR = (h) => { if (h <= prof[0][1]) return prof[0][0]; for (let i = 1; i < prof.length; i++) if (h <= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return r0 + ((r1 - r0) * (h - y0)) / Math.max(y1 - y0, 1e-6); } return -1; };
    const sdf3 = (x, y, z) => {
      const qx = x - Ct.x, qz = z - zc; let ph = Math.atan2(qz, qx); if (Math.cos(ph) > 0) ph = qz >= 0 ? Math.PI / 2 : -Math.PI / 2; // the half of the ring toward the palm
      const dT = Math.hypot(qx - hr * Math.cos(ph), y - rod.y, qz - hr * Math.sin(ph)) - tube;
      const Ht = prof[prof.length - 1][1], h = hd.hy * k - (z - zc), dr = Math.hypot(x - ax, y - rod.y) - cupR(clamp(h, 0, Ht)), dh = Math.max(h - Ht, -h); // the cup as a solid: its wall, rim and base
      const dC = Math.hypot(Math.max(dr, 0), Math.max(dh, 0)) + Math.min(Math.max(dr, dh), 0);
      return Math.min(dT, dC);
    };
    const sh = { sdf3, curlPast: true }, n = zc !== F0.z ? 2 : 1, f = HD.fingers.map((F, i) => (i < n ? thru.slice() : solveClear(sh, new V3(0, F.y, F.z), UP, FAX, F.L, F.r, [90, 105, 85])));
    return { rod, Ct, sh, f, wrap: f[0][0] + f[0][1] + (zc !== HD.fingers[0].z ? f[1][0] + f[1][1] : 0) };
  };
  // one finger through the handle, or two when there is room for both
  const one = make(HD.fingers[0].z), two = hd.open * k > 0.032 ? make((HD.fingers[0].z + HD.fingers[1].z) / 2) : null;
  const g = two && hd.open * k > 4.8 * HD.fingers[0].r[1] ? two : one;
  // the thumb comes down on top of the handle, beside the cup: swung in until it touches
  const caps = [];
  HD.fingers.forEach((F, i) => { const q = digitPts(new V3(0, F.y, F.z), UP, FAX, F.L, g.f[i]); for (let j = 0; j + 1 < q.length; j++) caps.push([q[j], q[j + 1], F.r[j]]); });
  const hitT = (hp) => { const p = digitPts(T.base, hp.tm, new V3().crossVectors(hp.tm, hp.tq).normalize(), T.L, hp.t); for (let j = 0; j < 2; j++) for (let q = j ? 1 : 3; q <= 8; q++) { const v = p[j].clone().lerp(p[j + 1], q / 8), r = T.r[j]; if (g.sh.sdf3(v.x, v.y, v.z) < r || caps.some(([a, b, rc]) => segDist(v, a, b) < (r + rc) * 0.95)) return true; } return false; };
  const away = new V3(0.5, 0.55, -0.67).normalize(), top = g.Ct.clone().add(new V3(-0.7 * hr, 0, -0.75 * hr - tube)), into = top.sub(T.base).normalize(), pole = new V3(0.3, -0.2, -1).normalize();
  let hp = null;
  // from pointing right into it, swung back out until the first spot where it touches without going in (past 'away' if it must)
  for (let q = 1; q >= -1.5 && !hp; q -= 0.04) { const d = away.clone().lerp(into, q); if (d.lengthSq() < 1e-6) continue; const cand = thumbIK(HD, T.base.clone().addScaledVector(d.normalize(), 0.95 * (T.L[0] + T.L[1])), pole); if (!hitT(cand)) hp = cand; }
  if (!hp) hp = { tm: away, tq: new V3(0.3, 0.2, 0.93).normalize(), t: [0, deg(20)] };
  // the cup's +x (toward its handle) points back at the palm, its up toward the thumb
  const rod = g.rod;
  return { kind: 'handle', sh: g.sh, hp: { f: g.f, tm: hp.tm, tq: hp.tq, t: hp.t }, rel: new THREE.Matrix4().makeBasis(new V3(-1, 0, 0), new V3(0, 0, -1), new V3(0, -1, 0)).setPosition(rod.x + Q.x, rod.y + Q.z, rod.z + Q.y) };
}
const hoopBall = () => S.source === 'box' && S.look === 'hoop' && !S.propOff && S.place === 'floor';
const ballWrapPose = (HD, r) => { const R = r + HD.palmT / 2, phi = Math.max(0, (0.5 * HD.palmLen - 0.15 * r) / R); // each joint bent by its share of the ball's curve, so the fingers lie round it
  return { f: HD.fingers.map((f) => { const L = f.L; return [phi + L[0] / (2 * R) + 0.05, (L[0] + L[1]) / (2 * R), (L[1] + L[2]) / (2 * R)]; }), tm: new V3(0.1, 0.8, -0.6).normalize(), tq: new V3(0.5, 0, 0.86).normalize(), t: [deg(10), deg(14)] }; };
/* a box held in both hands by its sides: the palms flat on the sides, the fingers past its front edge curled round onto the front face (in hand space: x out of the palm toward the box, y along the fingers) */
const boxGripShift = () => { const HD = S.A.hd, D3 = dims(), yF = 0.5 * HD.palmLen + (D3.D / 2) / Math.cos(Math.atan(0.2)); return Math.max(0, yF + 0.01 - Math.min(...HD.fingers.map((g) => g.y + g.L[0]))); }; // how far forward the hands go so the middle knuckles are past the front edge and the fingers can curl round it
function boxWrapPose() {
  const HD = S.A.hd, D3 = dims(), x0 = HD.palmT / 2 + 0.003, yF = 0.5 * HD.palmLen + (D3.D / 2) / Math.cos(Math.atan(0.2)) - boxGripShift();
  const sdf = (x, y) => Math.max(x0 - x, y - yF); // the box: beyond the palm's face and behind its front face
  const sh = { sdf3: (x, y, z) => sdf(x, y, z) }, hp = flatPose();
  hp.f = HD.fingers.map((g) => { const base = new V3(0, g.y, g.z), inside = (a) => { const p = digitPts(base, UP, FAX, g.L, a); return p.slice(0, -1).some((q, j) => hits(sh, q, p[j + 1].clone().sub(q).normalize(), g.L[j], g.r[j])); };
    let best = [deg(2), deg(3), deg(2)]; for (let t = 3; t <= 90; t += 3) { const a = [0.2 * t, 1.2 * t, t].map((v) => deg(Math.min(v, 95))); if (inside(a)) break; best = a; } return best; }); // each finger curls, all three joints together, until it meets the box's front face
  return hp;
}
/* a parcel held by its sides: each finger curls (all three joints) until it meets the box, so they run down its side and in under its bottom; the thumb rests on the side */
let parcelHpMemo = {};
function parcelSidePose(h, s) {
  const HD = S.A.hd, D3 = dims(), key = [s, D3.W, D3.D, D3.H, HD.palmLen, h.W.x, h.W.y, h.W.z].map((v) => (+v).toFixed(4)).join();
  if (parcelHpMemo[s] && parcelHpMemo[s].key === key) return parcelHpMemo[s].hp;
  const F = h.F, W = h.W, B = h.Bc, hx = D3.W / 2, hy = D3.H / 2, hz = D3.D / 2;
  const sdf3 = (x, y, z) => { const q = W.clone().addScaledVector(F.x, x).addScaledVector(F.y, y).addScaledVector(F.z, z).sub(B), dx = Math.abs(q.x) - hx, dy = Math.abs(q.y) - hy, dz = Math.abs(q.z) - hz; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0); };
  const f = HD.fingers.map((g) => solveClear({ sdf3 }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
  const hp = { f, ...thumbRest(HD, sdf3, f, new V3(-0.6, 0.3, -0.75), new V3(HD.palmT / 2 + 0.004, 0.5 * HD.palmLen, -0.045)) };
  parcelHpMemo[s] = { key, hp }; return hp;
}
function twoHandHold(P) { // a box too big for one hand: upright in front of the chest, both hands on its sides (body frame)
  const A = S.A, D3 = dims(), HD = A.hd;
  const elY = P.shR.y - A.upperArm, yh = elY + 0.03, zc = A.chestD / 2 + 0.07 + D3.D / 2;
  if ((S.look === 'parcel' || S.look === 'swimring') && S.source === 'box') { // carried like a parcel (a swim ring too small to go on, too): the bottom just under the elbows, the palms up under its sides, fingers forward
    const topX = handDepth(HD, carryPose()), pr = limbProfiles(A, PERSONAS[S.persona]); // the highest part of the open hand: the box rests on that, not into it
    const back = (yb) => { let f = 0; for (let i = 0; i <= 8; i++) for (const u of [-0.45, -0.2, 0, 0.2, 0.45]) f = Math.max(f, torsoFrontAt(A, P, yb + (D3.H * i) / 8, u * D3.W)); return Math.max(A.chestD / 2 + 0.015, f + 0.01); }; // its back against the chest and belly, not into them
    if (S.look === 'parcel') { // a parcel: the palms flat on its two sides low down, the fingers down round its bottom edge and curled in under it, the thumbs along the sides
      const yb2 = elY - 0.08, zb2 = back(yb2) + 0.045 + D3.D / 2, chin = P.headCenter.y - 0.45 * A.headH, zb3 = yb2 + D3.H > chin ? Math.max(zb2, P.headCenter.z + 0.5 * A.headD + 0.012 + D3.D / 2) : zb2;
      const side = (s) => { const X = new V3(-s, 0.12, 0).normalize(), F = handFrame(X, new V3(s * 0.06, -1, 0.3)), Pc = new V3(s * D3.W / 2, yb2 + Math.min(0.035, D3.H * 0.3), zb3 + D3.D * 0.05); return { F, W: Pc.addScaledVector(F.x, -(HD.palmT / 2 + 0.014)).addScaledVector(F.y, -0.5 * HD.palmLen), Bc: new V3(0, yb2 + D3.H / 2, zb3) }; }; // (the palm's fleshy thumb pad stands proud of its flat)
      if (side(-1).W.distanceTo(P.shR) < (A.upperArm + A.forearm) * 0.96) return { origin: new V3(0, yb2, zb3 + D3.D / 2), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand: side, side: true }; // (too wide for the arms to reach round its sides: carried on the forearms instead, below)
    }
    let yb = elY - 0.05, zb = back(yb) + D3.D / 2, hz = D3.D * 0.08; // hz: the palms' middle in front of the box's middle
    const at = (s, yb) => { const F = handFrame(UP.clone(), new V3(-s * 0.35, 0, 1)), c = new V3(s * Math.max(0.05, D3.W / 2 - 0.05), yb - topX - 0.0015, zb + hz); return { F, W: c.addScaledVector(F.y, -0.5 * HD.palmLen) }; };
    for (let it = 0; it < 14; it++) { // the forearms run in under it from the elbows: it rests on them, never sunk into them; the upper arms stay behind it
      const rc = armIK(P.shR, at(-1, yb).W, A, new V3(-0.6, -1, -0.3)), zBack = zb - D3.D / 2; let need = 0, behind = 0;
      for (let i = 0; i <= 10; i++) { const t = i / 10, q = rc.el.clone().lerp(rc.wr, t), r = profAt(pr.arm[1], t); if (q.z > zBack - r && q.z < zb + D3.D / 2 + r && Math.abs(q.x) < D3.W / 2 + r) need = Math.max(need, q.y + r + 0.003 - yb); }
      for (let i = 3; i <= 10; i++) { const t = i / 10, q = P.shR.clone().lerp(rc.el, t), r = profAt(pr.arm[0], t); if (Math.abs(q.x) < D3.W / 2 + r && q.y > yb - r && q.y < yb + D3.H + r) behind = Math.max(behind, q.z + r + 0.004 - zBack); }
      behind = Math.max(behind, rc.el.z + jointSizes(pr).el + 0.004 - zBack); // the elbow too, where it is under the box (it is, the box rests on the forearms)
      const chin = P.headCenter.y - 0.45 * A.headH, zn = Math.max(back(yb), yb + D3.H > chin ? P.headCenter.z + 0.5 * A.headD + 0.012 : 0) + D3.D / 2; // a box as tall as the face (a big one, a small person) is held out in front of it
      if (need < 0.0005 && behind < 0.0005 && zn <= zb + 0.0005) break;
      yb += Math.max(0, need) * 1.15; zb = Math.max(zb, zn); if (behind > 0) hz = Math.max(-D3.D / 2 + 0.55 * HD.palmLen, hz - behind * 1.3); // the hands further back under it, so the elbows come back behind it
    }
    return { origin: new V3(0, yb, zb + D3.D / 2), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand: (s) => at(s, yb) };
  }
  if ((S.look === 'ball' || hoopBall()) && S.source === 'box') { // a big ball: both hands round its sides at the middle, the palms a little behind it, the fingers curled round its front
    const r = hoopBall() ? 0.12 : D3.W / 2, zb = Math.max(A.chestD / 2 + 0.1 + r, hoopBall() ? 0 : zc), yb = yh, back = 0.15 * r, pad = HD.palmT / 2 + 0.003; S._ballC = new V3(0, yb, zb);
    const hand = (s) => { const F = handFrame(new V3(-s, 0, 0), new V3(0, 0.2, 1)); return { F, W: new V3(s * (r + pad), yb, zb - back).addScaledVector(F.y, -0.5 * HD.palmLen) }; };
    return { origin: new V3(0, yb - r, zb + r), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand };
  }
  const wr = S.look === 'rose' && S.source === 'box' && holder.userData.wrap;
  if (wr) { // a big bouquet: both hands round its paper cone, where the cone is about as wide as the shoulders, the heads above the hands
    const k = S.scale, r0 = wr.r0 * k, r1 = wr.r1 * k, y0 = wr.y0 * k, y1 = wr.y1 * k, r = clamp(Math.abs(P.shR.x) * 0.75, r0, r1 * 0.7), yHold = y0 + ((r - r0) / (r1 - r0)) * (y1 - y0), sl = Math.atan2(r1 - r0, y1 - y0);
    const zb = Math.max(zc, A.chestD / 2 + 0.03 + r1 * 0.85); // the heads clear of the chest
    const hand = (s) => { const F = handFrame(new V3(-s * Math.cos(sl), Math.sin(sl), 0), new V3(0, 0.15, 1)), pad = HD.palmT / 2 + 0.004; return { F, W: new V3(s * (r + pad), yh, zb).addScaledVector(F.y, -0.5 * HD.palmLen) }; };
    return { origin: new V3(0, yh - yHold, zb + D3.D / 2), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand };
  }
  const hand = (s) => {
    const F = handFrame(new V3(-s, 0, 0), new V3(0, 0.2, 1)), pad = fingerPts(HD, flatPose())[4].reduce((m, p, i) => (i ? Math.max(m, p.x + HD.thumb.r[Math.min(i - 1, 1)]) : m), HD.palmT / 2); // the palm off the side by whichever stands out more toward it, the palm or the thumb (a small hand's thumb does)
    return { F, W: new V3(s * (D3.W / 2 + pad + 0.003), yh, zc).addScaledVector(F.y, -0.5 * HD.palmLen + boxGripShift()) };
  };
  return { origin: new V3(0, yh - Math.min(0.4 * D3.H, 0.1), zc + D3.D / 2), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand };
}
/* a cushion hugged: its back against the chest (and belly), the arms round its sides, both palms flat on its front (body frame).
   A long one (a body pillow) stands upright in the arms, its length up and down, its top under the chin */
/* a swim ring or a buoy worn: lying level round the waist (the person in its hole), held up from underneath by both hands, the arms down outside it (body frame) */
function tubeHold(P) {
  const A = S.A, D3 = dims(), HD = A.hd, t = D3.D, rc = Math.max(0.05, (D3.W - t) / 2), Ro = rc + t / 2, ang = deg(80), zc = 0.02, pl = HD.palmLen, po = Ro + HD.palmT / 2 + 0.017, Lr = (A.upperArm + A.forearm) * 0.97, hula = S.style === 'hula' || Math.hypot(Math.sin(ang) * po - Math.abs(P.shR.x), zc + Math.cos(ang) * po - P.shR.z) > Lr * 0.93, pr = hula ? rc - t / 2 - HD.palmT / 2 - 0.012 : Ro + HD.palmT / 2 + 0.017; // the palm on the tube's outer side (a hula hoop: on its inner side, pressing out, as it is held before a spin)
  const rh = new V3(Math.sin(ang), 0, Math.cos(ang)), L = (A.upperArm + A.forearm) * 0.97, h = Math.min(L * 0.95, Math.hypot(rh.x * (pr + 0.01) - Math.abs(P.shR.x), zc + rh.z * (pr + 0.01) - P.shR.z));
  let yw = P.shR.y - Math.sqrt(L * L - h * h); // the arms down almost straight, a little out from the sides, outside the tube: it rides at the hips
  if (A.seated) yw = Math.max(yw, (A.seatTop || 0) + 2.3 * A.thighR + 0.06);
  let yp = yw - 0.5 * pl, yc = yp + Math.min(0.5 * t, 0.36 * pl + 0.02) - (S.style === 'buoy' ? 0.01 : 0);
  if (S.style === 'hula') { /* a hula hoop: gripped overhand, the palm down on the pipe and the fingers curled out round it */
    const yt = yw - t / 2 - HD.palmT / 2 - 0.003, rp = rc - 0.006 - Math.max(0, t - 0.022) * 1.2, hand = (s) => { const r = new V3(s * rh.x, 0, rh.z), F = handFrame(new V3(0, -1, 0), r.clone()); return { F, W: new V3(0, yw, zc).addScaledVector(r, rp).addScaledVector(F.y, -0.5 * pl) }; };
    return { origin: new V3(0, yt - t / 2, zc - D3.H / 2), basis: [new V3(1, 0, 0), new V3(0, 0, 1), new V3(0, -1, 0)], hand }; } // the palm's middle a little under the tube's middle, the fingers curled in under it
  if (!hula) { /* a swim ring or buoy: the hand round the side of the tube from outside, the palm on it, the fingers closed round under it (as round a bar) */
    const yt = yp + 0.05 * pl, hand = (s) => { const r = new V3(s * rh.x, 0, rh.z), F = handFrame(r.clone().negate(), new V3(0, -1, 0)), bg = barGripHp(HD, t / 2, F, new V3(r.z, 0, -r.x)); return { F, W: new V3(0, yt, zc).addScaledVector(r, rc).sub(inHand(F, bg.c)), hp: bg.hp }; };
    return { origin: new V3(0, yt - t / 2, zc - D3.H / 2), basis: [new V3(1, 0, 0), new V3(0, 0, 1), new V3(0, -1, 0)], hand }; }
  const hand = (s) => { const r = new V3(s * rh.x, 0, rh.z), F = handFrame(hula ? r.clone() : r.clone().negate(), new V3(0, -1, 0)); return { F, W: new V3(0, yp, zc).addScaledVector(r, pr).addScaledVector(F.y, -0.5 * pl) }; };
  return { origin: new V3(0, yc - t / 2, zc - D3.H / 2), basis: [new V3(1, 0, 0), new V3(0, 0, 1), new V3(0, -1, 0)], hand }; // modelled upright (its face in W by H, the tube D thick): laid level, its H forward
}
const tubePose = () => ({ f: [0, 1, 2, 3].map((i) => [deg(72 + 3 * i), deg(78), deg(40)]), tm: new V3(0.35, 0.8, -0.48).normalize(), tq: new V3(0.6, 0, 0.8).normalize(), t: [deg(12), deg(16)] }); // the fingers hooked in under the tube, the thumb along its side
const HUG_SINK = 0.04; // how far the hands press into a long cushion's soft front (m)
function hugHold(P) {
  const A = S.A, D0 = dims(), HD = A.hd, elY = P.shR.y - A.upperArm, chin = P.headCenter.y - 0.45 * A.headH, long = D0.W > 1.5 * D0.H;
  const D3 = long ? { W: D0.H, H: D0.W, D: D0.D } : D0; // upright: its height across, its length up
  let yc = long ? chin - 0.02 - D3.H / 2 : Math.min(elY + 0.03, chin - 0.03 - D3.H / 2); // its middle about at the elbows, its top under the chin
  if (A.seated) yc = Math.max(yc, (A.seatTop || 0) + 2.3 * A.thighR + 0.012 + D3.H / 2); // sitting: its bottom clear of the thighs
  const ox = long && yc + D3.H / 2 > chin + 0.02 ? -(D3.W / 2 + 0.03) : 0; // upright and taller than the chin (sitting): to one side, the face resting against its edge
  const back = () => { let f = 0; for (let i = 0; i <= 10; i++) for (const u of [-0.45, -0.25, 0, 0.25, 0.45]) f = Math.max(f, torsoFrontAt(A, P, yc - D3.H / 2 + (D3.H * i) / 10, ox + u * Math.min(D3.W, 0.36))); return Math.max(A.chestD / 2, f) + 0.006; }; // its back against the chest and belly, not int
  const zc = Math.max(back(), yc + D3.H / 2 > chin ? P.headCenter.z + (ox ? 0.3 : 0.5) * A.headD + 0.012 : 0) + D3.D / 2, thick = (x, y) => (D3.D / 2) * Math.pow(Math.max(0, 1 - (2 * x / D3.W) ** 2) * Math.max(0, 1 - (2 * y / D3.H) ** 2), 0.42);
  const hx = long ? Math.max(0.06, D3.W / 2 - 0.09) : Math.max(0.05, D3.W / 2 - 0.12), fz = (x) => zc + thick(Math.max(0, x - 0.12), 0.04) + HD.palmT / 2 + (long ? (A.seated ? 0.014 - HUG_SINK : 0.014) : 0.046); // a long cushion hugged sitting: the hands sink into its soft front // clear of its fullest part under the fingers // the arms round its sides, the palms on its front near the edges
  const hy = long ? Math.min(yc, elY + 0.08) : yc - 0.3 * D3.H; // upright: the arms round it at the chest; a cushion: the forearms wrapped round its lower half, as it is hugged: the arms round it at the chest, below its middle if it is tall
  const side = !long && Math.abs(P.shR.x) + 0.06 < D3.W / 2; // wider than the shoulders (a child, a small adult): the hands flat on its sides, the forearms outside it, not wrapped round through it
  const hand = (s) => { if (side) { const F = handFrame(new V3(-s, 0, 0), new V3(0, 0.25, 1).normalize()); return { F, W: new V3(s * (D3.W / 2 + HD.palmT / 2 + 0.006), hy, zc + 0.02).addScaledVector(F.y, -0.5 * HD.palmLen) }; }
    const F = handFrame(new V3(0, 0, -1), new V3(-s, 0.15, 0).normalize()); return { F, W: new V3(ox + s * hx, hy, fz(hx)).addScaledVector(F.y, -0.5 * HD.palmLen) }; };
  if (long) return { origin: new V3(ox + D3.W / 2, yc, zc + D3.D / 2), basis: [UP.clone(), new V3(-1, 0, 0), new V3(0, 0, 1)], hand, long }; // its length (W) up, its height (H) across
  return { origin: new V3(0, yc - D3.H / 2, zc + D3.D / 2), basis: [new V3(1, 0, 0), UP.clone(), new V3(0, 0, 1)], hand };
}
/* the home row of the keyboard in use (a laptop's own, or the desk keyboard in front of the monitor), world space */
function keyboardPoint() {
  if (S.shape === 'laptop' && S.source === 'box' && holder.userData.laptop) return holder.localToWorld(new V3(0, holder.userData.laptop.keyY + 0.0008, -0.6 * (S.d / 1000)));
  if ((S.look === 'keyboard' || TYPED_LOOKS.includes(S.look)) && S.source === 'box' && holder.userData.keyboard) return holder.localToWorld(holder.userData.keyboard.home.clone()); // its home row, between F and J
  const st = furn();
  if (st === 'desk' || st === 'standing') return holder.localToWorld(new V3(0, S.h / 1000 + 0.022, -0.15));
  if (atDesk() && surface.userData.desk) return surface.userData.desk.localToWorld(new V3(0, SURF.desk + 0.022, -0.15));
  if (officeDesk() && surface.userData.desk) return surface.userData.desk.localToWorld(new V3(0, +dv('deskH') / 1000 + 0.022, -0.15));
  return null;
}
/* both hands at once: given a world point for the right hand and one for the left, the hand frame for each side, and what touches the point */
function twoGoal(kind, hp, pts, frame, tip, pole) {
  const at = pts.map((p) => human.worldToLocal(p.clone()));
  if (at[0].x > at[1].x) at.reverse(); // each hand on its own side of the keys (a chair turned to face its desk mirrors the product's left and right)
  return { kind, hp, at, frame, tip, pole };
}
/* where the palm rests on top of something too big or flat to grip (world): near the front edge, in front of the right shoulder as far as the top allows */
function flatTop() {
  const A = S.A, b = mainBox(), hi = human.worldToLocal(new V3(b.max.x, b.max.y, b.max.z)).y > basePose(A, PP(), 0).shR.y - A.upperArm * 0.9, t = new V3((b.min.x + b.max.x) / 2, b.max.y, b.max.z - Math.min(hi ? A.hd.palmLen * 0.45 : 0.08, (b.max.z - b.min.z) * 0.3)); // a top about the elbow's height or higher: the palm just over its front edge, so the wrist and forearm stay out in front of it, not through it
  const off = A.shoulderHalf * 0.7, lx = (x) => human.worldToLocal(new V3(x, t.y, t.z)).x, x0 = t.x;
  t.x = lx(x0 + off) < lx(x0 - off) ? x0 + off : x0 - off; t.x = clamp(t.x, Math.min(x0, b.min.x + 0.04), Math.max(x0, b.max.x - 0.04));
  return t;
}
/* tall racks and stands, and a patio table under its parasol: the hand goes to the rail, shelf or table top nearest the shoulder's height (looking down through it near the front, or at a rack's middle where its rails run), not to the very top */
const SHELF_LOOKS = ['rack', 'display', 'patio'];
function shelfTop() {
  const t = flatTop(); if (!(S.source === 'box' && SHELF_LOOKS.includes(S.look))) return t;
  const b = mainBox(), sw = [0, 30].map((f) => human.localToWorld(basePose(S.A, PP(), f).shR.clone())), arm = (S.A.upperArm + S.A.forearm) * 0.8, nm = new V3(), hits = [], dist = (q) => Math.min(...sw.map((w) => q.distanceTo(w))); // from the shoulder upright, or leaning in a little
  product.updateMatrixWorld(true);
  const zs = [(b.min.z + b.max.z) / 2]; for (let z = b.max.z - 0.04, i = 0; z > b.min.z + 0.02 && i < 8; z -= Math.max(0.06, (b.max.z - b.min.z) / 8), i++) zs.push(z);
  for (const z of zs) { // looking down at a few depths, front to back (a shelf set back), and dead on the middle, where a rack's thin rails run
    const rc = new THREE.Raycaster(new V3(t.x, b.max.y + 0.05, z), new V3(0, -1, 0), 0, b.max.y - b.min.y + 0.05);
    for (const h of rc.intersectObject(product, true)) {
      if (!h.face || !h.object.visible || h.point.y < b.min.y + 0.1 || (S.look === 'patio' && (h.point.y > b.min.y + 1.2 || h.point.y < b.min.y + 0.6)) || (S.look === 'rack' && h.point.y < b.min.y + 0.6)) continue; // a patio set: its table, not a chair's seat or the parasol; a rack: its rails and shelves, not the shoe rack at its foot (a rail out of reach is what the check should say)
      if (nm.copy(h.face.normal).transformDirection(h.object.matrixWorld).y < 0.6) continue; // only what faces up: something to rest the hand on
      hits.push(h.point.clone());
    }
  }
  if (!hits.length) return t;
  for (const q of hits) { let top = q.y; for (const [dx, dz] of [[0.06, 0], [-0.06, 0], [0, 0.05], [0, -0.05], [0.06, 0.05], [-0.06, 0.05], [0.06, -0.05], [-0.06, -0.05]]) { const rc = new THREE.Raycaster(new V3(q.x + dx, q.y + 0.13, q.z + dz), new V3(0, -1, 0), 0, 0.14); for (const h of rc.intersectObject(product, true)) if (h.face && h.object.visible && h.point.y > top) top = h.point.y; } if (top > q.y + 0.006) q.y = top; } // the palm's whole footprint: a box or a rail beside the spot that stands higher takes the hand on its top instead of round it
  const ok = hits.filter((q) => dist(q) <= arm); // within an arm's length of the shoulder: the highest of those (a rail to take a hanger from, the shelf at the chest); else the nearest
  return ok.length ? ok.reduce((a, q) => (q.y > a.y + 0.02 || (Math.abs(q.y - a.y) <= 0.02 && q.z > a.z) ? q : a)) : hits.reduce((a, q) => (dist(q) < dist(a) ? q : a));
}
/* how far the toes stay from big things on the floor (m): room to stand back, and for a door to swing past */
const ORDER_SIDE = 0.38; const orderSide = () => S.source === 'box' && S.look === 'ordertab' && S.place === 'table' && !carried(); // the diner sits 40 cm to the tablet's side, their place in front of them clear for the food
const APPLIANCE_GAP = { ivpole: -0.12 /* an IV pole: stood in close, the feet in the gap between two of its legs, the hand on the ring */, parkpay: 0.25, mailbox: 0.22, heater: 0.3 /* a hot heater: not right up against it */, scratch: 0.14 /* crouched to it, the toes come forward */, atarget: 1.6, conveyor: 0.12, crutch: -0.19, barre: 0.26, hjump: 0.6, vault: 0.5, pullup: 0.35, rail: 0.22, shoecab: 0.12, safe: 0.14, fishtank: 0.1, busbell: 0.3, binchute: 0.28, foodrfid: 0.18, display: 0.25, rollator: 0.02, foldchair: 0.35, styler: 0.32, tent: 0.35, loft: 0.3, plant: 0.3, phonebooth: -0.42, showerbooth: -0.65, patio: 0.45, sunbed: 0.3, rack: 0.25, evcharger: 0.42, fuelpump: 0.4, podium: 0.06, pingpong: 0.3, tennis: 0.5, hoop: 0.4, goal: 5, crate: 0.15, cane: -0.06, umbrellaL: -0.06, piano: 0.12, wagon: 0.08, boxcart: 0.06, handtruck: 0.06, ladder: 0.25, cart: 0.14, shoptrolley: 0.08, servebot: 0.25, dishwasher: 0.04, locker: 0.32, shelf: 0.12, bathshelf: 0.1, atm: 0.25, vending: 0.3, kiosk: 0.45, pendant: 0.5, banner: 1.1, aboard: 0.85, signstand: 0.85, fmirror: 1.0, bed: 0.35, fridge: 0.32, washer: 0.16, standac: 0.38, airpurifier: 0.1, bin: 0.12, fwaste: 0.12, purifier: 0.25, door: 0.16, luggage: 0.03, wardrobe: 0.3, trolley: 0.18, stroller: 0.12, floorlamp: 0.12 };
Object.defineProperty(APPLIANCE_GAP, 'easel', { enumerable: true, get: () => 0.2 * clamp((((S.A && S.A.H) || 1.72) / 1.72) ** 2, 0.4, 1.3) }); // back far enough that the arm reaches out to the canvas, the elbow low, not folded up at the chest; nearer for a shorter arm
function planHands() {
  if (typeof washStep === 'function' && S.source === 'box' && S.look === 'washer' && S.style === 'top' && dv('wact') === 'load' && S.mode === 'use' && !anim.played) { S.plan = null; return; } // the lid shut: nothing reached for till Play lifts it
  const A = S.A, HD = A.hd; FOOT.on = false; STANCE.w = S.source === 'box' && S.look === 'hstick' && S.mode === 'use' && !A.seated ? 0.3 * A.H / 1.72 : S.look === 'skateboard' && ladderOn() ? clamp((S.w / 1000 / 2 - 0.17) * S.scale - 0.065, 0.1, 0.26) : 0; // on a skateboard: a foot over each truck, the whole foot on the flat of the deck (not up on the kicktails)
  S.handRest = vrCtl() ? { f: [0, 1, 2, 3].map((i) => [deg(62 + 4 * i), deg(84 + 3 * i), deg(52)]), tm: new V3(0.2, 0.7, -0.7).normalize(), tq: new V3(0.6, 0, 0.8).normalize(), t: [deg(14), deg(18)] } : A.seated ? flatPose() : restPose(); // VR controllers in both fists;
  if (false) S.handRest = A.seated ? flatPose() : restPose(); // seated, the hands lie flat on the thighs (or on the beanbag)
  S.plan = null;
  if (typeof sunLie === 'function' && (sunLie() || tentIn('lie'))) return; // lying back on a lounger or a motion bed, or in a tent: the hands rest on the body, nothing to press
  if (S.source === 'box' && S.look === 'loft' && S.A.seated) return;
  if (S.source === 'box' && S.look === 'armrest' && S.A.seated) { // the forearm laid in the cradle, the hand flat on the desk just past the edge, where a narrow desk runs out
    if (holder.userData.mouseBody) { S.plan = mouseGrip(S.A.hd); return; } /* the hand on the mouse just past the desk's edge */ product.updateMatrixWorld(true); S.plan = { kind: 'flat', hp: flatPose() }; S.pressLocal = human.worldToLocal(holder.localToWorld(new V3(S.w / 1000 * 0.05, 0, -0.085))); return; }
  if (S.source === 'box' && S.look === 'easel') { if (S.mode !== 'use' || S.place !== 'floor') return; const HD = S.A.hd; // painting at the easel
    const hp = pointPose(); hp.f = [[deg(28), deg(38), deg(24)], [deg(48), deg(56), deg(36)], [deg(70), deg(80), deg(50)], [deg(76), deg(84), deg(52)]]; hp.t = [deg(24), deg(26)];
    const pts = fingerPts(HD, hp)[0], dI = new V3().subVectors(pts[3], pts[2]).normalize(), d = dI.clone().add(new V3(0.55, 0, 0)).normalize(), nib = pts[3].clone().addScaledVector(d, 0.2).add(new V3(0.006, 0, 0));
    S.plan = { kind: 'stylus', hp, tip: nib, stylus: { nib, d, back: 0.2 }, paint: true };
    product.updateMatrixWorld(true); S.pressLocal = human.worldToLocal(holder.localToWorld(easelPt()));
    return; }
  if (rifleSit()) { const g = objectGrip(HD, { W: 0.036, D: 0.05, H: 0.09 }, true, 0.5), gb = objectGrip(HD, { W: 0.05, D: 0.05, H: 0.08 }, true, 0.5); S.plan = { kind: 'rifle', hp: g.hp, off: g.off, offB: gb.off }; product.updateMatrixWorld(true); S.gripLocal = human.worldToLocal(holder.localToWorld(holder.userData.rGrip.clone())); S.bagLocal = human.worldToLocal(holder.localToWorld(holder.userData.rBag.clone())); return; } // at the bench: the right fist round the pistol grip, the left squeezing the rear bag
  if (S.source === 'box' && ['pool', 'softbox', 'delivbot', 'showcase', 'checkout', 'animal', 'ballfield', 'track', 'climb', 'reformer', 'golfbag', 'minigolf', 'hover', 'bscale'].includes(S.look)) return; // standing by it, looking: nothing on it to press, the arms hang
  if (typeof salonSit === 'function' && salonSit()) return; // in the styling chair: the hands rest on the thighs // under a loft bed (at its desk or on the lower bunk): nothing on it to press, the hands rest on the thighs
  if (S.place === 'back' && kind() === 'bag') { S.plan = { kind: 'shoulderbag', hp: restPose() }; return; } // a bag on the shoulder: the arm hangs outside it
  if (vrCtl() && !S.A.seated) { S.plan = { kind: 'vrctl', hp: S.handRest }; return; } // a VR headset with its controllers: both forearms raised forward, a controller in each fist
  if (S.place === 'head' || S.place === 'back') return; // worn: the hands rest
  if (hoopBall()) { S.plan = { kind: 'box', hp: flatPose(), hoopBall: true }; return; } // at a basketball hoop: a basketball held in both hands (a support prop)
  if (grabbable()) {
    const P = dims();
    if (false) { const g = objectGrip(HD, { W: P.H, D: P.D, H: P.W }, true, 0.5); g.dims = { W: P.H / S.scale, D: P.D / S.scale, H: P.W / S.scale }; S.plan = { ...g, kind: 'grab', grab: grabGoal(g, new THREE.Matrix4().makeTranslation(0, P.H / 2, 0).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2))) }; } // lying down: the fist round its middle, across it
    else if (S.look === 'dmirror' && holder.userData.stand && holder.userData.stand.h * S.scale < HD.palmW * 1.15) { // too little of the stand shows under the glass for a fist: the palm steadies its base, at the side nearer the hand
      product.updateMatrixWorld(true); const bs = holder.userData.stand.base; S.pressLocal = human.worldToLocal(holder.localToWorld(new V3(bs.x, bs.y, bs.z))); S.plan = { kind: 'flat', hp: flatPose() }; }
    else if (S.look === 'dmirror' && holder.userData.stand) { // a desk mirror: the fist round its stand's upright (the right one of a fork, or the post), not on the glass
      const st = holder.userData.stand, k = S.scale, P2 = { W: st.w * k, D: st.d * k, H: st.h * k }, g = objectGrip(HD, P2, st.round, 0); g.dims = { W: st.w, D: st.d, H: st.h };
      S.plan = { ...g, kind: 'grab', grab: grabGoal(g, new THREE.Matrix4().makeTranslation(st.x, st.y, st.z + st.d / 2), [0, 2, 6]) }; }
    else if (S.look === 'mouse' && holder.userData.hump) { if (holder.userData.mouseBody) S.plan = mouseGrip(HD); else { product.updateMatrixWorld(true); S.pressLocal = human.worldToLocal(holder.localToWorld(holder.userData.hump.clone())); S.plan = { kind: 'flat', hp: flatPose() }; } } // a mouse: the palm over its hump, the fingers on the buttons
    else if (S.look === 'cushion' && !laidFlat()) S.plan = cushionDab(HD, P); // open on the table: two fingertips touch the puff
    else if (S.look === 'cream' && S.source === 'box' && !laidFlat() && P.W <= GRAB_MAX) S.plan = pencaseGrab(HD, P, 0.004); // a squat cream jar: the hand from above, palm on the lid, the fingers curled down round its far side
    else if (S.look === 'pencase' && !laidFlat()) S.plan = pencaseGrab(HD, P); // lying on the table: the fist closes round it from above
    else if (isProp() && S.shape === 'box' && P.W >= 1.5 * Math.max(P.D, P.H) && P.D <= GRAB_MAX && P.H <= GRAB_MAX) S.plan = pencaseGrab(HD, P, Math.min((+dv('rad') || 0) / 1000 * S.scale, 0.45 * Math.min(P.D, P.H)));
    else if (isProp() && S.shape === 'box' && P.D >= 1.5 * Math.max(P.W, P.H) && P.W <= GRAB_MAX && P.H <= GRAB_MAX) S.plan = pencaseGrab(HD, { W: P.D, D: P.W, H: P.H }, Math.min((+dv('rad') || 0) / 1000 * S.scale, 0.45 * Math.min(P.W, P.H)), true); // a long block lying along the table: taken from above like a pen case, its length through the fist
    else if (S.look === 'book' && !laidFlat()) { const g = objectGrip(HD, P, false, 0); S.plan = { ...g, kind: 'grab', grab: grabGoal(g, null, [0, 4]) }; } // stood up: the right hand round its side, halfway up, thumb on the front cover, fingers round the back
    else if (!laidFlat() && P.H >= 0.025 && Math.min(P.W, P.D) <= GRAB_MAX && S.look !== 'pump' && S.look !== 'pencase') { const { g, gg } = supportGrip(HD, P, ['cyl', 'sphere', 'cone', 'parts'].includes(S.shape)); S.plan = { ...g, kind: 'grab', grab: gg }; } // a fist round its middle, raised till the hand clears what it stands on
    else if (S.look === 'book' && laidFlat() && holder.userData.bookFold) S.plan = bookTurn(HD); // lying shut on the table: the hand opens it
    else { const pp = S.source === 'box' && holder.userData.palmPt, t = pp ? (product.updateMatrixWorld(true), holder.localToWorld(pp.clone())) : shelfTop(); // (a cat tree: the palm down in its top bed)
      S.pressLocal = human.worldToLocal(t); S.plan = { kind: 'flat', hp: flatPose() }; } // too big or too flat for a fist (a sheet, a plate, a ring): the palm rests on it
    return;
  }
  if (S.place === 'hand') {
    const kind = handKind(), P = dims();
    if (S.look === 'racket' && S.source === 'box') { const hl = P.H * (S.style === 'bug' || S.style === 'ping' ? 0.38 : 0.3); S.plan = objectGrip(HD, { W: 0.03 * S.scale, D: 0.03 * S.scale, H: P.H }, true, 0.5 - (hl * 0.5) / P.H); S.plan.swap = false; } // the fist round the grip
    else if (kind === 'utensil') S.plan = utensilHold(HD, P);
    else if (kind === 'cam') { const h = camHold(P); S.plan = { kind: 'cam', hp: h.hp, Hm: h.Hm, rel: h.rel }; }
    else if (kind === 'ring') S.plan = { kind: 'ring', hp: showPose() };
    else if (kind === 'clutch') S.plan = clutchHold(HD, P);
    else if (kind === 'hang') S.plan = hangHold(HD, P);
    else if (kind === 'sheet' || kind === 'face') { const g = edgeGrip(kind); S.plan = { kind, hp: edgePose(g), g }; }
    else if (kind === 'palm') S.plan = palmGrip(HD, P);
    else if (kind === 'handle') S.plan = handleGrip(HD);
    else if (kind === 'box') S.plan = { kind: 'box', hp: boxWrapPose() };
    else if (kind === 'hug') { const hp = flatPose(); hp.f = hp.f.map(() => [deg(18), deg(22), deg(12)]); S.plan = { kind: 'hug', hp }; } // the fingers a little curled, sunk into the soft front
    else if (kind === 'tube') S.plan = { kind: 'tube', hp: S.style === 'hula' ? { ...tubePose(), f: [0, 1, 2, 3].map((i) => [deg(40 + 3 * i), deg(70), deg(45)]), tm: new V3(0.2, 0.9, 0.1).normalize(), t: [deg(4), deg(6)] } : tubePose() }; /* a hula hoop's thin pipe: the fingers closed round it, not hooked through */
    else if (S.look === 'lightstick' && S.source === 'box') { const hh = P.H - P.W - 0.025 * S.scale; S.plan = objectGrip(HD, { W: P.W * 0.42, D: P.D * 0.42, H: P.H }, true, 0.5 - (hh * 0.45) / P.H); S.plan.lsW = P.W; } // the fist closed round the handle, under the globe
    else if (kind === 'watch') S.plan = { kind: 'watch', hp: restPose() };
    else if (kind === 'bang') S.plan = { kind: 'bang', hp: objectGrip(HD, { W: 0.05, D: 0.05, H: 0.1 }, true, 0.5).hp }; // a fist round each inflated stick
    else if (kind === 'guard') S.plan = { kind: 'guard', hp: objectGrip(HD, { W: 0.018, D: 0.018, H: 0.1 }, true, 0.5).hp }; // a fist closed tight inside each glove
    else if ((S.look === 'mic' || S.look === 'trophy') && S.source === 'box') { const g = heldStem(P); S.plan = objectGrip(HD, { W: g.w, D: g.w, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.swap = false; } // the fist round the handle or the stem
    else if ((S.look === 'syringe' || S.look === 'hfan' || GRIP_LAYS[S.look]) && S.source === 'box') { const g = (GRIP_LAYS[S.look] || (S.look === 'hfan' ? hfanLay : syringeLay))(P.W, P.D, P.H); S.plan = objectGrip(HD, { W: g.hw, D: g.hd, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.swap = false; } // the fist round the barrel, round the fan's foot
    else if (S.look === 'tapegun' && S.source === 'box') { const g = tapegunLay(P.W, P.D, P.H); S.plan = objectGrip(HD, { W: g.hw, D: g.hd, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.swap = false; } // the fist round the pistol grip
    else if (S.look === 'dryer' && S.source === 'box') { const g = dryerLay(P.W, P.D, P.H); S.plan = objectGrip(HD, { W: g.hw, D: g.hd, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.swap = false; } // the fist round the handle, under the barrel
    else if ((S.look === 'comb' || S.look === 'hmirror') && S.source === 'box') { const g = handLay(S.look, S.style, P.W, P.D, P.H); const gm = (g.hw + g.hd) / 2 * S.scale; S.plan = objectGrip(HD, { W: gm, D: gm, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.dims = { W: g.hw, D: g.hd, H: P.H / S.scale }; S.plan.swap = S.style !== 'tail'; S.plan.palm = S.style !== 'tail'; } // the fist round the handle, the head above it
    else if (S.look === 'shaver' && S.source === 'box') { const g = shaverLay(P.W, P.D, P.H); S.plan = objectGrip(HD, { W: g.hw * S.scale, D: g.hd * S.scale, H: P.H }, true, 0.5 - g.hc / P.H); S.plan.swap = false; } // the fist round the handle, the head clear above it
    else if (S.look === 'umbrella' && S.source === 'box') { const hh = Math.min(0.1 * S.scale, P.H * 0.32), gw = P.W * 0.6; S.plan = objectGrip(HD, { W: gw, D: gw, H: P.H }, true, 0.5 - (hh * 0.5) / P.H); S.plan.dims = { W: gw / S.scale, D: gw / S.scale, H: P.H / S.scale }; } // a folding umbrella: the fist round its handle, the folded canopy above
    else if (S.look === 'ebrush' && S.source === 'box') { S.plan = objectGrip(HD, P, true, 0.5 - 0.28); } // a toothbrush: the fist low on the handle, the thumb by the button, the neck well clear
    else if (S.look === 'hairiron' && S.source === 'box') { const gl = P.H * 0.42; S.plan = objectGrip(HD, P, false, 0.5 - (gl * 0.5 + 0.006 * S.scale) / P.H); } // a hair iron: the fist round the handle below the hot plates or barrel, never on them
    else if (S.look === 'powerstrip' && S.source === 'box') { S.plan = objectGrip(HD, { W: P.D, D: P.H, H: P.W }, false, 0); S.plan.swap = false; S.plan.lay = true; S.plan.dims = { W: P.D / S.scale, D: P.H / S.scale, H: P.W / S.scale }; } // the fist round its middle, the bar through it (its length taken as the grip's height)
    else if (S.look === 'teddy' && S.source === 'box') { S.plan = objectGrip(HD, { W: P.W * 1.05, D: P.D * 1.05, H: P.H }, false, 0.22); S.plan.dims = { W: P.W / S.scale, D: P.D / S.scale, H: P.H / S.scale }; } // the fist round its body (arms and legs in it), the head above the hand
    else if (S.look === 'rose' && S.source === 'box' && holder.userData.stemR && S.style !== 'b100') { const w = 2 * holder.userData.stemR * S.scale; S.plan = objectGrip(HD, { W: w, D: w, H: P.H }, true, 0.5 - holder.userData.gripY * S.scale / P.H); S.plan.swap = false; } // roses: the fist round the stem, or round the bunched stems under the tie
    else S.plan = objectGrip(HD, P, roundGrip(), S.look === 'book' && S.source === 'box' ? 0.42 : 0.1);
    return;
  }
  if ((A.chair === 'product' && !officeType()) || (S.mode !== 'use' && !atDesk() && !officeType() && !heldKind())) return; // in the office chair at its desk: typing
  const lap = typedOn(), c = controlWorld(), st = furn();
  const kb = S.mode === 'use' && atDesk() && !lap ? null : keyboardPoint(); // at the desk: typing while the product stands by, reaching for it in use
  if (!kb && S.mode !== 'use' && !heldKind()) return;
  if (!kb && S.source === 'box' && S.look === 'mouse' && holder.userData.hump) { if (holder.userData.mouseBody) S.plan = mouseGrip(HD); else { product.updateMatrixWorld(true); S.pressLocal = human.worldToLocal(holder.localToWorld(holder.userData.hump.clone())); S.plan = { kind: 'flat', hp: flatPose() }; } return; } // a mouse at the desk: the palm over its hump, the fingers on the buttons
  if (kb) { // typing: palms down over the keys, the middle fingertips on the home row
    const hp = typePose(), tip = fingerPts(HD, hp)[1][3].clone().add(new V3(HD.fingers[1].r[2] * 0.9, 0, 0));
    const spr = (holder.userData.keyboard && holder.userData.keyboard.spread) || 0.055, side = (s) => holder.localToWorld(holder.worldToLocal(kb.clone()).add(new V3(-s * Math.max(spr, 0.055 * Math.max(1, S.A.g) ** 1.3) / S.scale, 0, 0))); // heavier hands and wrists sit further apart on the keys
    S.plan = twoGoal('type', hp, [side(-1), side(1)], (s) => handFrame(new V3(0, -1, 0.12), new V3(-s * 0.12, 0.12, 1)), tip, (s) => new V3(s * 0.35, -1, -0.7)); // the hand in line with the forearm (a straight wrist), the elbows back by the sides
    S.pressLocal = human.worldToLocal(kb.clone());
  } else if (st === 'sink') { // both hands in the bowl, under the running water
    const sk = SINK(S.w / 1000, S.d / 1000), y = S.h / 1000 - sk.depth + 0.11, pt = (x) => holder.localToWorld(new V3(x, y, sk.bz + 0.03)); // high enough in the bowl that the fingertips stay off its bottom and the drain
    S.plan = twoGoal('wash', restPose(), [pt(0.065), pt(-0.065)], (s) => handFrame(new V3(-s * 0.65, -0.76, 0), new V3(-s * 0.1, -0.45, 1)), new V3(0, 0.55 * HD.palmLen, 0), (s) => new V3(s * 0.7, -1, -0.2));
    S.pressLocal = human.worldToLocal(furnPoint(true));
  } else if (st === 'dining' || st === 'coffee') { // both hands on the table, either side of the plate (or on the lifted top)
    const r = furnPoint(true), l = product.worldToLocal(r.clone()); l.x = -l.x;
    if (st === 'dining') { r.copy(product.localToWorld(new V3(0.235 * S.scale, dims().H, -0.13 * S.scale))); l.set(-0.235 * S.scale, dims().H, -0.13 * S.scale); } // either side of the plate, the thumbs clear of its rim
    S.plan = twoGoal('flat2', flatPose(), [r, product.localToWorld(l)], (s) => handFrame(new V3(0, -1, 0), new V3(-s * 0.15, 0, 1)), new V3(handDepth(HD, flatPose()) + 0.0015, 0.5 * HD.palmLen, 0), (s) => new V3(s * 0.6, -1, -0.3));
    S.pressLocal = human.worldToLocal(furnPoint(true));
  } else if (st === 'drawer' && drawerCols()) { // a door's upright bar in a sideways fist, as on the wardrobe
    const k = S.scale, bar = human.worldToLocal(product.localToWorld(new V3(drawerX(), drawerHandle(0), PULL_Z * k))), rr = 0.006 * k;
    const F = handFrame(new V3(1, 0, 0), new V3(0, 0, 1)), c = new V3(HD.palmT / 2 + rr + 0.002, 0.58 * HD.palmLen, 0);
    const shape = { kind: 'c', cx: c.x, cy: c.y, r: rr, z0: -0.08, z1: 0.08 };
    const hp = { f: HD.fingers.map((g) => solve(shape, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85])), tm: new V3(0.45, 0.35, -0.82).normalize(), tq: new V3(0, 1, 0), t: [deg(8), deg(12)] };
    S.plan = { kind: 'bar', hp, F, W: bar.clone().sub(inHand(F, c)) };
    S.pressLocal = bar;
  } else if (st === 'drawer') { // the top drawer's bar pull hooked in the fingers, palm down
    const bar = product.localToWorld(new V3(drawerX(), drawerHandle(drawerCount(S.h / 1000) - 1), PULL_Z * S.scale)), rb = 0.006 * S.scale;
    const F = handFrame(new V3(0, -1, 0.15), new V3(0.1, -0.15, 1)), c = new V3(HD.fingers[1].r[0] + rb + 0.002, HD.palmLen + 0.022, 0);
    const shape = { kind: 'c', cx: c.x, cy: c.y, r: rb + 0.0015, z0: -0.07 * S.scale, z1: 0.07 * S.scale }; // a hair wider: thicker fingers still clear it
    const hp = { f: HD.fingers.map((g) => solve(shape, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [90, 105, 85])), tm: new V3(0.55, 0.7, -0.45).normalize(), tq: new V3(0.6, 0.1, 0.8).normalize(), t: [deg(15), deg(20)] };
    const at = human.worldToLocal(bar.clone());
    S.plan = { kind: 'pull', hp, F, W: at.clone().sub(inHand(F, c)) };
    S.pressLocal = at;
  } else if (st === 'wardrobe') { // the right door's long bar handle in a sideways fist: palm toward the bar, the bar near the finger roots, fingers round behind it (between it and the door), thumb up
    const k = S.scale, bar = human.worldToLocal(product.localToWorld(new V3((holder.userData.wardrobe?.hx ?? 0.04) * k, Math.min(1.1, (S.h / 1000) * 0.5) * k, PULL_Z * k))), rr = 0.006 * k;
    const F = handFrame(new V3(1, 0, 0), new V3(0, 0, 1)), c = new V3(HD.palmT / 2 + rr + 0.002, 0.84 * HD.palmLen, 0), face = c.y + (PULL_Z - 0.0005) * k; // the door's face, along the fingers (hand y)
    const shape = { sdf3: (x, y, z) => Math.min(Math.hypot(x - c.x, y - c.y) - rr, face - y), curlPast: true };
    const f = HD.fingers.map((g) => solveClear(shape, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
    const hp = { f, ...thumbRest(HD, shape.sdf3, f, new V3(0.4, 0.1, -0.9), c.clone().add(new V3(rr, -0.004, -0.02))) }; // the thumb along the bar, above the fist
    S.plan = { kind: 'bar', hp, F, W: bar.clone().sub(inHand(F, c)) };
    S.pressLocal = bar; doorHoldMax();
  } else if (S.source === 'box' && holder.userData.potHandles) { // a pot: one hand on each side handle, palms down, fingers hooked under the loops
    const k = S.scale, rr = 0.006 * k, hs = holder.userData.potHandles.map((p) => human.worldToLocal(product.localToWorld(p.clone().multiplyScalar(k))));
    const c = new V3(HD.palmT / 2 + rr + 0.002, 0.58 * HD.palmLen, 0), lr = POT_LOOP * k, Ct = c.clone().add(new V3(lr, 0, 0)); // the loop: a half ring out from the pot's side, flat, its outer bar in the fingers
    const lw = POT_LOOP_W * k, seg = (x, y, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - ax - dx * t, y - c.y, z - az - dz * t); };
    const sdf3 = (x, y, z) => Math.min(Math.min(seg(x, y, z, c.x, -lw, c.x, lw), seg(x, y, z, c.x, -lw, Ct.x, -lw), seg(x, y, z, c.x, lw, Ct.x, lw)) - rr, Ct.x - 0.001 - x); // the loop (its bar across the fingers, a leg back to the wall at each end) and the pot's wall behind it
    const f = HD.fingers.map((g) => solveClear({ sdf3, curlPast: true }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
    const hp = { f, ...thumbRest(HD, sdf3, f, new V3(0.3, 0.3, -0.9), c.clone().add(new V3(0.006, -(rr + 0.01), -0.012))) }; // the thumb along the top of the loop
    const side = (s) => { const b = hs.find((p) => Math.sign(p.x) === Math.sign(s)) || hs[0], F = handFrame(new V3(-Math.sign(b.x), 0, 0), new V3(Math.sign(b.x) * 0.15, -1, 0.2)); return { F, W: b.clone().sub(inHand(F, c)) }; };
    S.plan = { kind: 'pot2', hp, side };
    S.pressLocal = hs[0].clone().add(hs[1]).multiplyScalar(0.5);
  } else if (S.source === 'box' && holder.userData.handle && holder.userData.handle.isVector3) { // a handle in a fist: upright (a fridge or oven door's edge), along x (a door lever) or toward you (a pan)
    const k = S.scale, ax = holder.userData.handleAxis || 'y', bar = human.worldToLocal(product.localToWorld(holder.userData.handle.clone().multiplyScalar(k))), rr = (holder.userData.handleR || 0.008) * k;
    const c = new V3(HD.palmT / 2 + rr + 0.002, 0.58 * HD.palmLen, 0);
    if (ax === 'z') { // a pan's handle pointing back at you: a hammer grip, the handle lying across the palm on the slant (index end toward the pan), so the forearm comes in from the side and the wrist stays straight
      const a = new V3(0, holder.userData.handleRise || 0, 1).normalize().transformDirection(product.matrixWorld).transformDirection(human.matrixWorld.clone().invert()); // along the handle, toward its free end
      // the fingers carry on the forearm's line (a straight wrist): the forearm from an elbow hanging easy at the side, the handle crossing the palm at whatever slant that gives
      const P0 = basePose(A, PP(), 0), el = P0.shR.clone().add(new V3(-0.03, -0.92 * A.upperArm, 0.1)), fd = bar.clone().sub(el).normalize();
      const wrR = jointSizes(limbProfiles(A, PERSONAS[S.persona])).wr, cx0 = HD.palmT / 2 + 0.011 * k, psMax = Math.min(deg(55), Math.acos(Math.min(1, Math.sqrt(Math.max(0, (wrR + 0.016 * k) ** 2 - cx0 * cx0)) / (0.58 * HD.palmLen)))); // no steeper across the palm than keeps its free end clear of the wrist
      const ps = Math.asin(clamp(-a.dot(fd), Math.sin(deg(15)), Math.sin(Math.max(deg(15), psMax)))), wv = fd.clone().addScaledVector(a, -fd.dot(a)).normalize();
      const hz = new V3().crossVectors(UP, a).normalize(); if (hz.x < 0) hz.negate(); // level across the handle, pointing in toward the body's middle (+x): the right hand sits on the handle's outer side
      const X = hz.multiplyScalar(0.95).add(new V3(0, -0.3, 0)); X.addScaledVector(a, -X.dot(a)).normalize(); /* a hammer grip: the palm against the handle's outer side facing in (the back of the hand out), the fingers down round under it, the thumb along its top toward the pan; never palm up */
      const wv2 = new V3().crossVectors(a, X).normalize(); if (wv2.y > 0) wv2.negate(); // the palm's length runs down across the handle
      const Y = a.clone().multiplyScalar(-Math.sin(ps)).addScaledVector(wv2, Math.cos(ps));
      const F = handFrame(X, Y), Zh = new V3().crossVectors(X, Y), ah = new V3(a.dot(X), a.dot(Y), a.dot(Zh)).normalize(); // the handle's line in the hand's own frame (mirrored when the palm was turned down)
      // the handle's real section: a flat rounded bar 32 mm across, 22 mm deep, corners 6 mm (as panGeo sweeps it)
      const sec = holder.userData.handleSec || [0.016, 0.011, 0.006], hA = sec[0] * k, hB = sec[1] * k, hR = sec[2] * k, up = new V3(UP.dot(X), UP.dot(Y), UP.dot(Zh)), vh = up.addScaledVector(ah, -up.dot(ah)).normalize(), uh = new V3().crossVectors(ah, vh);
      c.x = HD.palmT / 2 + hA * Math.abs(uh.x) + hB * Math.abs(vh.x) + 0.0015; // its near side just off the palm
      const sh = { sdf3: (x, y, z) => { const q = new V3(x, y, z).sub(c); q.addScaledVector(ah, -q.dot(ah)); const dx = Math.abs(q.dot(uh)) - (hA - hR), dy = Math.abs(q.dot(vh)) - (hB - hR); return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - hR; } };
      const f = HD.fingers.map((g) => solveClear(sh, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
      const T = HD.thumb, caps = []; HD.fingers.forEach((g, i) => { const q = digitPts(new V3(0, g.y, g.z), UP, FAX, g.L, f[i]); for (let j = 0; j + 1 < q.length; j++) caps.push([q[j], q[j + 1], g.r[j]]); });
      const hitT = (h) => { const p = digitPts(T.base, h.tm, new V3().crossVectors(h.tm, h.tq).normalize(), T.L, h.t); for (let j = 0; j < 2; j++) for (let k = j ? 1 : 3; k <= 8; k++) { const v = p[j].clone().lerp(p[j + 1], k / 8); if (sh.sdf3(v.x, v.y, v.z) < T.r[j] || caps.some(([p0, p1, r1]) => segDist(v, p0, p1) < (T.r[j] + r1) * 0.95)) return true; } return false; };
      const tw = a.clone().negate().addScaledVector(UP, 0.35).addScaledVector(X, 0.25), away = new V3(tw.dot(X), tw.dot(Y), tw.dot(Zh)).normalize(), into = c.clone().addScaledVector(ah, -0.04).sub(T.base).normalize(), pole = new V3(0.3, -0.2, -1).normalize(); // the thumb along the top of the handle, toward the pan
      let th = null;
      for (let q = 1; q >= -1.5 && !th; q -= 0.04) { const d = away.clone().lerp(into, q); if (d.lengthSq() < 1e-6) continue; const cand = thumbIK(HD, T.base.clone().addScaledVector(d.normalize(), 0.95 * (T.L[0] + T.L[1])), pole); if (!hitT(cand)) th = cand; }
      const hp = { f, tm: th ? th.tm : away, tq: th ? th.tq : new V3(0, 1, 0), t: th ? th.t : [deg(8), deg(12)] };
      S.plan = { kind: 'bar', hp, F, W: bar.clone().sub(inHand(F, c)), pole: new V3(-0.9, -1, -0.2) };
    } else {
      // a door lever (along x): an overhand grip, the palm on top and the back of the hand up, fingers forward over it and round under, the wrist in line with the forearm
      const F = ax === 'yr' ? handFrame(new V3(-1, 0, 0), new V3(0, 0, 1)) : ax === 'x' ? handFrame(new V3(0, -1, -0.12), new V3(0.22, -0.12, 1)) : handFrame(new V3(1, 0, 0), new V3(0, 0, 1));
      if (ax === 'y' && (S.look === 'kettle' || S.look === 'teapot' || S.look === 'moka')) { // the kettle's handle: a fist round its bar, the fingers into the loop, the body beyond them
        const wall = c.x + rr + (holder.userData.handleGap || 0.03) * k, sh3 = { sdf3: (x, y) => Math.min(Math.hypot(x - c.x, y - c.y) - rr, wall - x), curlPast: true };
        const f = HD.fingers.map((g) => solveClear(sh3, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
        S.plan = { kind: 'bar', hp: { f, ...thumbRest(HD, sh3.sdf3, f, new V3(0.4, 0.1, -0.9), c.clone().add(new V3(rr, -0.004, -0.02))) }, F, W: bar.clone().sub(inHand(F, c)) };
        S.pressLocal = bar; return;
      }
      if (ax === 'y' && S.look === 'fridge') { // an upright bar off the door: held as the wardrobe's, the bar near the finger roots, the fingers round behind it, the door's face in their way
        c.y = 0.84 * HD.palmLen; const face = c.y + (holder.userData.handle.z - 0.0005) * k, sh3 = { sdf3: (x, y) => Math.min(Math.hypot(x - c.x, y - c.y) - rr, face - y), curlPast: true };
        const f = HD.fingers.map((g) => solveClear(sh3, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
        S.plan = { kind: 'bar', hp: { f, ...thumbRest(HD, sh3.sdf3, f, new V3(0.4, 0.1, -0.9), c.clone().add(new V3(rr, -0.004, -0.02))) }, F, W: bar.clone().sub(inHand(F, c)) };
        S.pressLocal = bar; doorHoldMax(); return;
      }
      const shape = { kind: 'c', cx: c.x, cy: c.y, r: rr, z0: -0.08, z1: 0.08 }, f = HD.fingers.map((g) => solve(shape, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
      const sdfR = (x, y) => Math.hypot(x - c.x, y - c.y) - rr;
      const rt = 0.9 * HD.thumb.r[1] + 0.001, hp = ax === 'x' ? { f, ...thumbRest(HD, (x, y) => sdfR(x, y), f, new V3(0.6, -0.2, -0.75), c.clone().add(new V3((rr + rt) * 0.8, -(rr + rt) * 0.6, -0.014)), new V3(0.15, -1, -0.35)) } : { f, tm: new V3(0.45, 0.35, -0.82).normalize(), tq: new V3(0, 1, 0), t: [deg(8), deg(12)] }; // the thumb tucked under the lever, against it
      S.plan = { kind: 'bar', hp, F, W: bar.clone().sub(inHand(F, c)) };
    }
    S.pressLocal = bar; if (holder.userData.door && holder.userData.door.hold) doorHoldMax();
  } else if (poleHeld()) { // a pole (a vacuum's grip, a broom's or a mop's handle): the fist round it, its axis across the palm, thumb up; a broom and a mop in both hands, the left lower down
    const k = S.scale, gp = holder.userData.grip, top = human.worldToLocal(controlWorld()), o = human.worldToLocal(holder.localToWorld(new V3())), axH = human.worldToLocal(holder.localToWorld(gp.ax.clone())).sub(o).normalize(), rr = gp.r * k;
    const Fr = (s) => { const n = new V3(-s, 0, 0).addScaledVector(axH, s * axH.x).normalize(); return handFrame(n, new V3().crossVectors(axH, n).multiplyScalar(-s)); };
    const F0 = Fr(-1), Z0 = new V3().crossVectors(F0.x, F0.y).normalize(), to0 = (v) => new V3(v.dot(F0.x), v.dot(F0.y), v.dot(Z0)), axh = to0(axH).normalize(), c = new V3(HD.palmT / 2 + rr + 0.0015, 0.55 * HD.palmLen, 0);
    const sdfP = (x, y, z) => { const q = new V3(x, y, z).sub(c); q.addScaledVector(axh, -q.dot(axh)); return q.length() - rr; };
    const f = HD.fingers.map((g) => solveClear({ sdf3: sdfP }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
    const hp = { f, ...thumbRest(HD, sdfP, f, new V3(0.55, 0.45, -0.7), c.clone().add(new V3(0, -0.01, -0.03))) };
    if (gp.pan && !A.seated) { const pAx = human.worldToLocal(holder.localToWorld(gp.pan.ax.clone())).sub(o).normalize(), pP = human.worldToLocal(holder.localToWorld(gp.pan.p.clone()));
      const FrA = (s, a) => { const n = new V3(-s, 0, 0).addScaledVector(a, s * a.x).normalize(); return handFrame(n, new V3().crossVectors(a, n).multiplyScalar(-s)); }; // the broom in the right hand at its top, the dustpan's handle in the left
      S.plan = { kind: 'bar2', hp, side: (s) => { const Fs = s < 0 ? Fr(s) : FrA(s, pAx); return { F: Fs, W: (s < 0 ? human.worldToLocal(holder.localToWorld(gp.p.clone())) : pP).clone().sub(inHand(Fs, c)) }; } }; }
    else if (gp.two && !A.seated) { const F1 = Fr(1), shL = new V3(A.shJX || 0.17, 0.79 * A.H, 0), reach = (A.upperArm + A.forearm) * 0.95; let t2 = gp.two * k; while (S.look !== 'hstick' && t2 > 0.1 * k && top.clone().addScaledVector(axH, t2).sub(inHand(F1, c)).distanceTo(shL) > reach) t2 -= 0.005;
      if (S.look === 'hstick') { const fl = deg(HOCKEY.flex), shR = new V3(-(A.shJX || 0.17), A.hipY - HOCKEY.squat * A.H / 1.72 + A.torso * 0.94 * Math.cos(fl), A.torso * 0.94 * Math.sin(fl)), FR = Fr(-1); while (t2 > 0.15 * k && top.clone().addScaledVector(axH, t2).sub(inHand(FR, c)).distanceTo(shR) > reach * 0.97) t2 -= 0.005; } // the lower (right) hand as far down as the hinged body lets it, up to 40% // the lower hand as far down the pole as the arm reaches standing, so it closes round the pole
      S.plan = { kind: 'bar2', hp, side: (s) => { const Fs = Fr(s); return { F: Fs, W: top.clone().addScaledVector(axH, (gp.topL ? s > 0 : s < 0) ? 0 : t2).sub(inHand(Fs, c)) }; } }; }
    else S.plan = { kind: 'bar', hp, F: F0, W: top.clone().sub(inHand(F0, c)), sh: { sdf3: sdfP } };
    S.pressLocal = top;
  } else if (['rollator', 'luggage', 'trolley', 'stroller', 'cart', 'shoptrolley', 'wagon', 'boxcart', 'handtruck', 'umbrellaL', 'cane', 'golfclub', 'kick', 'rail', 'crutch', 'barre', 'conveyor', 'swheel', 'ivpole'].includes(S.look) && S.source === 'box') { // the trolley handle's bar in an overhand grip, fingers wrapped round it (a stroller's in both hands)
    const k = S.scale, bar = human.worldToLocal(controlWorld()), F = handFrame(new V3(0, -1, 0), new V3(0.05, -0.25, 1)), Zh = new V3().crossVectors(F.x, F.y).normalize();
    // the grip as made, in hand space: a suitcase's handle a rounded box 24 mm tall, 32 mm deep (corners 10 mm), a trolley's a 28 mm rod; it runs across the body
    const lug = S.look === 'luggage', rl = S.look === 'rail', hA = (rl ? Math.min(S.d / 1000, 0.07) / 2 : lug ? 0.016 : 0.014) * k, hB = (rl ? 0.0225 : lug ? 0.012 : 0.014) * k, hR = (rl ? 0.012 : lug ? 0.01 : 0.014) * k, toH = (v) => new V3(v.dot(F.x), v.dot(F.y), v.dot(Zh));
    const ah = toH(new V3(1, 0, 0)).normalize(), vv = toH(UP.clone()), vh = vv.addScaledVector(ah, -vv.dot(ah)).normalize(), uh = new V3().crossVectors(ah, vh);
    const c = new V3(HD.palmT / 2 + hA * Math.abs(uh.x) + hB * Math.abs(vh.x) + 0.0015, 0.55 * HD.palmLen, 0);
    const sdfBar = (x, y, z) => { const q = new V3(x, y, z).sub(c); q.addScaledVector(ah, -q.dot(ah)); const dx = Math.abs(q.dot(uh)) - (hA - hR), dy = Math.abs(q.dot(vh)) - (hB - hR); return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - hR; };
    const f = HD.fingers.map((g) => solveClear({ sdf3: sdfBar }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
    const hp = { f, ...thumbRest(HD, sdfBar, f, new V3(0.55, 0.45, -0.7), c.clone().add(new V3(0, -0.01, -0.03))) }; // the thumb round the bar's near side, off the end of the fist
    S.plan = { kind: 'bar', hp, F, W: bar.clone().sub(inHand(F, c)), sh: { sdf3: sdfBar } };
    if (S.look === 'stroller' || S.look === 'cart' || S.look === 'handtruck' || S.look === 'kick' || S.look === 'rail' || S.look === 'barre' || S.look === 'conveyor') { const gx = (S.look === 'rail' || S.look === 'barre' || S.look === 'conveyor' ? 0.21 : S.look === 'kick' ? S.w / 2000 - 0.06 : Math.min(0.2, (S.w / 1000) * 0.32)) * k; S.plan = { kind: 'bar2', hp, side: (s) => { const Fs = handFrame(new V3(0, -1, 0), new V3(-s * 0.05, -0.25, 1)); return { F: Fs, W: bar.clone().add(new V3(s * gx, 0, 0)).sub(inHand(Fs, c)) }; } }; } // a hand each side, shoulder-width apart
    if (S.look === 'swheel' && holder.userData.swGrip) { // a racing wheel: a hand round the rim at nine and at three, palms in toward the hub, the fingers wrapped round the rim
      product.updateMatrixWorld(true); const sg = holder.userData.swGrip, toHL = (v) => human.worldToLocal(holder.localToWorld(v.clone())), o0 = toHL(new V3()), tanH = toHL(sg.tan).sub(o0).normalize();
      const gp = [toHL(sg.c.clone().add(new V3(sg.R, 0, 0))), toHL(sg.c.clone().add(new V3(-sg.R, 0, 0)))], hub = toHL(sg.c);
      const Fr = (s) => { const g = gp.find((p) => Math.sign(p.x - hub.x) === s) || gp[0], inw = hub.clone().sub(g).setY(0).normalize(); return handFrame(inw.clone(), new V3(0, 0.1, 1).addScaledVector(inw, 0.1).normalize()); };
      const F0 = Fr(-1), Z0 = new V3().crossVectors(F0.x, F0.y).normalize(), to0 = (v) => new V3(v.dot(F0.x), v.dot(F0.y), v.dot(Z0));
      const ax = to0(tanH).normalize(), rr = 0.019 * k, c2 = new V3(HD.palmT / 2 + rr + 0.0015, 0.55 * HD.palmLen, 0);
      const sdf2 = (x, y, z) => { const q = new V3(x, y, z).sub(c2); q.addScaledVector(ax, -q.dot(ax)); return q.length() - rr; };
      const f2 = HD.fingers.map((g) => solveClear({ sdf3: sdf2 }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
      const hp2 = { f: f2, ...thumbRest(HD, sdf2, f2, new V3(0.55, 0.45, -0.7), c2.clone().add(new V3(0, -0.01, -0.03))) };
      S.plan = { kind: 'bar2', hp: hp2, side: (s) => { const Fs = Fr(s), g = gp.find((p) => Math.sign(p.x - hub.x) === s) || gp[0]; return { F: Fs, W: g.clone().sub(inHand(Fs, c2)) }; } };
    }
    if (S.look === 'rollator' || S.look === 'crutch') { // its grips run fore and aft: each hand round one, palm down and in, the fingers curled round under it
      const gx = (S.look === 'crutch' ? (S.style === 'under' ? crutchUX(S.w / 1000, S.h / 1000, crutchGripY(S.h / 1000)) : S.w / 2000 - 0.025) : S.w / 2000 - 0.035) * k, trek = S.look === 'crutch' && (S.style === 'trek' || S.style === 'rope'), Fr = (s) => trek ? (S.style === 'rope' ? handFrame(new V3(-s, 0.05, -0.05), new V3(s * 0.05, -0.6, -0.8)) /* (the person's frame: forward is -z) */ /* a skipping rope: the handle lying forward, palm in toward the body, fingers wrapped round under it, the thumb along its top, knuckles up and out */ : handFrame(new V3(-s, 0, 0.1), new V3(s * 0.15, -0.25, 1))) : S.look === 'crutch' ? handFrame(new V3(s * 0.25, -1, 0), new V3(s, -0.25, -0.02)) : handFrame(new V3(-s * 0.3, -1, 0), new V3(s, -0.3, 0.06)) /* the palm on top of the fore-aft grip, the fingers wrapping down its outer side and under, the fist's bore along it */, F0 = Fr(-1), Z0 = new V3().crossVectors(F0.x, F0.y).normalize(), to0 = (v) => new V3(v.dot(F0.x), v.dot(F0.y), v.dot(Z0));
      const ax = to0(S.look === 'crutch' && S.style === 'rope' ? ROPE_AX(1).multiply(new V3(-1, 1, -1)) /* the handle's axis in the person's frame (turned half round from the product's), for the hand on side -1 */ : trek ? UP.clone() : new V3(0, 0, 1)).normalize(), rr = (trek ? 0.017 : 0.016) * k, c2 = new V3(HD.palmT / 2 + rr + 0.0015, 0.55 * HD.palmLen, 0);
      const sdf2 = (x, y, z) => { const q = new V3(x, y, z).sub(c2); q.addScaledVector(ax, -q.dot(ax)); return q.length() - rr; };
      const f2 = HD.fingers.map((g) => solveClear({ sdf3: sdf2 }, new V3(0, g.y, g.z), UP, FAX, g.L, g.r, [95, 105, 85]));
      const hp2 = { f: f2, ...thumbRest(HD, sdf2, f2, new V3(0.55, 0.45, -0.7), c2.clone().add(new V3(0, -0.01, -0.03))) };
      S.plan = { kind: 'bar2', hp: hp2, side: (s) => { const Fs = Fr(s); return { F: Fs, W: bar.clone().add(new V3(s * gx, 0, 0)).sub(inHand(Fs, c2)) }; } };
    }
    S.pressLocal = bar;
  } else if (isFurniture()) {
    S.plan = { kind: 'flat', hp: flatPose() };
    S.pressLocal = human.worldToLocal(furnPoint(true));
  } else if (cupInHand()) { // a cup under the outlet in one hand, the other presses the button on top
    S.plan = objectGrip(HD, { W: 0.076, D: 0.076, H: 0.1 }, true, 0);
    S.cupLocal = human.worldToLocal(new V3(0, Math.max(c.y - 0.084, SURF[S.place] + 0.052), 0.058)); // under the outlet (35 mm out), far enough off the front that the fingers round the cup's back miss it
    const hp = pointPose(), pts = fingerPts(HD, hp)[0], dir = new V3().subVectors(pts[3], pts[2]).normalize();
    S.plan.press2 = { hp, tip: pts[3].clone().addScaledVector(dir, HD.fingers[0].r[2] * 0.8), at: human.worldToLocal(frontButton() ? product.localToWorld(buttonPoint().add(new V3(0, 0, 0.006))) : product.localToWorld(buttonPoint()).add(new V3(0, 0.004, 0))) }; // on its face: just off the front, or just over the top
  } else if (binLike() && S.source === 'box' && dv('op') === 'sensor' && !S.style) { // the open hand held over the sensor, not touching it
    S.plan = { kind: 'press', hp: flatPose(), tip: new V3(HD.palmT / 2, HD.palmLen * 0.55, 0) };
    S.pressLocal = human.worldToLocal(c.clone().add(new V3(0, 0.1, 0)));
  } else if (binLike() && S.source === 'box' && dv('op') === 'pedal' && holder.userData.pedal) { // the foot on the pedal, the hands down
    product.updateMatrixWorld(true); human.updateMatrixWorld(true);
    if (S.A && S.A.seated) { S.plan = { kind: 'look', hp: restPose() }; S.pressLocal = human.worldToLocal(c.clone()); } // no foot to press it with: just looked at
    else { const hg = holder.userData.door ? holder.userData.door.hinge : new V3(0, 0.5, -0.3), hp = flatPose(); hp.f = [0, 1, 2, 3].map((i) => [deg(34 + 3 * i), deg(46), deg(30)]); hp.t = [deg(18), deg(22)]; // a crumpled paper ball cupped in the hand, held over the opening
      S.plan = { kind: 'press', hp, tip: new V3(HD.palmT / 2, HD.palmLen * 0.7, 0), ball: true };
      S.pressLocal = human.worldToLocal(holder.localToWorld(new V3(hg.x, hg.y + 0.16, hg.z * 0.42))); { const q = S.pressLocal; q.y = Math.max(q.y, S.A.shoulderY - 0.3 * S.A.H); const dy = q.y - S.A.shJY, L = (S.A.upperArm + S.A.forearm + S.A.hand * 0.5) * 0.93, d = Math.hypot(dy, q.z); if (d > L) { q.y = S.A.shJY + dy * L / d; q.z *= L / d; } } FOOT.on = true; FOOT.at = human.worldToLocal(holder.localToWorld(holder.userData.pedal.at.clone())); }
  } else if (S.source === 'box' && holder.userData.drop) { // a mouth in a face: the rubbish, a paper ball cupped in the hand, held to it and pushed in
    const hp = flatPose(); hp.f = [0, 1, 2, 3].map((i) => [deg(34 + 3 * i), deg(46), deg(30)]); hp.t = [deg(18), deg(22)];
    S.plan = { kind: 'press', hp, tip: new V3(HD.palmT / 2, HD.palmLen * 0.7, 0), ball: true };
    product.updateMatrixWorld(true); human.updateMatrixWorld(true); S.pressLocal = human.worldToLocal(holder.localToWorld(holder.userData.drop.clone().add(new V3(0, 0.01, 0.06))));
  } else if (S.source === 'box' && (S.look === 'pentab' || S.look === 'notebook')) { // a drawing tablet (or a notebook): a pen held in a tripod grip, its nib on the drawing surface
    const hp = pointPose(); hp.f = [[deg(34), deg(36), deg(18)], [deg(48), deg(58), deg(34)], [deg(74), deg(86), deg(55)], [deg(80), deg(90), deg(58)]]; hp.t = [deg(18), deg(22)]; // the forefinger and thumb pinching, the middle finger under the pen, the last two curled in
    const pts = fingerPts(HD, hp)[0], dI = new V3().subVectors(pts[3], pts[2]).normalize(), d = dI.clone().add(new V3(0.55, 0, 0)).normalize(), nib = pts[3].clone().addScaledVector(d, 0.03).add(new V3(0.006, 0, 0));
    S.plan = { kind: 'stylus', hp, tip: nib, stylus: { nib, d } };
    S.pressLocal = human.worldToLocal(c.add(new V3(0, 0.002, 0)));
  } else if (lookCtrl()) { // only looked at: both hands stay down, the head lifts to the display
    S.plan = { kind: 'look', hp: restPose() };
    S.pressLocal = human.worldToLocal(c.clone());
  } else {
    const hp = pointPose(), pts = fingerPts(HD, hp)[0];
    const dir = new V3().subVectors(pts[3], pts[2]).normalize();
    S.plan = { kind: 'press', hp, tip: pts[3].clone().addScaledVector(dir, HD.fingers[0].r[2] * 0.8) };
    S.pressLocal = human.worldToLocal(c.add(S.face === 'top' ? new V3(0, 0.004, 0) : new V3(0, 0, 0.004)));
  }
}
const frontButton = () => S.look === 'purifier' && S.source === 'box' && S.shape === 'box'; // a water purifier's button sits on its front, just above the faucet
const buttonPoint = () => (frontButton() ? new V3(0, ctrlM() + 0.048, 0.0025) : new V3(0, dims().H + 0.0015, -Math.min(0.03, dims().D * 0.3))); // the dispense button (product frame)
/* where each hand goes for the current plan (body frame), or null to leave it resting */
/* sunk in a beanbag: how far back (°, as a negative lean) the body lies until its back meets the bag's raised rear, from the bag's own surface */
function beanLean() {
  const A = S.A, k = S.scale, P = dims(), W = P.W / k, D = P.D / k, H = P.H / k, top = Math.max(H + 0.55, 0.72), lip = H + 0.12, hEq = Math.min(0.2, 0.45 * lip);
  const surf = (zw) => { const zn = (zw + D / 2) / (D / 2); if (zn <= -1 || zn >= 1) return 0; const back = smooth01((0.15 - zn) / 1.1), ht = lip + (top - lip) * back * back - (lip - H) * Math.exp(-(((zn - 0.15) / 0.42) ** 2)); return hEq + (ht - hEq) * Math.sqrt(Math.sqrt(1 - zn * zn)); };
  const py = (A.seatTop + 0.055 * A.H) / k, hz = A.hipZ / k, db = 0.06 * A.H / k;
  for (let a = 0; a <= 50; a += 2) { const r = deg(a); for (let t = 0.12 * A.H / k; t <= A.torso / k; t += 0.02) { const zb = hz - t * Math.sin(r) - db * Math.cos(r), yb = py + t * Math.cos(r) - db * Math.sin(r); if (surf(zb) >= yb) return -a; } }
  return -50;
}
/* sunk in a beanbag: the top of its surface beside the hips (body frame), for the hands to lie on */
function loungeTop(x, z) {
  if (!product.children.length) return null;
  const rc = new THREE.Raycaster(human.localToWorld(new V3(x, 2.5, z)), new V3(0, -1, 0).transformDirection(human.matrixWorld)), h = rc.intersectObject(product, true).find((q) => q.object.visible);
  return h ? human.worldToLocal(h.point.clone()).y : null;
}
/* how far an open hand reaches out on its palm side (hand frame x): the fingertips, the thumb and the pad at its root; a hand laid on a surface sits that high */
const handDepth = (HD, hp) => Math.max(0.68 * HD.palmT, ...fingerPts(HD, hp).flatMap((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r; return d.map((q, j) => q.x + r[Math.min(j, r.length - 1)] * (j === d.length - 1 ? 0.9 : 1)); }));
/* the thumb laid against a held thing: aimed at a spot on it, then swung back out until it touches without going in (the closed fingers count too).
   sdf: distance to the thing in hand space; f: the fingers' joint angles; away: a direction clear of everything */
/* a book lying shut on a table, opened by the right hand: the fingertips against its front half's outer edge (the fore-edge), the palm
   toward it, the fingers pointing down past it; worked out in the book's own frame, so the hand goes over with that half */
function bookTurn(HD) {
  const bf = holder.userData.bookFold, hp = flatPose(), tip = fingerPts(HD, hp)[1][3].clone(), r = HD.fingers[1].r[2];
  product.updateMatrixWorld(true); const nearLow = human.worldToLocal(holder.localToWorld(new V3())).z < human.worldToLocal(holder.localToWorld(new V3(0, bf.H, 0))).z; // which end of it is toward the person
  const E = new V3(bf.W / 2 + (r + 0.003) / S.scale, (nearLow ? 0.2 : 0.8) * bf.H, -bf.D / 2 + 0.003 / S.scale); // near the end toward the person, so the forearm is not over the half that swings up   return { kind: 'bookTurn', hp, E, X: new V3(-1, 0, 0), Y: new V3(0, 0, -1), tip: tip.add(new V3(0, 0, 0)) };
}
/* a book opening in the hands (t: 0 to 1 over Play). The right hand keeps the back half; its thumb comes off the cover to the side of
   the book first, the front half swings over to the left, and the thumb settles on the open page. A left hand holding the spine edge
   (a big book) lets go first; then either hand takes the outer edge of the opened left half, so it ends held open in both */
function bookHands(plan, P, s, sh, A, t) {
  const right = s < 0, ff = faceFrame(P), D3 = dims(), W = D3.W, D = D3.D, H = D3.H;
  if (!plan.book) {
    const HD = S.A.hd, h = edgeHand(ff, -1, plan.g), Hm = new THREE.Matrix4().makeBasis(h.F.x, h.F.y, h.F.z).setPosition(h.W), Fm = new THREE.Matrix4().makeBasis(ff.Xp, ff.Yp, ff.n).setPosition(ff.origin);
    const toFace = Fm.clone().invert().multiply(Hm), toHand = toFace.clone().invert(), yh = new V3().applyMatrix4(toFace).y;
    const box = (x0, x1, y0, y1, z0, z1) => (x, y, z) => { const q = new V3(x, y, z).applyMatrix4(toFace), dx = Math.max(x0 - q.x, q.x - x1), dy = Math.max(y0 - q.y, q.y - y1), dz = Math.max(z0 - q.z, q.z - z1); return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0); };
    const hd = (v) => v.clone().applyMatrix4(toHand), hv = (v) => hd(v).sub(hd(new V3())).normalize(), f = plan.hp.f;
    const B = thumbRest(HD, box(-1.5 * W - 0.01, W / 2 + 0.003, -0.01, H + 0.01, -D - 0.003, W + 0.02), f, hv(new V3(1, 0.4, 0)), hd(new V3(W / 2 + 0.016, yh + 0.03, -D / 2))); // off to the side, clear of the half as it swings
    const C = thumbRest(HD, box(-W / 2, W / 2, 0, H, -D, -D / 2), f, hv(new V3(0, 0, 1)), hd(new V3(W / 2 - 0.022, yh + 0.025, -D / 2 + 0.004))); // down on the open page
    const L = thumbRest(HD, box(-W / 2, W / 2 + 0.003, -0.01, H + 0.01, -D - 0.003, 0.012), f, hv(new V3(0.6, 0.3, 0.6)), hd(new V3(W / 2 + 0.006, yh + 0.03, 0.02))); // lifted off the cover first, toward the edge
    plan.book = { L: { ...plan.hp, ...L }, B: { ...plan.hp, ...B }, C: { ...plan.hp, ...C } };
  }
  const k0 = smooth01(t / 0.06), k1 = smooth01((t - 0.06) / 0.08), k2 = smooth01((t - 0.8) / 0.2), hpR = k2 > 0 ? blendPose(plan.book.B, plan.book.C, k2) : k1 > 0 ? blendPose(plan.book.L, plan.book.B, k1) : blendPose(plan.hp, plan.book.L, k0);
  if (right) { const h = edgeHand(ff, -1, plan.g); return { F: h.F, W: h.W, pole: new V3(-0.6, -1, -0.3), hp: hpR }; }
  const restPole = new V3(s * 0.25, -0.3, -1), toRest = (F0, W0, hp0, u) => { if (u >= 1) return null; if (u <= 0) return { F: F0, W: W0, pole: new V3(s * 0.6, -1, -0.3), hp: hp0 }; let rw, Fr; if (A.seated) { const r = seatedRest(A, P, s); rw = r.W; Fr = r.F; } else { rw = restWrist(A, P, s); const rc = armIK(sh, rw, A, restPole); Fr = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)); } const q = F0.q.clone().slerp(Fr.q, u * u), ax = (v) => v.applyQuaternion(q); return { F: { q, x: ax(new V3(1, 0, 0)), y: ax(new V3(0, 1, 0)), z: ax(new V3(0, 0, 1)) }, W: W0.clone().lerp(rw, u), pole: new V3(s * 0.6, -1, -0.3).lerp(restPole, u), hp: blendPose(hp0, S.handRest, u * u * u) }; }; // seated, the rest is on the thigh; the fingers stay open till the hand is well away
  if (t < 0.5) { if (plan.kind !== 'sheet') return null; const h = edgeHand(ff, s, plan.g), out = h.W.clone().sub(ff.origin.clone().addScaledVector(ff.Yp, H / 2)); out.addScaledVector(ff.n, -out.dot(ff.n)).normalize(); return toRest(h.F, h.W.clone().addScaledVector(out, 0.16 * smooth01(t / 0.05)), plan.hp, smooth01((t - 0.05) / 0.1)); } // a big book's left hand slid off its spine edge, then down
  const h = edgeHand(ff, s, plan.g), ui = smooth01((t - 0.74) / 0.12); if (h.W.clone().addScaledVector(ff.Xp, -W).distanceTo(sh) > 0.97 * (A.upperArm + A.forearm)) return null; /* too far for a short arm (a child's): that hand stays down, the book read held in one */ const out = h.W.clone().sub(ff.origin.clone().addScaledVector(ff.Yp, H / 2)); out.addScaledVector(ff.n, -out.dot(ff.n)).normalize(); return toRest(h.F, h.W.clone().addScaledVector(ff.Xp, -W - (plan.kind === 'sheet' ? 0.03 : 0)).addScaledVector(out, 0.16 * (1 - smooth01((t - 0.86) / 0.07))), blendPose(plan.book.B, plan.book.C, smooth01((t - 0.93) / 0.07)), 1 - ui); // to the opened half's outer edge, the thumb kept off it till the hand is there
}
/* a plain mouse in the hand, as one holds one: the palm over its hump, the hand's heel at its back, the index and middle fingers along the
   buttons and over the front, the ring and little fingers down its right side, the thumb against its left. Its surface (from its own
   mesh) and the desk under it are what the fingers close on */
function mouseGrip(HD) {
  product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const geo = holder.userData.mouseBody, pa = geo.attributes.position, na = geo.attributes.normal, toH = new THREE.Matrix4().copy(human.matrixWorld).invert().multiply(holder.matrixWorld), nm = new THREE.Matrix3().getNormalMatrix(toH);
  const vs = [], ns = []; for (let i = 0; i < pa.count; i++) { vs.push(new V3(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(toH)); ns.push(new V3(na.getX(i), na.getY(i), na.getZ(i)).applyMatrix3(nm).normalize()); }
  const bb = new THREE.Box3().setFromPoints(vs), deskY = bb.min.y, hump = human.worldToLocal(holder.localToWorld(holder.userData.hump.clone()));
  const wh = holder.userData.wheel ? human.worldToLocal(holder.localToWorld(holder.userData.wheel.clone())) : null, wx = human.worldToLocal(holder.localToWorld((holder.userData.wheelAxis || new V3(1, 0, 0)).clone())).sub(human.worldToLocal(holder.localToWorld(new V3()))).normalize(), wr0 = holder.userData.wheelAxis ? 0.0095 : 0.011;
  const sbs = holder.userData.sideBtns || [], toL = toH.clone().invert();
  const cs = 0.008, key = (x, y, z) => Math.floor(x / cs) + ',' + Math.floor(y / cs) + ',' + Math.floor(z / cs), grid = new Map();
  vs.forEach((v, i) => { const k = key(v.x, v.y, v.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); });
  const sdfW = (q) => { const o = bb.distanceToPoint(q); let d = q.y - deskY; if (o > 0.012) return Math.min(d, o); let b = 1e9, k = -1; const cx = Math.floor(q.x / cs), cy = Math.floor(q.y / cs), cz = Math.floor(q.z / cs); // the nearest point of its shell (looked for in the cells round it), inside when behind that point's normal
    for (let r = 1; r <= 3 && k < 0; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let l = -r; l <= r; l++) { const c = grid.get((cx + i) + ',' + (cy + j) + ',' + (cz + l)); if (c) for (const n of c) { const e = vs[n].distanceToSquared(q); if (e < b) { b = e; k = n; } } }
    if (wh) { const u = q.clone().sub(wh), ax = u.dot(wx), rr = Math.sqrt(Math.max(0, u.lengthSq() - ax * ax)) - wr0, aa = Math.abs(ax) - 0.0035; d = Math.min(d, Math.hypot(Math.max(rr, 0), Math.max(aa, 0)) + Math.min(Math.max(rr, aa), 0)); } // the wheel, standing out of the shell
    for (const [c, h] of sbs) { const u = q.clone().applyMatrix4(toL).sub(c), dx = Math.abs(u.x) - h.x, dy = Math.abs(u.y) - h.y, dz = Math.abs(u.z) - h.z; d = Math.min(d, Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0)); } // the thumb buttons
    if (k < 0) return Math.min(d, Math.max(o, 3 * cs)); const sg = ns[k].dot(q.clone().sub(vs[k])) < 0 && q.y > deskY ? -1 : 1; return Math.min(d, sg * Math.sqrt(b)); };
  const fwd = human.worldToLocal(holder.localToWorld(new V3(0, 0, -1))).sub(human.worldToLocal(holder.localToWorld(new V3()))).setY(0).normalize();
  const ctr = bb.getCenter(new V3()), len = bb.getSize(new V3()).dot(new V3(Math.abs(fwd.x), 0, Math.abs(fwd.z)));
  const zs = HD.fingers.map((g) => g.z), z0 = Math.min(...zs) - 0.004, z1 = Math.max(...zs) + 0.004, palm = [];
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) palm.push(new V3(0.5 * HD.palmT, HD.palmLen * (0.05 + 0.95 * i / 6), z0 + (z1 - z0) * j / 4));
  for (const [y, z] of [[0.2, -0.3], [0.3, -0.3], [0.4, -0.3], [0.3, -0.2], [0.3, -0.4]]) palm.push(new V3(0.66 * HD.palmT, y * HD.palmLen, z * HD.palmW)); // the pad at the thumb's root stands proud of the palm
  let F, W, at, best = null;
  const vg = holder.userData.vgrip, toHd = (v) => human.worldToLocal(holder.localToWorld(v.clone())).sub(human.worldToLocal(holder.localToWorld(new V3()))).normalize();
  if (vg) { /* a vertical mouse, the hand fitted round it from behind: the wrist on the desk straight behind its ridge (the forearm, wrist and
     ridge in one line seen from above), the hand rolled partway to the right, so the ridge sits in the web between the thumb and the index
     finger, the palm round its grip face and the thumb down its left */
    const wy = deskY + jointSizes(limbProfiles(S.A, PERSONAS[S.persona])).wr + 0.002, lf = toHd(vg.left), roll = deg(50), fw = fwd, hp0 = human.worldToLocal(holder.localToWorld(holder.userData.hump.clone()));
    const lat = new V3().crossVectors(UP, fw).normalize(), base = hp0.clone().addScaledVector(fw, -fw.dot(hp0.clone().sub(ctr)) - 0.5 * len - 0.12); base.y = wy;
    const frame = (p, ps) => { const fy = fw.clone().multiplyScalar(Math.cos(ps)).addScaledVector(lat, -Math.sign(lat.dot(lf)) * Math.sin(ps)), yd = fy.multiplyScalar(Math.cos(p)).addScaledVector(UP, Math.sin(p)), dn = new V3(0, -1, 0).addScaledVector(yd, yd.y).normalize(), l = lf.clone().addScaledVector(yd, -lf.dot(yd)).normalize(); return handFrame(dn.multiplyScalar(Math.cos(roll)).addScaledVector(l, Math.sin(roll)).normalize(), yd); };
    const gap = (F1, W1) => { const a = (x, y, z) => sdfW(W1.clone().add(inHand(F1, new V3(x, y, z)))); let m = HD.fingers.reduce((m, g) => Math.min(m, a(0, g.y + 0.35 * g.L[0], g.z) - g.r[0] + 0.0015), 1e9), sc = 0; for (const q of palm) { const w = W1.clone().add(inHand(F1, q)); if (w.y < deskY + 0.006) continue; const e = a(q.x, q.y, q.z); m = Math.min(m, e); sc += Math.min(e, 0.03); } return { m, sc }; };
    let r = null;
    for (let ps = 0; ps <= deg(30.1); ps += deg(5)) for (let p = -0.1; p <= 0.61; p += 0.05) { const F1 = frame(p, ps); let a = 0; // turned a little out at the wrist, slid in from behind as far as it goes onto it
      for (; a < 0.25; a += 0.004) if (gap(F1, base.clone().addScaledVector(fw, a + 0.004)).m < 0.0015) break;
      const W1 = base.clone().addScaledVector(fw, a), g = gap(F1, W1), sc = -a + 0.15 * g.sc + 0.02 * ps; if (!r || sc < r.sc) r = { sc, F: F1, W: W1, at: (W) => (x, y, z) => sdfW(W.clone().add(inHand(F1, new V3(x, y, z)))) }; }
    F = r.F; W = r.W; at = r.at;
  } else for (let tl = -0.25; tl <= 0.401; tl += 0.05) { // the palm tilted as it best lies along the shell: settled down onto it, then the tilt with it closest all over
    const F1 = handFrame(new V3(0, -1, 0), fwd.clone().addScaledVector(UP, tl)), at1 = (W) => (x, y, z) => sdfW(W.clone().add(inHand(F1, new V3(x, y, z))));
    const W1 = ctr.clone().addScaledVector(fwd, -0.06 * len).addScaledVector(F1.y, -HD.palmLen).addScaledVector(F1.z, -(HD.fingers[0].z + HD.fingers[1].z) / 2).add(new V3(0, 0.08, 0)); // the knuckles a little ahead of its middle, the wheel between the index and middle fingers
    for (let k = 0; k < 40; k++) { const m = palm.reduce((m, q) => Math.min(m, at1(W1)(q.x, q.y, q.z)), 1e9); if (Math.abs(m - 0.0015) < 0.0004) break; W1.y -= m - 0.0015; }
    const sc = palm.slice(0, 35).reduce((a, q) => a + (0.15 + (q.y / HD.palmLen) ** 2) * Math.min(0.03, at1(W1)(q.x, q.y, q.z)), 0); // the knuckles most of all down on it
    if (!best || sc < best) { best = sc; F = F1; W = W1; at = at1; }
  }
  const sdf = at(W), drape = (g, lim) => { // the finger laid along the shell: the knuckle and the two finger joints curling together (the far ones a little more), as it best lies on it without going in
    const segGap = (ang) => { const p = digitPts(new V3(0, g.y, g.z), UP, FAX, g.L, ang); let lo = 1e9, sum = 0; for (let j = 0; j < 3; j++) for (let k = 1; k <= 4; k++) { const q = p[j].clone().lerp(p[j + 1], k / 4), e = sdf(q.x, q.y, q.z) - g.r[j]; lo = Math.min(lo, e); sum += Math.min(e, 0.02); } return { lo, sum }; };
    let best = null;
    for (let a0 = 0; a0 <= lim[0]; a0 += 3) for (let c = 0; c <= lim[1]; c += 4) { const ang = [deg(a0), deg(1.1 * c), deg(Math.min(0.8 * c, lim[2]))], e = segGap(ang); if (e.lo < 0.001) continue; const sc = e.sum + 0.0003 * Math.abs(a0 - c) / 5; if (!best || sc < best.sum) best = { sum: sc, ang }; } // evenly curled, as a relaxed finger is
    return best ? best.ang : [0, 0, 0].map(() => deg(4)); };
  /* the index laid along its button as it lies; the middle, ring and little fingers each curled a little more than the one before, down
     round the right side (as far as the shell lets them) */
  const ix = drape(HD.fingers[0], [45, 70, 55]), f = [ix];
  for (let i = 1; i < 4; i++) { const g = HD.fingers[i]; let ang = null;
    for (let k = 1; k >= 0 && !ang; k -= 0.125) { const a = [ix[0] + deg(5 * i * k), ix[1] + deg(9 * i * k), ix[2] + deg(7 * i * k)], p = digitPts(new V3(0, g.y, g.z), UP, FAX, g.L, a); let lo = 1e9; for (let j = 0; j < 3; j++) for (let m = 1; m <= 4; m++) { const q = p[j].clone().lerp(p[j + 1], m / 4); lo = Math.min(lo, sdf(q.x, q.y, q.z) - g.r[j]); } if (lo >= 0.001) ang = a; }
    f.push(ang || drape(g, [70, 85, 65])); }
  /* the thumb against the side buttons on the left: where they are, in the hand's frame */
  const sb = human.worldToLocal(holder.localToWorld(vg ? vg.thumb.clone() : new V3(-holder.userData.mouseSize.W * 0.47 - 0.006 - HD.thumb.r[1], holder.userData.mouseSize.H * 0.5, -holder.userData.mouseSize.D * 0.47))).sub(W), spot = new V3(sb.dot(F.x), sb.dot(F.y), sb.dot(F.z));
  const hp = { f, ...thumbRest(HD, sdf, f, new V3(0.45, 0.25, -0.85), spot) };
  return { kind: 'mouse', F, W, hp, vert: !!vg };
}
function thumbRest(HD, sdf, f, away, spot, pole = new V3(0.3, -0.2, -1)) {
  const T = HD.thumb, caps = [];
  HD.fingers.forEach((g, i) => { const q = digitPts(new V3(0, g.y, g.z), UP, FAX, g.L, f[i]); for (let j = 0; j + 1 < q.length; j++) caps.push([q[j], q[j + 1], g.r[j]]); });
  const hit = (h) => { const p = digitPts(T.base, h.tm, new V3().crossVectors(h.tm, h.tq).normalize(), T.L, h.t); for (let j = 0; j < 2; j++) for (let k = j ? 1 : 3; k <= 8; k++) { const v = p[j].clone().lerp(p[j + 1], k / 8); if (sdf(v.x, v.y, v.z) < T.r[j] || caps.some(([a, b, r]) => segDist(v, a, b) < (T.r[j] + r) * 0.95)) return true; } return false; };
  const into = spot.clone().sub(T.base).normalize(), aw = away.clone().normalize(), full = T.L[0] + T.L[1], reach = 0.95 * full, toSpot = clamp(spot.distanceTo(T.base), 0.62 * full, 0.97 * full);
  for (let q = 1; q >= -1.5; q -= 0.04) { const d = aw.clone().lerp(into, q); if (d.lengthSq() < 1e-6) continue; const c = thumbIK(HD, T.base.clone().addScaledVector(d.normalize(), q > 0.5 ? toSpot : reach), pole.clone().normalize()); if (!hit(c)) return { tm: c.tm, tq: c.tq, t: c.t }; } // the tip right at the spot while aiming near it
  // nothing on that swing is free (a long bar right across the thumb's way): look all round for the clear spot nearest the wanted one, resting on the thing
  let best = null;
  for (let el = -75; el <= 75; el += 15) for (let az = 0; az < 360; az += 15) {
    const d = new V3(Math.cos(deg(el)) * Math.cos(deg(az)), Math.cos(deg(el)) * Math.sin(deg(az)), Math.sin(deg(el)));
    if (d.x < -0.35) continue; // not back through the palm
    for (const rr of [reach, 0.85 * reach]) {
      const tip = T.base.clone().addScaledVector(d, rr), c = thumbIK(HD, tip, pole.clone().normalize());
      if (hit(c)) continue;
      const sc = Math.abs(sdf(tip.x, tip.y, tip.z) - 0.9 * T.r[1]) + 0.3 * tip.distanceTo(spot);
      if (!best || sc < best.sc) best = { sc, c };
    }
  }
  return best ? { tm: best.c.tm, tq: best.c.tq, t: best.c.t } : { tm: aw, tq: new V3(0, 1, 0), t: [deg(8), deg(12)] };
}
/* a pressing hand pivoted on its fingertip until only that touches: the curled fingers, thumb and palm lifted off the face the button is on */
function pressClear(F0, plan, HD) {
  const tip = S.pressLocal, n = S.face === 'top' ? UP.clone() : new V3(0, 0, 1).transformDirection(product.matrixWorld).transformDirection(human.matrixWorld.clone().invert()).normalize();
  const p0 = tip.clone().addScaledVector(n, -0.004), pts = [];
  fingerPts(HD, plan.hp).forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r; for (let j = 0; j + 1 < d.length; j++) for (let t = 0; t <= 3; t++) { if (i === 0 && j === d.length - 2 && t > 1) continue; pts.push([d[j].clone().lerp(d[j + 1], t / 3), r[Math.min(j, r.length - 1)]]); } }); // everything but the very tip that presses
  for (const y of [0.1, 0.5, 0.95]) for (const z of [-0.45, 0, 0.45]) for (const x of [-0.5, 0.5]) pts.push([new V3(x * HD.palmT, y * HD.palmLen, z * HD.palmW), 0.003]);
  const at = (q) => ({ q, W: tip.clone().sub(plan.tip.clone().applyQuaternion(q)) });
  const gap = (o) => Math.min(...pts.map(([p, r]) => p.clone().applyQuaternion(o.q).add(o.W).sub(p0).dot(n) - r));
  let best = at(F0.q.clone());
  if (gap(best) < 0.002) {
    const ax = new V3(0, 0, 1).applyQuaternion(F0.q);
    let cand = null;
    for (let a = 3; a <= 66 && !cand; a += 3) for (const sg of [1, -1]) { const o = at(new THREE.Quaternion().setFromAxisAngle(ax, deg(a) * sg).multiply(F0.q)); if (gap(o) >= 0.002) { cand = o; break; } }
    if (cand) best = cand;
  }
  const q = best.q, v = (x) => x.applyQuaternion(q);
  return { F: { q, x: v(new V3(1, 0, 0)), y: v(new V3(0, 1, 0)), z: v(new V3(0, 0, 1)) }, W: best.W };
}
/* how far a held door opens in Play: as far as the hand can keep hold of its handle, the arm not over-stretched and the hand kept off the body */
const doorSwing = (wd) => (wd.hold && wd.holdMax ? wd.holdMax : wd.max);
function doorHoldMax() {
  const wd = holder.userData.door, pl = S.plan;
  if (!wd || !wd.hold || !pl || !pl.W) return;
  const A = S.A, P0 = basePose(A, PP(), 0), sh = P0.shR, L = A.upperArm + A.forearm, hg = human.worldToLocal(holder.localToWorld(wd.hinge.clone())), front = Math.max(A.waistD, A.chestD) / 2 + 0.07;
  let best = deg(20);
  const axX = wd.axis === 'x' ? new V3(1, 0, 0).transformDirection(holder.matrixWorld).transformDirection(human.matrixWorld.clone().invert()).normalize() : null;
  const lf = wd.edge && !axX ? [0.25, 0.5, 0.75, 1].map((t) => human.worldToLocal(holder.localToWorld(wd.hinge.clone().lerp(wd.edge, t)))) : [], bw = Math.max(A.hipW || 0.35, A.chestW || 0.35) / 2 + 0.05; // the leaf, for a door the person stands in front of (a safe's): it stops short of the body
  if (lf.length) best = deg(6);
  for (let a = 2; a <= wd.max * 57.3; a += 2) { const Ry = new THREE.Matrix4().makeRotationY(deg(a) * (wd.sign || 1)); if (lf.some((q) => { const v = q.clone().sub(hg).applyMatrix4(Ry).add(hg); return Math.abs(v.x) < bw && v.z < front - 0.02; })) break; const W = pl.W.clone().sub(hg).applyMatrix4(axX ? new THREE.Matrix4().makeRotationAxis(axX, deg(a) * (wd.sign || 1)) : new THREE.Matrix4().makeRotationY(deg(a) * (wd.sign || 1))).add(hg); if (sh.distanceTo(W) > 0.95 * L || W.z < front) break; best = deg(a); }
  wd.holdMax = Math.min(wd.max, best);
}
/* a door's Play from the moment the hand is on its lever: the hand presses the lever down (the latch gives), pushes the leaf a little way and lets go;
   the leaf swings on open by itself, and the lever springs back up once the hand is off it */
const doorLever = () => S.source === 'box' && !!holder.userData.door && !!holder.userData.door.lever;
function doorBeats() {
  const p = S.mode === 'use' ? anim.open : 0, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const release = sm((p - 0.3) / 0.28), sw = clamp((p - 0.24) / 0.76, 0, 1);
  return { press: sm(p / 0.22), swing: 1 - (1 - sw) ** 2.2, release, spring: sm((p - 0.42) / 0.16) }; // swing: quick at first, easing out as it slows
}
/* moves a hand's wrist out along dir until its fingers and palm stand clear of the head: a hand by the face touches, never sinks in */
function clearOfHead(F, W, hp, s, P, A, dir, gap = 0.0015) {
  const HD = A.hd, hh = A.headH, qi = new THREE.Quaternion().setFromUnitVectors(UP, P.neckDir).invert(), m = s > 0 ? -1 : 1, pts = [];
  fingerPts(HD, hp).forEach((d, i) => { const r = i < 4 ? HD.fingers[i].r : HD.thumb.r; for (let j = 0; j + 1 < d.length; j++) for (let t = 0; t <= 4; t++) pts.push([d[j].clone().lerp(d[j + 1], t / 4), r[Math.min(j, r.length - 1)]]); });
  for (const y of [0.15, 0.55, 1]) for (const z of [-0.45, 0, 0.45]) for (const x of [-0.5, 0.5]) pts.push([new V3(x * HD.palmT, y * HD.palmLen, z * HD.palmW), 0.004]);
  const loc = pts.map(([p, r]) => [new V3(p.x, p.y, p.z * m).applyQuaternion(F.q), r]), o = new V3(0, HEAD_EGG.cy, HEAD_EGG.cz);
  const clear = (w) => loc.every(([p, r]) => { const v = p.clone().add(w).sub(P.headCenter).applyQuaternion(qi).multiplyScalar(1 / hh).sub(o), L = v.length(); return L < 1e-6 ? false : L >= eggRay(v.x / L, v.y / L, v.z / L) + (r + gap) / hh; });
  const u = dir.clone().normalize();
  for (let d = 0; d <= 0.06; d += 0.0015) { const w = W.clone().addScaledVector(u, d); if (clear(w)) return w; }
  return W.clone().addScaledVector(u, 0.06);
}
function handGoal(plan, s, P, sh) {
  const A = S.A, right = s < 0;
  switch (plan.kind) {
    case 'sheet': case 'face': {
      const bk = bookInHand() && anim.played && S.mode === 'use' ? anim.open : -1;
      if (bk >= 0) return bookHands(plan, P, s, sh, A, bk); // a book opening in the hands
      if (plan.kind === 'face' && right === !!(plan.g && plan.g.c1)) return null; // one hand: the right; a console in the left, its thumb on the D-pad
      const ff = faceFrame(P), h = edgeHand(ff, s, plan.g);
      if (cardLike()) { const g = cardGoal(P); return { ...g, pole: CARD_POLE.clone() }; } // held up to look at: pinched between the thumb and the index finger
      return { F: h.F, W: h.W, pole: new V3(s * 0.6, -1, -0.3), hp: plan.hp };
    }
    case 'cam': return right ? camGoal(plan, P) : null; // the right hand round the camera; the left at rest
    case 'box': { const t2 = twoHandHold(P), h = t2.hand(s); return { F: h.F, W: h.W, pole: new V3(s * 0.6, -1, -0.3), hp: t2.side ? parcelSidePose(h, s) : S.look === 'swimring' && S.source === 'box' ? carryPose() : S.look === 'ball' && S.source === 'box' ? ballWrapPose(A.hd, dims().W / 2) : plan.hoopBall ? ballWrapPose(A.hd, 0.12) : plan.hp }; }
    case 'tube': { const h = tubeHold(P).hand(s); return { F: h.F, W: h.W, pole: new V3(s * 1, 0, -0.2), hp: h.hp || plan.hp }; }
    case 'hug': { const g = hugHold(P), h = g.hand(s); return { F: h.F, W: h.W, pole: g.long ? new V3(s * 1, -0.2, -0.3) : new V3(s * 1, -0.4, 0.15), hp: plan.hp }; }
    case 'type': case 'wash': case 'flat2': { const F = plan.frame(s); return { F, W: plan.at[right ? 0 : 1].clone().sub(inHand(F, plan.tip)), pole: plan.pole(s), hp: plan.hp }; }
    case 'press': {
      if (!right) return null;
      if (sh.distanceTo(S.pressLocal) > A.reach * 1.02 && S.look === 'locker' && S.source === 'box') { const Y = new V3().subVectors(S.pressLocal, sh).normalize(), F = handFrame(new V3(0, 0, 1), Y); return { F, W: sh.clone().addScaledVector(Y, (A.upperArm + A.forearm) * 0.985), pole: new V3(-0.55, -1, -0.35), hp: plan.hp }; } // a locker handle too high: the arm stretched up toward it, falling short
      if (sh.distanceTo(S.pressLocal) > A.reach * 1.02) return null; // out of reach (a robot vacuum on the floor): the hand hangs like the other
      const n = S.face === 'top' ? UP.clone() : new V3(0, 0, 1).transformDirection(product.matrixWorld).transformDirection(human.matrixWorld.clone().invert()).normalize(), Y0 = new V3().subVectors(S.pressLocal, sh).normalize();
      const into = n.clone().negate(), lim = deg(48), ang = Y0.angleTo(into), Y = ang > lim ? into.clone().lerp(Y0, 1).applyAxisAngle(new V3().crossVectors(Y0, into).normalize(), ang - lim) : Y0; // the finger meets the face at a fair angle, the pad on the button, not its side along the face
      const F0 = handFrame(new V3(0, -1, 0), Y), { F, W } = pressClear(F0, plan, A.hd);
      return { F, W, pole: S.pressLocal.y < S.A.hipY ? new V3(-0.15, 0.1, -1) : new V3(-0.55, -1, -0.35), hp: plan.hp }; // reaching down low: the elbow back, like the other arm hanging
    }
    case 'stylus': { // a pen on a drawing tablet: the palm down and a little inward, the fingers forward, the wrist low so the forearm lies on the desk
      if (!right) return plan.paint ? { F: handFrame(new V3(0, PALX, 0), new V3(-s * 0.35, 0.05, 1)), W: new V3(sh.x - s * 0.02, sh.y - A.upperArm * 1.05, sh.z + A.forearm * 0.75), pole: new V3(s * 0.7, -1, -0.3), hp: restPose() } : null; // the palette on the left palm, the forearm forward and level
      if (!plan.paint) { // a tripod grip on a flat tablet: the forearm low along the desk, the hand rolled out about 45 degrees onto its little-finger edge, the pen laid back toward the shoulder
        const E = sh.clone().add(new V3(-0.02, -A.upperArm * 0.97, 0.1)), Y = S.pressLocal.clone().sub(E); Y.y = 0; Y.normalize(); Y.y = -0.18; Y.normalize(); // the hand straight on from the forearm: no bend to either side at the wrist
        const L = new V3().crossVectors(UP, Y).normalize(), N = L.multiplyScalar(0.85).add(new V3(0, -0.55, 0)).normalize(); // the palm toward the body's middle and down: the outer edge of the hand on the tablet
        const F = handFrame(N, Y), qi = F.q.clone().invert(), up = new V3(-0.3, 0.64, -0.7).normalize(), d = up.clone().negate().applyQuaternion(qi); // the pen about 50 degrees off the surface, its top back toward the shoulder in the web of the thumb
        const fp = fingerPts(A.hd, plan.hp), it = fp[0][fp[0].length - 1], tt = fp[4][fp[4].length - 1], pin = it.clone().add(tt).multiplyScalar(0.5), nib = pin.clone().addScaledVector(d, 0.026); // pinched by the thumb and forefinger 2-3 cm above the nib
        plan.stylus.nib = nib; plan.stylus.d = d; plan.tip = nib;
        return { F, W: S.pressLocal.clone().sub(inHand(F, nib)), pole: new V3(-0.15, -1, -0.25), hp: plan.hp };
      }
      const E = sh.clone().add(new V3(0.02, -A.upperArm * 0.92, 0.06)), Y = S.pressLocal.clone().sub(E); Y.y = Math.min(Y.y, 0) * 0.5; Y.normalize(); // the hand straight on from the forearm (elbow by the side, low): no bend at the wrist
      const N = new V3().crossVectors(UP, Y).normalize().multiplyScalar(-1).multiplyScalar(0.8).add(new V3(0, -0.6, 0)).normalize(); // the palm turned in toward the body, a little down: the hand on its little-finger side
      const F = handFrame(N, Y);
      return { F, W: S.pressLocal.clone().sub(inHand(F, plan.tip)), pole: new V3(-0.25, -1, -0.45), hp: plan.hp };
    }
    case 'dab': { // over the compact while its lid lifts, then down onto the puff
      if (!right) return null;
      const to = S.pressLocal.clone().sub(sh); to.y = 0; to.normalize();
      const F = handFrame(new V3(0, -1, 0), to.clone().multiplyScalar(Math.cos(deg(16))).add(new V3(0, -Math.sin(deg(16)), 0))), k = smooth01(clamp((anim.open - 0.55) / 0.45, 0, 1));
      const at = S.pressLocal.clone().addScaledVector(to, -0.06 * (1 - k)).add(new V3(0, 0.07 * (1 - k), 0));
      return { F, W: at.sub(inHand(F, plan.tip)), pole: new V3(-0.55, -1, -0.35), hp: plan.hp };
    }
    case 'watch': if (S.look === 'cast') { if (!right) return null; const sh0 = P.shR, e = new V3(0.06, -0.8, 0.6).normalize(), E = sh0.clone().addScaledVector(e, A.upperArm); return { F: handFrame(new V3(0, -0.2, -1), new V3(1, 0, 0)), W: E.clone().add(new V3(A.forearm, 0, 0.01)), pole: new V3(-0.3, -0.8, 0.6), hp: plan.hp }; } // an arm in a cast rests bent across the front, the forearm level and square to the body, as in a sling
      return right ? { F: handFrame(new V3(0.15, -1, 0.1), new V3(1, 0.05, 0.45)), W: new V3(P.shR.x + 0.06, P.shR.y - 0.2, P.shR.z + 0.3), pole: new V3(-0.6, -1, 0.1), hp: plan.hp } : null; // the forearm across the front, the back of the wrist up to the eyes
    case 'guard': { const pk = S.mode === 'use' ? BGL_PUNCH : 0, sx = (right ? P.shR : P.shL || P.shR).x, lead = !right; /* the left fist forward, the right by the chin; on Play the right throws a straight punch and comes back */
      const W = new V3(sx * 0.42 + (right ? pk * -sx * 0.4 : 0), P.shR.y + 0.08 + (right ? -pk * 0.06 : 0), P.shR.z + (lead ? 0.26 : 0.13) + (right ? pk * (A.upperArm + A.forearm) * 0.62 : 0));
      return { F: handFrame(new V3(-s * 0.55, -0.1, -0.85), new V3(s * 0.12, 0.72 - (right ? pk * 0.6 : 0), 0.6 + (right ? pk * 0.5 : 0))), W, pole: new V3(s * 0.45, -1, -0.15), hp: plan.hp }; }
    case 'rifle': { if (right) { const F = handFrame(new V3(1, 0, 0), new V3(0.02, -0.32, 1)); return { F, W: S.gripLocal.clone().sub(inHand(F, plan.off)), pole: new V3(-0.7, -1, -0.2), hp: plan.hp }; }
      const F = handFrame(new V3(0, -1, 0.15), new V3(0.15, 0, 1)); return { F, W: S.bagLocal.clone().sub(inHand(F, plan.offB)), pole: new V3(0.7, -1, -0.3), hp: plan.hp }; }
    case 'bang': { const b = S.mode === 'use' ? THB : 0, sx = (right ? P.shR : P.shL || P.shR).x; /* both fists up in front of the face, the sticks in a V; on Play they swing in and the sticks clap together */
      const W = new V3(sx * (0.76 - b * 0.56), P.shR.y + 0.1 - b * 0.03, P.shR.z + 0.2 * A.H / 1.7 + 0.16);
      return { F: handFrame(new V3(TBX * s, 0.22 - b * 0.55, 0), new V3(-s * 0.15, 0.25, 1)), W, pole: new V3(s * 0.6, -1, -0.2), hp: plan.hp }; }
    case 'vrctl': return { F: handFrame(new V3(s * VRX, 0, 0), new V3(s * 0.12, -0.25, 1)), W: new V3((right ? P.shR : P.shL || P.shR).x + s * 0.03, P.shR.y - 0.36, P.shR.z + 0.3), pole: new V3(s * 0.8, -1, -0.2), hp: plan.hp };
    case 'ring': return right ? { F: handFrame(new V3(0.1, 0, -1), new V3(0.3, 1, 0.12)), W: new V3(P.shR.x + 0.05, P.shR.y - 0.12, P.shR.z + 0.3), pole: new V3(-0.6, -1, 0.1), hp: plan.hp } : null;
    case 'grab': if (right && sh.distanceTo(plan.grab.W) > A.reach * 0.97) return null; // out of reach (on the floor): the hand hangs open like the other, not a fist in the air
      return right ? { F: { q: plan.grab.q }, W: plan.grab.W, pole: new V3(-0.3, -1, -0.6), hp: plan.hp } : null; // the elbow back and down by the side
    case 'flat': {
      if (!right) return null;
      const F = handFrame(new V3(0, -1, 0), new V3(0.12, 0, 1));
      return { F, W: S.pressLocal.clone().add(new V3(0, handDepth(A.hd, plan.hp) + 0.0015, 0)).addScaledVector(F.y, -0.5 * A.hd.palmLen), pole: new V3(-0.55, -1, -0.35), hp: plan.hp }; // resting on it: no fingertip, thumb or pad sunk in
    }
    case 'bookTurn': { // the hand at the front half's outer edge takes it up and over, lets go past upright, and drops back to the side
      if (!right) return null;
      const u = smooth01((anim.open - 0.5) / 0.3); if (u >= 1) return null;
      const bf = holder.userData.bookFold, a = -Math.PI * smooth01(Math.min(anim.open, 0.5)), R = new THREE.Matrix4().makeRotationY(a), pv = bf.g.position;
      const toL = (v) => v.clone().sub(pv).applyMatrix4(R).add(pv), M = new THREE.Matrix4().copy(human.matrixWorld).invert().multiply(holder.matrixWorld), pt = (v) => toL(v).applyMatrix4(M), dir = (v) => pt(v.clone().add(plan.E)).sub(pt(plan.E)).normalize();
      const F = handFrame(dir(plan.X), dir(plan.Y)), W = pt(plan.E).sub(inHand(F, plan.tip)), restPole = new V3(s * 0.25, -0.3, -1);
      if (u > 0) { const rw = restWrist(A, P, s), rc = armIK(sh, rw, A, restPole), Fr = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)); { const P1 = W.clone().add(new V3(0, 0.12, 0)), P2 = new V3(rw.x + s * 0.1, P1.y, rw.z + 0.14); W.copy(u < 0.25 ? W.clone().lerp(P1, smooth01(u / 0.25)) : u < 0.6 ? P1.lerp(P2, smooth01((u - 0.25) / 0.35)) : P2.lerp(rw, smooth01((u - 0.6) / 0.4))); } /* up off the upright half, back over to the side at that height, then down: clear of the book all the way */ F.q.slerp(Fr.q, smooth01(u / 0.75)); const ax = (v) => v.applyQuaternion(F.q); return { F: { q: F.q, x: ax(new V3(1, 0, 0)), y: ax(new V3(0, 1, 0)), z: ax(new V3(0, 0, 1)) }, W, pole: new V3(-0.5, -1, -0.4).lerp(restPole, u), hp: blendPose(plan.hp, S.handRest, u) }; }
      return { F, W, pole: new V3(-0.5, -1, -0.4), hp: plan.hp };
    }
    case 'mouse': return right ? { F: plan.F, W: plan.W, pole: plan.vert ? new V3(-1, -0.5, -0.3) : new V3(-0.55, -1, -0.35), hp: plan.hp } : null;
    case 'pull': { if (!right) return null; const dr = holder.userData.drawers, dz = dr ? anim.open * dr.pull * S.scale : 0; return { F: plan.F, W: plan.W.clone().add(new V3(0, 0, -dz)), pole: new V3(-0.5, -1, -0.4), hp: plan.hp }; }
    case 'pot2': { const h = plan.side(s); return { F: h.F, W: h.W, pole: new V3(s * 0.7, -1, -0.2), hp: plan.hp }; }
    case 'bar2': { const h = plan.side(s); return { F: h.F, W: h.W, pole: S.look === 'crutch' && S.style === 'under' ? new V3(s * 1.4, -1, -0.15) : S.look === 'crutch' && S.style === 'rope' ? new V3(s * 0.3, -1, -0.15) /* a skipping rope: the elbows tucked in at the sides, back, the forearms reaching forward */ : new V3(s * 0.5, -1, -0.4), hp: plan.hp }; }
    case 'bar': {
      if (!right) return null;
      const wd = holder.userData.door;
      if (wd && wd.lever) { // a door: the hand presses the lever down (the lever turning only as the hand turns it), swings the leaf open holding it, then lets go and drops back to the side
        const b = doorBeats(), la = wd.push ? 0 : deg(35) * b.press * (1 - b.spring), toH = (v) => v.clone().transformDirection(holder.matrixWorld).transformDirection(human.matrixWorld.clone().invert());
        const R0 = human.worldToLocal(holder.localToWorld(wd.rose.clone())), hg = human.worldToLocal(holder.localToWorld(wd.hinge.clone())), arm = Math.max(0.2, Math.hypot(R0.x - hg.x, R0.z - hg.z));
        const cap = 2 * Math.asin(Math.min(1, 0.12 / (2 * arm))); // the hand goes with the lever about 12 cm, then the leaf swings on alone (a wide leaf turns less for that)
        const qL = new THREE.Quaternion().setFromAxisAngle(toH(new V3(0, 0, 1)).normalize(), la), qD = new THREE.Quaternion().setFromAxisAngle(UP, Math.min(b.swing * wd.max, cap) * (wd.sign || 1));
        const W = plan.W.clone().addScaledVector(toH(new V3(0, 0, -1)).normalize(), wd.push ? 0.014 * b.press * (1 - b.spring) : 0).sub(R0).applyQuaternion(qL).add(R0).sub(hg).applyQuaternion(qD).add(hg), q = qD.clone().multiply(qL).multiply(plan.F.q);
        const u = b.release, restPole = new V3(s * 0.25, -0.3, -1);
        if (u >= 1) return null;
        if (u > 0) { const rw = restWrist(A, P, s), rc = armIK(sh, rw, A, restPole), Fr = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)); W.lerp(rw, u); q.slerp(Fr.q, u); }
        const ax = (v) => v.applyQuaternion(q);
        return { F: { q, x: ax(new V3(1, 0, 0)), y: ax(new V3(0, 1, 0)), z: ax(new V3(0, 0, 1)) }, W, pole: new V3(-0.7, -1, -0.15).lerp(restPole, u), hp: blendPose(plan.hp, S.handRest, u) };
      }
      if (wd && anim.open > 0 && wd.axis === 'x' && wd.hold) { // a lid lifted by its handle (a grill's): the hand goes up and round with it about the hinge, keeping hold
        const toH = (v) => v.clone().transformDirection(holder.matrixWorld).transformDirection(human.matrixWorld.clone().invert()), q0 = new THREE.Quaternion().setFromAxisAngle(toH(new V3(1, 0, 0)).normalize(), anim.open * doorSwing(wd) * (wd.sign || 1)), hg = human.worldToLocal(holder.localToWorld(wd.hinge.clone()));
        const W = plan.W.clone().sub(hg).applyQuaternion(q0).add(hg), q = q0.clone().multiply(plan.F.q), ax = (v) => v.applyQuaternion(q);
        return { F: { q, x: ax(new V3(1, 0, 0)), y: ax(new V3(0, 1, 0)), z: ax(new V3(0, 0, 1)) }, W, pole: plan.pole || new V3(-0.7, -1, -0.15), hp: plan.hp };
      }
      if (wd && anim.open > 0 && wd.axis !== 'x' && !wd.stay) { // the hand goes round with the door it pulls; a held door (fridge, wardrobe) it keeps hold of, open as far as the arm follows; others it lets go of and drops back to the side as the door swings on
        const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, u = wd.hold ? 0 : sm((anim.open - 0.38) / 0.34);
        if (u >= 1) return null;
        const th = (wd.hold ? anim.open * doorSwing(wd) : Math.min(anim.open, 0.38 + 0.2 * u) * wd.max) * (wd.sign || 1), R = new THREE.Matrix4().makeRotationY(th), hg = human.worldToLocal(holder.localToWorld(wd.hinge.clone())), F2 = handFrame(plan.F.x.clone().applyMatrix4(R), plan.F.y.clone().applyMatrix4(R));
        const W = plan.W.clone().sub(hg).applyMatrix4(R).add(hg), restPole = new V3(s * 0.25, -0.3, -1);
        if (u > 0) { const rw = restWrist(A, P, s), rc = armIK(sh, rw, A, restPole), Fr = handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)); W.lerp(rw, u); F2.q.slerp(Fr.q, u); }
        const ax = (v) => v.applyQuaternion(F2.q);
        return { F: { q: F2.q, x: ax(new V3(1, 0, 0)), y: ax(new V3(0, 1, 0)), z: ax(new V3(0, 0, 1)) }, W, pole: new V3(-0.7, -1, -0.15).lerp(restPole, u), hp: blendPose(plan.hp, S.handRest, u) };
      }
      return { F: plan.F, W: plan.W, pole: plan.pole || new V3(-0.7, -1, -0.15), hp: plan.hp };
    }
    case 'shoulderbag': { // the arm hangs down outside the bag: elbow and wrist kept out past its outer face, by the arm's own thickness
      if (!right) return null;
      const { W, pole, rc } = shoulderBagArm(A, P);
      return { F: handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)), W, pole, hp: plan.hp };
    }
    case 'hang': { if (!right) return null; const W = restWrist(A, P, s).add(A.seated ? new V3(s * 0.01, S.look === 'iron' ? dims().W * 0.5 + 0.06 : dims().H + 0.035, S.look === 'iron' ? 0.05 : 0.06) /* seated (a wheelchair): held up over the thigh, its base clear of the lap */ : new V3(s * Math.max(0, dims().D - 0.05) * 0.7, 0, 0)), rc = armIK(sh, W, A, new V3(s * 0.25, -0.3, -1)); return { F: handFrame(new V3(-s, 0, 0), A.seated ? (S.look === 'iron' ? new V3(0, -0.15, 1) : new V3(0, -1, 0.15)) : new V3().subVectors(rc.wr, rc.el)), W, pole: new V3(s * 0.25, -0.3, -1), hp: plan.hp }; } // the right arm hangs, the bag in its hand (seated: the fingers forward, so the hot soleplate faces ahead where the person looks, never down at the thighs, its nose up)
    case 'clutch': { if (right) return null; /* the left hand, the pouch between it and the hip */ const W = restWrist(A, P, s).add(new V3(s * (dims().D + 0.004), 0, 0)), rc = armIK(sh, W, A, new V3(s * 0.25, -0.3, -1)); return { F: handFrame(new V3(-s, 0, 0), new V3().subVectors(rc.wr, rc.el)), W, pole: new V3(s * 0.25, -0.3, -1), hp: plan.hp }; }
    case 'palm': if (S.source === 'box' && S.look === 'cushion') { // a cushion compact: held up open on one palm at chin height, the mirror toward the face; the other hand dabs the puff on the cheek
        if (right) { // held up open on the palm just below the eyes and turned square to the face: its base tipped toward the face, its mirror side facing it
          const D3 = dims(), x0 = plan.x0 || A.hd.palmT / 2 + 0.001, yc = plan.yc || Math.max(0.55 * A.hd.palmLen, Math.min(D3.D / 2 + 0.1 * A.hd.palmLen, A.hd.palmLen));
          const c = new V3(P.shR.x + 0.16, P.eye.y - 0.07, P.eye.z + 0.32), e = P.eye.clone().sub(c).normalize(), eh = new V3(e.x, 0, e.z).normalize(), al = deg(48); // before the middle of the face, just under the eyes
          const b = UP.clone().multiplyScalar(Math.cos(al)).addScaledVector(eh, Math.sin(al)), f = e.clone().addScaledVector(b, -e.dot(b)).normalize(); // b: the base (on the palm); f: where the lid opens, toward the eyes
          const F = handFrame(b, f.clone().negate()); // the palm under it, the fingers along its back away from the face
          return { F, W: c.addScaledVector(F.x, -(x0 + D3.H / 2)).addScaledVector(F.y, -yc), pole: new V3(-0.2, -1, 0.3), hp: plan.hp }; // the elbow down in front: the hand carries straight up from the forearm
        }
        const ck = new V3(0.075, P.eye.y - 0.075, P.eye.z + 0.01), F = handFrame(new V3(-0.75, 0, -0.65).normalize(), new V3(-0.15, 1, 0.1).normalize());
        const W0 = ck.clone().addScaledVector(F.y, -A.hd.palmLen * 1.2).addScaledVector(F.x, -0.025);
        return { F, W: clearOfHead(F, W0, S.handRest, s, P, A, ck.clone().sub(P.headCenter).setY(0)), pole: new V3(0.7, -1, -0.1), hp: S.handRest }; // the fingertips on the cheek, not in it
      }
      return right ? { F: handFrame(UP.clone(), new V3(0.25, 0, 1)), W: new V3(P.shR.x + 0.3 * A.forearm, P.shR.y - A.upperArm + 0.2 * A.forearm, P.shR.z + 0.93 * A.forearm), pole: new V3(-0.4, -1, -0.5), hp: plan.hp } : null;
    case 'utensil': return right ? { F: plan.F, W: holdWrist(A, P).add(new V3(0.03, -0.05, -0.02)), pole: new V3(-0.5, -1, -0.3), hp: plan.hp } : null; // eating: the hand in front of the chest
    case 'handle': return right ? sip(plan, { F: handFrame(new V3(1, 0, 0), new V3(0.25, 0, 1)), W: holdWrist(A, P), pole: new V3(-0.35, -1, -0.6), hp: plan.hp }, P) : null;
    case 'grip': {
      if (!right) { // the other hand presses the dispense button
        const p2 = plan.press2;
        if (!p2) return null;
        const d2 = new V3().subVectors(p2.at, sh); if (frontButton()) { d2.y = 0; d2.normalize().multiplyScalar(0.35).add(new V3(0, 0, -1).transformDirection(product.matrixWorld).transformDirection(human.matrixWorld.clone().invert()).setY(0).normalize()); } // a button on the front: the finger goes nearly straight into the face at it, not across it from the shoulder
        const F = handFrame(new V3(0, -1, 0), d2);
        return { F, W: p2.at.clone().sub(inHand(F, p2.tip.clone().setZ(-p2.tip.z))), pole: new V3(0.55, -1, -0.35), hp: p2.hp }; // the left hand is the right one mirrored across its width
      }
      if (S.look === 'pistol' && S.place === 'hand') { const F = handFrame(new V3(1, 0, 0), new V3(0.02, 0, 1)); return { F, W: new V3(sh.x + 0.04, sh.y + 0.01, sh.z + (A.upperArm + A.forearm) * 0.96), pole: new V3(-0.4, -1, 0), hp: plan.hp }; } // a target pistol: the shooting arm out straight at shoulder height, the muzzle toward the target ahead
      let F = handFrame(new V3(1, 0, 0), new V3(0.25, 0, 1)), W = S.place === 'hand' ? holdWrist(A, P) : null;
      if (W && waving() && anim.wave) { const a = deg(24) * anim.wave, c = Math.cos(a), sn = Math.sin(a), y = F.y.clone().multiplyScalar(c).addScaledVector(F.z, sn), z = F.z.clone().multiplyScalar(c).addScaledVector(F.y, -sn); F = { x: F.x, y, z, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.x, y, z)) }; W = W.clone().add(new V3(0, 0.012 * Math.abs(anim.wave), 0.035 * anim.wave)); } // swung forward and back: the wrist flicks, the forearm goes with it a little
      return S.place === 'hand' ? showHold(plan, dryHold(plan, sip(plan, { F, W, pole: new V3(-0.35, -1, -0.6), hp: plan.hp }, P), P), P) : { F, W: S.cupLocal.clone().sub(inHand(F, plan.off)), pole: new V3(-0.55, -1, -0.35), hp: plan.hp };
    }
  }
  return null;
}
/* drinking: a cup or a tumbler held in the hand goes to the lips when Play runs */
const waving = () => S.source === 'box' && S.look === 'lightstick' && S.place === 'hand'; // a light stick: waved when Play runs
const drying = () => S.source === 'box' && (S.look === 'dryer' || S.look === 'comb' || S.look === 'hmirror') && S.place === 'hand' && !!S.plan && S.plan.kind === 'grip'; // a hair dryer: up to the hair when Play runs
/* drying the hair: the dryer raised beside the head on the right, its nozzle about 12 cm from the hair, aimed at it, swept forward and back and up and down */
function dryGoal(plan, P) { // as one really holds it: the elbow out to the side and below the hand, the forearm rising in toward the head (held like a pistol, the barrel follows the forearm), the wrist straight (tipped toward the thumb or the little finger only as a grip does);
  // the forearm turned (within its range) so the dryer stands upright and its nozzle points at the hair as nearly as it can
  const D3 = dims(), cmb = S.look === 'comb', mir = S.look === 'hmirror', L = cmb || mir ? { ay: headAy(S.look, S.style, D3.W, D3.H) } : dryerLay(D3.W, D3.D, D3.H), A = S.A, hH = A.headH, up = P.neckDir.clone().normalize(), fwd = P.headFwd.clone().setY(0).normalize(), sx = Math.sign(P.shR.x) || -1, side = new V3(sx, 0, 0);
  const C = mir ? P.headCenter.clone().addScaledVector(fwd, 0.12 * hH) : P.headCenter.clone().addScaledVector(up, 0.1 * hH).addScaledVector(side, (cmb ? 0.45 : 0.32) * hH).addScaledVector(fwd, -0.1 * hH); // the hair on that side of the head (a brush on it, a dryer 12 cm off); a mirror: the face
  const key = [S.look, D3.W, D3.D, D3.H, A.H, S.style, P.shR.x.toFixed(3), P.shR.y.toFixed(3), P.shR.z.toFixed(3), P.headCenter.y.toFixed(2), P.headCenter.z.toFixed(2), fwd.x.toFixed(1), fwd.z.toFixed(1), plan.off.x.toFixed(4), plan.off.y.toFixed(4), plan.off.z.toFixed(4), +!!plan.swap, +!!plan.palm].join('|'); if (DRY_CACHE.key === key) return dryWave(DRY_CACHE.v, fwd, up); // the pose is found once; Play only sways it a little
  const rel = handToProduct(plan); let best = null;
  if (mir) { // a hand mirror: upright, its glass square to the eyes about 30 cm off; the elbow goes where the wrist stays straightest (out to the side), never above the hand
    const E = P.headCenter.clone().addScaledVector(fwd, 0.45 * hH).addScaledVector(up, 0.05 * hH);
    for (const d of [0.3, 0.26, 0.22]) { const T = E.clone().addScaledVector(fwd, d).addScaledVector(UP, -0.025), Yp = UP.clone(), Zp = T.clone().sub(E).setY(0).normalize(), Xp = new V3().crossVectors(Yp, Zp); // straight in front of the eyes, on the face's centre line, turned to them
      const h = holdAt(plan, Xp, Yp, Zp, new V3(0, L.ay, -D3.D), T), yh = new V3(0, 1, 0).applyQuaternion(h.q);
      for (const pf of [-0.6, -0.2, 0.2, 0.6]) for (const pd of [0.2, -0.1, -0.4, -0.8, -1.4, -2.5]) { const pole = side.clone().addScaledVector(UP, pd).addScaledVector(fwd, pf), rc = armIK(P.shR, h.W, A, pole), fa = new V3().subVectors(rc.wr, rc.el).normalize();
        const sc = -fa.angleTo(yh) - rc.wr.distanceTo(h.W) * 40 - Math.max(0, rc.el.y - rc.wr.y + 0.12) * 8 - Math.max(0, rc.el.y - P.shR.y + 0.1) * 6;
        if (!best || sc > best.sc) best = { sc, q: h.q, W: h.W, pole }; }
      if (best && best.sc > -1.2) break; }
    DRY_CACHE.key = key; DRY_CACHE.v = best; return dryWave(best, fwd, up);
  }
  if (cmb || mir) { // a brush or a hand mirror: every comfortable arm is tried (the elbow low, the wrist near straight), the best kept that lays the bristles on the hair, or squares the glass to the eyes
    const st = S.style, tail = st === 'tail', rb = st === 'round', rs = 0.43 * hH, ru = 0.56 * hH, rf = 0.52 * hH, HC = P.headCenter, E = HC.clone().addScaledVector(fwd, 0.45 * hH).addScaledVector(up, 0.05 * hH);
    const pp = mir ? new V3(0, L.ay, -D3.D) : tail ? new V3(D3.W / 2, L.ay, -D3.D / 2) : new V3(0, L.ay, rb ? -D3.D / 2 : -D3.D), eT = 1.03 + (rb ? (D3.W / 2 - 0.004) / (0.47 * hH) : 0);
    const Ws = []; if (mir) { for (const a of [-0.2, -0.14, -0.08, -0.02]) for (const b of [-0.04, 0.02, 0.08, 0.14, 0.2]) for (const c of [0.2, 0.27, 0.34]) Ws.push(P.shR.clone().addScaledVector(side, a).addScaledVector(up, b).addScaledVector(fwd, c)); }
    else for (const a of [0.09, 0.14, 0.19]) for (const b of [-0.16, -0.1, -0.04, 0.02]) for (const c of [-0.1, -0.04, 0.02, 0.08]) Ws.push(HC.clone().addScaledVector(side, a).addScaledVector(up, b).addScaledVector(fwd, c));
    const qx = [], qz = []; for (let u = -60; u <= 60; u += 15) qx.push([u, new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), deg(u))]); for (let x = -45; x <= 45; x += 15) qz.push([x, new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), deg(x))]);
    const M = new THREE.Matrix4(), one = new V3(1, 1, 1), q = new THREE.Quaternion(), Xp = new V3(), Yp = new V3(), Zp = new V3(), N = new V3(), v = new V3(), n = new V3();
    for (const W of Ws) for (const pf of [-0.3, 0.2, 0.7]) for (const pd of [-0.3, -0.7, -1.2]) {
      const pole = side.clone().addScaledVector(UP, pd).addScaledVector(fwd, pf), rc = armIK(P.shR, W, A, pole), fa = new V3().subVectors(rc.wr, rc.el).normalize(), ua = rc.el.clone().sub(P.shR).normalize(), m = new V3().crossVectors(fa, ua); m.addScaledVector(fa, -m.dot(fa)).normalize();
      v.subVectors(rc.wr, HC); const eW = Math.hypot(v.dot(side) / rs, v.dot(up) / ru, v.dot(fwd) / rf);
      const bad = rc.wr.distanceTo(W) * 20 + Math.max(0, rc.el.y - rc.wr.y + (mir ? 0.15 : 0.14)) * 30 + Math.max(0, P.shR.z + 0.03 - rc.el.z) * 60 + Math.max(0, 1.45 - eW) * 12 + Math.max(0, (rc.el.x - P.shR.x) * sx - (mir ? 0.1 : 0.2)) * 10 + (mir ? 0 : Math.max(0, rc.el.y - P.shR.y - 0.02) * 60 + Math.max(0, rc.wr.y - HC.y - 0.03) * 150 + Math.max(0, 0.04 - (rc.el.x - P.shR.x) * sx) * 60 + Math.max(0, rc.el.z - P.shR.z - 0.2) * 40); // a brush: the elbow kept below the shoulder, the fist no higher than the ear // out of reach; the elbow up by the hand; the fist in the head
      if (best && -bad + (mir ? 75 : 8) < best.sc) continue;
      for (let tw = -120; tw <= 120; tw += 15) { const F0 = handFrame(m.clone().applyAxisAngle(fa, deg(tw)), fa); for (const [u, Qx] of qx) for (const [x, Qz] of qz) {
        q.copy(F0.q).multiply(Qx).multiply(Qz); const e = M.compose(rc.wr, q, one).multiply(rel).elements; Xp.set(e[0], e[1], e[2]); Yp.set(e[4], e[5], e[6]); Zp.set(e[8], e[9], e[10]);
        N.set(e[12], e[13], e[14]).addScaledVector(Xp, pp.x).addScaledVector(Yp, pp.y).addScaledVector(Zp, pp.z);
        let sc = -bad - (tw / 110) ** 2 - (u / 30) ** 2 * (mir ? 0.25 : 0.5) - (x / 40) ** 2 * 0.6;
        if (mir) { v.subVectors(N, E); const d = v.length(); v.multiplyScalar(1 / d); sc += 9 * Zp.dot(v) + 60 * Yp.dot(UP) + 6 * v.dot(fwd) - Math.max(0, 0.26 - d) * 30 - Math.max(0, d - 0.34) * 20 - Math.abs(v.dot(up) + 0.04) * 14 - Math.abs(v.dot(side)) * 40; }
        else { v.subVectors(N, HC); const a = v.dot(side), b = v.dot(up), c = v.dot(fwd), eN = Math.hypot(a / rs, b / ru, c / rf); n.set(0, 0, 0).addScaledVector(side, a / rs / rs).addScaledVector(up, b / ru / ru).addScaledVector(fwd, c / rf / rf).normalize();
          sc += (rb ? -4 * Math.abs(Yp.dot(n)) : 8 * (tail ? -Xp.dot(n) : Zp.dot(n))) - Math.abs(eN - eT) * 40 - Math.max(0, -0.05 * hH - b) * 120 - Math.max(0, c - 0.05 * hH) * 150 - Math.max(0, -a) * 100 - Math.max(0, rc.wr.y - N.y + 0.01) * 40; } // on the hair above the ear, not over the face; the hand below the brush head, not hanging it down from above
        if (!best || sc > best.sc) best = { sc, q: q.clone(), W: rc.wr.clone(), pole, u, tw, x, bad, N: N.clone(), Yu: Yp.dot(UP), el: rc.el.clone() };
      } }
    }
    DRY_CACHE.key = key; DRY_CACHE.v = best; return dryWave(best, fwd, up);
  }
  const dLo = 0.08, dHi = 0.3, WO = [0.04, 0.1, 0.16, 0.22], WF = [0, 0.08, 0.16];
  for (const wo of WO) for (const wu of [0.12, 0.2, 0.28]) for (const wf of WF) for (const pf of [-0.3, 0.2, 0.7]) for (const pd of [-0.2, -0.6, -1]) {
    const W = P.shR.clone().addScaledVector(side, wo).addScaledVector(up, wu).addScaledVector(fwd, wf), pole = side.clone().addScaledVector(UP, pd).addScaledVector(fwd, pf);
    const rc = armIK(P.shR, W, A, pole), fa = new V3().subVectors(rc.wr, rc.el).normalize(), ua = rc.el.clone().sub(P.shR).normalize(), m = new V3().crossVectors(fa, ua); m.addScaledVector(fa, -m.dot(fa)).normalize();
    const bad = rc.wr.distanceTo(W) * 20 + Math.max(0, rc.el.y - rc.wr.y + 0.05) * 8; // out of reach; the elbow up by the hand
    for (let tw = -120; tw <= 120; tw += 10) for (let u = -40; u <= 40; u += 10) {
      const F0 = handFrame(m.clone().applyAxisAngle(fa, deg(tw)), fa), q = F0.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), deg(u)));
      const e = new THREE.Matrix4().compose(rc.wr, q, new V3(1, 1, 1)).multiply(rel).elements, Yp = new V3(e[4], e[5], e[6]).normalize(), Zp = new V3(e[8], e[9], e[10]).normalize();
      const N = new V3(e[12], e[13], e[14]).addScaledVector(Yp, L.ay).addScaledVector(Zp, -D3.D), toH = C.clone().sub(N), d = toH.length();
      const sc = 2 * -Zp.dot(toH.normalize()) + 3 * Yp.dot(UP) - bad - Math.max(0, Math.abs(u) - 20) * 0.03 - (tw / 150) ** 2 - Math.max(0, dLo - d) * 20 - Math.max(0, d - dHi) * 4 - (N.distanceTo(P.headCenter) < 0.62 * hH ? 4 : 0);
      if (!best || sc > best.sc) best = { sc, q, W: rc.wr.clone(), pole, u, tw };
    }
  }
  DRY_CACHE.key = key; DRY_CACHE.v = best; return dryWave(best, fwd, up);
}
const dryWave = (b, fwd, up) => ({ ...b, W: b.W.clone().addScaledVector(fwd, 0.03 * anim.sweep).addScaledVector(up, 0.015 * anim.sweepB), q: new THREE.Quaternion().setFromAxisAngle(up, deg(5) * anim.sweep).multiply(b.q) }); // a gentle sway, a few centimetres back and forth, as one waves a light stick
const DRY_CACHE = { key: null, v: null };
function dryHold(plan, g, P) {
  const d = S.source === 'box' && (S.look === 'comb' || S.look === 'hmirror') && S.mode === 'use' ? 1 : anim.dry; // a brush is held at the hair, a hand mirror up to the face, as soon as it is in use
  if (!(d > 0) || !drying()) return g;
  const t = dryGoal(plan, P), s = Math.sign(P.shR.x) || -1;
  return { F: { q: g.F.q.clone().slerp(t.q, d) }, W: g.W.clone().lerp(t.W, d), pole: g.pole.clone().lerp(t.pole, d), hp: g.hp };
}
/* a mic up to the lips, a trophy shown in front of the chest: Play */
const heldStem = (P) => (S.look === 'mic' ? { w: P.W * 0.6, hc: (P.H - P.W) * 0.42 } : (() => { const nb = dv('tbase') === 'off', y0b = nb ? 0.006 * S.scale : P.H * 0.17, hc = y0b + 0.047 * (S.A ? S.A.H / 1.7 : 1), R = Math.min(P.W * 0.3, P.D / 2), r0 = 0.0156 * Math.min(1.6, S.scale), y0 = nb ? 0.006 * S.scale : P.H * 0.17; return { w: 2 * (r0 + (R - r0) * ((hc - y0) / (P.H - y0)) ** 2.2), hc }; })()); // the fist round the trophy's taper, as thick as it is there
const showing = () => S.source === 'box' && (S.look === 'megaph' || S.look === 'mic' || S.look === 'trophy' || S.look === 'shaver' || S.look === 'magnif' || (S.look === 'fishrod' && S.mode === 'use')) && S.place === 'hand' && !!S.plan && S.plan.kind === 'grip';
function holdAt(plan, Xp, Yp, Zp, pp, at) { // the hand that puts product point pp (product frame) at 'at' (body frame), the product turned to Xp Yp Zp
  const O = at.clone().addScaledVector(Xp, -pp.x).addScaledVector(Yp, -pp.y).addScaledVector(Zp, -pp.z);
  const Mh = new THREE.Matrix4().makeBasis(Xp, Yp, Zp).setPosition(O).multiply(handToProduct(plan).invert()), W = new V3(), q = new THREE.Quaternion();
  Mh.decompose(W, q, new V3()); return { q, W };
}
const MICT = { u: 0.8, f: 0.6 };
const SHAVE = { d: 0.4, f: 0.44 }; // the jaw point (fractions of the head height: down from its centre, forward), how far the shaver's head leans onto the skin
/* the skin on the jaw (body frame), found on the head itself: a ray in from the side at that height and depth; its outward normal */
function jawSkin(P, up, fwd, side, d) {
  const hH = S.A.headH, J0 = P.headCenter.clone().addScaledVector(up, d * hH).addScaledVector(fwd, SHAVE.f * hH), ms = []; R.head.traverse((o) => { if (o.isMesh) ms.push(o); });
  human.updateMatrixWorld(true); const rc = new THREE.Raycaster();
  const hit = (u, f) => { const c = J0.clone().addScaledVector(up, u).addScaledVector(fwd, f), a = human.localToWorld(c.clone().addScaledVector(side, 0.25)); rc.set(a, human.localToWorld(c).sub(a).normalize()); const h = rc.intersectObjects(ms, false)[0]; return h && human.worldToLocal(h.point.clone()); };
  const p = hit(0, 0); if (!p) return { J: J0.addScaledVector(side, 0.24 * hH), n: side.clone().addScaledVector(fwd, 0.3).normalize() };
  const r = 0.012, pu = hit(r, 0), pd = hit(-r, 0), pf = hit(0, r), pb = hit(0, -r); // the skin's lie over a cutter's width, not one facet's tilt
  let n = pu && pd && pf && pb ? new V3().crossVectors(pu.sub(pd), pf.sub(pb)).normalize() : side.clone().addScaledVector(fwd, 0.3).normalize(); if (n.dot(side) < 0) n.negate();
  return { J: p, n };
} // the jaw point (fractions of the head height: down, forward, to the side), the skin's outward normal there, how far the shaver's head leans onto it
function showGoal(plan, P) {
  const D3 = dims(), up = P.neckDir.clone().normalize(), fwd = P.headFwd.clone().setY(0).normalize(), side = new V3(Math.sign(P.shR.x) || -1, 0, 0), o = anim.osc || 0;
  if (S.look === 'whistle' || S.look === 'megaph') { // its mouthpiece to the lips, pointing straight out ahead: a whistle level, a megaphone a touch up
    const Yp = UP.clone().addScaledVector(fwd, S.look === 'megaph' ? -0.12 : 0).normalize(), Zp = fwd.clone().addScaledVector(Yp, -fwd.dot(Yp)).normalize(), Xp = new V3().crossVectors(Yp, Zp);
    const my = S.look === 'whistle' ? D3.H * 0.79 : D3.H - D3.W / 2;
    return holdAt(plan, Xp, Yp, Zp, new V3(0, my, -D3.D), mouthPoint(P).addScaledVector(fwd, S.look === 'megaph' ? 0.012 : 0.004));
  }
  if (S.look === 'fishrod' && S.source === 'box') { // the rod in the sagittal plane by the right shoulder at the cast's elevation, the reel hanging under it
    const f = fishPose(FISHC), el = deg(f.el), k = S.A.H / 1.7, Yp = UP.clone().multiplyScalar(Math.sin(el)).addScaledVector(fwd, Math.cos(el)), Zp = UP.clone().multiplyScalar(-Math.cos(el)).addScaledVector(fwd, Math.sin(el)), Xp = new V3().crossVectors(Yp, Zp);
    const sh = Math.sign(P.shR.x) === Math.sign(side.x) ? P.shR : P.shL, at = new V3(sh.x * 0.8, sh.y, sh.z).addScaledVector(UP, f.up * k).addScaledVector(fwd, f.fw * k);
    return holdAt(plan, Xp, Yp, Zp, new V3(0, GRIP_LAYS.fishrod(0, 0, 0).hc * S.scale, -D3.D / 2), at); }
  if (S.look === 'mic') { // the grille just off the lips, the mic tipped up toward them, nodding a little as one sings
    const Yp = UP.clone().multiplyScalar(MICT.u).addScaledVector(fwd, -MICT.f).addScaledVector(side, -0.1).normalize(), Xp = new V3().crossVectors(Yp, fwd).normalize(), Zp = new V3().crossVectors(Xp, Yp);
    const at = mouthPoint(P).addScaledVector(fwd, 0.035 + D3.W / 2).addScaledVector(up, -0.012 + 0.006 * o);
    return holdAt(plan, Xp, Yp, Zp, new V3(0, D3.H - D3.W / 2, -D3.D / 2), at);
  }
  if (S.look === 'shaver') { // the head on the jaw below the cheekbone, on the side of the hand that holds it, stroked down and up as Play runs
    const sk = jawSkin(P, up, fwd, side, -SHAVE.d + 0.04 * o), J = sk.J, n = sk.n;
    const sv = holder.userData.shave; if (!sv) return holdAt(plan, side.clone().negate(), up, fwd, new V3(0, D3.H, -D3.D / 2), J);
    const a = sv.a, Xp = new V3().crossVectors(up, n).normalize(); let w = new V3().crossVectors(n, Xp).normalize(); if (w.dot(up) < 0) w.negate(); // the cutters' face flat on the skin (its normal into the face), the body hanging below the head
    const Yp = n.clone().multiplyScalar(-Math.cos(a)).addScaledVector(w, Math.sin(a)), Zp = n.clone().multiplyScalar(-Math.sin(a)).addScaledVector(w, -Math.cos(a)), X2 = new V3().crossVectors(Yp, Zp);
    return holdAt(plan, X2, Yp, Zp, sv.pt.clone().multiplyScalar(S.scale), J.addScaledVector(n, 0.001));
  }
  if (S.look === 'magnif' && S.source === 'box') { // a magnifier held out at 45°, the lens up and in toward the middle, as one looks through it
    const Yp = UP.clone().addScaledVector(side, -1).addScaledVector(side, 0.04 * o).normalize(), Zp = fwd.clone().addScaledVector(Yp, -fwd.dot(Yp)).normalize(), Xp = new V3().crossVectors(Yp, Zp);
    const at = P.headCenter.clone().addScaledVector(up, -(S.A.headH * 0.5 + 0.2 * S.A.H / 1.7)).addScaledVector(up, -0.06 * S.A.H / 1.7).addScaledVector(fwd, 0.4 * S.A.H / 1.7).addScaledVector(side, 0.17 * S.A.H / 1.7);
    return holdAt(plan, Xp, Yp, Zp, new V3(0, GRIP_LAYS.magnif(D3.W, D3.D, D3.H).hc, -D3.D / 2), at); }
  const Yp = UP.clone().addScaledVector(side, 0.05 * o).normalize(), Zp = fwd.clone().addScaledVector(Yp, -fwd.dot(Yp)).normalize(), Xp = new V3().crossVectors(Yp, Zp); // a trophy shown in front of the chest, upright, a little swayed
  const at = P.headCenter.clone().addScaledVector(up, -(S.A.headH * 0.5 + 0.2 * S.A.H / 1.7)).addScaledVector(fwd, 0.3 * S.A.H / 1.7).addScaledVector(side, 0.1);
  return holdAt(plan, Xp, Yp, Zp, new V3(0, heldStem(D3).hc, -D3.D / 2), at);
}
function showHold(plan, g, P) {
  const d = ((S.look === 'mic' || S.look === 'shaver' || S.look === 'megaph' || S.look === 'fishrod') && S.mode === 'use') || S.look === 'magnif' ? 1 : anim.show; // a fishing rod: held up ready, and cast on Play // a magnifier: always held up at its 45° // a mic: always up at the lips, as a singer holds one; a shaver on the jaw
  if (!(d > 0) || !showing()) return g;
  const t = showGoal(plan, P), s = Math.sign(P.shR.x) || -1;
  return { F: { q: g.F.q.clone().slerp(t.q, d) }, W: g.W.clone().lerp(t.W, d), pole: g.pole.clone().lerp(S.look === 'mic' ? new V3(s * 0.3, -1, 0.2) : S.look === 'magnif' ? new V3(s * 0.5, -1, -0.1) : new V3(s * 0.8, -0.3, 0.1), d), hp: g.hp };
}
const drinkware = () => S.source === 'box' && (S.look === 'tumbler' || S.look === 'beer' || S.look === 'pet' || S.look === 'tocup' || S.shape === 'cup');
const drinking = () => S.place === 'hand' && drinkware() && !!S.plan && (S.plan.kind === 'grip' || S.plan.kind === 'handle');
const mouthPoint = (P) => P.headCenter.clone().addScaledVector(P.neckDir, -0.32 * S.A.headH).addScaledVector(P.headFwd, 0.6 * S.A.headH); // on the lower lip (body frame)
function handToProduct(plan) { // where the held thing sits in the hand: hand frame to product frame
  if (plan.kind !== 'grip') return plan.rel.clone();
  const D3 = plan.dims ? { W: plan.dims.W * S.scale, D: plan.dims.D * S.scale, H: plan.dims.H * S.scale } : dims(), t = plan.palm || drinkware() || (S.source === 'box' && (S.look === 'teddy' || S.look === 'dryer' || (S.look === 'remote' && S.style === 'pendant'))) ? -1 : 1, Yp = new V3(0, 0, -1), Xp = (plan.swap ? new V3(0, -1, 0) : new V3(1, 0, 0)).multiplyScalar(t), Zp = (plan.swap ? new V3(1, 0, 0) : new V3(0, 1, 0)).multiplyScalar(t);
  const M = new THREE.Matrix4().makeBasis(Xp, Yp, Zp).setPosition(plan.off.clone().addScaledVector(Yp, -D3.H / 2).addScaledVector(Zp, D3.D / 2));
  if (plan.lay) M.multiply(new THREE.Matrix4().makeBasis(new V3(0, 1, 0), new V3(0, 0, -1), new V3(-1, 0, 0)).setPosition(-D3.W / 2, D3.H / 2, 0)); // a thing gripped across its length (a power strip): its own frame turned so its length runs up the grip
  return M;
}
/* the cup tipped to the lips: its rim (a tumbler's mouthpiece) on the lower lip, tilted back toward the face; the right hand's frame and
   wrist (body frame) that hold it there */
function drinkGoal(plan, P) {
  const D3 = dims(), R = D3.W / 2, tum = S.look === 'tumbler', btl = S.look === 'beer' || S.look === 'pet', th = deg(tum ? 52 : btl ? 60 : S.style === 'latte' ? 38 : 45);
  const b = P.headFwd.clone().setY(0).normalize().negate(); // from the cup toward the face
  const Yp = UP.clone().multiplyScalar(Math.cos(th)).addScaledVector(b, Math.sin(th)), Zp = b.clone().multiplyScalar(Math.cos(th)).addScaledVector(UP, -Math.sin(th)), Xp = new V3().crossVectors(Yp, Zp);
  const rim = new V3(0, D3.H + (tum ? 0.002 : 0), tum ? -0.44 * R : btl && !(S.look === 'beer' && S.style === 'can') ? -R : btl ? -0.35 * R : 0); // a bottle's mouth at its middle (product frame z -R), a can's opening near its edge // product frame: the mouthpiece, or the near rim
  const O = mouthPoint(P).sub(Xp.clone().multiplyScalar(rim.x).addScaledVector(Yp, rim.y).addScaledVector(Zp, rim.z));
  const Mh = new THREE.Matrix4().makeBasis(Xp, Yp, Zp).setPosition(O).multiply(handToProduct(plan).invert()), W = new V3(), q = new THREE.Quaternion();
  Mh.decompose(W, q, new V3());
  return { q, W };
}
/* a cushion compact open on a table: the hand waits over it, a little in front, while the lid lifts, then two fingertips (index and middle)
   come down onto the puff as if taking up the powder; the other fingers curled, the palm down, the fingers out from the shoulder */
function cushionDab(HD, P) {
  const hp = { f: [[deg(8), deg(14), deg(8)], [deg(6), deg(12), deg(8)], [deg(62), deg(88), deg(55)], [deg(66), deg(92), deg(58)]], tm: new V3(0.45, 0.65, -0.6).normalize(), tq: new V3(0.5, 0.2, 0.85).normalize(), t: [deg(12), deg(18)] };
  const pts = fingerPts(HD, hp), tip = pts[0][3].clone().add(pts[1][3]).multiplyScalar(0.5).add(new V3(HD.fingers[1].r[2] * 0.85, 0, 0)); // on the pads, between the two
  product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  S.pressLocal = human.worldToLocal(product.localToWorld(new V3(0, 0.56 * P.H + 0.0045 * S.scale, -P.D / 2)));
  return { kind: 'dab', hp, tip };
}
/* a pencil case lying on the table, its length across in front of the person: the right hand comes over it from above, palm down, the
   fingers closing round its far side and the thumb round the near one, a little right of its middle, the hand turned to follow the forearm */
function pencaseGrab(HD, P, rcSet, alongD = false) { // alongD: its length runs away from the person (P given with W and D swapped)
  // its length runs through the fist; its section a soft rounded box, as made: its height under the palm (hand x), its depth along the fingers (hand y)
  const ax = P.H / 2, by = P.D / 2, rc = rcSet != null ? Math.max(0.002, rcSet) : 0.42 * Math.min(P.D, P.H), yc = Math.max(0.62 * HD.palmLen, by + 0.2 * HD.palmLen + HD.thumb.r[0]);
  const tc = new V3(0.24 * HD.palmT, 0.3 * HD.palmLen, -0.3 * HD.palmW), ts = new V3(0.44 * HD.palmT, 0.28 * HD.palmLen, 0.18 * HD.palmW);
  let pad = 0; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const y = yc - by + (2 * by * i) / 8, z = -P.W / 2 + (P.W * j) / 8, kk = 1 - ((y - tc.y) / ts.y) ** 2 - ((z - tc.z) / ts.z) ** 2; if (kk > 0) pad = Math.max(pad, tc.x + ts.x * Math.sqrt(kk) - HD.palmT / 2); }
  const off = new V3(HD.palmT / 2 + ax + 0.001 + pad, yc, 0);
  product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const c = human.worldToLocal(product.localToWorld(new V3(0, P.H / 2, -(alongD ? P.W : P.D) / 2))), yaw = deg(14); // its middle (body frame)
  if (alongD) c.z -= Math.min(0.03, P.W * 0.15); else c.x -= Math.min(0.03, P.W * 0.15); // a little toward the right hand
  const F = handFrame(new V3(0, -1, 0).applyAxisAngle(UP, yaw), (alongD ? new V3(1, 0, 0.25).normalize() : new V3(0, 0, 1)).applyAxisAngle(UP, yaw)); // palm down on its top, fingers forward round the far side, turned a little toward the shoulder
  // the case itself in hand space (the hand turned on it): its length, height and depth axes, a box rounded along its length
  const toH = (v) => new V3(v.dot(F.x), v.dot(F.y), v.dot(F.z)), pdir = (v) => human.worldToLocal(product.localToWorld(v.clone())).sub(human.worldToLocal(product.localToWorld(new V3()))).normalize();
  const eL = toH(pdir(alongD ? new V3(0, 0, 1) : new V3(1, 0, 0))), eU = toH(pdir(new V3(0, 1, 0))), eD = toH(pdir(alongD ? new V3(1, 0, 0) : new V3(0, 0, 1)));
  const sdf3 = (x, y, z) => { const q = new V3(x, y, z).sub(off), a = Math.abs(q.dot(eU)) - (ax - rc), b = Math.abs(q.dot(eD)) - (by - rc), l = Math.abs(q.dot(eL)) - P.W / 2; const sec = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - rc; return Math.max(sec, l); };
  const f = HD.fingers.map((gg) => solveClear({ sdf3 }, new V3(0, gg.y, gg.z), UP, FAX, gg.L, gg.r, [90, 105, 85]));
  const hp = { f, ...thumbRest(HD, sdf3, f, new V3(0.5, -0.4, -0.75), off.clone().add(new V3(-ax * 0.2, -by - 0.004, -0.02))) }; // the thumb round its near side
  const W = c.clone().sub(F.x.clone().multiplyScalar(off.x).addScaledVector(F.y, off.y).addScaledVector(F.z, off.z));
  return { kind: 'grab', hp, off, swap: false, grab: { W, q: F.q } };
}
/* the right hand round a thing where it stands: the grip it would be carried in, turned about the thing's upright axis so the hand comes from the shoulder's side */
function grabGoal(g, X, turns = [0, 1, 2, 3, 4, 5, 6, 7]) { // turns: which eighths of a turn round its upright the grip may take (a flat thing only square to its sides)
  product.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const P = g.dims ? { ...dims(), D: g.dims.D * S.scale } : dims(), Mp = human.matrixWorld.clone().invert().multiply(product.matrixWorld); if (X) Mp.multiply(X); const inv = handToProduct(g).invert(), shR = new V3(-0.2, S.A.H * 0.8, 0.05);
  const toC = new THREE.Matrix4().makeTranslation(0, 0, -P.D / 2), fromC = new THREE.Matrix4().makeTranslation(0, 0, P.D / 2);
  let best = null;
  for (const i of turns) {
    const Mh = Mp.clone().multiply(toC).multiply(new THREE.Matrix4().makeRotationY((i * Math.PI) / 4)).multiply(fromC).multiply(inv), W = new V3(), q = new THREE.Quaternion();
    Mh.decompose(W, q, new V3());
    const d = W.distanceTo(shR); if (!best || d < best.d) best = { d, W, q };
  }
  return best;
}
function sip(plan, g, P) { // the hold, eased over to the lips while drinking
  const d = anim.drink;
  if (!(d > 0) || !drinking()) return g;
  const t = drinkGoal(plan, P);
  return { F: { q: g.F.q.clone().slerp(t.q, d) }, W: g.W.clone().lerp(t.W, d), pole: g.pole.clone().lerp(new V3(-0.45, -1, 0.35), d), hp: g.hp };
}
/* typing: the fingers lift and strike in turn */
function tapPose(hp, s) {
  if (!(S.plan && S.plan.kind === 'type' && anim.phase === 'type')) return hp;
  const t = anim.t;
  return { ...hp, f: hp.f.map((a, i) => { const u = Math.max(0, Math.sin(t * 9 + i * 2.1 + (s > 0 ? 1.3 : 0))) ** 3; return [a[0] - deg(16) * u, a[1] - deg(12) * u, a[2]]; }) };
}

function stream(top, len, w = 1) {
  const l = len * anim.pour;
  water.visible = true;
  water.scale.set(w, l, w);
  water.position.set(top.x, top.y - l / 2, top.z);
}
function placeExtras(pose) {
  const plan = S.plan, hr = hands[0].g, grip = plan && plan.kind === 'grip', arms = pose && pose.arms;
  hr.updateMatrixWorld(true);
  if (S.place === 'back' && pose && kind() === 'bag') { // on the right shoulder: the strap over its top, the bag down the side of the body, swung out clear of the hip
    const { R, origin } = shoulderBagFrame(pose.P);
    product.position.copy(human.localToWorld(origin));
    product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromRotationMatrix(R));
  } else if (S.place === 'back' && pose) { // worn on the back: hangs from the shoulders, its back panel against the person's back
    const f = backFrame(pose.P);
    product.position.copy(human.localToWorld(f.origin.clone()));
    product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI));
  }
  if (S.look === 'cross' && pose && S.source === 'box') { const f = crossFrame(); product.position.copy(human.localToWorld(f.origin.clone())); product.quaternion.copy(human.quaternion).multiply(f.q); }
  else if (S.place === 'head' && pose) { // worn: follows the head
    product.position.copy(human.localToWorld(pose.P.headCenter.clone()));
    product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromUnitVectors(UP, pose.P.neckDir));
  }
  if (S.place === 'hand' && pose && plan && !plan.hoopBall && (plan.kind === 'box' || plan.kind === 'hug' || plan.kind === 'tube')) {
    const h = (plan.kind === 'hug' ? hugHold : plan.kind === 'tube' ? tubeHold : twoHandHold)(pose.P), [Xp, Yp, Zp] = h.basis;
    product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xp, Yp, Zp)));
    product.position.copy(human.localToWorld(h.origin.clone()));
  }
  if (S.place === 'hand' && pose && plan && plan.kind === 'face' && plan.g && plan.g.c1) { // a console in the left hand: set at the face frame (where the hand's grip was worked out)
    const f = faceFrame(pose.P); product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.Xp, f.Yp, f.n))); product.position.copy(human.localToWorld(f.origin.clone()));
  }
  let rel = null;
  if (S.place === 'hand' && pose && plan && (plan.kind === 'sheet' || plan.kind === 'face') && !(plan.g && plan.g.c1)) { // (a console in the left hand stays where the face frame put it, the hand closing on it there) // the sheet or device rides on the right hand, so it travels with it
    const f = faceFrame(pose.P), h = edgeHand(f, -1, plan.g);
    if (cardLike()) rel = cardHold(pose.P).rel.clone(); // the card where the pinch holds it
    else rel = new THREE.Matrix4().makeBasis(h.F.x, h.F.y, h.F.z).setPosition(h.W).invert().multiply(new THREE.Matrix4().makeBasis(f.Xp, f.Yp, f.n).setPosition(f.origin));
    if (S.look === 'paper' && S.source === 'box' && S.pkey !== 'card') rel.multiply(new THREE.Matrix4().makeTranslation(S.pkey === 'brochure' ? -0.016 : 0, 0, 0.002)); // a sheet held like a tablet, its edge in the palm; a brochure slid over toward the fingertips, so the hand holds it nearer its edge
  } else if (S.place === 'hand' && plan && plan.kind === 'utensil' && plan.ub) { const sc = hr.scale.x || 1, [X, Y, Z] = plan.ub; rel = new THREE.Matrix4().makeBasis(X.clone().divideScalar(sc), Y.clone().divideScalar(sc), Z.clone().divideScalar(sc)).setPosition(plan.uo);
  } else if (S.place === 'hand' && plan && (plan.kind === 'palm' || plan.kind === 'handle' || plan.kind === 'clutch' || plan.kind === 'hang' || plan.kind === 'cam')) rel = plan.rel;
  if (rel) {
    const hh = plan.kind === 'clutch' ? hands[1].g : hr; hh.updateMatrixWorld(true);
    const M = hh.matrixWorld.clone().multiply(rel), sc = new V3();
    M.decompose(product.position, product.quaternion, sc);
    if (plan.kind === 'utensil' && plan.lower) { product.updateMatrixWorld(true); const ls = product.getObjectByName('lowerStick'); if (ls && ls.parent) { const t = ls.parent.worldToLocal(hh.localToWorld(plan.lower.tip.clone())), b = ls.parent.worldToLocal(hh.localToWorld(plan.lower.back.clone())); ls.position.copy(b); ls.quaternion.setFromUnitVectors(new V3(0, 1, 0), t.sub(b).normalize()); } } // the lower chopstick: in the thumb's web and on the ring finger, its tip at the upper one's
  }
  if (S.place === 'head' && pose && S.source === 'box' && S.look === 'cast' && S.style === 'leg') { // a leg cast: on the right shin, its foot in the boot
    const lg = pose.P.legs[0], an = new V3(lg.ankle.x, lg.ankle.y, lg.ankle.z), kn = new V3(lg.knee.x, lg.knee.y, lg.knee.z);
    product.position.copy(human.localToWorld(an.clone())); product.quaternion.copy(human.quaternion).multiply(new THREE.Quaternion().setFromUnitVectors(UP, kn.sub(an).normalize())); holder.scale.setScalar(1);
  }
  if (S.place === 'head' && pose && S.source === 'box' && (S.look === 'medal' || S.look === 'pinmic' || S.look === 'whistle')) { // round the neck, on the body's axes (the ribbon is made to this person)
    product.position.copy(human.localToWorld(pose.P.neckBase.clone()));
    product.quaternion.copy(human.quaternion); holder.scale.setScalar(1);
  }
  if (S.place === 'hand' && plan && (plan.kind === 'guard' || plan.kind === 'bang')) { hr.updateMatrixWorld(true); const q = new THREE.Quaternion(), pv = new V3(), sc = new V3(); hr.matrixWorld.decompose(pv, q, sc); product.position.copy(pv); product.quaternion.copy(q); holder.scale.setScalar(1); } // the right glove on the right fist (the left one is put on the left fist each frame)
  if (S.place === 'hand' && plan && plan.kind === 'watch') { // on the wrist, a little up the forearm, the case on its back
    const e = hr.matrixWorld.elements, ar = arms && arms[0], el = ar ? human.localToWorld(ar.el.clone()) : null, wr = ar ? human.localToWorld(ar.wr.clone()) : hr.localToWorld(new V3());
    const axis = el ? wr.clone().sub(el).normalize() : new V3(e[4], e[5], e[6]).normalize(), zp = new V3(-e[0], -e[1], -e[2]); // the band goes round the forearm, not the hand
    zp.addScaledVector(axis, -zp.dot(axis)).normalize();
    const c = wr.clone().addScaledVector(axis, -WATCH_UP); // just above the wrist bone
    if (pose) { const eye = human.localToWorld(mouthPoint(pose.P).add(new V3(0, 0.07, 0))).sub(c); eye.addScaledVector(axis, -eye.dot(axis)); if (eye.lengthSq() > 1e-8) { eye.normalize(); if (eye.dot(zp) > -0.2) zp.lerp(eye, 0.75).normalize(); } } // the forearm turns so the face looks up at the eyes
    product.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(axis, zp), axis, zp));
    product.position.copy(c); holder.scale.setScalar(1);
  }
  castSling(pose && pose.P, typeof arms !== 'undefined' ? arms : null); // an arm cast's sling round the neck (taken off for anything else)
  if (S.place === 'hand' && plan && plan.kind === 'ring') { // on the ring finger, 40% up from the knuckle, stone on the back of the hand
    const f = fingerPts(S.A.hd, (arms && arms[0].hp) || plan.hp)[2];
    const a = hr.localToWorld(f[0].clone()), b = hr.localToWorld(f[1].clone()), axis = b.clone().sub(a).normalize();
    const e = hr.matrixWorld.elements, zp = new V3(-e[0], -e[1], -e[2]);
    zp.addScaledVector(axis, -zp.dot(axis)).normalize();
    product.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(axis, zp), axis, zp));
    product.position.copy(a.lerp(b, 0.42));
    holder.scale.setScalar(ringScale());
  }
  if (S.place === 'hand' && grip) {
    const P = dims(), e = hr.matrixWorld.elements;
    const X = new V3(e[0], e[1], e[2]).normalize(), Y = new V3(e[4], e[5], e[6]).normalize(), Z = new V3(e[8], e[9], e[10]).normalize();
    const Yp = Z.clone().negate(), turn = plan.palm || drinkware() || (S.source === 'box' && S.look === 'dryer') ? -1 : 1;
    let Xp = (plan.swap ? Y.clone().negate() : X.clone()).multiplyScalar(turn), Zp = (plan.swap ? X.clone() : Y.clone()).multiplyScalar(turn);
    if (pose && S.look === 'tumbler' && S.source === 'box') { // its mouthpiece turns to the lips
      const d = human.localToWorld(mouthPoint(pose.P)).sub(hr.localToWorld(plan.off.clone()));
      d.addScaledVector(Yp, -d.dot(Yp));
      if (d.lengthSq() > 1e-8) { Zp = d.normalize(); Xp = new V3().crossVectors(Yp, Zp); }
    }
    product.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xp, Yp, Zp));
    product.position.copy(hr.localToWorld(plan.off.clone())).addScaledVector(Yp, -P.H / 2).addScaledVector(Zp, P.D / 2);
  }
  water.visible = false; cupFill.visible = false;
  const use = S.mode === 'use' && !carried(), liq = isCoffee() ? mats.coffee : mats.pour;
  water.material = liq; cupFill.material = liq;
  const held = use && cupInHand() && grip && effReach() > 0.35, onTray = use && cupOnTray();
  cup.visible = held || onTray;
  if (cup.visible) {
    if (held) cup.position.copy(hr.localToWorld(plan.off.clone()));
    else cup.position.copy(product.localToWorld(new V3(0, TRAY_TOP + 0.05, 0.038)));
    cup.quaternion.identity();
    const lv = anim.fill, base = cup.position.y - 0.044;
    if (lv > 0.01) { cupFill.visible = true; cupFill.scale.set(1, 0.085 * lv, 1); cupFill.position.set(cup.position.x, base + 0.0425 * lv, cup.position.z); }
    const noz = product.localToWorld(new V3(0, ctrlM() - 0.022, 0.035)), len = noz.y - (base + 0.085 * lv);
    if (anim.pour > 0.001 && len > 0.005) stream(noz, len, isCoffee() ? 0.8 : 1);
  }
  product.updateMatrixWorld(true);
  const dr = holder.userData.drawers;
  if (dr && dr.top) dr.top.position.z = (use ? anim.open : 0) * dr.pull;
  { const rk = holder.userData.rocker; if (rk) rk.g.rotation.x = S.mode === 'use' && anim.played && (anim.reach || 0) > 0.9 ? -rk.a : rk.a; }
  { const tk = holder.userData.tick; if (tk) tk(S.mode === 'use' && anim.played && (anim.reach || 0) > 0.9); } // a product's own working parts: an espresso machine brewing and steaming once its key is pressed // a light switch's rocker flips over as the finger presses it
  const gl = holder.userData.glow; if (gl) { const v = S.mode === 'use' ? (anim.reach || 0) : 0; const b0 = S.color ? 0.3 : 0; gl[0].emissiveIntensity = b0 + v * 1.1; gl[0].opacity = 0.55 + 0.35 * v; if (gl[1]) gl[1].emissiveIntensity = b0 * 1.2 + v * 1.6; } // a set colour glows a little even at rest // the light stick switches on
  const wd = holder.userData.door;
  if (wd && pose && S.source === 'box' && S.look === 'cushion' && S.place === 'hand') { // the lid opens just so far that the mirror faces the eyes
    holder.updateMatrixWorld(true);
    let mp = null; wd.g.traverse((o) => { if (o.userData.mirror) mp = o; });
    if (mp) { const E = human.localToWorld(pose.P.eye.clone()), P = new V3(), N = new V3(), q = new THREE.Quaternion(), r0 = wd.g.rotation.x; let best = wd.max, bv = -2; /* the real mirror's face turned straight at the eyes: tried a degree at a time, the lid at the angle where it faces them best */
      for (let a = deg(60); a <= deg(178); a += deg(1)) { wd.g.rotation.x = a * (wd.sign || 1); wd.g.updateMatrixWorld(true); mp.getWorldPosition(P); N.set(0, 0, 1).applyQuaternion(mp.getWorldQuaternion(q)); const v = N.dot(E.clone().sub(P).normalize()); if (v > bv) { bv = v; best = a; } }
      wd.g.rotation.x = r0; wd.max = best; }
  }
  if (wd) { const b = wd.lever && S.source === 'box' ? doorBeats() : null, a = (b ? b.swing : S.mode === 'use' && !(S.source === 'box' && binLike() && dv('op') === 'pedal' && S.A && S.A.seated) ? anim.open : 0) * (b ? wd.max : doorSwing(wd)) * (wd.sign || 1); if (wd.axis === 'x') wd.g.rotation.x = a; else wd.g.rotation.y = a; if (holder.userData.handle && holder.userData.ctrlPt && marker.visible) ctrlFaceMarker(); if (b) { if (wd.push) wd.lever.position.z = -0.014 * b.press * (1 - b.spring); else wd.lever.rotation.z = deg(35) * b.press * (1 - b.spring); } } // a door swings out, a lid or a vane lifts // the lever: pressed down as the hand arrives, back up once it lets go
  const bfd = holder.userData.bookFold; if (bfd) bfd.g.rotation.y = -Math.PI * bookOpenT(); // a book opening: its front half over to the left, flat
  const fd = holder.userData.fold; if (fd) { const t = smooth01(anim.open), a = (1 - t) * Math.PI; if (fd.book) fd.g.rotation.y = a; else fd.g.rotation.x = a; } // a foldable opens as the hands come up
  const sk = holder.userData.sink; // kitchen sink: water from the faucet into the bowl
  if (use && sk && anim.pour > 0.001) {
    const tip = holder.localToWorld(sk.tip.clone()), bottom = holder.localToWorld(new V3(0, sk.bottom, 0)).y;
    stream(tip, tip.y - bottom, 1.7);
  }
}
