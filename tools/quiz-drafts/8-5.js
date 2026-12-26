const { round, choices, told } = L;
const degN = v => `<span class="big-word">${v}°</span>`, dOpts = (r, wrong) => choices(r, [...wrong, r + 10, r - 10, r + 20, r - 20].filter(x => x > 0 && x <= 180), degN);
const anySize = h => { for (;;) { const d = h ? ri(3, 16) * 10 + 5 : ri(2, 16) * 10; if (Math.abs(d - 90) > 5) return d; } }, way = side => side === 'right' ? 'ขวา' : 'ซ้าย';
// which marked point makes the angle
function qA(h = 1) {
  const d = anySize(h), side = pick(['right', 'left']), t = tOf(d, side), n = letters(4), marks = [t, 180 - t, t + 10, t - 10].map((x, i) => ({ t: x, n: n[i] }));
  return {
    ask: `จะสร้าง ∠ABC ขนาด ${d}° ต้องทำจุด C ที่จุดใด`, pic: baseOnly(side, marks), opts: shuffle(marks.map((m, i) => ({ html: `<span class="big-word">${m.n}</span>`, ok: i === 0 }))),
    explain: `รังสี BA ชี้${way(side)} จึงนับ${scaleFor(side)}จาก 0 ไปถึง ${d} คือจุด ${n[0]}`, after: protractor({ angle: { deg: d, side }, names: ['A', 'B', 'C'], read: side === 'right' ? 'in' : 'out' }), review: `${d}° (รังสี BA ชี้${way(side)}) → นับ${side === 'right' ? 'วงใน' : 'วงนอก'}`
  };
}
// the steps, mixed up: which order is right
function qB(h = 1) {
  const mixed = shuffle([0, 1, 2, 3]), L4 = ['ก', 'ข', 'ค', 'ง'], order = [0, 1, 2, 3].map(s => L4[mixed.indexOf(s)]), swap = (i, j) => { const a = order.slice(); [a[i], a[j]] = [a[j], a[i]]; return a; }, d = anySize(h);
  return {
    ask: told(`จะสร้าง ∠ABC ขนาด ${d}° ต้องเรียงขั้นตอนอย่างไร${mixed.map((s, i) => `<br>${L4[i]}) ${STEPS[s]}`).join('')}`), pic: '',
    opts: choices(order, shuffle([swap(0, 1), swap(1, 2), swap(2, 3), swap(0, 3)]), x => `<span class="eqs">${x.join(' ')}</span>`),
    explain: STEPS.map((s, i) => `${i + 1}. ${s}`).join(' · '), review: `เรียงขั้นตอน: ${STEPS.map((s, i) => `${i + 1}. ${s}`).join(' ')}`, key: `order ${mixed}`
  };
}
// a ray inside the angle just made
function qC(h = 1) {
  const whole = anySize(h) + (h ? 0 : 0), a = h ? ri(11, whole - 11) : ri(1, whole / 10 - 1) * 10, b = whole - a;
  return {
    ask: told(`สร้าง ∠ABC ขนาด ${whole}° แล้วลากรังสี BD ไว้ข้างในมุม ให้ ∠ABD = ${a}° แล้ว ∠DBC มีขนาดกี่องศา`), pic: shape({ arms: [{ d: 0, n: 'A', side: -1 }, { d: a, n: 'D' }, { d: whole, n: 'C' }], v: 'B', ray: true, arcs: [[0, 1, 'hot'], [1, 2, 'blue']], arcR: 34, square: false }),
    opts: dOpts(b, shuffle([whole + a, a, Math.abs(180 - whole), 180 - a]).filter(x => x !== b)), explain: `เอามุมทั้งหมดลบมุมที่รู้แล้ว ${whole} − ${a} = <b>${b}°</b>`, review: `${whole}° − ${a}° = ${b}°`
  };
}
// counted on the wrong scale
function qD(h = 1) {
  const d = anySize(h), side = pick(['right', 'left']), got = 180 - d;
  return {
    ask: told(`ขุนจะสร้างมุม ${d}° แต่<b>นับผิดวง</b> ทำจุด C ตรงเลข ${d} ของ${side === 'right' ? OUT : IN} มุมที่ได้${h ? '<b>ต่างจาก</b>ที่ตั้งใจไว้' : 'มีขนาด'}กี่องศา`), pic: baseOnly(side),
    opts: h ? dOpts(Math.abs(d - got), [got, d, 90]) : dOpts(got, shuffle([d, got + 10, got - 10, 90])),
    explain: `จุดเดียวกัน เลขสองวงรวมกันได้ 180 เสมอ จึงได้ 180 − ${d} = ${got}°${h ? ` ต่างกัน ${Math.max(d, got)} − ${Math.min(d, got)} = <b>${Math.abs(d - got)}°</b>` : ''}`,
    after: protractor({ angle: { deg: got, side }, names: ['A', 'B', 'C'], read: side === 'right' ? 'in' : 'out' }), review: `นับผิดวง: ได้ ${got}° แทน ${d}°${h ? ` ต่างกัน ${Math.abs(d - got)}°` : ''} (ชี้${way(side)})`
  };
}
// easy to hard: qA, qB, qC, qD
