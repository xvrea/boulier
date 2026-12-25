// Question generators. Each skill has 10 levels.
// A question: {q: prompt, a: canonical answer ("-12", "3.5", "3/4"), h: method, n: instruction, k: special key, s: strict form}
let RNG = Math.random;
const r = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const pick = a => a[r(0, a.length - 1)];
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const num = x => String(Math.round(x * 1e4) / 1e4);
const sg = x => num(x).replace('-', '−');
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
const lcm = (a, b) => a * b / gcd(a, b);
const Q = (q, a, h, o) => ({ q, a: typeof a === 'number' ? num(a) : a, h: h || '', ...o });

const addH = (a, b) => { const t = Math.floor(b / 10) * 10, u = b - t; return t && u ? `${a} + ${t} = ${a + t}, then + ${u} = ${a + b}` : ''; };
const subH = (a, b) => { const t = Math.floor(b / 10) * 10, u = b - t; return t && u ? `${a} − ${t} = ${a - t}, then − ${u} = ${a - b}` : ''; };
const mulH = (a, b) => { const t = Math.floor(a / 10) * 10, u = a - t; return t && u ? `${t} × ${b} = ${t * b}, ${u} × ${b} = ${u * b}, total ${a * b}` : ''; };
const add = (a, b) => Q(`${a} + ${b}`, a + b, addH(a, b));
const sub = (a, b, o) => Q(`${a} − ${b}`, a - b, subH(a, b), o);
const mul = (a, b, h) => Q(RNG() < .5 || a > 12 ? `${a} × ${b}` : `${b} × ${a}`, a * b, h ?? mulH(a, b));
const div = (b, c) => Q(`${b * c} ÷ ${b}`, c, `${b} × ${c} = ${b * c}`);
const pct = (p, n, h) => Q(`${p}% of ${n}`, p * n / 100, h);
const F = { k: '/' }, NEG = { k: '-' }, DEC = { k: '.' };
const X = { n: 'Solve for x' };
const fsum = (a, b, c, d, s) => {
  const m = lcm(b, d), x = a * m / b, y = c * m / d;
  return Q(`${a}/${b} ${s > 0 ? '+' : '−'} ${c}/${d}`, frac(x + s * y, m), b === d ? `Same denominator: ${a} ${s > 0 ? '+' : '−'} ${c} = ${x + s * y}, over ${b}` : `Over ${m}: ${x}/${m} ${s > 0 ? '+' : '−'} ${y}/${m} = ${x + s * y}/${m}`, F);
};
const prop = (max = 9) => { const d = r(3, max); let n; do n = r(1, d - 1); while (gcd(n, d) > 1); return [n, d]; };

