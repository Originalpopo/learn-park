/* บทที่ 9 รูปสี่เหลี่ยมมุมฉาก: drawing and game helpers shared by lessons 9.1-9.5. Loaded after core.js and ch8.js.
   Figures are lists of points in screen pixels (y down), going anticlockwise from the bottom left corner: A, B, C, D.
   Exposed as window.Q9. */
window.Q9 = (() => {
const { ri, pick, shuffle, sfx, addExp, ava, G, B } = L;
const { txt } = G8;
const f1 = v => +v.toFixed(1);
const xy = p => `${f1(p[0])},${f1(p[1])}`;
const num = n => n.toLocaleString('en-US');

const KIDS = { khun: ['ขุน', G, 'ข'], bua: ['ใบบัว', B, 'บ'] };
const kid = k => `<span class="who-row">${ava(KIDS[k][2], KIDS[k][1])}<span>${KIDS[k][0]}</span></span>`;
const NAME = { sq: 'รูปสี่เหลี่ยมจัตุรัส', re: 'รูปสี่เหลี่ยมผืนผ้า', no: 'ไม่ใช่รูปสี่เหลี่ยมมุมฉาก' };

/* ---------- drawing: keeps track of everything drawn, so the viewBox always holds it ---------- */
function canvas() {
  const pts = [];
  let body = '';
  return {
    add(s, ...ps) { body += s; pts.push(...ps); },
    text(p, s, n = [0, 0], cls = '') {   // n: which way the text leans away from p
      s = String(s);
      const anchor = n[0] > .5 ? 'start' : n[0] < -.5 ? 'end' : 'middle', w = [...s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '')].length * 11.5;
      const x0 = anchor === 'start' ? p[0] : anchor === 'end' ? p[0] - w : p[0] - w / 2;
      body += `<text class="lb ${cls}" style="text-anchor:${anchor}" x="${f1(p[0])}" y="${f1(p[1] + 7)}">${s}</text>`;
      pts.push([x0, p[1] - 13], [x0 + w, p[1] + 13]);
    },
    svg(cls = '', pad = 8, real = false) {   // real: 1 unit = 1 px on screen, for figures whose sizes are compared
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
      const w = f1(Math.max(...xs) - x + pad);
      return `<svg class="geo ${cls}"${real ? ` style="width:${w}px;max-width:100%"` : ''} viewBox="${f1(x)} ${f1(y)} ${w} ${f1(Math.max(...ys) - y + pad)}" aria-hidden="true">${body}</svg>`;
    }
  };
}

/* a closed figure. o.names: letters at the corners; o.sides: a label for each side (from corner i to i+1);
   o.right: small squares in the right angles; o.ticks: equal sides get the same marks; o.hot / o.cool: sides to colour;
   o.fill 'green' | 'blue' | 'yellow'; o.grid: tile size in px; o.cut: dashed lines [[p, q]]; o.inside: [[p, text]] */
function poly(P, o = {}) {
  const c = canvas(), n = P.length, near = (a, b) => Math.abs(a - b) < .6;
  const edge = P.map((p, i) => {
    const q = P[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    return { p, q, len, u, out: [-u[1], u[0]], mid: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] };
  });
  c.add(`<path class="pg ${o.fill || 'green'}" d="M${P.map(xy).join('L')}Z"/>`, ...P);
  if (o.grid) {
    const X = Math.max(...P.map(p => p[0])), Y = Math.max(...P.map(p => p[1]));
    // tiles are drawn only where the figure is (needed for L shapes)
    const inside = (x, y) => { let r = false; edge.forEach(({ p, q }) => { if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) r = !r; }); return r; };
    for (let y = 0; y < Y - 1; y += o.grid) for (let x = 0; x < X - 1; x += o.grid)
      if (inside(x + o.grid / 2, y + o.grid / 2)) c.add(`<rect class="cell" x="${f1(x)}" y="${f1(y)}" width="${f1(o.grid)}" height="${f1(o.grid)}"/>`);
  }
  c.add(`<path class="rim" d="M${P.map(xy).join('L')}Z"/>`);
  (o.cut || []).forEach(([p, q]) => c.add(`<line class="cut" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/>`));
  if (o.right) edge.forEach((e, i) => {
    const b = edge[(i + n - 1) % n];
    if (Math.abs(e.u[0] * b.u[0] + e.u[1] * b.u[1]) > .01) return;
    const s = 14, v = e.p, p = [v[0] + e.u[0] * s, v[1] + e.u[1] * s], r = [v[0] - b.u[0] * s, v[1] - b.u[1] * s];
    c.add(`<path class="sq" d="M${xy(p)}L${xy([p[0] - b.u[0] * s, p[1] - b.u[1] * s])}L${xy(r)}"/>`);
  });
  if (o.ticks) {
    const groups = [];
    edge.forEach(e => { if (!groups.some(g => near(g, e.len)) && edge.filter(x => near(x.len, e.len)).length > 1) groups.push(e.len); });
    edge.forEach(e => {
      const g = groups.findIndex(x => near(x, e.len)) + 1;
      for (let k = 0; k < g; k++) {
        const t = (k - (g - 1) / 2) * 7, m = [e.mid[0] + e.u[0] * t, e.mid[1] + e.u[1] * t];
        c.add(`<line class="tk" x1="${f1(m[0] - e.out[0] * 7)}" y1="${f1(m[1] - e.out[1] * 7)}" x2="${f1(m[0] + e.out[0] * 7)}" y2="${f1(m[1] + e.out[1] * 7)}"/>`);
      }
    });
  }
  [['hot', o.hot], ['cool', o.cool]].forEach(([cls, list]) => (list || []).forEach(i => {
    const { p, q } = edge[i];
    c.add(`<line class="side ${cls}" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/>`);
  }));
  if (o.sides) edge.forEach((e, i) => {
    if (o.sides[i] == null) return;
    const r = Math.abs(e.out[0]) > .5 ? 12 : 20;
    c.text([e.mid[0] + e.out[0] * r, e.mid[1] + e.out[1] * r], o.sides[i], e.out, (o.hot || []).includes(i) ? 'hot' : (o.cool || []).includes(i) ? 'cool' : '');
  });
  if (o.names) edge.forEach((e, i) => {
    const b = edge[(i + n - 1) % n], d = [e.out[0] + b.out[0], e.out[1] + b.out[1]], l = Math.hypot(...d) || 1;
    c.text([e.p[0] + d[0] / l * 19, e.p[1] + d[1] / l * 19], o.names[i]);
  });
  (o.inside || []).forEach(([p, s, cls]) => c.text(p, s, [0, 0], cls || ''));
  return c.svg(o.cls || '', 8, !!o.k);
}
const turn = (P, deg) => { const a = deg * Math.PI / 180; return P.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };

