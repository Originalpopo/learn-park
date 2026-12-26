const { round, choices, told } = L;
const vOf = (...ds) => ds.reduce((s, d, i) => s + d * 10 ** (3 - i), 0);   // digits: ones, tenths, hundredths, thousandths
// wrong decimals: a zero dropped or slipped in, two digits swapped, the point moved
function zeroWrongs(v) {
  const [w, r] = fmt(v, 3).split('.'), mk = s => +w * 1000 + +(s + '000').slice(0, 3);
  return [...new Set([mk(r.replace('0', '')), mk('0' + r), mk(r[1] + r[0] + r[2]), mk(r[0] + r[2] + r[1]), ...shiftWrongs(v)])].filter(x => x !== v && x > 0);
}
function qA(h = 1) {
  const w = h ? ri(1, 3) : 0, n = h ? pick([ri(1, 9), ri(1, 9), ri(11, 99)]) : ri(2, 98), v = w * 1000 + n * 10, r = 1000 - v;
  if (!h) return {
    ask: 'ส่วนที่<mark>ไม่ได้ทาสี</mark> เขียนเป็นทศนิยมได้เท่าไร', pic: `<div class="fig">${grid(n)}</div>`,
    opts: opts(r, [v, r + 100, r - 100, r + 10, r - 10, r + 20]),
    explain: `ทั้งหมด 100 ช่อง ทาสีไป ${n} ช่อง เหลือ 100 − ${n} = ${100 - n} ช่อง คือ ${frac(100 - n, 100)} = ${dn(r)}`, review: `ทาสี ${n} ช่อง ไม่ได้ทา ${frac(100 - n, 100)} = ${dn(r)}`
  };
  return {
    ask: 'ส่วนที่ทาสี เขียนเป็นทศนิยมได้เท่าไร', pic: `<div class="fig">${grids(v)}</div>`,
    opts: opts(v, [n < 10 ? w * 1000 + n * 100 : v + 10, w * 1000 + n, (w + 1) * 1000 + n * 10, v + 100, v + 10]),
    explain: `เต็ม ${w} แผ่น กับอีก ${n} ช่องจาก 100 ช่อง คือ ${w} กับ ${frac(n, 100)} จึงเป็น ${dn(v)}${n < 10 ? ' (หลักส่วนสิบเป็น 0)' : ''}`, review: `เต็ม ${w} แผ่น กับ ${n} ช่อง = ${dn(v)}`
  };
}
// reading, with zeros in awkward places
function qB(h = 1) {
  const w = h ? pick([ri(10, 99), ri(100, 999), ri(1, 9) * 100 + ri(1, 9)]) : ri(0, 30), shape = h ? pick(['0ab', 'a0b', '00a', '0a']) : pick(['ab', 'abc', '0a']);
  const f = shape.replace(/[abc]/g, () => ri(1, 9)), v = w * 1000 + +(f + '000').slice(0, 3), t = read(v);
  if (Math.random() < .5) return {
    ask: `${dn(v)} อ่านว่าอย่างไร`, pic: '',
    opts: optsBy(t, [thaiInt(w) + 'จุด' + thaiInt(+f), ...zeroWrongs(v).map(x => read(x))], txt, s => s),
    explain: `หน้าจุด ${w} อ่านว่า ${thaiInt(w)} หลังจุดอ่านทีละตัว ${[...f].map(c => DIG[+c]).join(' ')} จึงอ่านว่า ${t}`, review: `${dn(v)} อ่านว่า ${t}`
  };
  return {
    ask: `"${t}" เขียนเป็นตัวเลขได้อย่างไร`, pic: '', opts: opts(v, zeroWrongs(v)),
    explain: `หน้าคำว่า "จุด" คือจำนวนเต็ม หลังคำว่า "จุด" เขียนทีละตัว รวมศูนย์ด้วย ได้ ${dn(v)}`, review: `${t} = ${dn(v)}`
  };
}
// the same digit twice: what is this one worth; hard: how much was added to change one digit
function qC(h = 1) {
  const d = ri(2, 8), ks = shuffle([0, 1, 2, 3]).slice(0, 2).sort(), ds = [0, 1, 2, 3].map(k => ks.includes(k) ? d : pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== d))), v = vOf(...ds);
  if (!h) {
    const k = pick(ks), side = k === ks[0] ? 'ซ้าย' : 'ขวา';
    return {
      ask: told(`ใน ${dn(v)} มีเลข ${d} สองตัว เลข ${d} <mark>ตัว${side}</mark>มีค่าเท่าไร`), pic: '', opts: opts(valueAt(d, k), [0, 1, 2, 3].filter(j => j !== k).map(j => valueAt(d, j))),
      explain: `เลข ${d} ตัว${side}อยู่${PLACE[k]} จึงมีค่า ${fmt(valueAt(d, k))}`, after: table(v, 3, { hi: k }), review: `${d} ตัว${side}ใน ${fmt(v)} มีค่า ${fmt(valueAt(d, k))}`
    };
  }
  const k = pick(ks.filter(x => x) ), m = ri(1, 9 - d), big = valueAt(m, k), r = v + big;
  return {
    ask: told(`${dn(v)} ต้องเพิ่มอีกเท่าไร จึงจะเป็น ${dn(r)}`), pic: '', opts: opts(big, [0, 1, 2, 3].filter(j => j !== k).map(j => valueAt(m, j))),
    explain: `ดูทีละหลัก มีแค่${PLACE[k]}ที่เปลี่ยน จาก ${d} เป็น ${d + m} จึงเพิ่มอีก ${dn(big)}`, after: table(r, 3, { hi: k }), review: `${fmt(v)} เพิ่ม ${fmt(big)} เป็น ${fmt(r)}`
  };
}
// put together from parts in a mixed-up order, one place empty
function qD(h = 1) {
  const e = pick([1, 2]), ds = [ri(1, 9), ri(1, 9), ri(1, 9), ri(1, 9)]; ds[e] = 0;
  const v = vOf(...ds), s = shuffle([0, 1, 2, 3].filter(k => ds[k])).map(k => h ? (k ? frac(ds[k], 10 ** k) : `<span>${ds[k]}</span>`) : dn(valueAt(ds[k], k))).join('<span>+</span>');
  return {
    ask: `${s}<span>= ?</span>`, pic: '', opts: opts(v, zeroWrongs(v)),
    explain: `ใส่ตัวเลขลงในหลักของมัน ${PLACE[e]}ไม่มีตัวเลข จึงใส่ 0 ได้ ${dn(v)}`, after: table(v, 3), review: `${expand(v)} = ${fmt(v)}`
  };
}
// fractions over 100 and 1000, also more than 1
function qE(h = 1) {
  const p = pick([2, 3]), n = h ? pick([ri(101, 999), ri(1001, 9998)]) : ri(2, p === 2 ? 98 : 99), m = n % 10 ? n : n + 1, v = m * 10 ** (3 - p), back = Math.random() < .5;
  return {
    ask: back ? `${dn(v)} เขียนเป็นเศษส่วนได้เท่าไร` : `${frac(m, 10 ** p)} เขียนเป็นทศนิยมได้เท่าไร`, pic: '',
    opts: back ? optsBy([m, 10 ** p], [[m, 10], [m, 100], [m, 1000], [m + 10, 10 ** p]], x => frac(x[0], x[1]), x => x[0] / x[1]) : opts(v, [v * 10, v / 10, v * 100, v / 100, v + 100, v + 1000]),
    explain: `ตัวส่วน ${10 ** p} คู่กับทศนิยม ${p} ตำแหน่ง: ${frac(m, 10 ** p)} = ${dn(v)}`, review: back ? `${dn(v)} = ${frac(m, 10 ** p)}` : `${frac(m, 10 ** p)} = ${dn(v)}`
  };
}
// easy to hard: qA, qE, qB, qC, qD
