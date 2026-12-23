import * as T from 'three'
import { fight, WARN } from '../shared.js'
// Lit, shadowed starting point. Swap the meshes for your own GLB models; the rules live in ../shared.js.
const next = fight(), r = new T.WebGLRenderer({ antialias: true }), S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.1, 60); document.body.append(r.domElement)
r.shadowMap.enabled = true; r.toneMapping = T.ACESFilmicToneMapping; S.background = new T.Color('#1b1326'); S.fog = new T.Fog('#1b1326', 9, 22)
const size = () => { r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }; addEventListener('resize', size); size()
const sun = new T.DirectionalLight('#ffd2a0', 3.4); sun.position.set(4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const rim = new T.DirectionalLight('#6fa8ff', 2.4); rim.position.set(-5, 3, -5); S.add(sun, rim, new T.HemisphereLight('#8f9ad0', '#3a1c22', 1.1))
const M = (color, o) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o }), add = (g, m, x, y, z, p = S) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q }
add(new T.CylinderGeometry(6, 6.3, 0.5, 48), M('#4a3444'), 0, -0.25, 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; add(new T.BoxGeometry(0.7, 1.4 + (i % 3) * 0.7, 0.7), M('#3a2838'), Math.cos(a) * 6.6, 0.4, Math.sin(a) * 6.6).rotation.y = -a }
const boss = new T.Group(), eye = M('#ffc62e', { emissive: '#ffc62e', emissiveIntensity: 2 }), stone = M('#6b7694', { flatShading: true }); S.add(boss); boss.position.z = -1.6
add(new T.DodecahedronGeometry(1.15), stone, 0, 1.7, 0, boss); add(new T.DodecahedronGeometry(0.6), stone, 0, 3, 0.1, boss); add(new T.BoxGeometry(0.62, 0.14, 0.1), eye, 0, 3.02, 0.62, boss); const fists = [-1, 1].map(k => add(new T.DodecahedronGeometry(0.58), stone, k * 1.6, 1.3, 0.4, boss))
const you = new T.Group(); S.add(you); add(new T.CapsuleGeometry(0.24, 0.36, 6, 14), M('#22283a'), 0, 0.5, 0, you); add(new T.SphereGeometry(0.27, 24, 16), M('#e9ecf5'), 0, 1.05, 0, you); add(new T.TorusGeometry(0.22, 0.07, 10, 24), M('#ffc62e'), 0, 0.82, 0, you).rotation.x = Math.PI / 2
const mark = new T.Mesh(new T.RingGeometry(0.9, 1, 48), new T.MeshBasicMaterial({ color: '#ff5a45', transparent: true })), fill = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: '#ff5a45', transparent: true, opacity: 0.4 })); for (const q of [mark, fill]) { q.rotation.x = -Math.PI / 2; q.position.set(0, 0.02, 2); S.add(q) }
const hud = document.createElement('div'); hud.style.cssText = 'position:fixed;inset:18px 10% auto;font:15px system-ui;color:#fff;text-align:center'; hud.innerHTML = '<div style="height:9px;background:#0008"><i style="display:block;height:100%;background:#ff5a45"></i></div><p style="margin-top:10px"></p>'; document.body.append(hud)
r.setAnimationLoop(now => {
  const s = next(now), u = s.t - s.at, warn = s.state === 'warn', open = s.state === 'open', back = warn ? Math.min(1, u / 14) : 0, slam = s.state === 'strike' ? 1 : open ? Math.max(0, 1 - u / 30) : 0, d = s.t - s.dodge, w = s.t - s.swing
  boss.position.y = Math.sin(now / 500) * 0.05 - (open ? 0.18 : 0); boss.rotation.x = -back * 0.22 + slam * 0.3; stone.emissive.set(w < 6 ? '#803020' : '#000'); eye.color.set(open ? '#7ff0ff' : s.phase === 2 ? '#ff5a45' : '#ffc62e'); eye.emissive.copy(eye.color)
  fists.forEach((f, i) => f.position.set((i ? 1.6 : -1.6) * (1 - slam * 0.75), 1.3 + back * 2.1 - slam * 0.9, 0.4 + slam * 2.7))
  you.position.set(d < 26 ? -Math.sin((d / 26) * Math.PI) * 1.9 : 0, 0, 2 - (w < 14 ? Math.sin((w / 14) * Math.PI) * 0.9 : 0)); you.rotation.z = d < 26 ? Math.sin((d / 26) * Math.PI) * 0.5 : 0; you.visible = s.t - s.hurt > 50 || (s.t >> 2) % 2 === 0
  mark.visible = fill.visible = warn; fill.scale.setScalar(Math.max(0.01, u / (s.phase === 2 ? WARN - 10 : WARN)))
  cam.position.set(Math.sin(now / 3000) * 0.4, 3.1, cam.aspect < 1 ? 10 : 7.4); cam.lookAt(0, 1.35, 0); hud.firstChild.firstChild.style.width = s.hp + '%'; hud.lastChild.textContent = s.over === 'win' ? 'Cleared' : s.over ? 'Defeated' : 'Hull ' + s.hull + '.  Dodge: Shift or tap left.  Strike: Space or tap right.'; r.render(S, cam)
})