/* a rectangle w × h units, to scale. o.mw / o.mh: room in px; o.rot; o.tile: draw the unit tiles; o.wl / o.hl: label the bottom and
   right side; o.all: label all four sides with this unit ('' = numbers only); o.k: px per unit, drawn at that real size (figures that are compared, or that grow as the child builds) */
function rect(w, h, o = {}) {
  const k = o.k || Math.min((o.mw || 230) / w, (o.mh || 160) / h), W = w * k, H = h * k;
  let P = [[0, H], [W, H], [W, 0], [0, 0]];
  if (o.rot) P = turn(P, o.rot);
  const u = o.all ? ' ' + o.all : '';
  const sides = o.sides || (o.all != null ? [w + u, h + u, w + u, h + u] : o.wl != null || o.hl != null ? [o.wl, o.hl] : null);
  return poly(P, { ...o, sides, grid: o.tile ? k : 0 });
}
// an L shape: a wide × H column on the left, then a (W - a) × b box on the floor beside it
function ell(W, H, a, b, o = {}) {
  const k = Math.min((o.mw || 220) / W, (o.mh || 170) / H), p = (x, y) => [x * k, (H - y) * k];
  return poly([p(0, 0), p(W, 0), p(W, b), p(a, b), p(a, H), p(0, H)], {
    ...o, grid: o.tile ? k : 0, cut: o.split ? [[p(a, 0), p(a, b)]] : [],
    inside: o.split ? [[p(a / 2, H / 2), '1', 'part'], [p((W + a) / 2, b / 2), '2', 'part']] : []
  });
}

