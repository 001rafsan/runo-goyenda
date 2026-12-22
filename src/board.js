// The village on the table: six places on a ring around the police station, face-down clue cards at each place,
// and a detective pawn for every player. Tap a glowing place (or the station) to go there.
import { THREE, PI, V, INK, ink, lights, slab, piece, clock, hop, pulse, boardRoot, hit, sign, inkText, rr, die as makeDie } from './kit3d.js';
import { WHERE, PLACES, THANA } from './engine.js';
import { L } from './scene.js';

export const COL = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705'];
const W = 6.8, D = 4.8, RAD = 1.75;
export const spot = i => i === THANA ? V(0, .13, 0) : V(Math.sin(i / PLACES * PI * 2) * RAD * 1.25, .13, -Math.cos(i / PLACES * PI * 2) * RAD);
const BN = '"Anek Bangla","Hind Siliguri",sans-serif';
function paint(g, w, h) {
  const k = w / W, P = v => [(v.x + W / 2) * k, (v.z + D / 2) * k];
  g.fillStyle = '#5c9a3e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 300; i++) g.fillRect((i * 97) % w, (i * 53) % h, 6, 3);
  g.strokeStyle = '#d9b77a'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= PLACES; i++) g.lineTo(...P(spot(i % PLACES))); g.stroke();
  g.lineWidth = 26; for (let i = 0; i < PLACES; i++) { g.beginPath(); g.moveTo(...P(spot(THANA))); g.lineTo(...P(spot(i))); g.stroke(); }
  g.strokeStyle = 'rgba(120,80,30,.4)'; g.lineWidth = 4; g.setLineDash([14, 12]); g.beginPath(); for (let i = 0; i <= PLACES; i++) g.lineTo(...P(spot(i % PLACES))); g.stroke(); g.setLineDash([]);
  const [cx, cy] = P(spot(THANA)); g.fillStyle = '#2f4f8a'; rr(g, cx - 92, cy - 62, 184, 124, 20); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.font = `700 40px ${BN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('থানা', cx, cy + 4);
  inkText(g, 'GOYENDAGIRI', w / 2, (D - .2) * k, 44, '#ffe14a');
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
}
export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .25), C = clock(); slab(root, W, D, paint, { edge: '#2c4a1e' });
  const pads = [], stacks = [];
  for (let i = 0; i < PLACES; i++) {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.52, .55, .1, 32), new THREE.MeshLambertMaterial({ color: '#f3e3bf' })), o = new THREE.Mesh(m.geometry, ink); o.scale.set(1.05, 1.3, 1.05); g.add(o, m); g.userData.m = m.material;
    const house = piece(['#d4142f', '#1f78e0', '#e0561a', '#1a9c48', '#0f86b8', '#7c3aed'][i], 'house', { scale: 1.2 }); house.position.set(.22, .05, -.18); g.add(house);
    const name = sign((c, w, h) => { c.fillStyle = '#fff'; rr(c, 4, 4, w - 8, h - 8, 18); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.font = `700 ${h * .5}px ${BN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(WHERE[i], w / 2, h / 2 + 3); }, { w: .95, h: .26, px: 256 });
    name.position.set(0, .62, 0); g.add(name); g.userData.name = name;
    g.position.copy(spot(i)).setY(.18); root.add(g); pads.push(g);
    const st = new THREE.Group(); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.2, .018, .28), new THREE.MeshLambertMaterial({ color: '#d4142f' })), co = new THREE.Mesh(c.geometry, ink); co.scale.setScalar(1.12); c.add(co); c.position.set(-.2 + k * .03, .25 + k * .022, .12 - k * .01); c.rotation.y = (k - 1.5) * .12; st.add(c); } st.position.copy(spot(i)); root.add(st); stacks.push(st);
  }
  const thana = new THREE.Mesh(new THREE.BoxGeometry(1.4, .06, .95), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })); thana.position.set(0, .2, 0); root.add(thana);
  const pawns = COL.map(c => { const o = piece(c, 'pawn', { scale: .7 }); root.add(o); return o; });
  const dice = makeDie(root, C, { size: .32 }); dice.mesh.position.set(-3, .3, 2.05);
  const glow = [...pads, thana];
  let state = null, me = 0, on = false;
  const slot = (G, p) => { const at = G.pos[p], others = [...Array(G.n).keys()].filter(q => G.pos[q] === at), k = others.indexOf(p), b = spot(at); return b.add(V(-.25 + k * .2, at === THANA ? .02 : .1, at === THANA ? .32 : .2)); };
  function place(G) {
    for (let p = 0; p < 4; p++) { const o = pawns[p]; o.visible = p < G.n && !G.out[p]; if (o.visible) o.position.copy(slot(G, p)); }
    stacks.forEach((st, i) => { const n = G.at[i].length, unread = G.at[i].filter(id => id < 0).length; st.children.forEach((c, k) => { c.visible = k < n; c.material.color.set(k < unread ? '#d4142f' : '#9a8f86'); }); });
  }
  function hl() {
    const G = state, can = on && G && !G.over && G.turn === me, ts = can ? new Set(G.targets(me)) : new Set();
    pads.forEach((g, i) => { g.userData.m.emissive.set(ts.has(i) ? '#6a5200' : '#000'); g.position.y = ts.has(i) ? .22 : .18; });
    pawns.forEach((o, p) => { o.userData.ring.visible = can && p === me; });
  }
  return {
    root,
    async sync(G, viewer, { instant = false, res } = {}) {
      me = viewer;
      if (!instant && res && state && res.t === 'go') { const p = state.turn, o = pawns[p]; const tmp = { ...state, pos: state.pos.map((x, q) => q === p ? res.to : x) }; await hop(C, o, slot(tmp, p), { h: .5, dur: .45 }); }
      if (!instant && res && state && res.t === 'accuse') { const o = pawns[state.turn], a = o.position.clone(); await hop(C, o, a, { h: .8, dur: .5 }); }
      state = G; place(G); hl();
    },
    hilite(G, viewer, v) { me = viewer; state = G; on = v; hl(); },
    pointer(type, { x, y, G, can, choose }) {
      if (!can || !on || !G || G.over || G.turn !== me) return type === 'move' ? '' : false;
      const i = hit(camera, glow, x, y), to = i === PLACES ? THANA : i, ok = i >= 0 && G.targets(me).includes(to);
      if (type === 'move') return ok ? 'pointer' : ''; if (type !== 'down' || !ok) return false; choose({ t: 'go', to }); return true;
    },
    async roll(v, ms) { await dice.roll(v, ms); },
    show(v) { dice.show(v); },
    screen(i) { const w = (i === THANA ? thana : pads[i]).getWorldPosition(V(0, 0, 0)).project(camera); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; },
    update(dt, T) { root.scale.setScalar(L.tall ? .86 : 1); root.position.z = L.tall ? -.5 : .25; C.update(dt); pulse(pawns, T); pads.forEach(g => g.userData.name.quaternion.copy(camera.quaternion).premultiply(root.quaternion.clone().invert())); },
    clear() { on = false; hl(); },
  };
}
