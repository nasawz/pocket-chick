// 掌上鸡窝的规则：只管状态、计时、存档和鸡场里谁在哪，不管画面。以后照这个文件写成小鸿上的程序。
const DURS = [15, 25, 45, 50], EGG = 60, CRACK = 90, MIN_COUNT = 300, SAVE_EVERY = 300, NAP = 300, HOLD = 1, PITY = 3;
const NAMES = ['黄鸡', '白鸡', '乌鸡', '芦花鸡', '大公鸡', '丝毛鸡', '鸭子', '大白鹅', '企鹅', '猫头鹰', '火烈鸟', '乌龟', '小恐龙', '机器鸡', '金鸡', '凤凰'];
const ODDS = NAMES.map((_, k) => k < 6 ? 70 / 6 : k < 12 ? 4 : 1.5); // 普通蛋 70%，抱错的蛋 24%，稀罕蛋 6%
const LINES = [['晒着太阳长大的', '走路总是很着急'], ['干干净净，不爱踩泥', '梳毛要梳半天'], ['天黑了就找不着它', '黑得很有精神'], ['穿着格子衫出门', '数一数有几道条纹'], ['明早不用定闹钟了', '尾巴是它的宝贝'], ['刚烫的头发', '下雨天它会很烦恼'],
  ['蛋是抱错的，它很高兴', '路过水坑就不走了'], ['脖子长，看得远', '走在最前面的总是它'], ['问你空调在哪里', '它以为草地是绿的雪'], ['蛋是抱错的，它倒不介意', '白天有点困'], ['站着站着换了一条腿', '吃了虾才这么红'], ['它说不急，慢慢来', '你专注的时候它刚到'],
  ['这颗蛋放了很久很久', '它觉得自己是只鸡'], ['滴的一声，开机了', '吃米，也吃电'], ['晚上不用开灯', '它不知道自己很值钱'], ['窝有点烫', '落下一根会发光的羽毛']];
const CLUES = ['最早认识的那只', '像一小团云', '夜里看不见它', '身上有条纹', '起得最早', '头发很蓬', '走路一摇一摆', '脖子很长', '穿着礼服', '晚上才精神', '喜欢单脚站', '走得最慢', '很久以前的客人', '要上发条', '闪闪发光', '从火里来'];
const PET = '年糕 豆包 芝麻 汤圆 米粒 花卷 土豆 包子 布丁 可乐 核桃 栗子 花生 团子 麻薯 糖豆 奶茶 饼干 南瓜 小麦 红豆 绿豆 桂圆 松子 西瓜 苹果 毛豆 玉米 馒头 蛋挞 薯条 咕咚 旺财 来福 元宝 星星 棉花 雪球 煤球 石头 木耳 香菇 豌豆 莲子 杏仁 椰子 芒果 桃子'.split(' ');
const kinds = (s, a, b) => new Set(s.flock.map(p => p[0]).filter(k => k >= a && k < b)).size;
// 名字、条件、做到多少、要多少
const BADGES = [['开张了', '养大第一只', s => s.flock.length, 1], ['一口气四个', '连续完成四次', s => s.best, 4], ['六种鸡', '集齐六种鸡', s => kinds(s, 0, 6), 6], ['抱错专业户', '孵出六只抱错的', s => s.flock.filter(p => p[0] > 5 && p[0] < 12).length, 6],
  ['稀客', '遇到一只稀罕的', s => kinds(s, 12, 16), 1], ['十六口人', '集齐十六种', s => kinds(s, 0, 16), 16], ['十只', '养大十只', s => s.flock.length, 10], ['五十只', '养大五十只', s => s.flock.length, 50],
  ['一百只', '养大一百只', s => s.flock.length, 100], ['十小时', '累计十小时', s => Math.floor(s.secs / 3600), 10], ['五十小时', '累计五十小时', s => Math.floor(s.secs / 3600), 50], ['烧烤摊', '第一次变成烤鸡', s => s.roast, 1]];
const TABS = ['farm', 'dex', 'badges', 'set'], PAGE = 8;