// four-sided figures that are not rectangles, and why
const ODD = {
  para: { P: [[0, 105], [130, 105], [175, 0], [45, 0]], why: 'มุมไม่เป็นมุมฉาก' },
  rhom: { P: [[0, 104], [120, 104], [180, 0], [60, 0]], why: 'ด้านยาวเท่ากันทุกด้าน แต่มุมไม่เป็นมุมฉาก' },
  trap: { P: [[0, 105], [190, 105], [140, 0], [45, 0]], why: 'มุมไม่เป็นมุมฉาก' },
  rtrap: { P: [[0, 105], [185, 105], [115, 0], [0, 0]], why: 'มีมุมฉากแค่ 2 มุม ไม่ครบ 4 มุม' },
  kite: { P: [[75, 165], [145, 60], [75, 0], [5, 60]], why: 'มุมไม่เป็นมุมฉากครบ 4 มุม' }
};
// a random figure of kind 'sq' | 're' | 'no' with its right angles and equal sides marked
function figure(kind, o = {}) {
  if (kind === 'no') { const id = o.odd || pick(Object.keys(ODD)); return { kind, pic: poly(ODD[id].P, { right: true, ticks: true, fill: 'blue', ...o }), why: ODD[id].why }; }
  const rot = o.rot ?? pick([0, 0, 20, -25, 45]), a = kind === 'sq' ? ri(95, 125) : ri(130, 170), b = kind === 'sq' ? a : ri(60, 90);
  const up = kind === 're' && Math.random() < .35, w = up ? b : a, h = up ? a : b;
  return {
    kind, pic: poly(turn([[0, h], [w, h], [w, 0], [0, 0]], rot), { right: true, ticks: true, fill: 'blue', ...o }),
    why: kind === 'sq' ? 'มุมทุกมุมเป็นมุมฉาก และด้านยาวเท่ากันทุกด้าน' : 'มุมทุกมุมเป็นมุมฉาก และด้านตรงข้ามยาวเท่ากัน แต่ด้านที่อยู่ติดกันยาวไม่เท่ากัน'
  };
}

/* ---------- 9.2: construction with a ruler and a set square ----------
   step 1: AB, 2: set square at A and AD, 3: set square at B and BC, 4: DC closes it, 5: the finished figure */
