const { round, choices, told } = L;
const bigNum = x => `<span class="big-word">${x}</span>`, pairs = (p, q) => `${sym('ray', p)} และ ${sym('ray', q)}`;
// three or four arms from one point
function fanOf(k) {
  const n = letters(k + 1), v = n.pop(); let d = pick([0, 0, 10, 20]);
  const arms = n.map((c, i) => { if (i) d += k === 4 ? ri(35, 48) : ri(40, 70); return { d, n: c, side: i ? 1 : -1 }; });
  return { arms, v, n };
}
// the name of an angle, its corner given only by the name or by a triangle
function qA(h = 1) {
  const n = letters(h ? 4 : 3), P = h ? [[0, 0], [170, 0], [185, 115], [25, 120]] : [[0, 0], [180, 0], [pick([40, 90, 140]), 120]], k = n.length, i = ri(0, k - 1), v = n[i], a = n[(i + k - 1) % k], b = n[(i + 1) % k], right = Math.random() < .5 ? a + v + b : b + v + a;
  const dir = h ? [225, 315, 45, 135] : [225, 315, 90];
  return {
    ask: `มุมของรูปนี้ที่จุดยอด <mark>${v}</mark> ชื่ออะไร`, pic: dots(P.map((p, j) => [...p, n[j], dir[j]]), { closed: true }),
    opts: shuffle([right, v + a + b, a + b + v, b + a + v].map((w, j) => ({ html: ang(w), ok: j === 0 }))),
    explain: `จุดยอด ${v} ต้องอยู่<b>ตรงกลาง</b> แขนไปทาง ${a} และ ${b} จึงเป็น ${ang(a + v + b)} หรือ ${ang(b + v + a)}`, review: `มุมที่ ${v} คือ ${ang(right)}`
  };
}
// no picture: the arms, the vertex or another name
function qB(h = 1) {
  const [x, v, y] = letters(3), t = h ? pick([0, 1]) : 2, A = ang(x + v + y);
  if (t === 2) return {
    ask: `ข้อใดเป็นมุมเดียวกับ ${A}`, pic: '', opts: shuffle([y + v + x, v + x + y, x + y + v, y + x + v].map((w, i) => ({ html: ang(w), ok: i === 0 }))),
    explain: `จุดยอดคือ ${v} ต้องอยู่ตรงกลางเหมือนเดิม สลับได้แค่ตัวหน้ากับตัวหลัง`, review: `${A} = ${ang(y + v + x)}`
  };
  return {
    ask: t ? told(`มุมที่มีแขนเป็น ${pairs(v + x, v + y)} ชื่ออะไร`) : `แขนของ ${A} คือข้อใด`, pic: '',
    opts: t ? shuffle([x + v + y, v + x + y, x + y + v, v + y + x].map((w, i) => ({ html: ang(w), ok: i === 0 }))) : shuffle([pairs(v + x, v + y), pairs(x + v, y + v), pairs(x + v, v + y), pairs(x + y, y + v)].map((s, i) => ({ html: txt(s), ok: i === 0 }))),
    explain: `แขนทั้งสองเริ่มที่จุดยอด ${v}: ${pairs(v + x, v + y)} จุดยอดอยู่กลางชื่อมุม ${A}`, review: `${A} มีแขน ${pairs(v + x, v + y)}`
  };
}
// the shaded angle among several arms
function qC(h = 1) {
  const f = fanOf(h ? 4 : 3), k = f.n.length, all = f.n.flatMap((_, i) => f.n.slice(i + 1).map((_, j) => [i, i + 1 + j])), [i, j] = pick(all), nm = ([p, q]) => f.n[p] + f.v + f.n[q], right = nm([i, j]);
  return {
    ask: 'มุมที่แรเงาชื่ออะไร', pic: shape({ arms: f.arms, v: f.v, ray: true, arcs: [[i, j, 'hot']] }),
    opts: shuffle([right, ...shuffle(all.filter(p => p[0] !== i || p[1] !== j).map(nm)).slice(0, 2), f.v].map((w, m) => ({ html: ang(w), ok: m === 0 }))),
    explain: `มุมที่แรเงาอยู่ระหว่างแขน ${f.v}${f.n[i]} กับ ${f.v}${f.n[j]} จึงชื่อ ${ang(right)} (เรียก ${ang(f.v)} ไม่ได้ เพราะที่ ${f.v} มีหลายมุม)`, review: `มุมที่แรเงาคือ ${ang(right)}`
  };
}
// how many angles; or which name is not in the picture
function qD(h = 1) {
  const f = fanOf(h ? 4 : 3), all = f.n.flatMap((c, i) => f.n.slice(i + 1).map(e => c + f.v + e)), pic = shape({ arms: f.arms, v: f.v, ray: true });
  if (Math.random() < .5) return {
    ask: `มุมที่มีจุดยอด ${f.v} มีทั้งหมดกี่มุม`, pic, opts: choices(all.length, [f.n.length, f.n.length - 1, all.length + 1, all.length - 1, all.length + 2], bigNum),
    explain: `จับคู่แขนทุกคู่: ${all.map(ang).join(' ')} รวม ${all.length} มุม`, review: `${all.map(ang).join(' ')} รวม ${all.length} มุม`
  };
  const [a, b] = f.n, bad = pick([a + b + f.v, f.v + a + b, b + a + f.v]);
  return {
    ask: 'ข้อใด<mark>ไม่ใช่</mark>ชื่อมุมในรูปนี้', pic, opts: shuffle([bad, ...shuffle(all).slice(0, 3).map(w => Math.random() < .5 ? w : [...w].reverse().join(''))].map((w, i) => ({ html: ang(w), ok: i === 0 }))),
    explain: `ทุกมุมในรูปมีจุดยอดที่ ${f.v} จึงต้องมี ${f.v} อยู่ตรงกลาง แต่ ${ang(bad)} มี ${bad[1]} อยู่ตรงกลาง`, review: `${ang(bad)} ไม่ใช่มุมที่มีจุดยอด ${f.v}`
  };
}
// easy to hard: qB, qA, qC, qD