// 鸡场：最多八只，没米就闲逛，有米就跑过去吃
class Farm {
  constructor(birds, y0, y1, rand = Math.random) {
    Object.assign(this, { y0, y1, rand, grains: [], ate: 0 }); this.birds = birds.map((b, i) => ({ ...b, x: 34 + i * 5 % 8 % 4 * 56 + rand() * 12, y: y0 + (y1 - y0) * ((i * 5 % 8 >> 2) * .55 + rand() * .4), flip: rand() < .5, wait: rand() * 4, go: false, eat: 0, tag: 0 }));
  }
  row() { return this.y0 + this.rand() * (this.y1 - this.y0); }
  free(b) { // 随便看四个地方，去离别人最远的那个
    let best, far = -1; for (let i = 0; i < 4; i++) { const p = { x: 24 + this.rand() * 192, y: this.row() }, d = Math.min(1e9, ...this.birds.filter(o => o != b).map(o => Math.hypot((o.goal || o).x - p.x, ((o.goal || o).y - p.y) * 1.6))); if (d > far) far = d, best = p; } return best;
  }
  toss(side) { const cx = 120 + side * 62, cy = (this.y0 + this.y1) / 2; for (let i = 0; i < 8 && this.grains.length < 40; i++) this.grains.push({ x: Math.round(cx + (this.rand() - .5) * 66), y: Math.round(cy + (this.rand() - .5) * (this.y1 - this.y0) * .8), up: .35 + this.rand() * .25 }); }
  step(dt) {
    for (const r of this.grains) r.up = Math.max(0, r.up - dt);
    for (const b of this.birds) {
      b.tag = Math.max(0, b.tag - dt); b.go = false;
      if (b.eat > 0) { b.eat -= dt; if (b.eat <= 0) { const i = this.grains.indexOf(b.at); if (i >= 0) { this.grains.splice(i, 1); this.ate++; b.tag = 1.6; } b.at = null; b.wait = .15; } continue; }
      b.at = null; let best = null, far = 1e9; for (const r of this.grains) { if (r.up || this.birds.some(o => o != b && o.at == r)) continue; const d = Math.hypot(r.x - b.x, (r.y - b.y) * 1.6); if (d < far) far = d, best = r; }
      let tx, ty, v = b.k == 11 ? .45 : 1;
      if (best) { b.at = best; const left = best.x < b.x; tx = Math.max(16, Math.min(224, best.x + (left ? 22 : -22))); ty = best.y; v *= 52; b.goal = null; }
      else { if (b.wait > 0) { b.wait -= dt; continue; } b.goal ||= this.free(b); tx = b.goal.x; ty = b.goal.y; v *= 16; }
      const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
      if (d < 3) { if (best) { b.flip = best.x < b.x; b.eat = .45; } else { b.goal = null; b.wait = 2 + this.rand() * 6; } continue; }
      b.go = true; if (Math.abs(dx) > 2) b.flip = dx < 0; const s = Math.min(1, v * dt / d); b.x += dx * s; b.y += dy * s;
    }
    for (const a of this.birds) for (const b of this.birds) if (a != b && a.eat <= 0 && Math.abs(a.x - b.x) < 36 && Math.abs(a.y - b.y) < 16) { const p = 12 * dt, up = a.y < b.y || (a.y == b.y && a.i < b.i) ? -1 : 1, to = a.x < b.x || (a.x == b.x && a.i < b.i) ? -1 : 1; a.y = Math.max(this.y0, Math.min(this.y1, a.y + p * up)); a.x = Math.max(16, Math.min(224, a.x + p * to)); } // 挤在一起就让一让
  }
}

