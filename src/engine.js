// RUNO Goyendagiri (গোয়েন্দাগিরি): a theft in the village. Who took what, and where? Pure rules: no screen, no network.
// Every card that is NOT the answer lies face down at the six places of the village ring. Walk to a place and search it:
// you roll the search die (1-2: one clue, 3-5: two, 6: three) and secretly read that many clue cards there. Meet another detective at a place and you question them: one of their clues becomes yours.
// Accuse when you know: right, and you win; wrong, and you are out of the case. 2 to 4 detectives, each for themselves.
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const WHO = ['মালী রহিম', 'রাঁধুনি বকুল', 'দারোয়ান কালু', 'পণ্ডিতমশাই', 'মাঝি সুরুজ', 'ফেরিওয়ালা বদু'];
export const WHAT = ['সোনার হার', 'রুপোর থালা', 'পুরনো ঘড়ি', 'হাতির দাঁতের বাক্স', 'জমির দলিল', 'নীলকান্ত মণি'];
export const WHERE = ['বটতলা', 'পোস্ট অফিস', 'চায়ের দোকান', 'ধানক্ষেত', 'পুকুরপাড়', 'রেলস্টেশন'];
export const CATS = [WHO, WHAT, WHERE], CATN = ['কে', 'কী', 'কোথায়'], PLACES = 6, THANA = -1;
export const RULES = { classic: { size: 6, per: 2, rounds: 24 }, quick: { size: 5, per: 2, rounds: 16 } };
export const catOf = id => Math.floor(id / 6), idxOf = id => id % 6, nameOf = id => CATS[catOf(id)][idxOf(id)];

