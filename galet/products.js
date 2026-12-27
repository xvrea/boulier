'use strict';
// Product types: the usual place in a routine (w, small = early), when they are usually used, and the shape drawn on the shelf.
const TYPES = {
  makeup: { n: 'Makeup remover', w: 5, s: 'pump', c: 3, pm: 1, tip: 'First step at night, before your cleanser.' },
  clean: { n: 'Cleanser', w: 10, s: 'pump', c: 5, am: 1, pm: 1, tip: 'Massage in for about a minute, then rinse with lukewarm water.' },
  mask: { n: 'Mask', w: 15, s: 'jar', c: 4, pm: 1, days: [6], tip: 'Once or twice a week is plenty for most masks. Check the time on the label.' },
  toner: { n: 'Toner or mist', w: 20, s: 'spray', c: 5, am: 1, pm: 1, tip: 'On clean skin, before serums.' },
  acid: { n: 'Exfoliating acid', w: 25, s: 'bottle', c: 1, pm: 1, days: [1, 4], tip: 'Start with 1 or 2 nights a week, and not on the same night as a retinoid.' },
  vitc: { n: 'Vitamin C', w: 35, s: 'drop', c: 3, am: 1, tip: 'Usually in the morning, under sunscreen.' },
  serum: { n: 'Serum', w: 40, s: 'drop', c: 6, am: 1, pm: 1, tip: 'Thinnest texture first if you use several.' },
  eye: { n: 'Eye cream', w: 50, s: 'tube', c: 6, am: 1, pm: 1, tip: 'A tiny amount, patted along the bone.' },
  retin: { n: 'Retinoid', w: 55, s: 'tube', c: 2, pm: 1, days: [1, 3, 5], tip: 'At night, a pea-sized amount on dry skin. Build up slowly, and avoid it during pregnancy.' },
  spot: { n: 'Spot treatment', w: 58, s: 'tube', c: 0, pm: 1, tip: 'Only where you need it.' },
  cream: { n: 'Moisturizer', w: 60, s: 'jar', c: 1, am: 1, pm: 1, tip: 'On slightly damp skin, down to your neck.' },
  oil: { n: 'Face oil', w: 70, s: 'drop', c: 4, pm: 1, tip: 'Gua sha needs this slip. A few drops are enough.' },
  lip: { n: 'Lip care', w: 80, s: 'stick', c: 2, am: 1, pm: 1, tip: 'Last thing at night, or whenever your lips feel dry.' },
  spf: { n: 'Sunscreen', w: 90, s: 'tube', c: 3, am: 1, tip: 'Last step in the morning, about two finger-lengths for face and neck. Reapply every 2 hours outdoors.' },
  other: { n: 'Something else', w: 75, s: 'bottle', c: 7, am: 1, pm: 1, tip: 'Body cream, hair oil, supplements: anything you want to remember.' }
};
const FACE_AT = 72; // face routines come after the oil, before lip care and sunscreen
const COLORS = [['White', '#fff6f0'], ['Pink', '#f48aa8'], ['Red', '#d8475b'], ['Amber', '#f0a13c'], ['Green', '#6fbf9a'], ['Blue', '#7fb6ea'], ['Lilac', '#b49be8'], ['Black', '#4b3a4e']];
const vessel = (() => {
  const r = (x, y, w, h, k, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" class="${c}"/>`;
  const S = {
    pump: r(27, 24, 6, 12, 1, 'k') + r(10, 16, 30, 9, 4.5, 'k') + r(21, 32, 18, 11, 3, 'k') + r(13, 41, 34, 58, 9, 'b') + r(19, 58, 22, 22, 3, 'l'),
    tube: '<path d="M14 8H46L41 80H19Z" class="b"/>' + r(13, 5, 34, 7, 2, 'k') + r(18, 79, 24, 20, 4, 'k') + r(22, 30, 16, 24, 3, 'l'),
    jar: r(6, 66, 48, 33, 10, 'b') + r(7, 52, 46, 16, 5, 'k') + r(16, 75, 28, 13, 3, 'l'),
    drop: r(25, 10, 10, 24, 5, 'k') + r(21, 32, 18, 14, 3, 'k') + r(13, 45, 34, 54, 10, 'b') + r(19, 60, 22, 22, 3, 'l'),
    bottle: r(20, 14, 20, 20, 4, 'k') + r(12, 33, 36, 66, 11, 'b') + r(18, 52, 24, 26, 3, 'l'),
    spray: r(19, 10, 22, 28, 6, 'k') + r(15, 37, 30, 62, 8, 'b') + r(20, 54, 20, 26, 3, 'l'),
    stick: '<path d="M22 44V22Q22 15 38 12V44Z" class="b"/>' + r(20, 42, 20, 12, 2, 'l') + r(17, 53, 26, 46, 5, 'k'),
    stone: `<path d="${FACE.STONE}" transform="translate(30 73) scale(.86)" class="b"/><path d="M8 66C7 56 18 54 25 62" class="shine"/><path d="M17 84C27 77 38 84 48 74" class="vein"/>`,
    plus: r(12, 33, 36, 66, 11, 'b') + r(20, 14, 20, 20, 4, 'k') + '<path d="M30 56V76M20 66H40" class="cross"/>'
  };
  const shine = { stone: '', stick: '', plus: '', jar: '<path d="M12 76V88" class="shine"/>', tube: '<path d="M20 18L23 70" class="shine"/>' };
  return (s, c, off) => `<svg class="ves${off ? ' off' : ''}" viewBox="0 0 60 100" style="--c:${c}" aria-hidden="true">${S[s]}${shine[s] ?? '<path d="M18 50V88" class="shine"/>'}</svg>`;
})();
