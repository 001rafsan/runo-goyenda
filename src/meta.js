// What the menu, the rules page and the clue cards of RUNO Goyendagiri say and look like
import { nameOf } from './engine.js';
// the middle of a clue card, drawn around (0, 0): a person, a bag, a house. extrude() calls it twice: ink shadow, then white
const icon = cat => (g, shadow) => {
  const s = 92; g.save(); g.lineWidth = 12;
  if (cat === 0) { g.beginPath(); g.arc(0, -s * .62, s * .45, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s * .95, s * .95); g.quadraticCurveTo(0, -s * .35, s * .95, s * .95); g.closePath(); g.fill(); g.stroke(); }
  else if (cat === 1) { g.beginPath(); g.roundRect(-s * .9, -s * .3, s * 1.8, s * 1.25, s * .22); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -s * .3, s * .48, Math.PI, 0); g.stroke(); if (!shadow) { g.fillStyle = '#f5c518'; g.beginPath(); g.arc(0, s * .32, s * .3, 0, 7); g.fill(); g.stroke(); } }
  else { g.beginPath(); g.moveTo(-s * 1.05, 0); g.lineTo(0, -s * .95); g.lineTo(s * 1.05, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.rect(-s * .78, 0, s * 1.56, s * .95); g.fill(); g.stroke(); if (!shadow) { g.fillStyle = '#17161a'; g.fillRect(-s * .2, s * .35, s * .4, s * .6); } }
  g.restore();
};
const SHORT = ['রহিম', 'বকুল', 'কালু', 'পণ্ডিত', 'সুরুজ', 'বদু', 'হার', 'থালা', 'ঘড়ি', 'বাক্স', 'দলিল', 'মণি', 'বটতলা', 'পোস্ট অফিস', 'চা-দোকান', 'ধানক্ষেত', 'পুকুরপাড়', 'স্টেশন'];
const PI = Math.PI, SUBS = { W: 'কে?', I: 'কী?', P: 'কোথায়?' };
export default {
  // the menu's mood (vibe.js) and the game's own place (public/home)
  vibe: { name: 'goyenda', motif: 'smoke', start: 'তদন্ত শুরু', line: 'বাতিটা জ্বালাও, সূত্রগুলো সাজাও', vars: { hot: '#d8ab5c', ink: '#1a0f02', r: '2px', skew: '0deg', track: '-.02em', case: 'uppercase' }, keys: [['Enter', 'শুরু'], ['← →', 'কতজন'], ['Esc', 'মেনু']] },
  home: { bg: '#07070a', ember: '#ffd9a0', glow: [0.9, 0.6, 0.25], core: [1, 0.85, 0.55] },
  key: 'goyenda', tag: 'GOYENDA', top: 'WHO · WHAT · WHERE', piece: 'সূত্র',
  showcase: [['r', 0], ['y', 6], ['g', 12], ['r', 3], ['y', 9], ['g', 15], ['r', 1], ['y', 7], ['g', 13], ['x', 'back']],
  toss: [['r', 2], ['y', 8], ['g', 14], ['r', 4], ['y', 10], ['g', 16], ['r', 5], ['y', 11]],
  face(g, c, v, K) { const id = +v, cat = Math.floor(id / 6); K.card(c, icon(cat), String(id % 6 + 1), SHORT[id] || nameOf(id)); },
  modes: { 2: 'দুই গোয়েন্দা', 3: 'তিন গোয়েন্দা', 4: 'চার গোয়েন্দা' },
  look: {
    classic: {
      2: { title: 'CASE', chip: 'দুই গোয়েন্দার দৌড়', light: ['#c4142f', '#1559c9'], extra: ['জেরা', 'একই জায়গায় দেখা হলে একটা সূত্র কেড়ে নাও।'] },
      3: { title: 'CLUES', chip: 'তিনজনের তদন্ত', light: ['#d9a400', '#1a8f3c'], extra: ['নোটবই', 'যা দেখেছ, নোটবইয়ে কাটা পড়ে।'] },
      4: { title: 'MYSTERY', chip: 'চারজনের তদন্ত', light: ['#7c3aed', '#c4142f'], extra: ['অভিযোগ', 'ভুল অভিযোগে মামলা থেকে বাদ।'] },
    },
    quick: {
      2: { title: 'HUNCH', chip: 'দ্রুত · দুজন', light: ['#0f86b8', '#c21f6e'], extra: ['৫×৩', 'পাঁচ সন্দেহভাজন, পাঁচ জিনিস, পাঁচ জায়গা।'] },
      3: { title: 'TRAIL', chip: 'দ্রুত · তিনজন', light: ['#d11f2a', '#1a8f3c'], extra: ['১৬ রাউন্ড', 'ছোট মামলা।'] },
      4: { title: 'ALIBI', chip: 'দ্রুত · চারজন', light: ['#1559c9', '#d9a400'], extra: ['১৬ রাউন্ড', 'কে আগে ধরবে?'] },
    },
  },
  variants: {
    classic: { name: 'ক্লাসিক', cards: '৬ সন্দেহভাজন, ৬টা জিনিস, ৬টা জায়গা, ২৪ রাউন্ড।', last: ['জয়', 'সঠিক অভিযোগ: কে, কী, কোথায়।'], word: 'MYSTERY' },
    quick: { name: 'দ্রুত', cards: '৫ সন্দেহভাজন, ৫টা জিনিস, ৫টা জায়গা, ১৬ রাউন্ড।', last: ['জয়', 'সঠিক অভিযোগ: কে, কী, কোথায়।'], word: 'HUNCH' },
  },
  rules: `<li>গ্রামে চুরি! কে চুরি করেছে, কী চুরি হয়েছে, কোথায়: এই তিনটে উত্তর লুকোনো।</li>
<li>বাকি সব কার্ড (নির্দোষ লোক, যা চুরি হয়নি, যেখানে ঘটেনি) গ্রামের ছয় জায়গায় উল্টো করে রাখা: এগুলো <b>সূত্র</b>।</li>
<li>পালায় পাশের জায়গায় যাও, একই জায়গায় থাকো, বা থানায় যাও (থানা থেকে যেকোনো জায়গায় যাওয়া যায়)।</li>
<li>জায়গায় পৌঁছে খোঁজার ছক্কা: ১-২ একটা, ৩-৫ দুটো, ৬ তিনটে সূত্র গোপনে পড়ো। তোমার পড়া সূত্র হাতে কার্ড হয়ে থাকে।</li>
<li><b>জেরা</b>: যেখানে গেলে সেখানে আরেক গোয়েন্দা থাকলে তার জানা একটা সূত্র তুমিও জেনে যাও।</li>
<li>সন্দেহ ৪টা সম্ভাবনায় নামলে <b>অভিযোগ</b> করা যায়। ঠিক হলে জয়; ভুল হলে মামলা থেকে বাদ।</li>
<li class="rm">ক্লাসিক: ৬×৩ কার্ড, ২৪ রাউন্ড।</li><li class="rc">দ্রুত: ৫×৩ কার্ড, ১৬ রাউন্ড।</li>
<li>সবাই বাদ পড়ে একজন বাকি থাকলে সে জেতে। রাউন্ড শেষ হলে যার সূত্র বেশি।</li>`,
};
