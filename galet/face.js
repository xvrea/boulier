'use strict';
// The demonstration figure. A pose is a set of numbers (mouth, brows, jaw, head tilt…), so every movement is drawn, not filmed.
// Works like a mirror: the right side of the screen is your right side.
const FACE = (() => {
  let uid = 0;
  const f = n => (Math.round(n * 10) / 10).toString();
  const mirror = s => `<g transform="translate(300) scale(-1 1)">${s}</g>`;
  const line = (d, w = 2, o = 1, c = 'var(--sk3)') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(o)}"/>`;
  const shape = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${f(o)}"` : ''}/>`;

  function front(p = {}) {
    const { brow = 0, frown = 0, lid = 0, squint = 0, look = 0, smile = 0, open = 0, w = 23, tuck = 0, pout = 0, cheek = 0, suck = 0, puffR = 0, puffL = 0 } = p;
    const id = 'eye' + (++uid % 500), j = open * 20, top = 252 + j;
    const side = puff => { const x = 214 - suck * 9 + puff * 20; return x; };
    const R = side(puffR), L = 300 - side(puffL);
    const head = `M76 120C76 80 108 62 150 62S224 80 224 120C225 150 ${f(222 + puffR * 13)} 178 ${f(R)} ${f(200 + j * .4)}C${f(R - 8)} ${f(228 + j * .8)} 180 ${f(top)} 150 ${f(top)}S${f(L + 8)} ${f(228 + j * .8)} ${f(L)} ${f(200 + j * .4)}C${f(78 - puffL * 13)} 178 75 150 76 120Z`;
    // one half of the face, mirrored for the other
    const up = 9 - lid * 9, low = (6.5 - squint * 4.6) * (1 - lid), by = 126 - brow * 9 + frown * 4;
    const eye = `M165 151Q181 ${f(151 - up * 2)} 200 148Q182 ${f(151 + low * 2)} 165 151Z`;
    const half = `<ellipse cx="228" cy="152" rx="10" ry="19" fill="var(--sk)"/>${line('M229 142Q235 151 228 161', 2, .6)}`;
    const feats = `<ellipse cx="${f(195 + cheek * 2)}" cy="${f(188 - cheek * 11)}" rx="${f(18 + cheek * 2)}" ry="${f(11 + cheek)}" fill="var(--bl)" opacity="${f(.45 + cheek * .4)}"/>
      ${cheek > .1 ? line(`M174 ${f(172 - cheek * 2)}Q188 ${f(166 - cheek * 4)} 204 ${f(168 - cheek * 3)}`, 1.8, cheek * .7) : ''}
      ${suck > .05 ? shape(`M209 182Q184 196 188 222Q203 212 209 182Z`, 'var(--sk2)', suck * .6) : ''}
      ${lid > .85 ? line('M165 151Q182 161 200 149', 3.4, 1, 'var(--ln)') : `<path d="${eye}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="182" cy="${f(149 + look)}" r="7.6" fill="var(--ir)"/><circle cx="182" cy="${f(149 + look)}" r="3.6" fill="#1d1016"/><circle cx="184.5" cy="${f(146.5 + look)}" r="1.8" fill="#fff"/></g>${line(`M164 151Q181 ${f(151 - up * 2)} 201 147`, 3.2, 1, 'var(--ln)')}${line(`M168 ${f(153 + low * .4)}Q183 ${f(152 + low * 2)} 199 150`, 1.5, .5 + squint * .5)}`}
      ${line(`M${f(163 - frown * 5)} ${f(by + 3 + frown * 4)}Q180 ${f(by - 8 + frown * 5)} 204 ${f(by + 1)}`, 5, 1, 'var(--hr)')}`;
    const ripple = brow > .3 ? [0, 1].map(i => line(`M128 ${107 - i * 8}Q150 ${103 - i * 8} 172 ${107 - i * 8}`, 1.6, (brow - .3) * .7)).join('') : '';
    const furrow = frown > .2 ? line('M147 120V130M153 120V130', 1.8, frown * .8) : '';
    // mouth
    const cy = 215 + j * .2, W = w + smile * 8, yc = cy - smile * 7, ti = cy - open * 5 + smile * 2, bi = cy + open * 25 + smile * 3.5, tu = 9 * (1 - tuck) + pout * 3, tl = 10 * (1 - tuck) + pout * 3;
    const a = 150 - W, b = 150 + W, uy = ti - tu, bo = bi + tl, mk = open > .03;
    const lips = `M${f(a)} ${f(yc)}C${f(150 - W * .55)} ${f(uy)} ${f(150 - W * .25)} ${f(uy - 2)} 150 ${f(uy + 2)}C${f(150 + W * .25)} ${f(uy - 2)} ${f(150 + W * .55)} ${f(uy)} ${f(b)} ${f(yc)}C${f(150 + W * .7)} ${f(bo)} ${f(150 + W * .35)} ${f(bo + 1)} 150 ${f(bo + 1)}S${f(150 - W * .7)} ${f(bo)} ${f(a)} ${f(yc)}Z`;
    const inner = `M${f(a + 2)} ${f(yc)}Q150 ${f(2 * ti - yc)} ${f(b - 2)} ${f(yc)}Q150 ${f(2 * bi - yc)} ${f(a + 2)} ${f(yc)}Z`;
    const mouth = shape(lips, 'var(--lp)') + (mk ? shape(inner, '#5f1526') : line(`M${f(a + 1)} ${f(yc)}Q150 ${f(2 * (cy + smile * 3) - yc)} ${f(b - 1)} ${f(yc)}`, 2, 1, 'var(--lp2)'))
      + (smile > .15 ? line(`M${f(b + 5)} ${f(yc - 8)}Q${f(b + 9)} ${f(yc)} ${f(b + 5)} ${f(yc + 8)}`, 1.8, smile * .7) + line(`M${f(a - 5)} ${f(yc - 8)}Q${f(a - 9)} ${f(yc)} ${f(a - 5)} ${f(yc + 8)}`, 1.8, smile * .7) : '')
      + (pout > .4 ? line(`M${f(150 - W - 5)} ${f(cy - 8)}Q${f(150 - W - 1)} ${f(cy)} ${f(150 - W - 5)} ${f(cy + 9)}M${f(150 + W + 5)} ${f(cy - 8)}Q${f(150 + W + 1)} ${f(cy)} ${f(150 + W + 5)} ${f(cy + 9)}`, 1.6, .6) : '');
    return `<defs><clipPath id="${id}"><path d="${eye}"/></clipPath></defs>
      <circle cx="150" cy="24" r="25" fill="var(--hr)"/>${line('M136 18Q150 8 164 19M133 29Q150 18 167 31', 2, .35, '#fff')}
      <ellipse cx="150" cy="112" rx="82" ry="80" fill="var(--hr)"/>${half}${mirror(half)}
      <path d="M117 205V268C117 288 70 292 18 312V360H282V312C230 292 183 288 183 268V205Z" fill="var(--sk)"/>
      <path d="M117 220C124 ${f(268 + j * .6)} 176 ${f(268 + j * .6)} 183 220V${f(236 + j * .3)}C176 ${f(282 + j * .5)} 124 ${f(282 + j * .5)} 117 ${f(236 + j * .3)}Z" fill="var(--sk2)"/>
      ${line('M64 312Q108 294 141 306M236 312Q192 294 159 306', 2.6, .8)}
      <path d="M-160 360V352C-60 326 20 308 58 300L112 360Z" fill="var(--rb)"/><path d="M460 360V352C360 326 280 308 242 300L188 360Z" fill="var(--rb)"/>
      ${line('M58 300L112 360M242 300L188 360', 5, 1, 'var(--rb2)')}
      <path d="${head}" fill="var(--sk)"/>${feats}${mirror(feats)}${ripple}${furrow}
      ${line('M139 183Q140 190 146 188Q150 192 154 188Q160 190 161 183', 2.2, .9)}${line('M151 146Q148 162 151 172', 5, .5, 'var(--sk1)')}${mouth}
      <path d="M69 112C78 36 222 36 231 112C212 76 88 76 69 112Z" fill="var(--bd)"/>${line('M80 92C98 62 202 62 220 92', 2, .5, '#fff')}
      <path d="M150 62C138 42 118 40 120 54C121 66 138 68 150 62C162 68 179 66 180 54C182 40 162 42 150 62Z" fill="var(--bd)" stroke="var(--bd2)" stroke-width="2"/><circle cx="150" cy="61" r="6" fill="var(--bd2)"/>`;
  }

  function side(p = {}) {
    const { tilt = 0, jx = 0, jy = 0, pout = 0, tongue = 0, inside = 0, smile = 0 } = p;
    const r = -tilt * Math.PI / 180, cx = 122, cy = 218, rot = (x, y) => [cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)];
    const [nx, ny] = rot(170 + jx * .5, 240 + jy * .6), J = (x, y) => `${f(x + jx)} ${f(y + jy)}`;
    const head = `M122 68C166 52 201 74 202 108C203 120 199 126 200 132C206 146 220 160 221 168C221 176 210 177 204 178C203 183 ${f(209 + pout * 9)} ${f(186 - pout * 2)} ${f(211 + pout * 10)} ${f(191)}C${f(210 + pout * 8)} 196 ${f(202 + pout * 8)} 197 ${f(201 + pout * 8)} 197.5
      L${f(201 + pout * 8 + jx * .8)} ${f(198 + jy)}C${f(208 + pout * 9 + jx)} ${f(199 + jy)} ${f(209 + pout * 9 + jx)} ${f(207 + jy)} ${J(202 + pout * 2, 211)}C${J(198, 216)} ${J(206, 220)} ${J(206, 230)}C${J(205, 243)} ${J(190, 247)} ${J(178, 245)}C${J(152, 241)} 128 ${f(226 + jy * .3)} 121 198L96 150Z`;
    const h = tongue * 13, mouthIn = inside ? `<g opacity="${f(inside)}"><path d="M197 195C188 182 166 180 154 190C147 198 147 212 154 219C168 226 188 220 196 206Z" fill="#5f1526"/>
      <path d="M154 218C150 ${f(212 - h * .8)} 156 ${f(203 - h)} 170 ${f(201 - h)}C184 ${f(200 - h)} 193 ${f(203 - h * .7)} 193 ${f(207 - h * .7)}C187 ${f(216 - h * .3)} 170 224 154 218Z" fill="#f4889d"/>${line('M197 194C188 181 166 179 154 189', 3.5, 1, '#fff')}</g>` : '';
    return `<path d="M${f(rot(84, 170)[0])} ${f(rot(84, 170)[1])}C70 250 66 290 20 316V360H270V322C216 316 ${f(172 + tilt * .1)} 300 ${f(170 + tilt * .25)} 280C${f(168 + tilt * .5)} 262 ${f(nx - 4)} ${f(ny + 14)} ${f(nx)} ${f(ny)}L${f(rot(150, 170)[0])} ${f(rot(150, 170)[1])}Z" fill="var(--sk)"/>
      ${line(`M${f(rot(136, 214)[0])} ${f(rot(136, 214)[1] + 6)}Q${f(150 + tilt * .2)} 266 158 298`, 2.4, .35 + Math.min(.6, tilt / 40))}
      ${line('M176 322Q206 312 236 324', 2.6, .8)}<path d="M-160 360V352C-60 330 16 312 44 300L150 360Z" fill="var(--rb)"/><path d="M460 360V356C380 340 290 320 256 318L206 360Z" fill="var(--rb)"/>${line('M44 300L150 360M256 318L206 360', 5, 1, 'var(--rb2)')}
      <g transform="rotate(${f(-tilt)} ${cx} ${cy})">
      <circle cx="58" cy="70" r="25" fill="var(--hr)"/><path d="M180 66C160 24 70 24 52 90C44 130 66 170 84 192C104 200 122 190 122 172L132 90Z" fill="var(--hr)"/>
      <path d="${head}" fill="var(--sk)"/><path d="M112 60L92 150L121 198C120 170 128 120 158 62Z" fill="var(--hr)"/>
      <path d="M130 ${f(222 + jy * .4)}C150 ${f(240 + jy)} 170 ${f(244 + jy)} ${J(188, 243)}C${J(168, 247)} 146 ${f(246 + jy)} 126 ${f(214)}Z" fill="var(--sk2)"/>
      <ellipse cx="124" cy="156" rx="13" ry="20" fill="var(--sk)" stroke="var(--sk3)" stroke-width="1.8"/>${line('M126 146Q133 155 124 166', 2, .6)}
      <ellipse cx="172" cy="186" rx="18" ry="11" fill="var(--bl)" opacity=".5"/>
      <path d="M181 144Q190 134 198 142Q196 152 184 150Z" fill="#fff"/><ellipse cx="193" cy="${f(144)}" rx="4" ry="6" fill="var(--ir)"/>${line('M180 145Q189 133 200 141', 3.2, 1, 'var(--ln)')}${line('M176 124Q190 113 201 121', 5, 1, 'var(--hr)')}
      ${line('M209 174Q203 170 204 177', 2, .8)}
      <path d="M${f(209 + pout * 9)} 186C${f(213 + pout * 10)} 190 ${f(212 + pout * 9)} 196 ${f(201 + pout * 8)} 197.5L186 ${f(197 - smile * 5)}C192 191 202 187 ${f(209 + pout * 9)} 186Z" fill="var(--lp)"/>
      <path d="M${f(201 + pout * 8 + jx * .8)} ${f(198 + jy)}C${f(210 + pout * 9 + jx)} ${f(200 + jy)} ${f(209 + pout * 8 + jx)} ${f(208 + jy)} ${f(202 + pout * 2 + jx)} ${f(209 + jy)}C${f(196 + jx)} ${f(208 + jy)} ${f(190 + jx * .5)} ${f(203 + jy * .6)} 186 ${f(197.5 + jy * .2)}Z" fill="var(--lp)"/>${jy > 2 ? `<path d="M186 197.5L${f(201 + pout * 8)} 197.5L${f(201 + pout * 8 + jx * .8)} ${f(198 + jy)}Z" fill="#5f1526"/>` : ''}${mouthIn}
      <path d="M168 44C188 54 196 72 199 88C188 72 172 66 150 66C120 68 104 100 100 176C84 150 84 60 168 44Z" fill="var(--bd)"/>${line('M178 56C150 48 108 62 96 130', 2, .5, '#fff')}
      <path d="M176 52C176 34 160 28 156 38C154 48 166 54 176 52C186 60 198 54 194 44C190 36 178 42 176 52Z" fill="var(--bd)" stroke="var(--bd2)" stroke-width="2"/></g>`;
  }

  // Fingertips touch at x, y; the hand extends away from there. a = 0 comes from below, negative from the right.
  function hand(x, y, a = -40, n = 3, o = 1) {
    const off = [[0], [0, 3], [4, 0, 5], [6, 0, 1, 9]][n - 1], L = -(n - 1) * 7;
    const parts = off.map((d, i) => `<rect x="${L + i * 14 - 7}" y="${d - 3}" width="14" height="72" rx="7"/>`).join('') + `<rect x="${L - 10}" y="50" width="${n * 14 + 14}" height="66" rx="19"/><rect x="${-n * 7 + 1}" y="96" width="${n * 14 - 2 + (n < 3 ? 8 : 0)}" height="150" rx="12"/><rect x="${L - 19}" y="44" width="15" height="48" rx="7.5" transform="rotate(-20 ${L - 11} 68)"/>`;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" opacity="${f(o)}"><g fill="var(--sk3)" stroke="var(--sk3)" stroke-width="3.4">${parts}</g><g fill="var(--hd)">${parts}</g>${off.slice(1).map((d, i) => line(`M${L + i * 14 + 7} 12V56`, 1.6, .8)).join('')}${off.map((d, i) => `<rect x="${L + i * 14 - 4}" y="${d}" width="8" height="10" rx="4" fill="var(--nl)"/>`).join('')}<rect x="${-n * 7 - 7}" y="146" width="${n * 14 + 16}" height="120" rx="8" fill="var(--rb)"/><rect x="${-n * 7 - 9}" y="140" width="${n * 14 + 20}" height="14" rx="7" fill="var(--rb2)"/></g>`;
  }
  const STONE = 'M-32 -4C-36 -26 -12 -31 0 -15C12 -31 36 -26 32 -4C29 15 13 25 -3 24C-20 23 -29 11 -32 -4Z';
  function stone(x, y, a = 0, o = 1, s = .82) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})" opacity="${f(o)}"><path d="${STONE}" transform="translate(3 5)" fill="#0a2018" opacity=".25"/><path d="${STONE}" fill="var(--jd)" stroke="var(--jd2)" stroke-width="2.4"/>${line('M-25 -7C-27 -20 -13 -22 -5 -12', 3, .8, '#fff')}${line('M-16 12C-4 4 8 12 22 0M-6 18C4 12 12 16 20 9', 2, .5, 'var(--jd2)')}</g>`;
  }
  // Positions along a drawn path, sampled once
  const cache = {}, ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function at(d, u) {
    const c = cache[d] ||= (() => { ruler.setAttribute('d', d); const L = ruler.getTotalLength(); return Array.from({ length: 41 }, (_, i) => { const q = ruler.getPointAtLength(L * i / 40); return [q.x, q.y]; }); })();
    const k = Math.max(0, Math.min(39.999, u * 40)), i = Math.floor(k), t = k - i, A = c[i], B = c[i + 1];
    return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI];
  }
  // The route to follow: dotted ahead, solid behind, an arrow at the end
  function route(d, u = 0, o = 1) {
    const [x, y, a] = at(d, 1);
    return `<g opacity="${f(o)}"><path d="${d}" fill="none" stroke="var(--go2)" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 9"/><path d="${d}" pathLength="100" fill="none" stroke="var(--go)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${f(u * 100)} 200" opacity="${u > .01 ? 1 : 0}"/><path d="M-7 -8L4 0L-7 8" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" fill="none" stroke="var(--go2)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  const arrow = (x, y, a, o = 1, L = 24) => o < .03 ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" opacity="${f(o)}">${line(`M0 0H${L}M${L - 9} -8L${L} 0L${L - 9} 8`, 5, 1, 'var(--go2)')}</g>`;
  const ring = (x, y, u) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(8 + u * 20)}" fill="none" stroke="var(--go)" stroke-width="3.5" opacity="${f(1 - u)}"/>`;
  return { front, side, hand, stone, at, route, arrow, ring, mirror, STONE };
})();
