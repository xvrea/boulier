// Générateurs de questions. Chaque compétence a 10 niveaux.
// Une question : {q: énoncé, a: réponse canonique ("-12", "3,5", "3/4"), h: méthode, n: consigne, k: touche spéciale, s: forme stricte}
let RNG = Math.random;
const r = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const pick = a => a[r(0, a.length - 1)];
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const num = x => String(Math.round(x * 1e4) / 1e4).replace('.', ',');
const sg = x => num(x).replace('-', '−');
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
const lcm = (a, b) => a * b / gcd(a, b);
const Q = (q, a, h, o) => ({ q, a: typeof a === 'number' ? num(a) : a, h: h || '', ...o });

const addH = (a, b) => { const t = Math.floor(b / 10) * 10, u = b - t; return t && u ? `${a} + ${t} = ${a + t}, puis + ${u} = ${a + b}` : ''; };
const subH = (a, b) => { const t = Math.floor(b / 10) * 10, u = b - t; return t && u ? `${a} − ${t} = ${a - t}, puis − ${u} = ${a - b}` : ''; };
const mulH = (a, b) => { const t = Math.floor(a / 10) * 10, u = a - t; return t && u ? `${t} × ${b} = ${t * b}, ${u} × ${b} = ${u * b}, total ${a * b}` : ''; };
const add = (a, b) => Q(`${a} + ${b}`, a + b, addH(a, b));
const sub = (a, b, o) => Q(`${a} − ${b}`, a - b, subH(a, b), o);
const mul = (a, b, h) => Q(RNG() < .5 || a > 12 ? `${a} × ${b}` : `${b} × ${a}`, a * b, h ?? mulH(a, b));
const div = (b, c) => Q(`${b * c} ÷ ${b}`, c, `${b} × ${c} = ${b * c}`);
const pct = (p, n, h) => Q(`${p} % de ${n}`, p * n / 100, h);
const F = { k: '/' }, NEG = { k: '-' }, DEC = { k: ',' };
const X = { n: 'Trouve x' };
const fsum = (a, b, c, d, s) => {
  const m = lcm(b, d), x = a * m / b, y = c * m / d;
  return Q(`${a}/${b} ${s > 0 ? '+' : '−'} ${c}/${d}`, frac(x + s * y, m), b === d ? `Même dénominateur : ${a} ${s > 0 ? '+' : '−'} ${c} = ${x + s * y}, sur ${b}` : `Sur ${m} : ${x}/${m} ${s > 0 ? '+' : '−'} ${y}/${m} = ${x + s * y}/${m}`, F);
};
const prop = (max = 9) => { const d = r(3, max); let n; do n = r(1, d - 1); while (gcd(n, d) > 1); return [n, d]; };

