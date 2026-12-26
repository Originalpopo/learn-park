const { round, choices, told, blank } = L;
/* n numbers that look alike: made of the same two digits and zeros after the point, so only comparing place by place works.
   h 1: up to 3 places; h 0: up to 2 places */
function alike(n, h) {
  const w = ri(h ? 0 : 1, h ? 20 : 9), [a, b] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
  const all = h ? [`${a}`, `${a}${b}`, `${a}0${b}`, `0${a}${b}`, `${a}${b}${a}`, `${a}${a}`, `0${a}`, `${a}0${a}`, `${a}${b}${b}`] : [`${a}`, `${b}`, `${a}${b}`, `0${a}`, `0${b}`, `${b}${a}`, `${a}${a}`];
  return shuffle(all).slice(0, n).map(s => w * 1000 + +(s + '000').slice(0, 3));
}
const fill = vs => { const p = Math.max(...vs.map(v => places(v))); return vs.map(v => fmt(v, p)); };
function qA(h = 1) {
  const ps = [], has = new Set();
  while (ps.length < 4) { const p = alike(2, h), k = p.slice().sort().join(); if (!has.has(k)) { has.add(k); ps.push(p); } }
  const list = ps.map(([a, b], i) => { const s = signOf(a, b), no = s === '>' ? '<' : '>'; return { a, b, s: i ? pick([no, no, no, '=']) : s }; }), { a, b, s } = list[0];
  return {
    ask: 'ข้อใด<mark>ถูกต้อง</mark>', pic: '', opts: shuffle(list.map((x, i) => ({ html: lineOf([x.a, x.b], x.s), ok: i === 0 }))),
    explain: cmpWhy(a, b), after: cmpTable(a, b), review: `${fmt(a)} ${SIGN[s]} ${fmt(b)}`
  };
}
function qB(h = 1) {
  const vs = alike(4, h), big = Math.random() < .5, r = big ? Math.max(...vs) : Math.min(...vs), so = vs.slice().sort((x, y) => x - y);
  return {
    ask: `จำนวนใด<mark>${big ? 'มากที่สุด' : 'น้อยที่สุด'}</mark>`, pic: '', opts: vs.map(v => ({ html: dn(v), ok: v === r })),
    explain: `เติม 0 ให้ตำแหน่งเท่ากัน แล้วเทียบทีละหลัก: ${fill(so).join(' &lt; ')} จึงได้ ${dn(r)} ${big ? 'มากที่สุด' : 'น้อยที่สุด'}`, review: so.map(v => fmt(v)).join(' &lt; '), key: `ext ${big} ${so}`
  };
}
function qC(h = 1) {
  const vs = alike(h ? 4 : 3, h), up = Math.random() < .5, s = up ? '<' : '>', right = vs.slice().sort((x, y) => up ? x - y : y - x), n = vs.length;
  const swap = i => { const b = right.slice(); [b[i], b[i + 1]] = [b[i + 1], b[i]]; return b; }, tail = v => +(fmt(v).split('.')[1] || 0);
  const slip = vs.slice().sort((x, y) => up ? tail(x) - tail(y) : tail(y) - tail(x));
  return {
    ask: `ข้อใดเรียงจาก<mark>${up ? 'น้อยไปมาก' : 'มากไปน้อย'}</mark>ได้ถูกต้อง`, pic: '',
    opts: choices(right, [slip, swap(ri(0, n - 2)), swap(0), swap(1), right.slice().reverse()], x => lineOf(x, s)),
    explain: `เติม 0 ให้ตำแหน่งเท่ากัน: ${fill(right).join(', ')} แล้วเทียบทีละหลัก`, review: right.map(v => fmt(v)).join(` ${SIGN[s]} `)
  };
}
// two points on the line: read one, or how far apart
function qD(h = 1) {
  const from = ri(0, 9) * 1000, a = from + ri(1, 9) * 50, b = from + ri(11, 19) * 50, d = b - a, marks = [{ v: a, label: 'ก' }, { v: b, label: 'ข' }];
  const pic = `<div class="fig" style="width:100%">${nline(from, marks)}</div>`, after = nline(from, marks, { labels: true });
  if (!h) return { ask: 'จุด ข แทนจำนวนใด', pic, opts: opts(b, shuffle([b + 100, b - 100, b + 50, b - 50]).concat(a).filter(x => x < from + 1000)), explain: `1 ช่องคือ ${dn(100)} ครึ่งช่องคือ ${dn(50)} นับจาก ${fmt(from)} ได้ ${dn(b)}`, after, review: `จุด ข = ${fmt(b)}` };
  return {
    ask: 'จุด ก กับจุด ข ห่างกันเท่าไร', pic, opts: opts(d, [...shuffle([d + 100, d - 100, d + 50, d - 50, d / 10]), b].filter(x => x > 0)),
    explain: `จุด ก = ${dn(a)} จุด ข = ${dn(b)} ห่างกัน ${dn(b)} − ${dn(a)} = ${dn(d)}`, after, review: `จาก ${fmt(a)} ถึง ${fmt(b)} ห่างกัน ${fmt(d)}`
  };
}
// a digit is missing: the biggest or smallest that keeps it true
function qE(h = 1) {
  for (;;) {
    const w = ri(0, 9), t = ri(1, 9), x = ri(1, 9), y = ri(1, 9), less = Math.random() < .5, ok = [];
    const at = d => w * 1000 + (h ? t * 100 + d * 10 + x : d * 100 + x * 10), v = w * 1000 + (h ? t * 100 + y * 10 + pick([0, ri(1, 9)]) : t * 100 + y * 10);
    for (let d = 0; d < 10; d++) if (less ? at(d) < v : at(d) > v) ok.push(d);
    if (ok.length < 2 || ok.length > 8) continue;
    const r = less ? ok[ok.length - 1] : ok[0], no = less ? r + 1 : r - 1, s = less ? '&lt;' : '&gt;';
    return {
      ask: told(`<span class="dn">${w}<b>.</b>${h ? t : ''}</span>${blank}<span class="dn">${x}</span> <b>${s}</b> ${dn(v)} ตัวเลขที่<mark>${less ? 'มากที่สุด' : 'น้อยที่สุด'}</mark>ที่ใส่ใน ${blank} ได้คือเลขใด`), pic: '',
      opts: choices(r, [no, ...shuffle([r + 1, r - 1, r + 2, r - 2, r + 3, r - 3])].filter(d => d >= 0 && d < 10), d => `<span class="big-num">${d}</span>`),
      explain: `ใส่ ${r} ได้ ${dn(at(r))} ${s} ${dn(v)} ถูกต้อง แต่ถ้าใส่ ${no} จะได้ ${dn(at(no))} ซึ่งไม่${less ? 'น้อยกว่า' : 'มากกว่า'} ${dn(v)} แล้ว`,
      review: `${fmt(at(r))} ${s} ${fmt(v)} (ใส่ ${r})`
    };
  }
}
// easy to hard: qB, qA, qC, qD, qE
