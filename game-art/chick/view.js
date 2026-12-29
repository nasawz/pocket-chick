// 掌上鸡窝的画面，全部画在 240×240 上。
const CREAM = '#fdf0d0', SAND = '#ecc98c', SANDD = '#d9ae6c', TXT = '#4a2f2a', SUB = '#85624d', GRASS = '#a9cf72', GRASSD = '#8fb95c', BARK = '#4a2f2a', AMBER = '#ffe9b0', FADE = '#b49a8c', WARN = '#b8432a';
function text(c, s, x, y, size, col = TXT, al = 'center') { c.font = `${size > 30 ? 600 : 500} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function ground(c, bg = CREAM, y = 142, sand = SAND, dark = SANDD) { box(c, 0, 0, 240, y, bg); box(c, 0, y, 240, 240 - y, sand); box(c, 0, y, 240, 3, dark); for (const [u, v] of [[8, 16], [222, 30], [16, 62], [226, 84], [6, 88], [214, 12]]) box(c, u, y + v, 6, 3, dark); }
function shadow(c, x, y, w, col = SANDD) { for (let j = -2; j <= 2; j++) { const r = Math.round(w * Math.sqrt(1 - j * j / 7) / 2) * 2; box(c, x - r, y + j * 2, r * 2, 2, col); } }
function nest(c, x, y, front) { if (!front) for (let j = -6; j <= 6; j++) { const r = Math.round(26 * Math.sqrt(1 - j * j / 50)) * 2; box(c, x - r, y + j * 2, r * 2, 2, '#b57c3e'); } for (let i = 0; i < 24; i++) box(c, x - 50 + i * 4, front ? y + 4 + i * 5 % 9 : y - 8 + i * 7 % 13, 11, 3, i % 3 ? '#d9a457' : '#8d5a2b'); }
// 随时间变化的小动作：大多站着，十几秒才动一下
function mood(t, seed = 0) { const u = (t + seed * 3.7) % 13; return u < .18 || (u > 6 && u < 6.18) ? 'blink' : u > 9 && u < 9.35 ? 'step' : u > 9.7 && u < 10.05 ? 'step' : 'stand'; }
function animal(c, id, how, x, y, k, flip, hat, dark) { const g = pose(id, how); draw(c, g, x, y, k, flip, dark); if (hat && !dark) crown(c, g, x, y, k, flip); }
// 一粒米一分钟，最多两行
const spot = (i, n) => { const row = n > 25 ? 25 : n, r = Math.floor(i / row), m = Math.min(row, n - r * row); return [Math.round(120 + (i % row - (m - 1) / 2) * 8), 165 + r * 11]; };
function grains(c, n, eaten) { for (let i = 0; i < n; i++) { const [x, y] = spot(i, n); if (i < eaten) box(c, x - 1, y + 2, 3, 2, SANDD); else { box(c, x - 2, y - 1, 6, 6, '#b9793a'); box(c, x - 1, y - 1, 4, 4, '#fff1c2'); } } }
const hours = s => s < 3600 ? `${Math.floor(s / 60)} 分钟` : `${Math.floor(s / 360) / 10} 小时`;
function tabs(c, g) { box(c, 0, 0, 240, 34, BARK); ['鸡场', '图鉴', '勋章', '设置'].forEach((w, i) => { const on = TABS[i] == g.state; text(c, w, 10 + i * 46, 17, 18, on ? g.inside ? '#ffffff' : '#ffd27a' : FADE, 'left'); if (on) box(c, 10 + i * 46, 30, 36, 2, g.inside ? FADE : '#ffd27a'); }); }
function right(c, s) { text(c, s, 232, 17, 16, '#ffffff', 'right'); }
function yard(c, y0) { box(c, 0, y0, 240, 240 - y0, GRASS); box(c, 0, y0, 240, 20, '#bfe3ee'); for (let i = 0; i < 26; i++) { const x = (i * i * 31 + i * 97) % 232, y = y0 + 40 + (i * i * 17 + i * 59) % 160; box(c, x, y, 2, 4, GRASSD); box(c, x + 4, y - 2, 2, 6, GRASSD); } for (let x = 4; x < 240; x += 20) box(c, x, y0 + 8, 6, 24, '#c98f55'); box(c, 0, y0 + 13, 240, 5, '#c98f55'); box(c, 0, y0 + 23, 240, 5, '#c98f55'); }
function flock(c, f, t) {
  for (const r of f.grains) { box(c, r.x - 2, r.y - 2 - r.up * 130, 5, 5, '#a57a34'); box(c, r.x - 2, r.y - 2 - r.up * 130, 4, 4, '#fff1c2'); }
  for (const b of [...f.birds].sort((p, q) => p.y - q.y)) { const how = b.eat > 0 ? b.eat % .3 > .12 ? 'peck' : 'stand' : b.go ? Math.floor(t * 7 + b.i) % 2 ? 'step' : 'stand' : mood(t, b.i); shadow(c, b.x, b.y, 14, GRASSD); animal(c, b.k, how, b.x, b.y + 2, 2, b.flip, b.crown); }
  const tags = []; for (const b of [...f.birds].sort((p, q) => q.tag - p.tag)) if (b.tag > 0) { const w = 40, x = Math.max(w / 2 + 2, Math.min(238 - w / 2, b.x)), y = Math.max(f.y0 - 34, b.y - 64); if (tags.some(([u, v]) => Math.abs(u - x) < 44 && Math.abs(v - y) < 24)) continue; tags.push([x, y]); box(c, x - w / 2, y - 10, w, 20, '#ffffff'); text(c, b.name, x, y + 1, 16, TXT); }
}
function rays(c, t) { for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .12; c.fillStyle = '#fff0b8'; c.beginPath(); c.moveTo(120, 96); c.lineTo(120 + Math.cos(a) * 220, 96 + Math.sin(a) * 220); c.lineTo(120 + Math.cos(a + .24) * 220, 96 + Math.sin(a + .24) * 220); c.fill(); } }
const NUM = { 6: '10', 7: '50', 8: '100', 9: '10h', 10: '50h' }, FACE = { 0: ['chick'], 2: [4], 3: [9], 4: [12], 5: [15], 11: ['roast'] };
function medal(c, i, x, y, got, k = 1, on) {
  for (let v = -11; v < 11; v++) { const r = Math.floor(Math.sqrt(121 - (v + .5) ** 2)), q = Math.abs(v + .5) < 9.4 ? Math.floor(Math.sqrt(88 - (v + .5) ** 2)) : 0; box(c, x - r * 2 * k, y + v * 2 * k, r * 4 * k, 2 * k, on ? WARN : got ? '#e09a1f' : '#dcc08c'); if (q) box(c, x - q * 2 * k, y + v * 2 * k, q * 4 * k, 2 * k, got ? '#fff4d2' : '#f3dfb0'); }
  if (!got) return text(c, '?', x, y + 1, 20 * k, '#c2a26a');
  if (NUM[i]) return text(c, NUM[i], x, y + 1, (NUM[i].length > 2 ? 16 : 20) * k, WARN);
  if (i == 1) for (let j = 0; j < 4; j++) { const u = x + (j % 2 ? 7 : -7) * k, v = y + (j > 1 ? 8 : -6) * k; box(c, u - 3 * k, v - 5 * k, 6 * k, 10 * k, '#e8b27a'); box(c, u - 4 * k, v - 3 * k, 8 * k, 7 * k, '#e8b27a'); }
  else animal(c, FACE[i][0], 'stand', x, y + 15 * k, k);
}
// 专注时小鸡走到要吃的那粒米旁边。g.vx 是画面自己记的位置
function eater(c, g, t, id) {
  const n = g.dur / 60, i = Math.min(n - 1, Math.floor(g.spent / 60)), [gx] = spot(i, n), left = gx < 120, want = gx + (left ? 44 : -44), dt = Math.min(.5, Math.max(0, t - (g.vt ?? t))); g.vt = t; g.vx ??= want;
  const d = want - g.vx, go = Math.abs(d) > 3, still = g.state == 'paused'; if (!still) g.vx += Math.sign(d) * Math.min(Math.abs(d), Math.max(16, Math.abs(d) * 1.5) * dt);
  const f = g.spent % 60 / 60, flip = go ? d < 0 : left, how = still ? g.napping || t % 5 < .2 ? 'blink' : 'stand' : go ? Math.floor(t * 6) % 2 ? 'step' : 'stand' : f > .94 ? t % .5 < .28 ? 'peck' : 'stand' : mood(t);
  shadow(c, g.vx, 150, 38); animal(c, id, how, g.vx, 153, 4, flip); return g.vx;
}
function grow(c, g, t) { // 从蛋到影子
  const st = g.stage, two = g.kinds.length > 1, wob = Math.sin(t * 9) > .5 && t % 6 < 1.2 && g.state == 'focus' ? 4 : 0;
  if (st == 'egg' || st == 'crack') { g.vx = undefined; nest(c, 120, 148); if (two) { animal(c, st == 'egg' ? 'double' : 'crack', 'stand', 100 + wob, 154, 3); animal(c, st == 'egg' ? 'double' : 'crack', 'stand', 140 - wob, 154, 3); } else animal(c, st == 'egg' ? g.dur < 1500 ? 'plain' : 'egg' : 'crack', 'stand', 120 + wob, 154, 4); nest(c, 120, 148, true); return 120; }
  if (!two) { if (st == 'shadow') { shadow(c, 120, 150, 40); animal(c, g.kinds[0], g.napping ? 'stand' : mood(t), 120, 153, 4, 0, 0, '#8a6a4a'); return 120; } return eater(c, g, t, st); }
  g.kinds.forEach((k, j) => { const x = j ? 170 : 70; shadow(c, x, 150, 32); if (st == 'shadow') animal(c, k, 'stand', x, 153, 3, j, 0, '#8a6a4a'); else { const f = g.spent % 60 / 60; animal(c, st, g.napping ? 'blink' : g.state == 'focus' && f > .94 && (t + j * .2) % .5 < .28 ? 'peck' : mood(t, j + 1), x, 153, 3, j); } }); return 120;
}
const KIND_HINT = ['普通蛋，孵出来是鸡', '蛋里不一定是鸡', '双黄蛋，一次孵两只', '双黄蛋，一次孵两只'], CALL = ['人呢？', '还在吗？', '我等你'];
function paint(c, g, t) {
  const s = g.s, mins = Math.ceil(g.left / 60), st = g.state;
  if (st == 'home') {
    ground(c); nest(c, 120, 132); const wob = t % 7 < .5 ? Math.sin(t * 26) > 0 ? 4 : -4 : 0;
    if (s.dur > 1) { animal(c, 'double', 'stand', 100 + wob, 138, 3); animal(c, 'double', 'stand', 140 - wob, 138, 3); } else animal(c, s.dur ? 'egg' : 'plain', 'stand', 120 + wob, 138, 4); nest(c, 120, 132, true);
    text(c, String(DURS[s.dur]), 104, 178, 42); text(c, '分钟', 154, 184, 20, SUB); text(c, KIND_HINT[s.dur], 120, 209, 16, SUB); text(c, '长按 M 看鸡场', 120, 229, 16, SUB);
    if (s.dur < 3) { box(c, 22, 178, 16, 3, SUB); box(c, 28, 171, 3, 16, SUB); } if (s.dur > 0) box(c, 202, 178, 16, 3, SUB);
  } else if (st == 'focus' || st == 'paused') {
    const off = st == 'paused'; ground(c, off ? '#efdfbf' : CREAM); grains(c, g.dur / 60, Math.floor(g.spent / 60)); const x = grow(c, g, t);
    if (!off) { text(c, String(mins), 108, 211, 42); text(c, '分钟', 156, 217, 18, SUB); }
    else {
      const egg = g.stage == 'egg'; if (g.napping) text(c, 'Z z', x < 120 ? x + 56 : x - 56, 40 + Math.sin(t) * 4, 24, SUB); else { const bx = x < 130 ? x + 64 : x - 64; box(c, bx - 38, 14, 76, 32, '#ffffff'); box(c, bx + (x < 130 ? -30 : 22), 46, 8, 6, '#ffffff'); text(c, g.resumed ? '回来啦' : CALL[Math.floor(g.at / 6) % 3], bx, 31, 18); }
      text(c, `还有 ${mins} 分 · M 继续`, 120, 199, 22); text(c, egg ? '长按 M 把蛋放回去' : '长按 M 放弃，会变成烤鸡', 120, 226, 18, egg ? SUB : WARN);
    }
  } else if (st == 'news') {
    const n = g.queue[0], soft = Math.min(1, g.at / .9);
    if (n.type == 'hatch') {
      ground(c, '#ffe08e', 150); c.save(); c.beginPath(); c.rect(0, 0, 240, 150); c.clip(); rays(c, t); c.restore(); shadow(c, 120, 157, 42);
      if (soft < 1) { animal(c, n.k, 'stand', 120 + (Math.floor(g.at * 14) % 2 ? 4 : -4), 160, 4, 0, 0, '#8a6a4a'); return text(c, '是谁呀', 120, 188, 26); }
      const hop = g.at < 1.9 && Math.floor(g.at * 6) % 2 ? 6 : 0; animal(c, n.k, hop ? 'step' : mood(t), 120, 160 - hop, 4, 0, n.crown);
      if (n.fresh) { box(c, 168, 14, 64, 28, WARN); box(c, 171, 17, 58, 22, '#ffe08e'); text(c, '新品种', 200, 29, 16, WARN); }
      text(c, `${NAMES[n.k]}「${n.name}」`, 120, 188, 25); text(c, n.line, 120, 219, 17, SUB);
    } else if (n.type == 'badge') { ground(c, CREAM, 150); medal(c, n.i, 120, 76, true, 3); text(c, `勋章：${BADGES[n.i][0]}`, 120, 188, 25); text(c, BADGES[n.i][1], 120, 219, 17, SUB); }
    else if (n.type == 'back') { ground(c, CREAM, 150); nest(c, 120, 140); animal(c, 'egg', 'stand', 120, 146, 4); nest(c, 120, 140, true); text(c, '蛋放回窝里了', 120, 188, 25); text(c, '还没破壳，不算放弃', 120, 219, 17, SUB); }
    else {
      ground(c, '#55586b', 150, '#44475a', '#3b3e50'); const two = n.n > 1; (two ? [66, 174] : [120]).forEach((x, j) => { animal(c, 'roast', 'stand', x, 160, two ? 3 : 4); for (let i = 0; i < 3; i++) for (let q = 0; q < 6; q++) { const u = (q * 4 + t * 8 + i * 5) % 26; box(c, x - 26 + i * 24 + Math.round(Math.sin(u / 4 + i) * 1.4) * 3, 60 - u, 4, 4, '#8d90a2'); } });
      text(c, two ? '完蛋，两只都熟了' : '完蛋，成烤鸡了', 120, 188, 25, '#ffffff'); text(c, n.close ? '差一点就长大了' : n.mins ? `${n.mins} 分钟照样记进总时长` : '不足 5 分钟，没有计入', 120, 219, 17, '#c6c9d6');
    }
  } else if (st == 'break') { yard(c, 0); flock(c, g.farm, t); box(c, 0, 206, 240, 34, BARK); text(c, `休息 ${mins} 分`, 10, 224, 18, AMBER, 'left'); text(c, '左右键撒米', 230, 224, 16, '#e0cdb8', 'right'); }
  else if (st == 'rested') { ground(c); nest(c, 120, 132); animal(c, 'egg', 'stand', 120 + (t % 2 < .5 ? Math.sin(t * 26) > 0 ? 4 : -4 : 0), 138, 4); nest(c, 120, 132, true); text(c, '休息好了', 120, 184, 26); text(c, '有颗新蛋，按 M 开始', 120, 217, 18, SUB); }
  else if (st == 'farm') {
    yard(c, 34); if (!s.flock.length) { nest(c, 120, 150); animal(c, 'egg', 'stand', 120, 156, 3); nest(c, 120, 150, true); } else flock(c, g.farm, t); tabs(c, g);
    if (g.inside) { if (g.pages > 1) right(c, `${g.page + 1}/${g.pages}`); } else { box(c, 0, 186, 240, 54, BARK); text(c, s.flock.length ? `${s.flock.length} 只 · 累计 ${hours(s.secs)}` : '还没有小鸡', 120, 201, 18, AMBER); text(c, s.flock.length ? '按 M 进去喂米' : '养大第一只，它就住进来', 120, 225, 17, '#e0cdb8'); }
  } else if (st == 'dex') {
    box(c, 0, 0, 240, 240, CREAM); const d = g.dex; tabs(c, g); NAMES.forEach((_, i) => { const x = 33 + i % 4 * 58, y = 77 + (i >> 2) * 40, on = g.inside && i == g.dsel; box(c, x - 26, y - 36, 52, 37, on ? '#ffc35a' : '#f5dfb1'); animal(c, i, on && d[i].n ? mood(t) : 'stand', x, y - 1, 1, 0, 0, d[i].n ? 0 : '#d9bd88'); });
    if (!g.inside) text(c, `遇到 ${d.filter(e => e.n).length}/16 种 · 按 M 进去`, 120, 219, 18, SUB); else { const e = d[g.dsel]; text(c, e.n ? `${NAMES[g.dsel]} · 养过 ${e.n} 只` : CLUES[g.dsel], 120, 219, 18, e.n ? TXT : SUB); }
  } else if (st == 'detail') { const e = g.dex[g.dsel], b = g.bird(e.first), hop = g.at < .5 && Math.floor(g.at * 8) % 2 ? 6 : 0; ground(c, CREAM, 150); shadow(c, 120, 157, 42); animal(c, b.k, hop ? 'step' : mood(t), 120, 160 - hop, 4, 0, e.n > 4); text(c, NAMES[b.k], 120, 186, 26); text(c, `养过 ${e.n} 只，最早是${b.name}`, 120, 218, 18, SUB); }
  else if (st == 'badges') {
    box(c, 0, 0, 240, 240, CREAM); tabs(c, g); BADGES.forEach((b, i) => medal(c, i, 36 + i % 4 * 56, 62 + Math.floor(i / 4) * 47, s.badges.includes(i), 1, g.inside && i == g.bsel));
    if (!g.inside) text(c, `得到 ${s.badges.length}/12 枚 · 按 M 进去`, 120, 210, 18, SUB); else { const b = BADGES[g.bsel], got = s.badges.includes(g.bsel); text(c, b[0], 120, 199, 22, got ? TXT : SUB); text(c, got || b[3] < 2 ? b[1] : `${b[1]} · ${Math.min(b[3], b[2](s))}/${b[3]}`, 120, 225, 17, SUB); }
  } else if (st == 'set') {
    box(c, 0, 0, 240, 240, CREAM); tabs(c, g); [['提示音', s.vol, 5], ['按键音', s.kvol, 5], ['亮度', s.bright + 1, 5]].forEach(([w, v, n], i) => { const y = 66 + i * 48, on = g.inside && g.row == i; if (on) box(c, 10, y - 20, 220, 40, '#ffd98a'); text(c, w, 24, y, 20, on ? TXT : SUB, 'left'); if (!v) text(c, '静音', 218, y, 18, SUB, 'right'); else for (let j = 0; j < n; j++) box(c, 128 + j * 18, y + 9 - j * 4, 12, 4 + j * 4, j < v ? '#e0862f' : '#e3cb9b'); });
    text(c, g.inside ? '左键加，右键减，M 换一项' : '按 M 进去调', 120, 219, 17, SUB);
  }
}