const SKILLS = [
  { id: 'add', name: 'Addition', sym: '+', lv: [
    ['Jusqu’à 18', () => add(r(2, 9), r(2, 9))],
    ['Deux chiffres et un', () => add(r(11, 89), r(2, 9))],
    ['Deux chiffres sans retenue', () => { const a = r(1, 5), b = r(1, 8 - a + 1), u = r(1, 7), v = r(1, 9 - u); return add(a * 10 + u, b * 10 + v); }],
    ['Deux chiffres avec retenue', () => { const u = r(3, 9), v = r(10 - u, 9); return add(r(1, 8) * 10 + u, r(1, 8) * 10 + v); }],
    ['Trois termes', () => { const a = r(11, 49), b = r(5, 29), c = r(5, 29); return Q(`${a} + ${b} + ${c}`, a + b + c, `${a} + ${b} = ${a + b}, puis + ${c} = ${a + b + c}`); }],
    ['Trois chiffres et deux', () => add(r(101, 899), r(12, 99))],
    ['Trois chiffres', () => { const a = r(120, 799), b = r(120, 799), t = Math.floor(b / 100) * 100; return Q(`${a} + ${b}`, a + b, `${a} + ${t} = ${a + t}, puis + ${b - t} = ${a + b}`); }],
    ['Quatre termes', () => { const t = [0, 0, 0, 0].map(() => r(12, 89)); return Q(t.join(' + '), t.reduce((x, y) => x + y), `Deux par deux : ${t[0] + t[1]} + ${t[2] + t[3]}`); }],
    ['Quatre chiffres et trois', () => { const a = r(1100, 8900), b = r(120, 980), t = Math.floor(b / 100) * 100; return Q(`${a} + ${b}`, a + b, `${a} + ${t} = ${a + t}, puis + ${b - t} = ${a + b}`); }],
    ['Nombres à virgule', () => { const a = r(11, 499), b = r(11, 499); return Q(`${num(a / 10)} + ${num(b / 10)}`, (a + b) / 10, `Sans la virgule : ${a} + ${b} = ${a + b}, puis divise par 10`, DEC); }]],
    tips: [['Commence par les dizaines', '47 + 38 : 47 + 30 = 77, puis 77 + 8 = 85.'], ['Arrondis, puis corrige', '56 + 29 : 56 + 30 = 86, puis 86 − 1 = 85.'], ['Cherche les paires qui font 10', '17 + 26 + 13 : 17 + 13 = 30, puis 30 + 26 = 56.']] },
  { id: 'sub', name: 'Soustraction', sym: '−', lv: [
    ['Jusqu’à 10', () => { const a = r(4, 10); return sub(a, r(1, a - 1)); }],
    ['Jusqu’à 20', () => { const b = r(3, 9); return sub(r(11, 10 + b), b); }],
    ['Deux chiffres moins un', () => sub(r(21, 99), r(2, 9))],
    ['Deux chiffres sans retenue', () => { const a = r(3, 9), u = r(2, 9); return sub(a * 10 + u, r(1, a - 1) * 10 + r(1, u)); }],
    ['Deux chiffres avec retenue', () => { const a = r(3, 9), u = r(0, 7); return sub(a * 10 + u, r(1, a - 1) * 10 + r(u + 1, 9)); }],
    ['Trois chiffres moins deux', () => sub(r(120, 899), r(15, 99))],
    ['Trois chiffres', () => { const a = r(350, 990), b = r(120, a - 60), t = Math.floor(b / 100) * 100; return Q(`${a} − ${b}`, a - b, `${a} − ${t} = ${a - t}, puis − ${b - t} = ${a - b}`); }],
    ['Rendre la monnaie', () => { const a = pick([500, 1000, 2000]), b = r(111, a - 20), c = Math.ceil(b / 100) * 100; return Q(`${a} − ${b}`, a - b, `De ${b} à ${c} il y a ${c - b}, de ${c} à ${a} il y a ${a - c}`); }],
    ['Résultats négatifs', () => { const a = r(5, 60), b = r(a - 4, a + 60); return Q(`${a} − ${Math.max(b, 2)}`, a - Math.max(b, 2), `Fais ${Math.max(b, 2)} − ${a}, puis change le signe si le premier nombre est le plus petit`, NEG); }],
    ['Nombres à virgule', () => { const a = r(80, 599), b = r(11, a - 5); return Q(`${num(a / 10)} − ${num(b / 10)}`, (a - b) / 10, `Sans la virgule : ${a} − ${b} = ${a - b}, puis divise par 10`, DEC); }]],
    tips: [['Compte en montant', '92 − 87 : de 87 à 92, il y a 5.'], ['Enlève trop, puis rends', '64 − 19 : 64 − 20 = 44, puis 44 + 1 = 45.'], ['Décale les deux nombres', '83 − 48, c’est comme 85 − 50 = 35.']] },
  { id: 'mul', name: 'Multiplication', sym: '×', lv: [
    ['Tables de 2, 5 et 10', () => mul(r(2, 10), pick([2, 5, 10]), '')],
    ['Tables de 3 et 4', () => mul(r(2, 10), pick([3, 4]), '')],
    ['Tables de 6 à 9', () => { const b = r(6, 9), a = r(3, 9); return mul(a, b, `${a} × ${b} = ${a} × 5 + ${a} × ${b - 5} = ${a * 5} + ${a * (b - 5)}`); }],
    ['Tables jusqu’à 12', () => { const a = pick([7, 8, 9, 11, 12]), b = r(6, 12); return mul(a, b, a > 10 ? `10 × ${b} = ${10 * b}, puis + ${(a - 10) * b}` : `10 × ${b} = ${10 * b}, puis − ${(10 - a) * b}`); }],
    ['Deux chiffres par 2 à 5', () => mul(r(13, 49), r(2, 5))],
    ['Deux chiffres par 6 à 9', () => mul(r(13, 99), r(6, 9))],
    ['Par 11, 25 et 50', () => { const m = pick([11, 25, 50]), a = m === 11 ? r(12, 79) : r(3, 24) * (m === 25 ? 2 : 1); return Q(`${a} × ${m}`, a * m, m === 11 ? `${a} × 10 = ${a * 10}, puis + ${a}` : m === 25 ? `${a} × 100 = ${a * 100}, puis divise par 4` : `${a} × 100 = ${a * 100}, puis divise par 2`); }],
    ['Trois chiffres par un', () => { const a = r(112, 899), b = r(3, 9), t = Math.floor(a / 100) * 100; return Q(`${a} × ${b}`, a * b, `${t} × ${b} = ${t * b}, puis ${a - t} × ${b} = ${(a - t) * b}`); }],
    ['De 11 à 19', () => { const a = r(11, 19), b = r(11, 19); return Q(`${a} × ${b}`, a * b, `${a} × 10 = ${a * 10}, puis ${a} × ${b - 10} = ${a * (b - 10)}`); }],
    ['Deux chiffres par deux', () => { const a = r(21, 98), b = r(12, 98), t = Math.floor(b / 10) * 10; return Q(`${a} × ${b}`, a * b, b - t ? `${a} × ${t} = ${a * t}, puis ${a} × ${b - t} = ${a * (b - t)}` : ''); }]],
    tips: [['Découpe le plus grand', '47 × 6 : 40 × 6 = 240 et 7 × 6 = 42, donc 282.'], ['Par 5 : fois 10, puis la moitié', '38 × 5 : 380 ÷ 2 = 190.'], ['Par 9 : fois 10, moins une fois', '23 × 9 : 230 − 23 = 207.']] },
  { id: 'div', name: 'Division', sym: '÷', lv: [
    ['Par 2, 5 et 10', () => div(pick([2, 5, 10]), r(2, 10))],
    ['Par 3 et 4', () => div(pick([3, 4]), r(2, 10))],
    ['Par 6 à 9', () => div(r(6, 9), r(3, 10))],
    ['Tables jusqu’à 12', () => div(r(6, 12), r(6, 12))],
    ['Résultat à deux chiffres', () => div(r(2, 5), r(11, 39))],
    ['Par 6 à 9, plus grand', () => div(r(6, 9), r(12, 49))],
    ['Par 20, 25 et 50', () => { const b = pick([20, 25, 50]), c = r(3, 30); return Q(`${b * c} ÷ ${b}`, c, b === 20 ? `${b * c} ÷ 10 = ${b * c / 10}, puis ÷ 2` : b === 25 ? `${b * c} ÷ 100, puis × 4 = ${c}` : `${b * c} ÷ 100, puis × 2 = ${c}`); }],
    ['Résultat à trois chiffres', () => div(r(3, 9), r(102, 299))],
    ['Par 11 à 19', () => div(r(11, 19), r(4, 25))],
    ['Résultats à virgule', () => { const b = pick([2, 4, 5, 8]); let a; do a = r(5, 99); while (a % b === 0); return Q(`${a} ÷ ${b}`, a / b, b === 5 ? `${a} × 2 = ${a * 2}, puis divise par 10` : `Divise par 2, ${Math.log2(b)} fois de suite`, DEC); }]],
    tips: [['Pense à la multiplication', '56 ÷ 7 : 7 fois combien font 56 ? 8.'], ['Par 4 : deux fois la moitié', '92 ÷ 4 : 46, puis 23.'], ['Découpe en morceaux faciles', '96 ÷ 6 : 60 ÷ 6 = 10 et 36 ÷ 6 = 6, donc 16.']] },
  { id: 'pct', name: 'Pourcentages', sym: '%', lv: [
    ['50 % et 10 %', () => { const p = pick([50, 10]), n = p === 50 ? r(3, 60) * 2 : r(2, 60) * 10; return pct(p, n, p === 50 ? 'La moitié' : 'Divise par 10'); }],
    ['25 % et 20 %', () => { const p = pick([25, 20]), n = p === 25 ? r(2, 40) * 4 : r(2, 40) * 5; return pct(p, n, p === 25 ? 'Divise par 4' : 'Divise par 5'); }],
    ['5 % et 75 %', () => { const p = pick([5, 75]), n = p === 5 ? r(2, 30) * 20 : r(2, 25) * 4; return pct(p, n, p === 5 ? `10 % = ${n / 10}, puis la moitié` : `25 % = ${n / 4}, puis fois 3`); }],
    ['De 30 % à 90 %', () => { const p = pick([30, 40, 60, 70, 80, 90]), n = r(2, 30) * 10; return pct(p, n, `10 % = ${n / 10}, puis fois ${p / 10}`); }],
    ['De 1 % à 9 %', () => { const p = r(1, 9), n = r(1, 12) * 100; return pct(p, n, `1 % = ${n / 100}, puis fois ${p}`); }],
    ['15, 35, 45 et 65 %', () => { const p = pick([15, 35, 45, 65]), n = r(2, 20) * 20; return pct(p, n, `10 % = ${n / 10} et 5 % = ${n / 20}, donc ${(p - 5) / 10} × ${n / 10} + ${n / 20}`); }],
    ['Augmenter un prix', () => { const p = pick([5, 10, 20, 25, 30, 50]), n = r(2, 20) * 20; return Q(`${n} + ${p} %`, n + n * p / 100, `${p} % de ${n} = ${n * p / 100}, à ajouter à ${n}`); }],
    ['Baisser un prix', () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 70]), n = r(2, 20) * 20; return Q(`${n} − ${p} %`, n - n * p / 100, `Il reste ${100 - p} % de ${n}`); }],
    ['Trouver le pourcentage', () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), n = r(1, 15) * 20; return Q(`${n * p / 100} sur ${n}`, p, `${n * p / 100} ÷ ${n} = ${num(p / 100)}`, { n: 'Ça fait combien de pour cent ?' }); }],
    ['Retrouver le prix de départ', () => { const p = pick([10, 20, 25, 30, 40, 50]), n = r(1, 15) * 20; return Q(`${n - n * p / 100} après −${p} %`, n, `${n - n * p / 100} représente ${100 - p} % du prix, divise par ${num(1 - p / 100)}`, { n: 'Quel était le prix de départ ?' }); }]],
    tips: [['Pars toujours de 10 %', '30 % de 80 : 10 % = 8, donc 24.'], ['Inverse les deux nombres', '16 % de 50, c’est 50 % de 16 = 8.'], ['Baisser de 20 %, c’est garder 80 %', '60 − 20 % : 60 × 0,8 = 48.']] },
  { id: 'fra', name: 'Fractions', sym: '½', lv: [
    ['Moitié, tiers, quart', () => { const d = r(2, 5), c = r(2, 15); return Q(`1/${d} de ${d * c}`, c, `Divise par ${d}`); }],
    ['Fraction d’un nombre', () => { const [n, d] = prop(8), c = r(2, 12); return Q(`${n}/${d} de ${d * c}`, n * c, `${d * c} ÷ ${d} = ${c}, puis fois ${n}`); }],
    ['Simplifier', () => { const [n, d] = prop(), m = r(2, 9); return Q(`${n * m}/${d * m}`, `${n}/${d}`, `Divise en haut et en bas par ${m}`, { k: '/', n: 'Simplifie au maximum', s: 1 }); }],
    ['Additionner, même bas', () => { const d = r(4, 12), a = r(1, d - 1); return fsum(a, d, r(1, d - 1), d, 1); }],
    ['Soustraire, même bas', () => { const d = r(4, 12), a = r(2, d - 1); return fsum(a, d, r(1, a - 1), d, -1); }],
    ['Un bas multiple de l’autre', () => { const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), m = r(2, 3); return fsum(a, b, r(1, b * m - 1), b * m, 1); }],
    ['Multiplier', () => { const [a, b] = prop(7), [c, d] = prop(7); return Q(`${a}/${b} × ${c}/${d}`, frac(a * c, b * d), `${a} × ${c} = ${a * c} en haut, ${b} × ${d} = ${b * d} en bas`, F); }],
    ['Diviser', () => { const [a, b] = prop(7), [c, d] = prop(7); return Q(`${a}/${b} ÷ ${c}/${d}`, frac(a * d, b * c), `Multiplie par l’inverse : ${a}/${b} × ${d}/${c}`, F); }],
    ['Additionner, bas différents', () => { const [a, b] = prop(7); let c, d; do [c, d] = prop(7); while (d === b); return fsum(a, b, c, d, 1); }],
    ['Soustraire, bas différents', () => { let a, b, c, d; do { [a, b] = prop(8); [c, d] = prop(8); } while (d === b || a * d <= c * b); return fsum(a, b, c, d, -1); }]],
    tips: [['Même bas : on touche au haut seulement', '2/7 + 3/7 = 5/7.'], ['Bas différents : trouve un bas commun', '1/2 + 1/3 = 3/6 + 2/6 = 5/6.'], ['Diviser, c’est multiplier par l’inverse', '3/4 ÷ 1/2 = 3/4 × 2/1 = 3/2.']] },
  { id: 'pow', name: 'Puissances et racines', sym: 'x²', lv: [
    ['Carrés jusqu’à 10', () => { const a = r(2, 10); return Q(`${a}²`, a * a, `${a} × ${a}`); }],
    ['Carrés jusqu’à 15', () => { const a = r(6, 15); return Q(`${a}²`, a * a, `${a} × ${a}`); }],
    ['Racines jusqu’à 12', () => { const a = r(2, 12); return Q(`√${a * a}`, a, `${a} × ${a} = ${a * a}`); }],
    ['Cubes et puissances de 10', () => { if (RNG() < .6) { const a = r(2, 6); return Q(`${a}³`, a ** 3, `${a} × ${a} = ${a * a}, puis × ${a}`); } const e = r(2, 5); return Q('10' + '⁰¹²³⁴⁵'[e], 10 ** e, `Un 1 suivi de ${e} zéros`); }],
    ['Puissances de 2', () => { const e = r(3, 10); return Q('2' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'][e], 2 ** e, `Double ${e} fois à partir de 1`); }],
    ['Racines jusqu’à 20', () => { const a = r(9, 20); return Q(`√${a * a}`, a, `${a} × ${a} = ${a * a}`); }],
    ['Carrés qui finissent par 5', () => { const t = r(1, 9), a = t * 10 + 5; return Q(`${a}²`, a * a, `${t} × ${t + 1} = ${t * (t + 1)}, puis colle 25`); }],
    ['Carrés jusqu’à 30', () => { const a = r(16, 30), b = a % 10; return Q(`${a}²`, a * a, `${a} × ${a}, par exemple ${a - b}² + 2 × ${a - b} × ${b} + ${b}²`); }],
    ['Combiner des carrés', () => { let a = r(3, 12), b = r(2, 12); if (a < b) [a, b] = [b, a]; const s = a > b && RNG() < .5 ? -1 : 1; return Q(`${a}² ${s > 0 ? '+' : '−'} ${b}²`, a * a + s * b * b, `${a * a} ${s > 0 ? '+' : '−'} ${b * b}`); }],
    ['Règles des exposants', () => { const b = r(2, 9), s = '⁰¹²³⁴⁵⁶⁷⁸⁹', m = r(4, 9), n = r(2, m - 1), k = r(0, 2); return k === 0 ? Q(`${b}${s[m]} × ${b}${s[n]} = ${b}ˣ`, m + n, `On ajoute les exposants : ${m} + ${n}`, X) : k === 1 ? Q(`${b}${s[m]} ÷ ${b}${s[n]} = ${b}ˣ`, m - n, `On soustrait les exposants : ${m} − ${n}`, X) : Q(`(${b}${s[m]})${s[n]} = ${b}ˣ`, m * n, `On multiplie les exposants : ${m} × ${n}`, X); }]],
    tips: [['Un carré qui finit par 5', '35² : 3 × 4 = 12, puis colle 25, donc 1225.'], ['D’un carré au suivant', '13² = 12² + 12 + 13 = 169.'], ['Même base : on ajoute les exposants', '2³ × 2⁴ = 2⁷.']] },
  { id: 'alg', name: 'Algèbre', sym: 'x', lv: [
    ['x + a = b', () => { const x = r(2, 20), a = r(2, 20); return Q(`x + ${a} = ${x + a}`, x, `x = ${x + a} − ${a}`, X); }],
    ['x − a = b', () => { const x = r(8, 40), a = r(2, x - 1); return Q(`x − ${a} = ${x - a}`, x, `x = ${x - a} + ${a}`, X); }],
    ['ax = b', () => { const x = r(2, 12), a = r(2, 9); return Q(`${a}x = ${a * x}`, x, `x = ${a * x} ÷ ${a}`, X); }],
    ['Priorités de calcul', () => { const a = r(2, 30), b = r(2, 9), c = r(2, 9); return Q(`${a} + ${b} × ${c}`, a + b * c, `La multiplication d’abord : ${b * c}, puis + ${a}`); }],
    ['x ÷ a = b', () => { const a = r(2, 9), b = r(2, 12); return Q(`x ÷ ${a} = ${b}`, a * b, `x = ${b} × ${a}`, X); }],
    ['ax + b = c', () => { const x = r(2, 12), a = r(2, 9), b = r(1, 20); return Q(`${a}x + ${b} = ${a * x + b}`, x, `${a}x = ${a * x + b} − ${b} = ${a * x}, puis ÷ ${a}`, X); }],
    ['Parenthèses', () => { const a = r(2, 12), b = r(2, 12), c = r(2, 9), d = r(1, 20); return Q(`(${a} + ${b}) × ${c} − ${d}`, (a + b) * c - d, `${a + b} × ${c} = ${(a + b) * c}, puis − ${d}`, NEG); }],
    ['Solutions négatives', () => { const x = pick([-1, 1]) * r(1, 10), a = r(2, 9), b = r(1, 20); return Q(`${a}x − ${b} = ${sg(a * x - b)}`, x, `${a}x = ${sg(a * x - b)} + ${b} = ${sg(a * x)}, puis ÷ ${a}`, { ...X, ...NEG }); }],
    ['x des deux côtés', () => { const x = r(2, 12), c = r(1, 5), a = c + r(1, 5), b = r(1, 15), d = (a - c) * x + b; return Q(`${a}x + ${b} = ${c === 1 ? '' : c}x + ${d}`, x, `${a - c === 1 ? '' : a - c}x = ${d} − ${b} = ${d - b}${a - c > 1 ? `, puis ÷ ${a - c}` : ''}`, { ...X, ...NEG }); }],
    ['Développer', () => { const a = r(2, 9), b = r(1, 12), x = r(-6, 12) || 3; return Q(`${a}(x + ${b}) = ${sg(a * (x + b))}`, x, `x + ${b} = ${sg(a * (x + b))} ÷ ${a} = ${sg(x + b)}, puis − ${b}`, { ...X, ...NEG }); }]],
    tips: [['Fais la même chose des deux côtés', '3x + 4 = 19 devient 3x = 15, puis x = 5.'], ['Défais dans l’ordre inverse', 'D’abord les + et −, ensuite les × et ÷.'], ['Vérifie en remplaçant x', 'x = 5 : 3 × 5 + 4 = 19. C’est bon.']] }
];
const TARGET = [3, 4, 5, 6, 8, 10, 12, 14, 16, 20]; // secondes visées, par niveau
const makeQ = (id, l) => { const s = SKILLS.find(s => s.id === id); return { ...s.lv[l - 1][1](), id, l }; };
const val = t => { const m = /^(-?[\d,]+)(?:\/(\d+))?$/.exec(t); return m ? parseFloat(m[1].replace(',', '.')) / (m[2] ? +m[2] : 1) : NaN; };
const isRight = (q, t) => t === q.a || (!q.s && Math.abs(val(t) - val(q.a)) < 1e-9);
if (typeof module !== 'undefined') module.exports = { SKILLS, makeQ, val, isRight, seeded, num, setRNG: f => RNG = f };