class Game {
  // store: { get() -> 字符串或空, set(字符串) }；rand: 0..1
  constructor(store, rand = Math.random) {
    this.store = store; this.rand = rand; let s = null; try { s = JSON.parse(store.get()); } catch (e) { }
    // flock 每只存 [品种, 名字]；dry 是连着几只没有新品种
    this.s = s && s.v == 1 ? s : { v: 1, flock: [], dry: 0, count: 0, secs: 0, streak: 0, best: 0, roast: 0, badges: [], dur: 1, bright: 4, vol: 3, kvol: 3, run: null };
    Object.assign(this, { queue: [], idle: 0, at: 0, dsel: 0, bsel: 0, page: 0, row: 0, inside: false, resumed: false, alarm: false, rings: 0, waited: 0, fx: [] });
    const r = this.s.run; if (r) { this.left = r.left; this.dur = r.dur; this.kinds = r.kinds; this.resumed = true; this.go('paused'); } else this.go('home');
  }
  get dex() { const d = Array.from({ length: 16 }, () => ({ n: 0, first: -1 })); this.s.flock.forEach(([k], i) => { if (!d[k].n++) d[k].first = i; }); return d; }
  // 第 i 只的样子：品种、名字、是不是同种里的第五只
  bird(i) { const [k, name] = this.s.flock[i]; let n = 0; for (let j = 0; j <= i; j++) n += this.s.flock[j][0] == k; return { i, k, name: PET[name], crown: n == 5 }; }
  roll(min) { // 开始时就定好孵出什么。15 分钟只出普通蛋；45、50 分钟是双黄蛋
    const s = this.s, seen = new Set(s.flock.map(p => p[0])), out = []; let dry = s.dry, last = s.flock.length ? s.flock[s.flock.length - 1][0] : -1;
    for (let j = 0; j < (min >= 45 ? 2 : 1); j++) {
      let pool = NAMES.map((_, k) => k).filter(k => min >= 25 || k < 6); const fresh = pool.filter(k => !seen.has(k)); pool = dry >= PITY && fresh.length ? fresh : pool.filter(k => k != last);
      let r = this.rand() * pool.reduce((a, k) => a + ODDS[k], 0), k = pool[pool.length - 1]; for (const q of pool) { r -= ODDS[q]; if (r <= 0) { k = q; break; } }
      if (seen.has(k)) dry++; else { seen.add(k); dry = 0; } out.push(last = k);
    } return out;
  }
  save() { this.since = 0; this.s.run = this.state == 'focus' || this.state == 'paused' ? { left: Math.ceil(this.left), dur: this.dur, kinds: this.kinds } : null; this.store.set(JSON.stringify(this.s)); }
  go(state) { this.state = state; this.idle = this.at = this.waited = 0; if (state == 'break' || state == 'farm') this.pen(); }
  pen() { // 休息时来最新的八只；鸡场里一次看八只，第一页最新
    const n = this.s.flock.length, end = n - (this.state == 'farm' ? this.page : 0) * PAGE, list = []; for (let i = end - 1; i >= Math.max(0, end - PAGE); i--) list.push(this.bird(i));
    this.farm = new Farm(list, this.state == 'break' ? 84 : 96, this.floor, this.rand);
  }
  get floor() { return this.state == 'break' ? 196 : this.inside ? 228 : 178; } // 站在标签上时下面有一条字，活动范围小一点
  get pages() { return Math.max(1, Math.ceil(this.s.flock.length / PAGE)); }
  get spent() { return this.dur - this.left; }
  get stage() { const t = this.spent, f = t / this.dur; return t < EGG ? 'egg' : t < CRACK ? 'crack' : f < .5 ? 'chick' : f < .85 ? 'teen' : 'shadow'; }
  get napping() { return this.state == 'paused' && this.waited >= NAP; }
  light(t) { // 背光 0..100
    const full = 20 + this.s.bright * 20; if (this.alarm) return Math.round(65 + 35 * Math.sin(t * 3));
    return this.state == 'focus' && this.idle > 10 || this.napping ? Math.round(full * .4) : full;
  }
  start() { const m = DURS[this.s.dur]; this.kinds = this.roll(m); this.dur = this.left = m * 60; this.resumed = false; this.go('focus'); this.save(); }
  bell(name) { this.alarm = true; this.chime = name; this.rings = 2; this.wait = 30; this.fx.push(name); } // 响一次，没人按键就每 30 秒再响，共三次
  medals() { const s = this.s; BADGES.forEach((b, i) => { if (!s.badges.includes(i) && b[2](s) >= b[3]) { s.badges.push(i); this.queue.push({ type: 'badge', i }); } }); }
  finish() {
    const s = this.s; this.left = 0; s.secs += this.dur; s.count++; s.streak++; s.best = Math.max(s.best, s.streak); this.queue = [];
    for (const k of this.kinds) {
      const near = s.flock.slice(-24).map(p => p[1]); let name, tries = 0; do name = Math.floor(this.rand() * PET.length); while (near.includes(name) && tries++ < 20);
      const fresh = !s.flock.some(p => p[0] == k); s.dry = fresh ? 0 : s.dry + 1; s.flock.push([k, name]); const b = this.bird(s.flock.length - 1);
      this.queue.push({ type: 'hatch', ...b, fresh, line: b.crown ? `第五只${NAMES[k]}，戴上小皇冠` : LINES[k][fresh ? 0 : 1] });
    }
    this.medals(); this.after = 'break'; this.go('news'); this.bell(this.queue.some(q => q.fresh) ? 'planet' : 'focus'); this.save();
  }
  giveUp() { // 还没破壳：蛋放回去，不算放弃
    const got = Math.floor(this.spent), s = this.s; this.after = 'home'; this.queue = [];
    if (got < EGG) this.queue.push({ type: 'back' });
    else { const f = got / this.dur; s.streak = 0; s.roast++; if (got >= MIN_COUNT) s.secs += got; this.queue.push({ type: 'roast', n: this.kinds.length, close: f >= .85, mins: got >= MIN_COUNT ? Math.floor(got / 60) : 0 }); this.medals(); }
    this.go('news'); this.save();
  }
  rest() { this.dur = this.left = (this.s.streak % 4 == 0 ? 15 : 5) * 60; this.go('break'); }
  tick(dt, real = dt) { // dt: 计时秒数（试玩时可加速），real: 真实秒数
    this.idle += real; this.at += real;
    if (this.alarm && this.rings > 0 && (this.wait -= real) <= 0) { this.rings--; this.wait = 30; this.fx.push(this.chime); }
    if (this.state == 'focus') { this.left -= dt; this.since += dt; if (this.left <= 0) this.finish(); else if (this.since >= SAVE_EVERY) this.save(); }
    else if (this.state == 'paused') this.waited += dt;
    else if (this.state == 'break') { this.left -= dt; if (this.left <= 0) { this.left = 0; this.go('rested'); this.bell('rest'); } }
    if (this.state == 'break' || this.state == 'farm') { const was = this.farm.ate; for (let d = Math.min(real, 1); d > 0; d -= .1) this.farm.step(Math.min(d, .1)); if (this.farm.ate > was) this.fx.push('eat'); }
  }
  // key: '+' 机身左键  '-' 机身右键  'm'  'hold'（长按 M）  '++' '--'（按住音量键，翻页）
  press(key) { // beep：这次操作配哪种按键音
    const look = () => JSON.stringify([this.state, this.inside, this.dsel, this.bsel, this.page, this.row, this.queue.length, this.s.dur, this.s.bright, this.s.vol, this.s.kvol]), st = this.state, inside = this.inside, was = look(), d = key[0] == '+' || key[0] == '-';
    this.beep = null; this.act(key); if (this.beep) return; const same = look() == was;
    this.beep = d ? (['news', 'rested', 'paused'].includes(st) ? null : same ? 'edge' : key.length == 2 ? 'page' : 'move')
      : this.state == 'focus' && st != 'paused' ? 'start' : same ? 'edge' : (key == 'hold' && st != 'home') || st == 'focus' || st == 'detail' || (st == 'badges' && inside) ? 'back' : 'enter';
  }
  act(key) {
    const s = this.s, d = key[0] == '+' ? 1 : key[0] == '-' ? -1 : 0, big = key.length == 2, st = this.state, clamp = (v, n) => Math.max(0, Math.min(n, v));
    if (big && !this.listing) return;
    this.alarm = false; this.idle = 0;
    if (st == 'home') { if (d) s.dur = clamp(s.dur + d, 3); else if (key == 'm') this.start(); else { this.page = 0; this.inside = false; this.go('farm'); } }
    else if (st == 'focus') { if (d) s.bright = clamp(s.bright + d, 4); else { this.go('paused'); this.save(); } } // 长按也只是暂停，不会误杀
    else if (st == 'paused') { if (key == 'm') { this.resumed = false; this.go('focus'); this.save(); } else if (key == 'hold') this.giveUp(); }
    else if (st == 'break') { if (d) { this.farm.toss(-d); this.beep = 'toss'; } else key == 'm' ? this.start() : this.go('home'); }
    else if (st == 'news') { if (d) return; if (key == 'm') this.queue.shift(); else { this.queue = []; this.after = 'home'; } this.at = 0; if (!this.queue.length) this.after == 'break' ? this.rest() : this.go('home'); }
    else if (st == 'rested') { if (!d) key == 'm' ? this.start() : this.go('home'); }
    else if (st == 'detail') { if (!d) this.go('dex'); else { const e = this.dex; do this.dsel = (this.dsel - d + 16) % 16; while (!e[this.dsel].n); this.at = 0; } }
    else if (!this.inside) { // 站在标签上：左右换标签，M 进去，长按 M 回首页
      if (d) { this.page = 0; this.go(TABS[(TABS.indexOf(st) - d + 4) % 4]); } else if (key == 'hold') this.go('home'); else if (st != 'farm' || s.flock.length) { this.inside = true; this.farm.y1 = this.floor; }
    }
    else if (key == 'hold') { this.inside = false; this.page = 0; if (st == 'farm') this.pen(); }
    else if (st == 'farm') { if (key == 'm') { this.farm.toss((this.rand() - .5) * 1.6); this.beep = 'toss'; } else { const p = clamp(this.page - d, this.pages - 1); if (p != this.page) { this.page = p; this.pen(); } } }
    else if (st == 'dex') { if (d) this.dsel = big ? clamp(this.dsel - d * 4, 15) : (this.dsel - d + 16) % 16; else if (this.dex[this.dsel].n) this.go('detail'); }
    else if (st == 'badges') { if (d) this.bsel = big ? clamp(this.bsel - d * 4, 11) : (this.bsel - d + 12) % 12; else this.inside = false; }
    else if (st == 'set') { if (key == 'm') this.row = (this.row + 1) % 3; else { const n = ['vol', 'kvol', 'bright'][this.row], v = clamp(s[n] + d, this.row == 2 ? 4 : 5); if (v != s[n]) { s[n] = v; this.save(); if (!this.row) this.beep = 'rest'; } } }
  }
  get listing() { return this.inside && (this.state == 'dex' || this.state == 'badges'); }
  hold(k, first) { if (!this.listing) return; if (first) this.act(k == '+' ? '-' : '+'); this.press(k + k); } // 第一次先退回按下时走的那一格，正好翻一页
}
if (typeof module != 'undefined') module.exports = { Game, Farm, BADGES, NAMES, LINES, CLUES, PET, DURS };
