# a test copy of the page: three.js served locally, and internals exposed on window for the test scripts
import sys
src = open('/home/claude/hs/human-scale.html', encoding='utf-8').read()
src = src.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', '/three/build/three.module.js')
src = src.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/', '/three/examples/jsm/')
hooks = """
document.getElementById('welcome').hidden = true; // the welcome card stays out of the tests
window.__ev = (src) => eval(src);
window.__look = (dx, dy, dz, dist, fov, tgt) => { const t = tgt ? new V3(...tgt) : R.head.getWorldPosition(new V3()); perspCam.fov = fov || perspCam.fov; perspCam.updateProjectionMatrix(); perspCam.position.copy(t).add(new V3(dx, dy, dz).normalize().multiplyScalar(dist)); controlsP.target.copy(t); controlsP.update(); };
Object.assign(window, { __PRESETS: PRESETS, __resetView: resetView, __visBox: visBox, __cam: () => cam, __THREE: THREE, __anim: anim, __S: S, __refresh: refresh, __preset: applyPreset, __view: setView, __play: play, __lang: setLang, __anim: anim, __fit: fitView, __product: product, __V3: V3, __human: human, __hands: hands, __cardHold: () => cardHoldMemo, __cardRecalc: () => { cardHoldMemo = null; const t0 = performance.now(); const c = cardHold(poseNow().P); return { ms: performance.now() - t0, info: c.info, score: c.score }; }, __fingerPts: fingerPts, __R: R, __pose: poseNow, __meas: meas, __setMeasure: setMeasure, __setSample: (f) => { sample = f; $('aiForm').hidden = false; $('aiPhotoRow').hidden = false; }, __mine: () => MINE, __GEO: GEO, __HM: HEAD_MESH, __EAR: EAR_CANAL, __eggRay: eggRay, __faceZ: faceZ, __exp: { exportParts, write3dm, writeOBJ, writeSTL, zipStore, zUp } });
"""
i = src.rindex('</script>')  # the hooks go at the end of the module script
src = src[:i] + hooks + src[i:]
open('/home/claude/work/dbg/index.html', 'w', encoding='utf-8').write(src)
print('dbg ok')
