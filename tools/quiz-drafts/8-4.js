const { round, choices, told } = L;
const dOpts = (r, wrong) => choices(r, [...wrong, r + 10, r - 10, r + 5, r - 5, r + 20].filter(x => x > 0 && x <= 180), deg);
const kindOpts = d => KINDS.map(k => ({ html: txt(KIND[k]), ok: k === kindOf(d) }));
// read the protractor: one arm on 0, or (hard) neither arm on 0
function qA(h = 1) {
  const n = letters(3), name = '∠' + n.join('');
  if (!h) {
    const d = pick([ri(2, 17) * 10 + 5, ri(2, 16) * 10].filter(x => x !== 90)), side = pick(['right', 'left', 'left']);
    return { ask: `${name} มีขนาดกี่องศา`, pic: onProt(d, side, { names: n }), opts: dOpts(d, [180 - d, ...shuffle([d + 10, d - 10, d + 5, d - 5])]), explain: `${readHow(d, side)} (${KIND[kindOf(d)]})`, after: onProt(d, side, { names: n, read: side === 'right' ? 'in' : 'out' }), review: `${name} = ${d}° (อ่าน${side === 'right' ? 'วงใน' : 'วงนอก'})`, key: `read ${d} ${side}` };
  }
  const a = ri(2, 9) * 10, d = ri(3, Math.min(12, 16 - a / 10)) * 10, b = a + d;
  return { ask: `${name} มีขนาดกี่องศา`, pic: protractor({ two: [a, b], names: n }), opts: dOpts(d, shuffle([b, 180 - b, 180 - a, a])), explain: `ไม่มีแขนข้างไหนอยู่ที่ 0 จึงอ่านทั้งสองแขนด้วย${IN} ได้ ${a}° กับ ${b}° แล้วลบกัน ${b} − ${a} = <b>${d}°</b>`, review: `จาก ${a}° ถึง ${b}° → ${d}°` };
}
// two sizes put together: what kind comes out
function qB(h = 1) {
  const s = pick([ri(60, 85), 90, ri(95, 170), ri(95, 170), 180]), a = h ? ri(17, s - 17) : ri(2, Math.floor(s / 10) - 1) * 10, b = s - a;
  return { ask: told(`มุม ${a}° กับมุม ${b}° วางติดกัน รวมกันเป็นมุมชนิดใด`), pic: '', opts: kindOpts(s), explain: `${a} + ${b} = ${s}° ${KIND[kindOf(s)]}มีขนาด${SIZE[kindOf(s)]}`, review: `${a}° + ${b}° = ${s}° → ${KIND[kindOf(s)]}` };
}
// which row is all acute / all obtuse
function qC(h = 1) {
  const want = pick(['acute', 'obtuse']), near = h ? 6 : 40, seen = new Set();
  const make = k => { for (;;) { const d = k === 'acute' ? ri(h ? 80 : 10, 89) - (h && Math.random() < .5 ? 60 : 0) : k === 'obtuse' ? (h && Math.random() < .5 ? ri(170, 179) : ri(91, 91 + near)) : k === 'right' ? 90 : 180; if (k === 'right' || k === 'straight' || !seen.has(d)) { seen.add(d); return d; } } };
  const other = want === 'acute' ? ['right', 'obtuse'] : ['straight', 'acute', 'right'], row = bad => shuffle([0, 1, 2].map(i => make(i < bad ? pick(other) : want))), rows = [row(0), row(1), row(1), row(1)], show = r => `<span class="deg">${r.map(d => d + '°').join('&ensp;')}</span>`;
  return { ask: `ข้อใดเป็น<mark>${KIND[want]}ทุกมุม</mark>`, pic: '', opts: shuffle(rows.map((r, i) => ({ html: `<span class="eqs">${show(r)}</span>`, ok: i === 0 }))), explain: `${KIND[want]}มีขนาด${SIZE[want]} (90° เป็นมุมฉาก 180° เป็นมุมตรง)`, review: `${KIND[want]}ทุกมุม: ${rows[0].map(d => d + '°').join(' ')}` };
}
// a straight or right angle split in two, or in three
function qD(h = 1) {
  const n = letters(5), v = n[4], whole = h || Math.random() < .6 ? 180 : 90, name = (i, j) => `∠${n[i]}${v}${n[j]}`;
  const a = whole === 90 ? ri(21, 69) : h ? ri(31, 75) : ri(31, 149), c = h ? ri(31, 149 - a) : 0, last = whole - a - c, at = [0, a, ...(h ? [a + c] : []), whole];
  const pic = shape({ arms: at.map((d, i) => ({ d, n: n[i], side: i ? 1 : -1 })), v, arcs: at.slice(1).map((_, i) => [i, i + 1, i % 2 ? 'blue' : 'hot']), arcR: 34, square: false }), k = at.length - 1;
  return {
    ask: told(`${name(0, k)} เป็น${whole === 180 ? 'มุมตรง' : 'มุมฉาก'} ${name(0, 1)} = ${a}°${h ? ` และ ${name(1, 2)} = ${c}°` : ''} แล้ว ${name(k - 1, k)} มีขนาดกี่องศา`), pic,
    opts: dOpts(last, shuffle([h ? whole - a : (whole === 180 ? 90 : 180) - a, h ? a + c : a, last + 10, last - 10]).filter(x => x !== last)),
    explain: `${whole === 180 ? 'มุมตรง' : 'มุมฉาก'}มีขนาด ${whole}° จึงได้ ${whole} − ${a}${h ? ` − ${c}` : ''} = <b>${last}°</b>`, review: `${whole}° − ${a}°${h ? ` − ${c}°` : ''} = ${last}°`
  };
}
// easy to hard: qC, qB, qA, qD
