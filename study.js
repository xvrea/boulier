// Things worth knowing by heart. Each sheet lists facts to read, and can build a quiz from them.
const SUP = n => [...String(n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const TABLES = seq(2, 12);
const TIPS = {
  2: ['Double it', '2 × 8 is 8 + 8 = 16.'], 3: ['Double it, then add one more', '3 × 7: 14, then + 7 = 21.'], 4: ['Double it twice', '4 × 7: 14, then 28.'],
  5: ['Half of ten times', '5 × 8: half of 80 is 40.'], 6: ['Five times, plus one more', '6 × 7: 35 + 7 = 42.'], 7: ['Five times, plus two times', '7 × 8: 40 + 16 = 56.'],
  8: ['Double it three times', '8 × 7: 14, 28, then 56.'], 9: ['Ten times, minus one', '9 × 7: 70 − 7 = 63. Up to 9 × 10, the digits add up to 9: 6 + 3.'], 10: ['Put a zero on the end', '10 × 7 = 70.'],
  11: ['Up to 9, write the digit twice', '11 × 7 = 77. Then learn 11 × 11 = 121 and 11 × 12 = 132.'], 12: ['Ten times, plus two times', '12 × 7: 70 + 14 = 84.']
};
const tableLevel = t => [2, 5, 10].includes(t) ? 1 : t < 5 ? 2 : t < 10 ? 3 : 4;
const times = (t, n) => ({ q: RNG() < .5 ? `${t} × ${n}` : `${n} × ${t}`, a: String(t * n), h: t === 10 || n === 10 ? 'Put a zero on the end' : `10 × ${n} = ${10 * n}, then ${t < 10 ? `− ${(10 - t) * n}` : `+ ${(t - 10) * n}`}`, id: 'mul', l: tableLevel(t) });
// fraction, percentage, and whether the percentage is exact
const PARTS = [[1, 2, 50], [1, 3, 33.3, 1], [2, 3, 66.7, 1], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 6, 16.7, 1], [1, 8, 12.5], [3, 8, 37.5], [5, 8, 62.5], [7, 8, 87.5], [1, 9, 11.1, 1], [1, 10, 10], [1, 20, 5], [1, 25, 4]];

const SHEETS = {
  tables: { name: 'Times tables', sym: '×', desc: 'From 2 to 12, one at a time', keys: TABLES.map(t => 't' + t) },
  squares: { name: 'Squares and roots', sym: 'x²', desc: 'From 1² to 20²', keys: ['sq'],
    groups: [['Squares', seq(1, 20).map(n => [`${n}²`, String(n * n)])]],
    tip: ['The root is the way back', '13² = 169, so √169 = 13. Learn both at once.'] },
  powers: { name: 'Cubes and powers', sym: '2ⁿ', desc: 'Cubes to 10, powers of 2 and 10', keys: ['cube'],
    groups: [['Cubes', seq(1, 10).map(n => [`${n}³`, String(n ** 3)])], ['Powers of 2', seq(1, 10).map(n => ['2' + SUP(n), String(2 ** n)])], ['Powers of 10', seq(1, 6).map(n => ['10' + SUP(n), (10 ** n).toLocaleString('en-US')])]],
    tip: ['Each power of 2 is double the last', '2⁵ = 32, so 2⁶ = 64 and 2⁷ = 128.'] },
  parts: { name: 'Fractions and percentages', sym: '%', desc: 'The ones that come up all the time', keys: ['parts'],
    groups: [['Fraction to percentage', PARTS.map(([a, b, p, near]) => [`${a}/${b}`, `${near ? '≈ ' : ''}${p}%`])]],
    tip: ['Learn one, get the rest', '1/8 = 12.5%, so 3/8 is three times that: 37.5%.'] },
  rules: { name: 'Rules and formulas', sym: '=', desc: 'Divisibility, signs, powers, shapes', keys: [],
    rules: [
      ['Can it be divided by…', [['2', 'The last digit is even.'], ['3', 'The digits add up to a multiple of 3. 471: 4 + 7 + 1 = 12, yes.'], ['4', 'The last two digits make a multiple of 4. 716: 16, yes.'], ['5', 'It ends in 0 or 5.'], ['6', 'It works for both 2 and 3.'], ['9', 'The digits add up to a multiple of 9. 738: 7 + 3 + 8 = 18, yes.'], ['10', 'It ends in 0.']]],
      ['Signs', [['− × − = +', '−3 × −4 = 12. Same signs give a plus.'], ['− × + = −', '−3 × 4 = −12. Different signs give a minus.'], ['a − (−b) = a + b', '5 − (−2) = 7.']]],
      ['Order of operations', [['Brackets, powers, × ÷, then + −', '2 + 3 × 4² = 2 + 3 × 16 = 50.']]],
      ['Powers', [['xᵃ × xᵇ = xᵃ⁺ᵇ', '2³ × 2⁴ = 2⁷.'], ['xᵃ ÷ xᵇ = xᵃ⁻ᵇ', '5⁶ ÷ 5² = 5⁴.'], ['x⁰ = 1', 'For any number except 0.'], ['x⁻¹ = 1/x', '4⁻¹ = 1/4.']]],
      ['Algebra', [['a(b + c) = ab + ac', '3(x + 2) = 3x + 6.'], ['(a + b)² = a² + 2ab + b²', '21² = 400 + 40 + 1 = 441.'], ['(a + b)(a − b) = a² − b²', '19 × 21 = 400 − 1 = 399.']]],
      ['Shapes', [['Rectangle', 'Area = length × width. Perimeter = 2 × (length + width).'], ['Triangle', 'Area = base × height ÷ 2. The angles add up to 180°.'], ['Circle', 'Area = π × r². Circumference = 2 × π × r. π ≈ 3.14.'], ['Right triangle', 'a² + b² = c², where c is the longest side. 3, 4 and 5 fit.']]]
    ] }
};
const sheetOf = key => key[0] === 't' ? 'tables' : Object.keys(SHEETS).find(k => SHEETS[k].keys.includes(key));
const sheetName = key => key === 'tall' ? 'All the times tables' : key[0] === 't' ? `The ${key.slice(1)} times table` : SHEETS[sheetOf(key)].name;
const isSheetKey = key => key === 'tall' || Object.values(SHEETS).some(s => s.keys.includes(key));
function quiz(key) {
  if (key === 'tall') return mix(TABLES.flatMap(t => seq(2, 12).filter(n => n >= t).map(n => [t, n]))).slice(0, 20).map(([t, n]) => times(t, n));
  if (key[0] === 't') return mix(seq(2, 12)).map(n => times(+key.slice(1), n));
  if (key === 'sq') return mix(seq(2, 20)).slice(0, 12).map((n, i) => i % 3 === 2 ? { q: `√${n * n}`, a: String(n), h: `${n} × ${n} = ${n * n}`, id: 'pow', l: n > 12 ? 6 : 3 } : { q: `${n}²`, a: String(n * n), h: `${n} × ${n}`, id: 'pow', l: n > 15 ? 8 : 2 });
  if (key === 'cube') return mix([...seq(2, 10).map(n => ({ q: `${n}³`, a: String(n ** 3), h: `${n} × ${n} = ${n * n}, then × ${n}`, id: 'pow', l: n > 6 ? 8 : 4 })), ...seq(4, 10).map(n => ({ q: '2' + SUP(n), a: String(2 ** n), h: `Double 2${SUP(n - 1)} = ${2 ** (n - 1)}`, id: 'pow', l: 5 }))]).slice(0, 12);
  return mix(PARTS.filter(p => !p[3])).slice(0, 12).map(([a, b, p], i) => i % 2 ? { q: `${p}%`, a: `${a}/${b}`, n: 'As a fraction', k: '/', h: `1/${b} = ${100 / b}%${a > 1 ? `, and ${a} × ${100 / b} = ${p}` : ''}`, id: 'fra', l: 5 } : { q: `${a}/${b}`, a: String(p), n: 'As a percentage', k: '.', h: `100 ÷ ${b} = ${100 / b}${a > 1 ? `, then × ${a}` : ''}`, id: 'pct', l: 4 });
}
if (typeof module !== 'undefined') module.exports = { SHEETS, quiz, sheetOf, sheetName, isSheetKey, TABLES, PARTS };
