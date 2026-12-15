/* Lujiazui, Shanghai, seen across the Huangpu from the Bund. Built at build time into one SVG.
   Ground (the far bank) is y = 200, the river runs to the Bund railing at y = 250; 1 px is about 3.5 m, so heights are roughly to scale. */
const f = n => +n.toFixed(1);
const G = 200;

// background blocks: deterministic so every build draws the same city
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const blocks = [];
for (let x = 20; x < 1180;) {
  const w = 14 + rnd() * 26, near = Math.abs(x - 640) < 260;
  const h = (near ? 34 : 14) + rnd() * (near ? 46 : 30);
  const top = G - h, d = rnd() < .25 ? `M${f(x)} ${G}V${f(top + 4)}L${f(x + w / 2)} ${f(top)}L${f(x + w)} ${f(top + 4)}V${G}` : `M${f(x)} ${G}V${f(top)}H${f(x + w)}V${G}`;
  blocks.push(d); x += w + (rnd() < .3 ? 2 + rnd() * 8 : 0);
}

// Oriental Pearl Tower: three splayed legs, two pink spheres on three columns, then the mast
const P = 330;
const pearl = [
  `M${P - 22} ${G}L${P - 6} ${G - 22}M${P + 22} ${G}L${P + 6} ${G - 22}M${P} ${G}V${G - 18}`,
  `M${P - 4} ${G - 40}V${G - 98}M${P + 4} ${G - 40}V${G - 98}`,
  `M${P} ${G - 112}V${G - 124}M${P} ${G - 130}V${G - 162}`,
];
const spheres = [[P, G - 30, 11], [P, G - 105, 8.5], [P, G - 127, 3.4]];

// Jin Mao: a pagoda of setbacks, each tier a little narrower
const J = 585; let jl = [], jr = []; let y = G, hw = 13;
for (let i = 0; i < 9; i++) { const th = [34, 22, 16, 12, 9, 7, 6, 5, 4][i]; jl.push([J - hw, y], [J - hw, y - th]); jr.push([J + hw, y], [J + hw, y - th]); y -= th; hw -= 1.3; }
const jin = `M${jl.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}L${J} ${f(y - 14)}L${[...jr].reverse().map(p => `${f(p[0])} ${f(p[1])}`).join('L')}`;
const jinMast = `M${J} ${f(y - 14)}V${f(y - 24)}`;

// Shanghai World Financial Center: a tapering prism with the trapezoid opening at the top
const S = 700, sT = G - 141;
const swfc = `M${S - 19} ${G}L${S - 11} ${sT}H${S + 11}L${S + 19} ${G}`;
const swfcHole = `M${S - 7} ${sT + 4}H${S + 7}L${S + 5} ${sT + 15}H${S - 5}Z`;

// Shanghai Tower: a twisting, tapering cylinder with a notch that spirals to the slanted crown
const T = 820, tT = G - 182;
const tower = `M${T - 23} ${G}C${T - 22} ${G - 80} ${T - 15} ${G - 140} ${T - 10} ${tT + 6}L${T + 8} ${tT}C${T + 12} ${G - 140} ${T + 20} ${G - 80} ${T + 23} ${G}`;
const towerTwist = `M${T + 18} ${G}C${T + 10} ${G - 70} ${T - 2} ${G - 120} ${T - 6} ${tT + 10}`;

// the Huangpu: a blue band from the far bank (y 200) down to the Bund railing (y 250)
const W = 250;
const water = `M0 ${G}H1200V${W}H0Z`;
// ripples: short wavy strokes, denser and longer nearer the viewer
const ripples = [];
[[208, 5, 30], [217, 5, 44], [228, 5, 60], [240, 4, 70]].forEach(([ry, n, len]) => {
  for (let i = 0; i < n; i++) {
    const x = 40 + (i + .15 + rnd() * .6) * (1080 / n), waves = Math.max(2, Math.round(len * (.6 + rnd() * .6) / 14));
    ripples.push(`M${f(x)} ${ry}q3.5 -2 7 0${' t7 0'.repeat(waves * 2 - 1)}`);
  }
});
// reflections of the four towers: stacked dashes that thin out as they go down
const reflect = [[330, 9, 162], [585, 12, 140], [700, 17, 141], [820, 21, 182]].map(([x, hw, h]) => {
  let d = ''; const len = h * .24;
  for (let yy = G + 4, k = 0; yy < G + len && yy < W - 4; yy += 4, k++) {
    const w = hw * (1 - k / 14), off = (rnd() - .5) * 4;
    d += `M${f(x - w + off)} ${yy}H${f(x + w + off)}`;
  }
  return d;
});
// boats: a two-deck sightseeing ferry and a long low barge, drawn at the origin and moved by CSS
const ferry = ['M0 0H50L45 8H5Z', 'M8 0V-7H40V0', 'M14 -7V-12H32V-7', 'M18 -3.5H36'];
const barge = ['M0 0H78L74 6H4Z', 'M62 0V-8H74V0', 'M67 -8V-12'];
// aviation lights on the four tops
const lights = [[P, G - 162], [J, f(y - 24)], [S, sT], [T + 8, tT]];
// the Bund railing in the foreground: a rail and posts
let rail = `M0 ${W}H1200`;
for (let x = 12; x < 1200; x += 24) rail += `M${x} ${W}V${W - 7}`;
rail += `M0 ${W - 7}H1200`;

export const SKY = { blocks, pearl, spheres, jin, jinMast, swfc, swfcHole, tower, towerTwist, water, ripples, reflect, ferry, barge, lights, rail };