const STEPS = (w, h, u = 'เซนติเมตร') => [`ลากส่วนของเส้นตรง AB ยาว ${w} ${u}`, `ที่จุด A สร้างมุมฉาก แล้วลาก AD ยาว ${h} ${u}`, `ที่จุด B สร้างมุมฉาก แล้วลาก BC ยาว ${h} ${u}`, 'ลากส่วนของเส้นตรง DC ให้ครบ 4 ด้าน'];
function construct(step, w, h, u = 'ซม.', tight = false) {
  const c = canvas(), k = Math.min(230 / w, 160 / h), W = w * k, H = h * k;
  const A = [0, H], Bp = [W, H], C = [W, 0], D = [0, 0];
  // the same frame at every step, so the picture grows in place
  if (!tight) c.add('', [-62, -34], [W + 62, H + 40]);
  const line = (p, q, now) => c.add(`<line class="side ${now ? 'hot' : 'plain'}" x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"/>`);
  if (step === 5) c.add(`<path class="pg green" d="M${[A, Bp, C, D].map(xy).join('L')}Z"/>`);
  if (step === 2 || step === 3) {
    const v = step === 2 ? A : Bp, s = step === 2 ? 1 : -1, a = Math.min(W * .62, 105), b = H + 22;
    c.add(`<path class="setsq" d="M${xy(v)}L${xy([v[0] + s * a, v[1]])}L${xy([v[0], v[1] - b])}Z"/><path class="setsq in" d="M${xy([v[0] + s * a * .2, v[1] - b * .13])}L${xy([v[0] + s * a * .6, v[1] - b * .13])}L${xy([v[0] + s * a * .2, v[1] - b * .53])}Z"/>`);
  }
  line(A, Bp, step === 1);
  if (step >= 2) line(A, D, step === 2);
  if (step >= 3) line(Bp, C, step === 3);
  if (step >= 4) line(D, C, step === 4);
  const sq = (v, s, t) => c.add(`<path class="sq" d="M${xy([v[0] + s * 14, v[1]])}L${xy([v[0] + s * 14, v[1] + t * 14])}L${xy([v[0], v[1] + t * 14])}"/>`);
  if (step >= 2) sq(A, 1, -1);
  if (step >= 3) sq(Bp, -1, -1);
  if (step >= 5) { sq(C, -1, 1); sq(D, 1, 1); }
  const names = [[A, 'A', -14, 16], [Bp, 'B', 14, 16]];
  if (step >= 2) names.push([D, 'D', -14, -14]);
  if (step >= 3) names.push([C, 'C', 14, -14]);
  names.forEach(([p, n, x, y]) => { c.add(`<circle class="pt" cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5"/>`); c.text([p[0] + x, p[1] + y], n); });
  c.text([W / 2, H + 22], `${w} ${u}`, [0, 1], step === 1 ? 'hot' : '');
  if (step >= 2) c.text([-10, H / 2], `${h} ${u}`, [-1, 0], step === 2 ? 'hot' : '');
  if (step >= 3) c.text([W + 10, H / 2], `${h} ${u}`, [1, 0], step === 3 ? 'hot' : '');
  if (step >= 4) c.text([W / 2, -18], `${w} ${u}`, [0, -1], step === 4 ? 'hot' : '');
  return c.svg('big');
}