export class Game {
  constructor({ n = 2, rnd = Math.random, rules = 'classic' } = {}) {
    n = Math.max(2, Math.min(4, n | 0)); const R = RULES[rules] || RULES.classic;
    Object.assign(this, { n, rnd, rules, size: R.size, per: R.per, rounds: R.rounds, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'play',
      pos: Array(n).fill(THANA), seen: [...Array(n)].map(() => []), out: Array(n).fill(false), last: null, why: '' });
    const pick = () => Math.floor(rnd() * R.size); this.sol = [pick(), 6 + pick(), 12 + pick()];
    const deck = []; for (let c = 0; c < 3; c++) for (let i = 0; i < R.size; i++) { const id = c * 6 + i; if (!this.sol.includes(id)) deck.push(id); }
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    this.at = [...Array(PLACES)].map(() => []); deck.forEach((id, k) => this.at[k % PLACES].push(id));
    this.turn = Math.floor(rnd() * n); this.first = this.turn;
  }
  places() { return this.size; } // quick uses only the first five places on the map's list of answers, but all six spots hold clues
  targets(p) { const at = this.pos[p]; if (at === THANA) return [...Array(PLACES).keys()]; return [...new Set([at, (at + 1) % PLACES, (at + PLACES - 1) % PLACES, THANA])]; }
  left(p, c) { return [...Array(this.size).keys()].map(i => c * 6 + i).filter(id => !this.seen[p].includes(id)); } // who/what/where still possible for p
  moves() {
    if (this.over) return []; const p = this.turn, m = this.targets(p).map(to => ({ t: 'go', to }));
    const L = [0, 1, 2].map(c => this.left(p, c)); if (L[0].length * L[1].length * L[2].length <= 4) for (const s of L[0]) for (const i of L[1]) for (const w of L[2]) m.push({ t: 'accuse', s, i, w });
    return m;
  }
  act(p, a) {
    if (this.over || p !== this.turn || !a) return false;
    if (a.t === 'go') {
      if (!this.targets(p).includes(a.to)) return false;
      const res = { t: 'go', from: this.pos[p], to: a.to, found: [] }; this.pos[p] = a.to;
      if (a.to !== THANA) {
        const fresh = this.at[a.to].filter(id => !this.seen[p].includes(id)), d = 1 + Math.floor(this.rnd() * 6), luck = d <= 2 ? 1 : d <= 5 ? 2 : 3; res.die = d; this.die = d;
        for (let k = 0; k < luck && fresh.length; k++) { const id = fresh.splice(Math.floor(this.rnd() * fresh.length), 1)[0]; this.seen[p].push(id); res.found.push(id); }
        const there = [...Array(this.n).keys()].filter(q => q !== p && this.pos[q] === a.to && !this.out[q]);
        for (const q of there) { const can = this.seen[q].filter(id => !this.seen[p].includes(id)); if (can.length) { const id = can[Math.floor(this.rnd() * can.length)]; this.seen[p].push(id); res.grill = { from: q, id }; break; } else res.grill = { from: q, id: null }; }
        res.n = res.found.length + (res.grill?.id != null ? 1 : 0);
      }
      this.seen[p].sort((x, y) => x - y); this.last = { p, ...res, found: undefined, grill: res.grill ? { from: res.grill.from } : undefined }; this.pass(res); return res;
    }
    if (a.t === 'accuse') {
      const s = a.s | 0, i = a.i | 0, w = a.w | 0; if (catOf(s) !== 0 || catOf(i) !== 1 || catOf(w) !== 2) return false;
      const ok = s === this.sol[0] && i === this.sol[1] && w === this.sol[2], res = { t: 'accuse', s, i, w, ok };
      this.last = { p, ...res };
      if (ok) { this.finish([p], 'solved'); res.end = true; return res; }
      this.out[p] = true; const live = [...Array(this.n).keys()].filter(q => !this.out[q]);
      if (live.length === 1) { this.finish(live, 'last'); res.end = true; return res; }
      this.pass(res); return res;
    }
    return false;
  }
  pass(res) {
    let q = this.turn; do { q = (q + 1) % this.n; if (q === this.first) this.round++; } while (this.out[q]);
    if (this.round > this.rounds) { const best = Math.max(...this.seen.map((s, k) => this.out[k] ? -1 : s.length)); this.finish([...Array(this.n).keys()].filter(k => !this.out[k] && this.seen[k].length === best), 'time'); res.end = true; return; }
    this.turn = q;
  }
  finish(w, why) { this.phase = 'over'; this.over = true; this.why = why; this.winners = w; this.winner = w[0]; this.turn = this.winner; this.gained = why === 'solved' ? 60 + (this.rounds - this.round) * 3 : 25; this.prize = this.gained; }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
// what a detective may see: the answer only at the end, clue cards only the ones they have read, other detectives' clues only as a count
export function viewFor(g, me) {
  const s = g.snapshot(); if (!g.over) s.sol = [-1, -1, -1];
  const mine = new Set(g.seen[me] || []); s.at = g.at.map(list => list.map(id => mine.has(id) || g.over ? id : -1));
  s.seen = g.seen.map((list, q) => q === me || g.over ? list : list.map(() => -1)); return s;
}
export const publicResult = (g, x, me, p) => x && x.t === 'go' && me !== p ? { ...x, found: x.found.map(() => -1), grill: x.grill ? { from: x.grill.from, id: x.grill.from === me ? x.grill.id : -1 } : undefined } : x;
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) { return g.over || p !== g.turn ? [] : g.moves(); }
// bots: walk to where the most unread clues are, question detectives who know more, accuse when sure (or bold when time is short)
export function think(g, rnd = Math.random) {
  if (g.over) return null; const p = g.turn, L = [0, 1, 2].map(c => g.left(p, c)), combos = L[0].length * L[1].length * L[2].length;
  const rivals = Math.max(0, ...g.seen.map((s, q) => q === p || g.out[q] ? 0 : s.length)), total = g.size * 3 - 3, late = g.round >= g.rounds - 2;
  if (combos === 1 || (combos <= 2 && (rivals >= total - 2 || late) && rnd() < .6) || (combos <= 4 && late && rnd() < .4)) { const r = k => L[k][Math.floor(rnd() * L[k].length)]; return { t: 'accuse', s: r(0), i: r(1), w: r(2) }; }
  const unread = to => to === THANA ? 0 : g.at[to].filter(id => !g.seen[p].includes(id)).length + [...Array(g.n)].reduce((s, _, q) => s + (q !== p && g.pos[q] === to && !g.out[q] && g.seen[q].length > g.seen[p].length ? 1 : 0), 0);
  const best2 = Math.max(...[...Array(PLACES).keys()].map(unread));
  let best = null, s = -1; for (const to of g.targets(p)) { let v = Math.min(unread(to), g.per + 1); if (to === THANA) v = best2 > 0 && g.targets(p).every(x => x === THANA || unread(x) === 0) ? .5 : -1; v += rnd() * .3; if (v > s) { s = v; best = to; } }
  return { t: 'go', to: best };
}
export function applyMove(g, p, a) { if (!a || (a.t !== 'go' && a.t !== 'accuse')) return false; return g.act(p, a); }
export function sanitize(m) { const t = String(m?.t || ''); if (t === 'go') { const to = m.to | 0; return to >= -1 && to < PLACES ? { t, to } : null; } if (t === 'accuse') { const c = v => Math.max(0, Math.min(17, v | 0)); return { t, s: c(m.s), i: c(m.i), w: c(m.w) }; } return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; return a.t === 'accuse' ? 2200 : 1300; }
export const GAME = { id: 'goyenda', min: 2, max: 4, modes: [2, 3, 4], mode: 2 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
