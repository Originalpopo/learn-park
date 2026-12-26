const { round, told, blank } = L;
const near = (r, p = 2) => { const u = 10 ** (3 - p); return shuffle([r + u, r - u, r + 100, r - 100, r + 1000, r - 1000]); };
const colOf = (a, b, op) => `<div class="colwrap">${column(a, b, op, { pad: true, ans: true, carry: op === '+' })}</div>`;
function one(op, h) {
  const p = h ? shuffle([3, pick([1, 2])]) : shuffle([1, 2]);
  let a, b; do { a = rnd(p[0], h ? 99 : 30, h ? 10 : 2); b = rnd(p[1], h ? 60 : 15, 1); if (op === '−' && a < b) [a, b] = [b, a]; } while (op === '−' && a - b < 200);
  const q = { a, b, op, r: res(a, b, op) };
  return { ask: `${sumHTML(a, b, op)}<span class="op">=</span>?`, pic: '', opts: opts(q.r, [...shuffle([rightAligned(a, b, op), slip(q)]), ...near(q.r, h ? 3 : 2)]), explain: how(q), after: colOf(a, b, op), review: `${fmt(a)} ${op} ${fmt(b)} = ${fmt(q.r)}` };
}
const qA = h => one('+', h);
const qB = h => one('−', h);
// a whole number take away a decimal
function qC(h = 1) {
  const a = (h ? ri(20, 200) : ri(3, 20)) * 1000, b = rnd(h ? 3 : 2, a / 1000 - 2, 0), r = a - b;
  return { ask: `${dn(a)}<span class="op">−</span>${dn(b)}<span class="op">=</span>?`, pic: '', opts: opts(r, [r + 1000, ...near(r, h ? 3 : 2)]), explain: how({ a, b, op: '−', r }) + ' (จำนวนนับ ใส่จุดแล้วเติม 0 ได้)', after: colOf(a, b, '−'), review: `${fmt(a)} − ${fmt(b)} = ${fmt(r)}` };
}
// the missing number, at the front or at the back
function qD(h = 1) {
  const t = ri(0, 2), p = shuffle([h ? 3 : 1, 2]);
  let x = rnd(p[0], h ? 60 : 15, 1), y = rnd(p[1], h ? 60 : 15, 1); if (t && x < y) [x, y] = [y, x];
  // 0: ? + y = s   1: ? − y = x   2: x − ? = x − y
  const s = x + y, [left, op, right, eq, ans, way, slipped] = [[blank, '+', dn(y), s, x, `${dn(s)} − ${dn(y)}`, s + y], [blank, '−', dn(y), x, s, `${dn(x)} + ${dn(y)}`, x - y], [dn(x), '−', blank, x - y, y, `${dn(x)} − ${dn(x - y)}`, x + x - y]][t];
  return { ask: `${left}<span class="op">${op}</span>${right}<span class="op">=</span>${dn(eq)}`, pic: '', opts: opts(ans, [slipped, ...near(ans, h ? 3 : 2)]), explain: `หาจำนวนที่หายไปจาก ${way} = ${dn(ans)}`, review: `${t === 2 ? `${fmt(x)} − ?` : `? ${op} ${fmt(y)}`} = ${fmt(eq)} → ? = ${fmt(ans)}` };
}
// two steps
function qE(h = 1) {
  if (!h) {
    const a = rnd(1, 9, 2), b = rnd(2, 9, 2), c = rnd(pick([1, 2]), 3, 0), r = a + b - c;
    return { ask: `${dn(a)}<span class="op">+</span>${dn(b)}<span class="op">−</span>${dn(c)}<span class="op">=</span>?`, pic: '', opts: opts(r, [a + b + c, a + b, ...near(r)]), explain: `ทำทีละขั้น ${dn(a)} + ${dn(b)} = ${dn(a + b)} แล้ว ${dn(a + b)} − ${dn(c)} = ${dn(r)}`, review: `${fmt(a)} + ${fmt(b)} − ${fmt(c)} = ${fmt(r)}` };
  }
  const a = rnd(2, 40, 12), d = rnd(pick([1, 2]), 9, 1), more = Math.random() < .5, b = more ? a + d : a - d, r = a + b;
  return {
    ask: told(`เชือกเส้นแรกยาว ${dn(a)} เมตร เส้นที่สอง<b>${more ? 'ยาวกว่า' : 'สั้นกว่า'}</b>เส้นแรก ${dn(d)} เมตร เชือกทั้งสองเส้นยาวรวมกันกี่เมตร`), pic: '',
    opts: opts(r, [more ? a + a - d : a + a + d, b, a + d, ...near(r)]), explain: `เส้นที่สองยาว ${dn(a)} ${more ? '+' : '−'} ${dn(d)} = ${dn(b)} เมตร รวมกัน ${dn(a)} + ${dn(b)} = ${dn(r)} เมตร`, review: `${fmt(a)} กับ ${fmt(b)} (${more ? 'ยาว' : 'สั้น'}กว่า ${fmt(d)}) รวม ${fmt(r)} เมตร`
  };
}
// easy to hard: qA, qB, qC, qD, qE
