const { round, choices, told } = L;
const bigNum = x => `<span class="big-word">${x}</span>`;
// symbol → which figure
function qA(h = 1) {
  const [a, b] = letters(2), want = h ? 'ray' : pick(['seg', 'ray', 'line']), back = Math.random() < .5, s = back ? b + a : a + b, d = h ? pick([0, 25, -25, 180, 155]) : 0;
  const mk = (k, n) => ({ html: fig(k, n, { len: 110, ext: 45, d }), k, s: n.join('') });
  // a ray from b through a is drawn the other way round
  const flip = (k, n) => ({ html: fig(k, n, { len: 110, ext: 45, d: d + 180 }), k, s: n.join('') });
  const list = [mk('seg', [a, b]), mk('line', [a, b]), mk('ray', [a, b]), flip('ray', [b, a])];
  const ok = x => x.k === want && (want !== 'ray' || x.s === s);
  return {
    ask: `รูปใดคือ ${sym(want, s)}`, pic: '', opts: shuffle(list.map(x => ({ html: x.html, ok: ok(x) }))),
    explain: want === 'ray' ? `รังสี ${s} ต้อง<b>เริ่มที่จุด ${s[0]}</b> แล้วผ่านจุด ${s[1]} ไปไม่สิ้นสุด` : why({ kind: want, n: [...s] }),
    review: `${nameOf(want, s)}${want === 'ray' ? ` เริ่มที่จุด ${s[0]}` : ''}`
  };
}
// figure → symbol, drawn in any direction
function qB(h = 1) {
  const f = randFig(h ? 'ray' : undefined), [a, b] = f.n;
  const all = f.kind === 'ray' ? [['ray', a + b], ['ray', b + a], ['seg', a + b], ['line', a + b]] : [[f.kind, a + b], ['ray', a + b], ['ray', b + a], [f.kind === 'seg' ? 'line' : 'seg', a + b]];
  return { ask: 'เขียนเป็นสัญลักษณ์ได้อย่างไร', pic: drawFig(f, h ? { d: pick([180, 160, 200, 215, 145, 90, 270]) } : {}), opts: shuffle(all.map((x, i) => ({ html: sym(...x), ok: i === 0 }))), explain: why(f), review: nameOf(f.kind, a + b) };
}
// how many segments
function qC(h = 1) {
  const n = letters(5), j = () => ri(-12, 12), type = pick(h ? ['line5', 'line4', 'cross', 'inner', 'inner2'] : ['line3', 'quad', 'diag', 'inner', 'line4']);
  let P, o, pairs;
  if (type.startsWith('line')) {
    const k = +type[4]; let x = 0;
    P = n.slice(0, k).map((c, i) => [i ? (x += ri(48, 80)) : 0, 0, c, 270]); o = { open: true };
    pairs = P.flatMap((p, i) => P.slice(i + 1).map((q, m) => [i, i + 1 + m]));
  } else if (type === 'inner' || type === 'inner2') {   // a triangle with lines from the top to points on the base
    const two = type === 'inner2', top = [100 + j(), 125, n[0], 90], base = [[0, 0, n[1], 225], [two ? 65 : 95 + j(), 0, n[2], 270], ...(two ? [[135, 0, n[3], 270]] : []), [205, 0, n[4], 315]];
    P = [top, ...base]; o = { closed: true, joins: two ? [[0, 2], [0, 3]] : [[0, 2]] };
    pairs = P.flatMap((p, i) => P.slice(i + 1).map((q, m) => [i, i + 1 + m]));
  } else {
    P = [[0, 0, n[0], 225], [180, 0, n[1], 315], [170 + j(), 115, n[2], 45], [10 + j(), 115, n[3], 135]];
    o = { closed: true, joins: type === 'diag' ? [[0, 2]] : type === 'cross' ? [[0, 2], [1, 3]] : [] };
    pairs = [[0, 1], [1, 2], [2, 3], [3, 0], ...o.joins];
  }
  const right = pairs.length, how = pairs.map(([a, b]) => P[a][2] + P[b][2]).join(', '), visible = type.startsWith('line') ? P.length - 1 : 0;
  return {
    ask: 'ในรูปนี้ มีส่วนของเส้นตรงที่<mark>เชื่อมจุดที่มีชื่อ</mark>ทั้งหมดกี่เส้น', pic: dots(P, o),
    opts: choices(right, [visible, right - 2, right + 1, right - 1, right + 2].filter(x => x > 0), bigNum),
    explain: `จับคู่จุดที่มีเส้นเชื่อมกันตรงๆ (นับเส้นยาวที่ผ่านจุดอื่นด้วย): ${how} รวม ${right} เส้น`, review: `${how} รวม ${right} เส้น`, key: `seg ${type} ${n.join('')}`
  };
}
// how many of three statements are true
const SAY = [
  ...TRUE.map(s => [s, 1]), ...FALSE.map(s => [s, 0]),
  ['เส้นตรงยาวต่อไปได้ทั้งสองทาง', 1], ['รังสียาวต่อไปได้ทางเดียว', 1], ['ส่วนของเส้นตรงเป็นส่วนหนึ่งของเส้นตรง', 1], ['รังสี PQ เริ่มที่จุด P แล้วผ่านจุด Q', 1], ['ขอบไม้บรรทัดเหมือนส่วนของเส้นตรง', 1],
  ['รังสียาวต่อไปได้ทั้งสองทาง', 0], ['เส้นตรงมีจุดปลาย 2 จุด', 0], ['ส่วนของเส้นตรงมีจุดปลาย 1 จุด', 0], ['รังสี PQ เริ่มที่จุด Q แล้วผ่านจุด P', 0], ['ส่วนของเส้นตรงวัดความยาวไม่ได้', 0]
];
function qD(h = 1) {
  const n = h ? 4 : 3, list = shuffle(SAY).slice(0, n), c = list.filter(x => x[1]).length;
  return {
    ask: told(`มีข้อความที่<b>ถูกต้อง</b>กี่ข้อ${list.map(([s], i) => `<br>${i + 1}) ${s}`).join('')}`), pic: '',
    opts: h ? choices(c, shuffle([0, 1, 2, 3, 4]), x => bigNum(x + ' ข้อ')) : [0, 1, 2, 3].map(x => ({ html: bigNum(x + ' ข้อ'), ok: x === c })),
    explain: list.map(([s, ok], i) => `${i + 1}) ${ok ? 'ถูก' : 'ผิด'}`).join(' · ') + ` จึงถูก ${c} ข้อ`,
    after: '<p class="hint">จุดปลาย: ส่วนของเส้นตรง 2 จุด, รังสี 1 จุด (ชื่อขึ้นต้นด้วยจุดปลาย), เส้นตรง ไม่มี · วัดความยาวได้เฉพาะส่วนของเส้นตรง</p>',
    review: list.map(([s, ok]) => `${ok ? 'ถูก' : 'ผิด'}: ${s}`).join(' · '), key: list.map(x => x[0]).sort().join()
  };
}
// easy to hard: qA, qB, qC, qD
