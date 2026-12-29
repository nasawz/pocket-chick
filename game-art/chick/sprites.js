// 掌上鸡窝的像素小动物：全部用几何形状在 32×32 的格子里算出来，自己画的，没有用别人的素材。朝右。
const INK = '#4a2f2a', RED = '#e2503f', BEAK = '#f59a2e', LEG = '#e58a2b';
function grid(n = 32) {
  const a = new Array(n * n).fill(null);
  const g = {
    n, a, at: (x, y) => x < 0 || y < 0 || x >= n || y >= n ? null : a[y * n + x],
    px(x, y, c) { if (x >= 0 && y >= 0 && x < n && y < n) a[y * n + x] = c; return g; },
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.px(x + i, y + j, c); return g; },
    ell(cx, cy, rx, ry, c, lo, on) { // lo：下半部的暗色；on：只画在已有颜色上
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1 && (!on || a[y * n + x])) a[y * n + x] = lo && u * u * .35 + (v + .55) * (v + .55) > 1.05 ? lo : c; } return g;
    },
    tri(p, c) { const s = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = [0, 1, 2].map(i => s(p[i], p[(i + 1) % 3], x + .5, y + .5)); if (q.every(v => v >= 0) || q.every(v => v <= 0)) a[y * n + x] = c; } return g; },
    outline(c = INK) { const o = a.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!o[y * n + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < n && y + j < n && o[(y + j) * n + x + i])) a[y * n + x] = c; return g; },
    legs(x1, x2, y, h, c = LEG) { for (const x of [x1, x2]) { g.rect(x, y, 1, h, c); g.rect(x, y + h, 3, 1, c); } return g; },
    eyes: [], eye(x, y) { g.eyes.push([x, y]); return g.rect(x, y, 2, 2, '#2a1a1a').px(x, y, '#ffffff'); },
  };
  return g;
}
const HEN = { // 主色、暗色、翅膀、尾巴
  yellow: ['#ffcf5a', '#eeb03e', '#f6bb45', '#e0912f'], white: ['#fffaf0', '#e6dccb', '#f0e7d8', '#d9cdb8'], black: ['#4b4a5e', '#363548', '#5b5a72', '#2d2c40'],
  barred: ['#d9dbe2', '#aeb2c0', '#8b90a3', '#6d7288'], red: ['#c9562f', '#a63f25', '#e08a35', '#2f6b5c'], gold: ['#ffe36b', '#f5b921', '#fff2a8', '#ff9f1a'],
};
const A = {
  egg(c = '#fff3dc', lo = '#ecd4ab', spot = '#e8b27a', crack) {
    const g = grid(); g.ell(16, 20, 7.6, 9.2, c, lo).ell(16, 15, 6, 6.6, c); if (spot) for (const [x, y, r] of [[13, 17, 1.6], [19, 21, 2], [14, 24, 1.3], [18, 13, 1.2]]) g.ell(x, y, r, r, spot);
    g.rect(12, 13, 1, 3, '#ffffff'); g.outline(); if (crack) for (const [x, y] of [[9, 18], [10, 17], [11, 18], [12, 19], [13, 18], [14, 17], [15, 18], [16, 19], [17, 18], [18, 17], [19, 18], [20, 19], [21, 18], [22, 17]]) g.px(x, y, INK); return g;
  },
  chick(c = '#ffd75e', lo = '#f2b63f', peck) {
    const g = grid(); g.ell(15, 21, 8.4, 7.4, c, lo); const hy = peck ? 19 : 13; g.ell(19, hy, 6.2, 5.8, c);
    g.tri([[5, 16], [9, 19], [8, 23]], c); g.ell(12.5, 21.5, 3.6, 2.6, lo); g.px(18, hy - 7, c).px(19, hy - 7, c).px(17, hy - 8, c);
    g.rect(25, hy, 3, 2, BEAK); g.legs(13, 18, 28, 1); g.outline(); g.eye(21, hy - 2); g.rect(19, hy + 1, 2, 1, '#ff9f7a'); return g;
  },
  teen(k = 'yellow') {
    const [c, lo, w, t] = HEN[k], g = grid(); g.tri([[2, 12], [9, 16], [8, 23]], t); g.ell(14, 20, 8.6, 6.6, c, lo).ell(20, 14, 4.4, 6.4, c).ell(21, 10, 4.6, 4.2, c); g.ell(12, 19.5, 4.6, 3, w);
    g.rect(20, 4, 2, 2, RED).rect(23, 5, 1, 1, RED); g.rect(25, 10, 3, 2, BEAK); g.legs(12, 17, 26, 3); g.outline(); g.eye(22, 8); return g;
  },
  hen(k = 'yellow', o = {}) {
    const [c, lo, w, t] = HEN[k], g = grid();
    if (o.cock) { g.ell(6, 13, 5, 7, t).ell(9, 16, 5, 6, null); g.ell(4, 15, 2.4, 6, '#3f8a73'); g.tri([[3, 9], [11, 15], [7, 21]], t); } else g.tri([[1, 8], [5, 7], [11, 19]], t).tri([[1, 12], [10, 15], [9, 23]], t);
    g.ell(14, 19, 9.4, 7.4, c, lo).ell(20, 13, 4.8, 7, c).ell(21, 8.5, 4.6, 4.2, c);
    if (k == 'barred') for (let y = 8; y < 27; y += 3) for (let x = 0; x < 32; x++) if (g.at(x, y) == c || g.at(x, y) == lo) g.px(x, y, '#7c8196');
    g.ell(12, 18.5, 5.4, 3.6, w); g.rect(8, 21, 7, 1, lo);
    if (o.puff) g.ell(20, 7, 5.8, 4.8, c).ell(12, 24, 7, 3.5, c); else { g.rect(18, 2, 2, 3, RED).rect(21, 1, 2, 4, RED).rect(24, 3, 1, 2, RED).rect(18, 4, 7, 1, RED); }
    g.rect(24, 12, 2, 3, RED); g.rect(25, 8, 4, 2, BEAK); g.legs(12, 17, 26, 3, k == 'black' ? '#6b6a80' : LEG); g.outline(); g.eye(22, 7);
    if (o.shine) for (const [x, y] of [[3, 3], [28, 17], [8, 9]]) g.px(x, y, '#fff7c9').px(x - 1, y, '#ffd84a').px(x + 1, y, '#ffd84a').px(x, y - 1, '#ffd84a').px(x, y + 1, '#ffd84a'); return g;
  },
  duck() { const g = grid(); g.tri([[2, 14], [9, 17], [9, 23]], '#c9b08a'); g.ell(14, 21, 9.6, 6, '#d8c39d', '#b89b70').ell(21, 11, 5, 5, '#2f8f63', '#257650').rect(19, 14, 5, 4, '#2f8f63').rect(18, 17, 7, 1, '#ffffff').ell(12, 20, 5.4, 3, '#a98a60').rect(25, 11, 5, 2, '#f7c531'); g.legs(12, 17, 27, 1); g.outline(); return g.eye(22, 9); },
  goose() { const g = grid(); g.tri([[1, 15], [9, 18], [8, 24]], '#ffffff'); g.ell(13, 22, 9.6, 5.8, '#ffffff', '#dfe3ea').rect(20, 7, 3, 14, '#ffffff').ell(22, 6, 3.8, 3.4, '#ffffff').ell(11, 21, 5, 2.8, '#eceff4').rect(25, 6, 4, 2, '#f58b2e').rect(23, 2, 2, 2, '#f58b2e'); g.legs(12, 16, 27, 1); g.outline(); return g.eye(22, 5); },
  penguin() { const g = grid(); g.ell(16, 18, 8.4, 11, '#3a4766', '#2c3650').ell(17.5, 20, 5.6, 8, '#ffffff', '#e4e9f2').ell(18, 11, 4.6, 3.6, '#ffffff').rect(6, 15, 3, 8, '#2c3650').rect(20, 12, 4, 2, BEAK).rect(12, 28, 4, 2, BEAK).rect(18, 28, 4, 2, BEAK); g.outline(); g.eye(16, 9); return g.eye(20, 9); },
  owl() { const g = grid(); g.tri([[7, 3], [13, 8], [7, 12]], '#9a6b45').tri([[25, 3], [19, 8], [25, 12]], '#9a6b45').ell(16, 18, 9, 11, '#a9784f', '#86593a').ell(16, 22, 6, 6.4, '#e6c79c'); for (const [x, y] of [[13, 20], [17, 20], [15, 23], [19, 23], [13, 26], [17, 26]]) g.px(x, y, '#a9784f'); g.ell(12, 12, 4, 4, '#fff2d6').ell(20, 12, 4, 4, '#fff2d6').rect(15, 14, 2, 3, BEAK).rect(12, 29, 3, 1, LEG).rect(17, 29, 3, 1, LEG); g.outline(); g.ell(12, 12, 1.6, 1.6, '#2a1a1a').ell(20, 12, 1.6, 1.6, '#2a1a1a'); g.eyes.push([11, 11], [19, 11]); return g.px(12, 11, '#ffffff').px(20, 11, '#ffffff'); },
  flamingo() { const g = grid(), c = '#ff8fa8', l = '#e96b8a'; g.tri([[2, 13], [9, 14], [8, 19]], l); g.ell(12, 16, 7.6, 5, c, l).rect(18, 8, 2, 9, c).rect(19, 5, 2, 5, c).ell(22, 5, 3.4, 3, c).rect(25, 5, 3, 2, '#ffe1d2').rect(26, 7, 2, 2, '#4a2f2a').ell(10, 15, 4.6, 2.6, l).rect(13, 21, 1, 8, l).rect(13, 29, 3, 1, l).rect(10, 21, 1, 3, l).rect(10, 24, 4, 1, l); g.outline(); return g.eye(22, 4); },
  turtle() { const g = grid(), c = '#8fc46a'; g.ell(25, 19, 4, 3.8, c).rect(7, 25, 4, 4, c).rect(18, 25, 4, 4, c).tri([[1, 25], [6, 22], [7, 26]], c).ell(14, 20, 10, 8, '#5f8f5a', '#4a7549'); for (const [x, y] of [[14, 17], [8.5, 20], [19.5, 20], [14, 23]]) g.ell(x, y, 2.4, 2, '#7fb06a'); g.rect(4, 25, 20, 1, '#d9c58a'); g.outline(); return g.eye(26, 17); },
  dino() { const g = grid(), c = '#6fc08d', l = '#4f9c74'; g.tri([[1, 26], [10, 16], [13, 25]], c); g.ell(14, 20, 6.8, 7.4, c, l).ell(20, 10, 7, 5.4, c, l).ell(16, 21, 3.8, 5, '#d6efc2').rect(14, 13, 5, 6, c).rect(20, 18, 4, 1, l).rect(11, 26, 3, 4, l).rect(17, 26, 3, 4, l); for (const [x, y] of [[12, 5], [9, 10], [7, 15], [4, 20]]) g.tri([[x - 2, y + 2], [x + 1, y - 2], [x + 3, y + 3]], '#f6a14a'); g.outline(); g.rect(21, 13, 6, 1, INK); return g.eye(21, 7); },
  robot() { const g = grid(), c = '#c4ced9', l = '#8f9daf'; g.rect(2, 12, 5, 3, '#f2b33d').rect(4, 15, 4, 3, l).rect(6, 14, 16, 12, c).rect(6, 23, 16, 3, l).rect(16, 5, 10, 10, c).rect(9, 17, 8, 5, l).rect(10, 18, 6, 1, '#5cd6e8').rect(18, 2, 6, 2, RED).rect(26, 9, 3, 2, BEAK).rect(10, 26, 2, 3, l).rect(16, 26, 2, 3, l).rect(9, 29, 4, 1, l).rect(15, 29, 4, 1, l); g.outline(); g.eyes.push([21, 8]); return g.rect(20, 7, 4, 4, '#24405a').rect(21, 8, 2, 2, '#5cf0ff'); },
  phoenix() { const g = grid(); for (const [x, y, c] of [[1, 6, '#ffcf3f'], [0, 13, '#ff8a2b'], [2, 20, '#e8443a']]) g.tri([[x, y], [x + 3, y + 5], [12, 18]], c).ell(x + 2, y + 1, 1.8, 1.8, '#5cc8e0'); g.ell(14, 19, 8, 6, '#f2603a', '#cf3b34').ell(20, 13, 4, 6, '#ff8a2b').ell(21, 9, 4.2, 3.8, '#ffb52e').tri([[8, 8], [17, 18], [9, 21]], '#ffcf3f').rect(19, 2, 1, 4, '#ffcf3f').rect(22, 1, 1, 5, '#e8443a').rect(24, 3, 1, 3, '#ffcf3f').rect(25, 9, 3, 2, '#8a4b1f'); g.legs(12, 16, 25, 4); g.outline('#6a2620'); return g.eye(22, 8); },
  roast() { const g = grid(); g.ell(16, 27, 14, 3, '#ffffff', '#d5dbe6').ell(16, 26, 10, 1.6, '#e7ecf3'); g.ell(15, 19, 9.4, 7, '#d98a3d', '#b2652a').ell(11, 15.5, 4, 1.8, '#f2b368').ell(22, 21, 4.4, 3.6, '#c97630', '#a85a24').rect(25, 15, 2, 5, '#fff6e2').rect(24, 13, 2, 2, '#fff6e2').rect(27, 13, 2, 2, '#fff6e2'); g.rect(8, 25, 4, 1, '#79b35a').rect(20, 25, 5, 1, '#79b35a'); return g.outline(); },
};
const KINDS = [
  ['黄鸡', () => A.hen('yellow')], ['白鸡', () => A.hen('white')], ['乌鸡', () => A.hen('black')], ['芦花鸡', () => A.hen('barred')], ['大公鸡', () => A.hen('red', { cock: 1 })], ['丝毛鸡', () => A.hen('white', { puff: 1 })],
  ['鸭子', A.duck], ['大白鹅', A.goose], ['企鹅', A.penguin], ['猫头鹰', A.owl], ['火烈鸟', A.flamingo], ['乌龟', A.turtle],
  ['小恐龙', A.dino], ['机器鸡', A.robot], ['金鸡', () => A.hen('gold', { shine: 1 })], ['凤凰', A.phoenix],
];
// 动作：stand 站、step 抬脚、peck 低头、blink 眨眼。都从站着那张变出来，每种动物不用单独画
const POSE = {}, BABY = { egg: () => A.egg(), plain: () => A.egg('#fff8ea', '#ecd9b8', null), double: () => A.egg('#ffe6b8', '#eebf7c', '#d98f4e'), crack: () => A.egg(undefined, undefined, undefined, 1), chick: () => A.chick(), teen: () => A.teen(), roast: () => A.roast() };
function pose(id, how = 'stand') { // id：品种编号，或 BABY 里的名字
  const key = id + how; if (POSE[key]) return POSE[key]; const b = how == 'stand' ? (BABY[id] || KINDS[id][1])() : pose(id); if (how == 'stand') { const x = b.eyes[0] ? b.eyes[0][0] : 16; let y = 0; while (y < 31 && !b.at(x, y)) y++; b.top = [x, y]; return POSE[key] = b; }
  const g = grid(), n = 32; g.eyes = b.eyes; g.top = b.top.slice(); let foot = 31; while (foot && !b.a.slice(foot * n, foot * n + n).some(Boolean)) foot--;
  if (how == 'peck' && id == 'chick') { const q = A.chick(undefined, undefined, 1); q.top = [21, 11]; return POSE[key] = q; }
  if (how == 'peck' && (id == 8 || id == 9)) { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = b.at(x, y); if (v) g.px(x, y < 20 ? y + 2 : y, v); } g.top[1] += 2; return POSE[key] = g; } // 正脸的两种点点头
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = b.at(x, y); if (!v) continue; let j = y;
    if (how == 'peck' && y < foot - 1) j = Math.min(foot, y + Math.round(Math.max(0, x - 13) * .5)); if (how == 'step') { if (y < foot - 2) j = y - 1; else if (x < 15) j = y - 1; } if (how != 'peck' || !g.at(x, j) || y < foot - 4) g.px(x, j, v); }
  if (how == 'step') for (let x = 0; x < n; x++) if (!g.at(x, foot - 3) && b.at(x, foot - 2) && x >= 15) g.px(x, foot - 3, b.at(x, foot - 2)); // 补上抬高后的缝
  if (how == 'blink') for (const [x, y] of b.eyes) g.rect(x, y, 2, 1, b.at(x, y - 1) || b.at(x - 1, y)).rect(x, y + 1, 2, 1, INK);
  if (how == 'step') g.top[1]--; if (how == 'peck') g.top[1] += Math.round(Math.max(0, g.top[0] - 13) * .5); return POSE[key] = g;
}
function draw(c, g, x, y, k = 1, flip, dark) { // x、y 是脚底中心
  for (let j = 0; j < g.n; j++) for (let i = 0; i < g.n; i++) { const v = g.a[j * g.n + i]; if (!v) continue; c.fillStyle = dark || v; c.fillRect(Math.round(x) + ((flip ? g.n - 1 - i : i) - g.n / 2) * k, Math.round(y) + (j - 30) * k, k, k); }
}
function crown(c, g, x, y, k, flip) { const [u, v] = g.top; ['y.y.y', 'yyyyy', 'ororo'].forEach((r, j) => [...r].forEach((q, i) => { if (q == '.') return; const a = u - 1 + i; c.fillStyle = q == 'y' ? '#ffd23f' : q == 'r' ? '#e2503f' : '#e09a1f'; c.fillRect(Math.round(x) + ((flip ? 31 - a : a) - 16) * k, Math.round(y) + (v - 3 + j - 30) * k, k, k); })); }
if (typeof module != 'undefined') module.exports = { A, KINDS, grid, pose };
