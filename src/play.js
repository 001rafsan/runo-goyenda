// What RUNO Goyendagiri shows: your notebook (who, what, where still possible), clue cards in your hand, where to go, accuse buttons
import { CATS, CATN, WHO, WHAT, WHERE, THANA, PLACES, nameOf } from './engine.js';
import { COL } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), CC = ['r', 'y', 'g'];
const card = (id, key) => id < 0 ? { id: key, c: 'x', v: 'back' } : { id, c: CC[Math.floor(id / 6)], v: id };
const placeName = to => to === THANA ? 'থানা' : WHERE[to];
export default {
  tapRolls: false,
  badge: (G, p) => bn(G.seen[p].length),
  made: (G, p) => !G.out[p] && G.seen[p].length === Math.max(...G.seen.map(s => s.length)) && G.seen[p].length > 0,
  color: (G, p) => COL[p],
  status(G, p, me, on) { if (G.out[p]) return 'মামলা থেকে বাদ'; if (on && !G.over) return 'তদন্ত করছে'; return `${placeName(G.pos[p])}-এ`; },
  score(G, name, me) {
    let h = `<b>রাউন্ড ${bn(Math.min(G.round, G.rounds))}/${bn(G.rounds)}</b> · তুমি ${placeName(G.pos[me])}-এ · ${bn(G.seen[me].length)}টা সূত্র`;
    if (G.out[me] && !G.over) h += '<br>ভুল অভিযোগ: তুমি মামলা থেকে বাদ';
    else if (!G.over && G.turn === me) h += G.moves().some(m => m.t === 'accuse') ? '<br>সন্দেহ ছোট হয়ে এসেছে: অভিযোগ করবে, না আরও খুঁজবে?' : '<br>জ্বলজ্বলে জায়গায় যাও: সেখানে সূত্র খোঁজো';
    return h;
  },
  info(G, me) {
    if (G.over) return `<h4>আসল ঘটনা</h4>${WHO[G.sol[0]]} চুরি করেছে <b>${WHAT[G.sol[1] - 6]}</b>, ${WHERE[G.sol[2] - 12]}-এ`;
    const rows = [0, 1, 2].map(c => { const left = G.left(me, c); return `<b>${CATN[c]}:</b> ${left.length <= 3 ? left.map(nameOf).join(', ') : bn(left.length) + ' জন/টা সন্দেহে'}`; });
    return `<h4>নোটবই</h4>${rows.join('<br>')}`;
  },
  cards(G, me) { return { hands: G.seen.map((list, q) => q === me ? list.map(id => card(id)) : list.map((_, k) => card(-1, 'x' + q + '-' + k))) }; },
  buttons(G, me) {
    if (G.over || G.turn !== me) return [];
    const go = G.targets(me).map(to => ({ label: to === G.pos[me] ? 'এখানেই খোঁজো' : placeName(to), a: { t: 'go', to }, cls: to === THANA ? 'blue' : '' }));
    const acc = G.moves().filter(m => m.t === 'accuse').map(m => ({ html: `অভিযোগ!<small>${WHO[m.s]} · ${WHAT[m.i - 6]} · ${WHERE[m.w - 12]}</small>`, a: m, cls: 'red' }));
    return [...acc, ...go];
  },
  botWait: () => 800,
  why: () => 'এখন তোমার পালা নয়',
  async show(ctx, p, a, res) {
    const { sfx, me } = ctx; if (!res) return;
    if (res.t === 'go') {
      if (res.to === THANA) { sfx.tick(); ctx.say(p, 'থানায় ফিরলাম', ''); }
      else {
        sfx.card(); const n = res.found.length + (res.grill?.id != null ? 1 : 0);
        ctx.say(p, n ? `${bn(n)}টা সূত্র!` : 'কিছুই পেলাম না', n ? 'joy' : 'cry');
        if (res.grill) ctx.toast(`${ctx.name(p)} জেরা করল ${ctx.name(res.grill.from)}-কে`);
        if (p === me && res.found.length && res.found[0] >= 0) ctx.note([...res.found, ...(res.grill?.id != null ? [res.grill.id] : [])].map(nameOf).join(', ') + ': এরা নির্দোষ');
      }
    } else if (res.t === 'accuse') {
      sfx.whoosh(); ctx.burst('অভিযোগ!', '#ffe14a'); ctx.say(p, `${WHO[res.s]}, ${WHAT[res.i - 6]}, ${WHERE[res.w - 12]}!`, ''); await ctx.sleep(1100);
      if (res.ok) { sfx.win(); ctx.burst('ধরা পড়েছে!', '#7dff8a'); ctx.act(p, 'joy', 2); } else { sfx.lose(); ctx.burst('ভুল!', '#ff5a6e'); ctx.act(p, 'cry', 1.5); }
    }
    await ctx.sleep(150);
  },
  end(G) {
    const rows = [...Array(G.n).keys()].sort((a, b) => (G.winners.includes(b) - G.winners.includes(a)) || G.seen[b].length - G.seen[a].length).map(p => [p, G.winners.includes(p) ? 'জয়ী' : G.out[p] ? 'ভুল অভিযোগ' : 'হার', `${bn(G.seen[p].length)}টা সূত্র`]);
    return { title: G.why === 'solved' ? null : G.why === 'time' ? 'সময় শেষ!' : null, rows, goal: `${WHO[G.sol[0]]} · ${WHAT[G.sol[1] - 6]} · ${WHERE[G.sol[2] - 12]}` };
  },
};