/* a board of dots 1 cm apart. Points are [x, y] in cm, y up. o.segs [[p, q, cls]], o.pts [{ p, n, dir: [dx, dy], cls }], o.shape: points to fill */
const CELL = 34;
const toPx = (p, rows) => [p[0] * CELL, (rows - p[1]) * CELL];
function board(cols, rows, o = {}) {
  let body = '';
  const at = p => toPx(p, rows);
  if (o.shape) body += `<path class="pg ${o.fill || 'green'}" d="M${o.shape.map(p => xy(at(p))).join('L')}Z"/>`;
  for (let x = 0; x <= cols; x++) for (let y = 0; y <= rows; y++) { const p = at([x, y]); body += `<circle class="peg" cx="${p[0]}" cy="${p[1]}" r="3"/>`; }
  (o.segs || []).forEach(([p, q, cls]) => { const a = at(p), b = at(q); body += `<line class="side ${cls || 'plain'}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; });
  (o.pts || []).forEach(({ p, n, dir = [0, 1], cls = '' }) => {
    const a = at(p);
    body += `<circle class="pt ${cls}" cx="${a[0]}" cy="${a[1]}" r="6.5"/><text class="lb ${cls}" x="${a[0] + dir[0] * 17}" y="${a[1] - dir[1] * 18 + 7}">${n}</text>`;
  });
  return `<svg class="geo board" style="width:${(cols * CELL + 56) * 1.25}px;max-width:100%" viewBox="-28 -28 ${cols * CELL + 56} ${rows * CELL + 56}" aria-hidden="true">${body}</svg>`;
}

/* ---------- sums ---------- */
const perim = (w, h) => 2 * (w + h);

/* ---------- options ---------- */
const nu = (v, unit = '') => `<span class="nu"><b>${num(v)}</b>${unit ? `<i>${unit}</i>` : ''}</span>`;
// the right number and three different wrong ones (the likely mistakes first, then near misses)
function numOpts(right, wrong, unit) {
  const out = [];
  for (const w of [...wrong, right + 2, right - 2, right + 4, right + 1, right + 3]) if (out.length < 3 && w !== right && w > 0 && Number.isInteger(w) && !out.includes(w)) out.push(w);
  return shuffle([right, ...out]).map(v => ({ html: nu(v, unit), ok: v === right }));
}
// width and length: never equal unless asked for, width the shorter one
function sizes(a, b, c, d) { let w, h; do { w = ri(a, b); h = ri(c, d); } while (w >= h); return [w, h]; }

// a quiz round with no question asked twice (a few tries, then takes what it has)
function fresh(build) {
  let qs;
  for (let t = 0; t < 30; t++) { qs = build(); if (new Set(qs.map(q => q.ask + q.pic)).size === qs.length) break; }
  return qs;
}

/* ---------- play-tab game: a run of quick questions ----------
   make() → { pic, ask, opts: [{ html, ok }], why }. EXP for a run without a miss. */
function quickGame(id, make, total = 6, cls = '') {
  let g = null;
  const fresh = () => ({ i: 0, q: make(0), miss: 0, msg: '', msgCls: '', got: -1, bad: -1, done: false });
  const html = () => {
    if (!g) g = fresh();
    if (g.done) return `<div class="match"><p class="big-word">ครบ ${total} ข้อแล้ว!</p><p class="msg good">${g.miss ? `พลาดไป ${g.miss} ครั้ง ลองอีกรอบให้ไม่พลาดเลยนะ` : 'ไม่พลาดเลย เก่งมาก!'}</p><button class="btn" data-quick="${id}" data-v="again">เล่นอีกรอบ</button></div>`;
    return `<div class="match">
      <div class="sort-progress">ข้อ ${g.i + 1} จาก ${total}</div>
      ${g.q.ask ? `<p class="gask">${g.q.ask}</p>` : ''}
      <div class="fcard${g.bad >= 0 ? ' shake' : ''}">${g.q.pic}</div>
      <div class="choices ${cls}">${g.q.opts.map((o, i) => `<button class="opt${g.got === i ? ' ok' : ''}" data-quick="${id}" data-v="${i}">${o.html}</button>`).join('')}</div>
      <p class="msg ${g.msgCls}">${g.msg}</p>
      ${g.got >= 0 ? `<button class="btn" data-quick="${id}" data-v="next">${g.i === total - 1 ? 'ดูผล' : 'ข้อต่อไป'}</button>` : ''}
    </div>`;
  };
  const draw = () => { const el = document.getElementById(id); if (el) el.innerHTML = html(); };
  function click(e) {
    const b = e.target.closest(`[data-quick="${id}"]`);
    if (!b) return false;
    const v = b.dataset.v;
    if (v === 'again') { g = fresh(); sfx.tap(); }
    else if (v === 'next') {
      sfx.tap();
      if (g.i === total - 1) { g.done = true; sfx.win(); if (!g.miss) addExp(10); }
      else Object.assign(g, { i: g.i + 1, q: make(g.i + 1), msg: '', msgCls: '', got: -1, bad: -1 });
    } else if (g.got < 0) {
      if (g.q.opts[+v].ok) Object.assign(g, { got: +v, bad: -1, msg: 'ถูกต้อง! ' + g.q.why, msgCls: 'good' }), sfx.good();
      else { g.miss++; g.bad = +v; g.msg = g.q.hint || 'ยังไม่ใช่ ลองดูใหม่นะ'; g.msgCls = 'bad'; sfx.bad(); }
    }
    draw();
    return true;
  }
  return { html, click };
}
// a − / + row for a number
const ctrl = (lab, v, key, min, max) => `<div class="ctrl"><span class="lab">${lab}</span><div class="stepper">
  <button class="btn ghost round" data-size-step="${key}" data-by="-1" aria-label="ลด${lab}" ${v <= min ? 'disabled' : ''}>−</button><span class="val">${v}</span>
  <button class="btn ghost round" data-size-step="${key}" data-by="1" aria-label="เพิ่ม${lab}" ${v >= max ? 'disabled' : ''}>+</button></div></div>`;

/* ---------- the exam (9.5) ---------- */
const word = (topic, s) => `<div class="qask word"><span class="topic">${topic}</span><br>${s}</div>`;

return { kid, NAME, num, poly, rect, ell, turn, ODD, figure, STEPS, construct, board, CELL, perim, nu, numOpts, sizes, fresh, quickGame, ctrl, word, txt };
})();