const SKILLS = [
  { id: 'add', name: 'Addition', sym: '+', lv: [
    ['Up to 18', () => add(r(2, 9), r(2, 9))],
    ['Two digits plus one', () => add(r(11, 89), r(2, 9))],
    ['Two digits, no carrying', () => { const a = r(1, 5), b = r(1, 8 - a + 1), u = r(1, 7), v = r(1, 9 - u); return add(a * 10 + u, b * 10 + v); }],
    ['Two digits with carrying', () => { const u = r(3, 9), v = r(10 - u, 9); return add(r(1, 8) * 10 + u, r(1, 8) * 10 + v); }],
    ['Three numbers', () => { const a = r(11, 49), b = r(5, 29), c = r(5, 29); return Q(`${a} + ${b} + ${c}`, a + b + c, `${a} + ${b} = ${a + b}, then + ${c} = ${a + b + c}`); }],
    ['Three digits plus two', () => add(r(101, 899), r(12, 99))],
    ['Three digits', () => { const a = r(120, 799), b = r(120, 799), t = Math.floor(b / 100) * 100; return Q(`${a} + ${b}`, a + b, `${a} + ${t} = ${a + t}, then + ${b - t} = ${a + b}`); }],
    ['Four numbers', () => { const t = [0, 0, 0, 0].map(() => r(12, 89)); return Q(t.join(' + '), t.reduce((x, y) => x + y), `In pairs: ${t[0] + t[1]} + ${t[2] + t[3]}`); }],
    ['Four digits plus three', () => { const a = r(1100, 8900), b = r(120, 980), t = Math.floor(b / 100) * 100; return Q(`${a} + ${b}`, a + b, `${a} + ${t} = ${a + t}, then + ${b - t} = ${a + b}`); }],
    ['Decimals', () => { const a = r(11, 499), b = r(11, 499); return Q(`${num(a / 10)} + ${num(b / 10)}`, (a + b) / 10, `Without the decimal point: ${a} + ${b} = ${a + b}, then divide by 10`, DEC); }]],
    tips: [['Start with the tens', '47 + 38: 47 + 30 = 77, then 77 + 8 = 85.'], ['Round, then fix it', '56 + 29: 56 + 30 = 86, then 86 − 1 = 85.'], ['Look for pairs that make 10', '17 + 26 + 13: 17 + 13 = 30, then 30 + 26 = 56.']] },
  { id: 'sub', name: 'Subtraction', sym: '−', lv: [
    ['Up to 10', () => { const a = r(4, 10); return sub(a, r(1, a - 1)); }],
    ['Up to 20', () => { const b = r(3, 9); return sub(r(11, 10 + b), b); }],
    ['Two digits minus one', () => sub(r(21, 99), r(2, 9))],
    ['Two digits, no borrowing', () => { const a = r(3, 9), u = r(2, 9); return sub(a * 10 + u, r(1, a - 1) * 10 + r(1, u)); }],
    ['Two digits with borrowing', () => { const a = r(3, 9), u = r(0, 7); return sub(a * 10 + u, r(1, a - 1) * 10 + r(u + 1, 9)); }],
    ['Three digits minus two', () => sub(r(120, 899), r(15, 99))],
    ['Three digits', () => { const a = r(350, 990), b = r(120, a - 60), t = Math.floor(b / 100) * 100; return Q(`${a} − ${b}`, a - b, `${a} − ${t} = ${a - t}, then − ${b - t} = ${a - b}`); }],
    ['Giving change', () => { const a = pick([500, 1000, 2000]), b = r(111, a - 20), c = Math.ceil(b / 100) * 100; return Q(`${a} − ${b}`, a - b, `From ${b} to ${c} is ${c - b}, from ${c} to ${a} is ${a - c}`); }],
    ['Negative results', () => { const a = r(5, 60), b = r(a - 4, a + 60); return Q(`${a} − ${Math.max(b, 2)}`, a - Math.max(b, 2), `Work out the gap between ${Math.max(b, 2)} and ${a}, then add a minus sign if the first number is smaller`, NEG); }],
    ['Decimals', () => { const a = r(80, 599), b = r(11, a - 5); return Q(`${num(a / 10)} − ${num(b / 10)}`, (a - b) / 10, `Without the decimal point: ${a} − ${b} = ${a - b}, then divide by 10`, DEC); }]],
    tips: [['Count up', '92 − 87: from 87 to 92 is 5.'], ['Take too much, then give back', '64 − 19: 64 − 20 = 44, then 44 + 1 = 45.'], ['Shift both numbers', '83 − 48 is the same as 85 − 50 = 35.']] },
  { id: 'mul', name: 'Multiplication', sym: '×', lv: [
    ['2, 5 and 10 times tables', () => mul(r(2, 10), pick([2, 5, 10]), '')],
    ['3 and 4 times tables', () => mul(r(2, 10), pick([3, 4]), '')],
    ['6 to 9 times tables', () => { const b = r(6, 9), a = r(3, 9); return mul(a, b, `${a} × ${b} = ${a} × 5 + ${a} × ${b - 5} = ${a * 5} + ${a * (b - 5)}`); }],
    ['Tables up to 12', () => { const a = pick([7, 8, 9, 11, 12]), b = r(6, 12); return mul(a, b, a > 10 ? `10 × ${b} = ${10 * b}, then + ${(a - 10) * b}` : `10 × ${b} = ${10 * b}, then − ${(10 - a) * b}`); }],
    ['Two digits times 2 to 5', () => mul(r(13, 49), r(2, 5))],
    ['Two digits times 6 to 9', () => mul(r(13, 99), r(6, 9))],
    ['Times 11, 25 and 50', () => { const m = pick([11, 25, 50]), a = m === 11 ? r(12, 79) : r(3, 24) * (m === 25 ? 2 : 1); return Q(`${a} × ${m}`, a * m, m === 11 ? `${a} × 10 = ${a * 10}, then + ${a}` : m === 25 ? `${a} × 100 = ${a * 100}, then divide by 4` : `${a} × 100 = ${a * 100}, then divide by 2`); }],
    ['Three digits times one', () => { const a = r(112, 899), b = r(3, 9), t = Math.floor(a / 100) * 100; return Q(`${a} × ${b}`, a * b, `${t} × ${b} = ${t * b}, then ${a - t} × ${b} = ${(a - t) * b}`); }],
    ['11 to 19', () => { const a = r(11, 19), b = r(11, 19); return Q(`${a} × ${b}`, a * b, `${a} × 10 = ${a * 10}, then ${a} × ${b - 10} = ${a * (b - 10)}`); }],
    ['Two digits times two', () => { const a = r(21, 98), b = r(12, 98), t = Math.floor(b / 10) * 10; return Q(`${a} × ${b}`, a * b, b - t ? `${a} × ${t} = ${a * t}, then ${a} × ${b - t} = ${a * (b - t)}` : ''); }]],
    tips: [['Split the bigger number', '47 × 6: 40 × 6 = 240 and 7 × 6 = 42, so 282.'], ['Times 5: times 10, then halve', '38 × 5: 380 ÷ 2 = 190.'], ['Times 9: times 10, minus one lot', '23 × 9: 230 − 23 = 207.']] },
  { id: 'div', name: 'Division', sym: '÷', lv: [
    ['By 2, 5 and 10', () => div(pick([2, 5, 10]), r(2, 10))],
    ['By 3 and 4', () => div(pick([3, 4]), r(2, 10))],
    ['By 6 to 9', () => div(r(6, 9), r(3, 10))],
    ['Tables up to 12', () => div(r(6, 12), r(6, 12))],
    ['Two-digit answers', () => div(r(2, 5), r(11, 39))],
    ['By 6 to 9, bigger numbers', () => div(r(6, 9), r(12, 49))],
    ['By 20, 25 and 50', () => { const b = pick([20, 25, 50]), c = r(3, 30); return Q(`${b * c} ÷ ${b}`, c, b === 20 ? `${b * c} ÷ 10 = ${b * c / 10}, then ÷ 2` : b === 25 ? `${b * c} ÷ 100, then × 4 = ${c}` : `${b * c} ÷ 100, then × 2 = ${c}`); }],
    ['Three-digit answers', () => div(r(3, 9), r(102, 299))],
    ['By 11 to 19', () => div(r(11, 19), r(4, 25))],
    ['Decimal answers', () => { const b = pick([2, 4, 5, 8]); let a; do a = r(5, 99); while (a % b === 0); return Q(`${a} ÷ ${b}`, a / b, b === 5 ? `${a} × 2 = ${a * 2}, then divide by 10` : b === 2 ? 'Halve it' : `Halve it ${Math.log2(b)} times in a row`, DEC); }]],
    tips: [['Think multiplication', '56 ÷ 7: 7 times what makes 56? 8.'], ['Divide by 4: halve it twice', '92 ÷ 4: 46, then 23.'], ['Split into easy chunks', '96 ÷ 6: 60 ÷ 6 = 10 and 36 ÷ 6 = 6, so 16.']] },
  { id: 'pct', name: 'Percentages', sym: '%', lv: [
    ['50% and 10%', () => { const p = pick([50, 10]), n = p === 50 ? r(3, 60) * 2 : r(2, 60) * 10; return pct(p, n, p === 50 ? 'Halve it' : 'Divide by 10'); }],
    ['25% and 20%', () => { const p = pick([25, 20]), n = p === 25 ? r(2, 40) * 4 : r(2, 40) * 5; return pct(p, n, p === 25 ? 'Divide by 4' : 'Divide by 5'); }],
    ['5% and 75%', () => { const p = pick([5, 75]), n = p === 5 ? r(2, 30) * 20 : r(2, 25) * 4; return pct(p, n, p === 5 ? `10% = ${n / 10}, then halve it` : `25% = ${n / 4}, then times 3`); }],
    ['30% to 90%', () => { const p = pick([30, 40, 60, 70, 80, 90]), n = r(2, 30) * 10; return pct(p, n, `10% = ${n / 10}, then times ${p / 10}`); }],
    ['1% to 9%', () => { const p = r(1, 9), n = r(1, 12) * 100; return pct(p, n, `1% = ${n / 100}, then times ${p}`); }],
    ['15, 35, 45 and 65%', () => { const p = pick([15, 35, 45, 65]), n = r(2, 20) * 20; return pct(p, n, `10% = ${n / 10} and 5% = ${n / 20}, so ${(p - 5) / 10} × ${n / 10} + ${n / 20}`); }],
    ['Raising a price', () => { const p = pick([5, 10, 20, 25, 30, 50]), n = r(2, 20) * 20; return Q(`${n} + ${p}%`, n + n * p / 100, `${p}% of ${n} = ${n * p / 100}, add it to ${n}`); }],
    ['Cutting a price', () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 70]), n = r(2, 20) * 20; return Q(`${n} − ${p}%`, n - n * p / 100, `${100 - p}% of ${n} is left`); }],
    ['Finding the percentage', () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), n = r(1, 15) * 20; return Q(`${n * p / 100} out of ${n}`, p, `${n * p / 100} ÷ ${n} = ${num(p / 100)}`, { n: 'What percentage is that?' }); }],
    ['Finding the original price', () => { const p = pick([10, 20, 25, 30, 40, 50]), n = r(1, 15) * 20; return Q(`${n - n * p / 100} after −${p}%`, n, `${n - n * p / 100} is ${100 - p}% of the price, so divide by ${num(1 - p / 100)}`, { n: 'What was the original price?' }); }]],
    tips: [['Always start from 10%', '30% of 80: 10% = 8, so 24.'], ['Swap the two numbers', '16% of 50 is 50% of 16 = 8.'], ['Taking off 20% means keeping 80%', '60 − 20%: 60 × 0.8 = 48.']] },
  { id: 'fra', name: 'Fractions', sym: '½', lv: [
    ['Halves, thirds, quarters', () => { const d = r(2, 5), c = r(2, 15); return Q(`1/${d} of ${d * c}`, c, `Divide by ${d}`); }],
    ['Fraction of a number', () => { const [n, d] = prop(8), c = r(2, 12); return Q(`${n}/${d} of ${d * c}`, n * c, `${d * c} ÷ ${d} = ${c}, then times ${n}`); }],
    ['Simplifying', () => { const [n, d] = prop(), m = r(2, 9); return Q(`${n * m}/${d * m}`, `${n}/${d}`, `Divide top and bottom by ${m}`, { k: '/', n: 'Simplify fully', s: 1 }); }],
    ['Adding, same denominator', () => { const d = r(4, 12), a = r(1, d - 1); return fsum(a, d, r(1, d - 1), d, 1); }],
    ['Subtracting, same denominator', () => { const d = r(4, 12), a = r(2, d - 1); return fsum(a, d, r(1, a - 1), d, -1); }],
    ['One denominator fits the other', () => { const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), m = r(2, 3); return fsum(a, b, r(1, b * m - 1), b * m, 1); }],
    ['Multiplying', () => { const [a, b] = prop(7), [c, d] = prop(7); return Q(`${a}/${b} × ${c}/${d}`, frac(a * c, b * d), `${a} × ${c} = ${a * c} on top, ${b} × ${d} = ${b * d} below`, F); }],
    ['Dividing', () => { const [a, b] = prop(7), [c, d] = prop(7); return Q(`${a}/${b} ÷ ${c}/${d}`, frac(a * d, b * c), `Flip and multiply: ${a}/${b} × ${d}/${c}`, F); }],
    ['Adding, different denominators', () => { const [a, b] = prop(7); let c, d; do [c, d] = prop(7); while (d === b); return fsum(a, b, c, d, 1); }],
    ['Subtracting, different denominators', () => { let a, b, c, d; do { [a, b] = prop(8); [c, d] = prop(8); } while (d === b || a * d <= c * b); return fsum(a, b, c, d, -1); }]],
    tips: [['Same denominator: only the top changes', '2/7 + 3/7 = 5/7.'], ['Different denominators: find a common one', '1/2 + 1/3 = 3/6 + 2/6 = 5/6.'], ['To divide, flip and multiply', '3/4 ÷ 1/2 = 3/4 × 2/1 = 3/2.']] },
  { id: 'pow', name: 'Powers and roots', sym: 'x²', lv: [
    ['Squares up to 10', () => { const a = r(2, 10); return Q(`${a}²`, a * a, `${a} × ${a}`); }],
    ['Squares up to 15', () => { const a = r(6, 15); return Q(`${a}²`, a * a, `${a} × ${a}`); }],
    ['Roots up to 12', () => { const a = r(2, 12); return Q(`√${a * a}`, a, `${a} × ${a} = ${a * a}`); }],
    ['Cubes and powers of 10', () => { if (RNG() < .6) { const a = r(2, 6); return Q(`${a}³`, a ** 3, `${a} × ${a} = ${a * a}, then × ${a}`); } const e = r(2, 5); return Q('10' + '⁰¹²³⁴⁵'[e], 10 ** e, `A 1 followed by ${e} zeros`); }],
    ['Powers of 2', () => { const e = r(3, 10); return Q('2' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'][e], 2 ** e, `Double ${e} times, starting from 1`); }],
    ['Roots up to 20', () => { const a = r(9, 20); return Q(`√${a * a}`, a, `${a} × ${a} = ${a * a}`); }],
    ['Squares ending in 5', () => { const t = r(1, 9), a = t * 10 + 5; return Q(`${a}²`, a * a, `${t} × ${t + 1} = ${t * (t + 1)}, then put 25 on the end`); }],
    ['Squares up to 30', () => { const a = r(16, 30), b = a % 10; return Q(`${a}²`, a * a, b ? `${a} × ${a}, for example ${a - b}² + 2 × ${a - b} × ${b} + ${b}²` : `${a / 10}² = ${a * a / 100}, then add two zeros`); }],
    ['Combining squares', () => { let a = r(3, 12), b = r(2, 12); if (a < b) [a, b] = [b, a]; const s = a > b && RNG() < .5 ? -1 : 1; return Q(`${a}² ${s > 0 ? '+' : '−'} ${b}²`, a * a + s * b * b, `${a * a} ${s > 0 ? '+' : '−'} ${b * b}`); }],
    ['Exponent rules', () => { const b = r(2, 9), s = '⁰¹²³⁴⁵⁶⁷⁸⁹', m = r(4, 9), n = r(2, m - 1), k = r(0, 2); return k === 0 ? Q(`${b}${s[m]} × ${b}${s[n]} = ${b}ˣ`, m + n, `Add the exponents: ${m} + ${n}`, X) : k === 1 ? Q(`${b}${s[m]} ÷ ${b}${s[n]} = ${b}ˣ`, m - n, `Subtract the exponents: ${m} − ${n}`, X) : Q(`(${b}${s[m]})${s[n]} = ${b}ˣ`, m * n, `Multiply the exponents: ${m} × ${n}`, X); }]],
    tips: [['A square ending in 5', '35²: 3 × 4 = 12, then put 25 on the end, so 1225.'], ['From one square to the next', '13² = 12² + 12 + 13 = 169.'], ['Same base: add the exponents', '2³ × 2⁴ = 2⁷.']] },
  { id: 'alg', name: 'Algebra', sym: 'x', lv: [
    ['x + a = b', () => { const x = r(2, 20), a = r(2, 20); return Q(`x + ${a} = ${x + a}`, x, `x = ${x + a} − ${a}`, X); }],
    ['x − a = b', () => { const x = r(8, 40), a = r(2, x - 1); return Q(`x − ${a} = ${x - a}`, x, `x = ${x - a} + ${a}`, X); }],
    ['ax = b', () => { const x = r(2, 12), a = r(2, 9); return Q(`${a}x = ${a * x}`, x, `x = ${a * x} ÷ ${a}`, X); }],
    ['Order of operations', () => { const a = r(2, 30), b = r(2, 9), c = r(2, 9); return Q(`${a} + ${b} × ${c}`, a + b * c, `Multiply first: ${b * c}, then + ${a}`); }],
    ['x ÷ a = b', () => { const a = r(2, 9), b = r(2, 12); return Q(`x ÷ ${a} = ${b}`, a * b, `x = ${b} × ${a}`, X); }],
    ['ax + b = c', () => { const x = r(2, 12), a = r(2, 9), b = r(1, 20); return Q(`${a}x + ${b} = ${a * x + b}`, x, `${a}x = ${a * x + b} − ${b} = ${a * x}, then ÷ ${a}`, X); }],
    ['Brackets', () => { const a = r(2, 12), b = r(2, 12), c = r(2, 9), d = r(1, 20); return Q(`(${a} + ${b}) × ${c} − ${d}`, (a + b) * c - d, `${a + b} × ${c} = ${(a + b) * c}, then − ${d}`, NEG); }],
    ['Negative solutions', () => { const x = pick([-1, 1]) * r(1, 10), a = r(2, 9), b = r(1, 20); return Q(`${a}x − ${b} = ${sg(a * x - b)}`, x, `${a}x = ${sg(a * x - b)} + ${b} = ${sg(a * x)}, then ÷ ${a}`, { ...X, ...NEG }); }],
    ['x on both sides', () => { const x = r(2, 12), c = r(1, 5), a = c + r(1, 5), b = r(1, 15), d = (a - c) * x + b; return Q(`${a}x + ${b} = ${c === 1 ? '' : c}x + ${d}`, x, `${a - c === 1 ? '' : a - c}x = ${d} − ${b} = ${d - b}${a - c > 1 ? `, then ÷ ${a - c}` : ''}`, { ...X, ...NEG }); }],
    ['Expanding brackets', () => { const a = r(2, 9), b = r(1, 12), x = r(-6, 12) || 3; return Q(`${a}(x + ${b}) = ${sg(a * (x + b))}`, x, `x + ${b} = ${sg(a * (x + b))} ÷ ${a} = ${sg(x + b)}, then − ${b}`, { ...X, ...NEG }); }]],
    tips: [['Do the same thing to both sides', '3x + 4 = 19 becomes 3x = 15, then x = 5.'], ['Undo in reverse order', 'The + and − first, then the × and ÷.'], ['Check by putting x back in', 'x = 5: 3 × 5 + 4 = 19. It works.']] }
];
const TARGET = [3, 4, 5, 6, 8, 10, 12, 14, 16, 20]; // target seconds, per level
const makeQ = (id, l) => { const s = SKILLS.find(s => s.id === id); return { ...s.lv[l - 1][1](), id, l }; };
const val = t => { const m = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(t); return m ? parseFloat(m[1]) / (m[2] ? +m[2] : 1) : NaN; };
const isRight = (q, t) => t === q.a || (!q.s && Math.abs(val(t) - val(q.a)) < 1e-9);
if (typeof module !== 'undefined') module.exports = { SKILLS, makeQ, val, isRight, seeded, num, setRNG: f => RNG = f };
