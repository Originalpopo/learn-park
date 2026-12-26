/* บทที่ 6 เศษส่วน: helpers for the quizzes of lessons 6.1-6.8. A fraction is [n, d]. Loaded after core.js.
   Exposed as window.F6. */
window.F6 = (() => {
const { frac, piesSeg, ri, pick, shuffle, choices, eqs, G } = L;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const low = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
const val = x => x[0] / x[1];
const cmp = (a, b) => Math.sign(a[0] * b[1] - b[0] * a[1]);
const over = (x, D) => [x[0] * D / x[1], D];                       // the same fraction with bottom D (a multiple of its own)
const okFrac = ([n, d]) => n > 0 && d > 1;
const f = x => frac(x[0], x[1]);
const num = x => `<span class="num">${x}</span>`;
const fx = x => x[1] === 1 ? num(x[0]) : f(x);                      // a whole number when the bottom is 1
const mix = (w, n, d) => n ? `<span class="mixed"><span class="w">${w}</span>${frac(n, d)}</span>` : num(w);
const op = s => `<span class="op">${s}</span>`;
const SIGN = { 1: '&gt;', '-1': '&lt;', 0: '=' };
// n/d in lowest terms, with "= mixed number" when it is more than 1
const ans = x => { const [n, d] = low(x); return d === 1 ? `${n}` : n > d ? `${frac(n, d)} = ${mix(Math.floor(n / d), n % d, d)}` : frac(n, d); };
// what to add after r/D in a worked answer: lowest terms and the mixed number, whichever apply
const tail = (r, D) => low([r, D])[1] !== D ? ` = ${ans([r, D])}` : r > D ? ` = ${mix(Math.floor(r / D), r % D, D)}` : '';
// pictures only while the slices can still be counted
const cakes = (d, parts, o = { cls: 'sm' }) => d <= 12 ? piesSeg(d, parts, o) : '';
// fraction answers: no two of them worth the same
const fOpts = (right, wrong, show = f) => choices(right, wrong.filter(okFrac), show, val);
const nOpts = (right, wrong) => choices(right, [...wrong, right + 1, right - 1, right + 2, right + 3].filter(x => x > 0 && Number.isInteger(x)), num);
// keep dividing by the smallest number that divides both
function steps(n, d) {
  const out = [[n, d]];
  for (;;) { let k = 2; while (k <= Math.min(n, d) && (n % k || d % k)) k++; if (k > Math.min(n, d)) return out; n /= k; d /= k; out.push([n, d]); }
}
const walk = (n, d) => steps(n, d).map(f).join(' = ');
// a proper fraction in lowest terms with a bottom from a to b
function lowFrac(a, b) { for (;;) { const d = ri(a, b), n = ri(1, d - 1); if (gcd(n, d) === 1) return [n, d]; } }

// `count` fractions of different values, not all over the same bottom, whose biggest bottom is a multiple of the others
const FAMILY = { 12: [2, 3, 4, 6, 12], 16: [2, 4, 8, 16], 18: [2, 3, 6, 9, 18], 20: [2, 4, 5, 10, 20], 24: [3, 4, 6, 8, 12, 24] };
function family(count, o = {}) {
  for (;;) {
    const D = +pick(Object.keys(FAMILY)), out = [], seen = new Set();
    for (let t = 0; out.length < count && t < 60; t++) {
      const d = pick(FAMILY[D]), n = ri(1, d - 1), v = n * D / d;
      if (seen.has(v) || (n > 1 && gcd(n, d) !== 1 && Math.random() < .6)) continue;
      seen.add(v); out.push([n, d]);
    }
    const ds = new Set(out.map(x => x[1])), big = Math.max(...ds), vs = [...seen].map(v => v / D);
    if (out.length === count && ds.size >= Math.min(count, o.bottoms || 3) && [...ds].every(d => big % d === 0) && Math.max(...vs) - Math.min(...vs) < (o.spread || .5)) return out;
  }
}
// two fractions to add or take away: bottoms different, one a multiple of the other
function two(o = {}) {
  for (;;) {
    const d = ri(2, 9), k = ri(2, 5), D = d * k;
    if (D > (o.max || 24) || D < (o.min || 0)) continue;
    let a = lowFrac(d, d), b = lowFrac(D, D);
    if (Math.random() < .5) [a, b] = [b, a];
    if (o.op === '−' && cmp(a, b) < 0) [a, b] = [b, a];
    const A = over(a, D)[0], B = over(b, D)[0];
    return { a, b, D, A, B, r: [o.op === '−' ? A - B : A + B, D] };
  }
}
// wrong answers for a + b or a − b: tops and bottoms worked separately, bottoms left alone, the other sign, off by one
function sumWrong(p, sign) {
  const go = (x, y) => sign === '+' ? x + y : x - y, [n, d] = p.r;
  return shuffle([[p.a[0] + p.b[0], p.a[1] + p.b[1]], [go(p.a[0], p.b[0]), p.D], [sign === '+' ? Math.abs(p.A - p.B) : p.A + p.B, p.D]])
    .concat([[n + 1, d], [n - 1, d], [n + 2, d], [n + 3, d]]).filter(okFrac).map(low);
}
const conv = p => [p.a, p.b].filter(x => x[1] !== p.D).map(x => `${f(x)} = ${f(over(x, p.D))}`).join(' ');
return { gcd, low, val, cmp, over, okFrac, f, fx, num, mix, op, SIGN, ans, tail, cakes, fOpts, nOpts, steps, walk, lowFrac, family, two, sumWrong, conv, eqs, G };
})();
