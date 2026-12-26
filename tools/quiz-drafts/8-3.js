const { round, choices, told } = L;
const bigNum = x => `<span class="big-word">${x}</span>`, kindOpts = d => KINDS.map(k => ({ html: txt(KIND[k]), ok: k === kindOf(d) }));
// turned any way, close to a right angle when hard
function qA(h = 1) {
  const d = h ? pick([ri(68, 76), 90, ri(104, 112), ri(150, 164), 180]) : pick([ri(30, 60), 90, ri(120, 145), 180]), rot = ri(1, 35) * 10, n = letters(3);
  return {
    ask: `∠${n.join('')} เป็นมุมชนิดใด`, pic: angle(d, { rot, names: n }), opts: kindOpts(d), explain: `หมุนรูปแล้วชนิดของมุมไม่เปลี่ยน ${why(d)}`,
    after: angle(d, { rot, names: n, paper: d < 180, svgCls: 'sm' }), review: `∠${n.join('')} เป็น${KIND[kindOf(d)]}`
  };
}
// the biggest or smallest angle: short arms on the big one
function qB(h = 1) {
  const s = ri(25, 45), gap = h ? 16 : 28, ds = [s, s + gap, s + 2 * gap, s + 3 * gap], big = Math.random() < .5, lens = big ? [130, 110, 95, 65] : [65, 95, 110, 130], r = big ? 3 : 0;
  return {
    ask: `มุมใด<mark>${big ? 'ใหญ่ที่สุด' : 'เล็กที่สุด'}</mark>`, pic: '', opts: shuffle(ds.map((d, i) => ({ html: angle(d, { rot: h ? ri(0, 35) * 10 : ri(-3, 3) * 10, len: lens[i] }), ok: i === r }))),
    explain: `ดูว่าแขนกาง<b>${big ? 'กว้าง' : 'แคบ'}</b>แค่ไหน ความยาวของแขนไม่เกี่ยวกับขนาดของมุม`, review: `มุม${big ? 'ใหญ่' : 'เล็ก'}ที่สุดดูที่แขนกาง ไม่ใช่ความยาวแขน`, key: `size ${big} ${h} ${ds}`
  };
}
// the clock, without a picture
const HOURS = { acute: [1, 2, 10, 11], right: [3, 9], obtuse: [4, 5, 7, 8], straight: [6] };
function qC(h = 1) {
  if (!h) {
    const x = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), y = ri(1, 4), t = (x + y) % 12;
    if (!t) return qC(h);
    const d = clockGap(t);
    return {
      ask: told(`ตอนนี้เวลา ${x} นาฬิกา <b>อีก ${y} ชั่วโมง</b> เข็มสั้นกับเข็มยาวจะทำมุมชนิดใด`), pic: '', opts: kindOpts(d),
      explain: `อีก ${y} ชั่วโมงเข็มสั้นชี้เลข ${t} ห่างจากเลข 12 อยู่ ${Math.min(t, 12 - t)} ช่อง (3 ช่อง = มุมฉาก, 6 ช่อง = มุมตรง) จึงเป็น${KIND[kindOf(d)]}`, after: clock(t), review: `${x} นาฬิกา อีก ${y} ชั่วโมง → ${KIND[kindOf(d)]}`
    };
  }
  const want = pick(['acute', 'obtuse', 'right']), r = pick(HOURS[want]), rest = shuffle(KINDS.filter(k => k !== want).flatMap(k => HOURS[k])).slice(0, 3);
  return {
    ask: told(`เวลาใดเข็มสั้นกับเข็มยาวทำ<b>${KIND[want]}</b>`), pic: '', opts: shuffle([r, ...rest].map((x, i) => ({ html: txt(`${x} นาฬิกา`), ok: i === 0 }))),
    explain: `${r} นาฬิกา เข็มห่างกัน ${Math.min(r, 12 - r)} ช่อง (น้อยกว่า 3 ช่อง = มุมแหลม, 3 ช่อง = มุมฉาก, 4 หรือ 5 ช่อง = มุมป้าน)`, after: clock(r), review: `${r} นาฬิกา → ${KIND[want]}`, key: `clock ${want} ${r} ${rest.sort()}`
  };
}
// count the acute / obtuse / right angles of a shape
function qD(h = 1) {
  const n = letters(5);
  for (;;) {
    const a = ri(20, 60), b = ri(20, 60), H = ri(90, 125), W = ri(170, 210);
    const P = pick(h ? [[[0, 0], [W, 0], [W - a, H], [b, H]], [[0, 0], [W, 0], [W - a, H], [0, H]], [[0, 0], [W, 0], [W + a, H], [a, H]], [[0, 0], [W, 0], [W, H * .6], [W / 2, H * 1.25], [0, H * .6]], [[0, 0], [W, 0], [W + a, H], [b, H]]] : [[[0, 0], [W, 0], [0, H]], [[0, 0], [W, 0], [W / 2 + a - 40, H + 30]], [[0, 0], [W * .6, 0], [W, H * .75]], [[0, 0], [W, 0], [W - a, H], [0, H]]]);
    const k = P.length, sz = P.map((p, i) => { const q = P[(i + 1) % k], r = P[(i + k - 1) % k], u = Math.atan2(q[1] - p[1], q[0] - p[0]), v = Math.atan2(r[1] - p[1], r[0] - p[0]); return Math.round((((v - u) * 180 / Math.PI) % 360 + 360) % 360 * 10) / 10; });
    if (sz.some(s => s !== 90 && Math.abs(s - 90) < 14 || s > 165)) continue;
    const want = pick(['acute', 'obtuse', ...(sz.includes(90) ? ['right'] : [])]), c = sz.filter(s => kindOf(s) === want).length, cx = P.reduce((s, p) => s + p[0], 0) / k, cy = P.reduce((s, p) => s + p[1], 0) / k;
    const list = sz.map((s, i) => `${n[i]} ${KIND[kindOf(s)]}`).join(' · ');
    return {
      ask: `มุมข้างในรูปนี้ เป็น<mark>${KIND[want]}</mark>กี่มุม`, pic: dots(P.map((p, i) => [Math.round(p[0]), Math.round(p[1]), n[i], Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI]), { closed: true }),
      opts: choices(c, shuffle([0, 1, 2, 3, 4].filter(x => x <= Math.max(k, 3))), x => bigNum(x + ' มุม')),
      explain: `ลองเอามุมกระดาษไปเทียบทีละมุม: ${list} จึงมี${KIND[want]} ${c} มุม`, review: `${list} → ${KIND[want]} ${c} มุม`, key: `count ${want} ${sz}`
    };
  }
}
// easy to hard: qA, qB, qC, qD
