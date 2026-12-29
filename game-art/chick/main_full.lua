-- 由 game-art/chick/make_lua.js 生成，请改 device.lua 和 game.js
local NAMES = "黄鸡|白鸡|乌鸡|芦花鸡|大公鸡|丝毛鸡|鸭子|大白鹅|企鹅|猫头鹰|火烈鸟|乌龟|小恐龙|机器鸡|金鸡|凤凰"
local LINES = "晒着太阳长大的|走路总是很着急|干干净净，不爱踩泥|梳毛要梳半天|天黑了就找不着它|黑得很有精神|穿着格子衫出门|数一数有几道条纹|明早不用定闹钟了|尾巴是它的宝贝|刚烫的头发|下雨天它会很烦恼|蛋是抱错的，它很高兴|路过水坑就不走了|脖子长，看得远|走在最前面的总是它|问你空调在哪里|它以为草地是绿的雪|蛋是抱错的，它倒不介意|白天有点困|站着站着换了一条腿|吃了虾才这么红|它说不急，慢慢来|你专注的时候它刚到|这颗蛋放了很久很久|它觉得自己是只鸡|滴的一声，开机了|吃米，也吃电|晚上不用开灯|它不知道自己很值钱|窝有点烫|落下一根会发光的羽毛"
local CLUES = "最早认识的那只|像一小团云|夜里看不见它|身上有条纹|起得最早|头发很蓬|走路一摇一摆|脖子很长|穿着礼服|晚上才精神|喜欢单脚站|走得最慢|很久以前的客人|要上发条|闪闪发光|从火里来"
local PET = "年糕豆包芝麻汤圆米粒花卷土豆包子布丁可乐核桃栗子花生团子麻薯糖豆奶茶饼干南瓜小麦红豆绿豆桂圆松子西瓜苹果毛豆玉米馒头蛋挞薯条咕咚旺财来福元宝星星棉花雪球煤球石头木耳香菇豌豆莲子杏仁椰子芒果桃子"
local ODDS = "\070\070\070\070\070\070\024\024\024\024\024\024\009\009\009\009"
local BADGES = "开张了|养大第一只|一口气四个|连续完成四次|六种鸡|集齐六种鸡|抱错专业户|孵出六只抱错的|稀客|遇到一只稀罕的|十六口人|集齐十六种|十只|养大十只|五十只|养大五十只|一百只|养大一百只|十小时|累计十小时|五十小时|累计五十小时|烧烤摊|第一次变成烤鸡"
local NEED = "\001\004\006\006\001\016\010\050\100\010\050\001"
local KIND_HINT = "普通蛋，孵出来是鸡|蛋里不一定是鸡|双黄蛋，一次孵两只|双黄蛋，一次孵两只"
local CALL = "人呢？|还在吗？|我等你"
local TOP = "\022\000\022\0-1\022\005\022\000\022\000\022\0-1\022\005\022\000\022\000\022\0-1\022\005\022\000\022\000\022\0-1\022\005\022\000\022\000\022\0-1\022\005\022\000\022\002\022\001\022\007\022\002\022\005\022\004\022\010\022\005\022\002\022\001\022\007\022\002\016\006\016\005\016\008\016\006\011\006\011\005\011\008\011\006\022\001\022\000\022\006\022\001\026\014\026\013\026\021\026\014\021\004\021\003\021\008\021\004\021\001\021\000\021\005\021\001\022\000\022\0-1\022\005\022\000\022\000\022\0-1\022\005\022\000"
local CHIME_FOCUS = {2600,14205,{0,784,80,260,1047,90,520,1319,100}}
local CHIME_REST = {1900,13582,{0,1319,80,170,1568,100}}
local CHIME_NEW = {3600,10985,{0,1047,80,180,1319,80,360,1568,90,620,1760,70,800,1568,80,1080,2093,90,1080,1319,60}}
local KEY_MOVE = {100,9728,{0,1319,100}}
local KEY_PAGE = {160,9728,{0,1319,100,65,1319,100}}
local KEY_ENTER = {190,10457,{0,1047,80,70,1568,100}}
local KEY_BACK = {190,10405,{0,1568,80,70,1047,100}}
local KEY_START = {300,10224,{0,1047,80,80,1319,90,160,1760,100}}
local KEY_EDGE = {110,10909,{0,523,100}}
local KEY_TOSS = {220,13897,{0,1319,70,45,1568,60,95,1319,50,130,1760,40}}
local KEY_EAT = {110,10260,{0,1976,50,35,2093,40}}
-- 设备里只有一份存档，两个番茄钟共用：一段接一段，各带自己的标签。各改各的，对方那段原样带上。
-- 两种格式的开头；最后两字节都是“后面有几条”。改格式只改这里，长度由程序自己算
local PL_HEAD, CK_HEAD = "<c3BBI2Bi4I4I4I2I2I2I2BI2", "<c3BBI2I4I2I2I2BI2I2BBBI2"
local PART = { PL1 = { string.packsize(PL_HEAD), 5 }, CK1 = { string.packsize(CK_HEAD), 2 } } -- 开头多长、每条几字节
local function blocks(s) -- 返回 { PL1 = 星球那段, CK1 = 鸡窝那段 }
  local out, p = {}, 1
  while p + 2 <= #s do
    local tag = s:sub(p, p + 2)
    local o = PART[tag]
    if not o or p + o[1] - 1 > #s then break end
    local n = o[1] + string.unpack("<I2", s, p + o[1] - 2) * o[2]
    if p + n - 1 > #s then break end
    out[tag] = s:sub(p, p + n - 1)
    p = p + n
  end
  return out
end
local function save_both(mine, other) -- 实在放不下时宁可不存，也不丢对方的
  local s = mine .. (other or "")
  return #s <= 4080 and save(s)
end

-- 息屏和电量，两个番茄钟共用。屏幕黑着时照常计时、照常响铃，只是不画；亮屏的那一下按键不做别的事
local OFF_NAMES, OFF_MS = { "30 秒", "1 分钟", "5 分钟", "常亮" }, { 30000, 60000, 300000 } -- 存档里只存第几项
local dark, peek, woke, power = false, false, false, nil -- peek：手动关的屏，看一眼后 10 秒再黑
local function pack_off(o, b) return ((o - 1 ~ 1) >> b & 1) << 7 end -- 两位分开放在两个字节的最高位，旧存档是 0，就是 1 分钟
local function unpack_off(a, b) return ((a >> 7 | b >> 7 << 1) ~ 1) + 1 end
local function sleep_now(by_hand) dark, peek = true, peek or by_hand light(0) end
local function sleepy(o, idle, alarm, rings) -- 到点提醒没响完之前不黑
  local ms = peek and 10000 or OFF_MS[o]
  if alarm and ms and ms < 75000 then ms = 75000 end -- 鸡窝里 math 的函数会被清掉，这里不用
  return not dark and ms and idle >= ms and rings == 0
end
local function gauge(x, y, color) if screen.battery then screen.battery(x, y, color) end end -- 旧固件读不到电量，就不画

-- <const> 在编译时直接代入，不占内存；make_lua.js 会把 "#rrggbb" 换成数字
local CREAM <const> = 0xfdf0d0
local SAND <const> = 0xecc98c
local SANDD <const> = 0xd9ae6c
local TXT <const> = 0x4a2f2a
local SUB <const> = 0x85624d
local GRASS <const> = 0xa9cf72
local GRASSD <const> = 0x8fb95c
local BARK <const> = 0x4a2f2a
local AMBER <const> = 0xffe9b0
local FADE <const> = 0xb49a8c
local WARN <const> = 0xb8432a
local WHITE <const> = 0xffffff
local DURS, TABS, TAB_NAMES = { 15, 25, 45, 50 }, { "farm", "dex", "badges", "set" }, { "鸡场", "图鉴", "勋章", "设置" }
local LEVEL = { [0] = 0, 1, 3, 4, 5, 7 } -- 音量 0 到 5 对应语音芯片的档位
-- 蛋和烤鸡是 zoo 里的格子号
local CHICK <const> = 16
local TEEN <const> = 17
local EGG <const> = 72
local PLAIN <const> = 73
local DOUBLE <const> = 74
local CRACK <const> = 75
local ROAST <const> = 76
local POSE = { stand = 0, step = 1, peck = 2, blink = 3 }
local HEAD = CK_HEAD
local MOST <const> = 600 -- 最多记这么多只，约 250 小时
local zoo, mask, rays = image("zoo"), image("mask"), image("rays")
local floor, max, min, random, sqrt, sin = math.floor, math.max, math.min, math.random, math.sqrt, math.sin
local function part(s, i) for w in s:gmatch("[^|]+") do i = i - 1 if i == 0 then return w end end end -- 用 | 隔开的长串里取第 i 段，比表省内存
local function pet(i) return PET:sub(i * 6 + 1, i * 6 + 6) end -- 名字都是两个字
local function kind_name(k) return part(NAMES, k + 1) end

local S, flock, other = {}, "", nil -- 存档；flock 每只两字节：品种、名字；other 是掌上星球那段
local dn, df, fifth = {}, {}, {}    -- 每种养过几只、最早第几只、第五只是谁
local state, inside, after = "home", false, "home"
local left, dur, since, idle, waited, at, alarm, resumed, unsaved = 0, 0, 0, 0, 0, 0, false, false, false -- 时间都是毫秒
local kinds, queue, page, dsel, bsel, row, speed = {}, {}, 0, 0, 0, 1, 1
local fresh, drawn = "all", nil -- fresh：要重画什么；drawn：动画区上次画的是什么，没变就不画
local chime, rings, ring_wait = nil, 0, 0
local farm = nil
local beep = nil

---------- 规则 ----------
local function count() return #flock // 2 end
local function at_bird(i) return flock:byte(i * 2 + 1, i * 2 + 2) end
local function tally()
  for k = 0, 15 do dn[k], df[k], fifth[k] = 0, -1, -1 end
  for i = 0, count() - 1 do
    local k = at_bird(i)
    dn[k] = dn[k] + 1
    if dn[k] == 1 then df[k] = i elseif dn[k] == 5 then fifth[k] = i end
  end
end
local function seen(a, b) local n = 0 for k = a, b do if dn[k] > 0 then n = n + 1 end end return n end
local function roll(mins) -- 开始时就定好孵出什么。15 分钟只出普通蛋；45、50 分钟是双黄蛋；连着三只没新品种，下一只一定是新的
  math.randomseed(new_seed(), millis())
  local out, dry, last, got = {}, S.dry, count() > 0 and at_bird(count() - 1) or -1, {}
  for k = 0, 15 do got[k] = dn[k] > 0 end
  for _ = 1, mins >= 45 and 2 or 1 do
    local pool, new, sum = {}, {}, 0
    for k = 0, mins >= 25 and 15 or 5 do
      if not got[k] then new[#new + 1] = k end
      if k ~= last then pool[#pool + 1] = k end
    end
    if dry >= 3 and #new > 0 then pool = new end
    for _, k in ipairs(pool) do sum = sum + ODDS:byte(k + 1) end
    local r, pick = random(sum), pool[#pool]
    for _, k in ipairs(pool) do r = r - ODDS:byte(k + 1) if r <= 0 then pick = k break end end
    if got[pick] then dry = dry + 1 else got[pick], dry = true, 0 end
    out[#out + 1], last = pick, pick
  end
  return out
end
local function store()
  since = 0
  local run = (state == "focus" or state == "paused") and (left + 999) // 1000 or 0
  unsaved = not save_both(string.pack(HEAD, "CK1", S.dur | S.kvol + 1 << 4 | pack_off(S.off, 0), S.bright | S.vol + 1 << 4 | pack_off(S.off, 1), S.count, S.secs, S.streak, S.best, S.roast, S.dry, S.badges, run, run > 0 and dur // 60000 or 0, run > 0 and kinds[1] or 255, run > 0 and kinds[2] or 255, count()) .. flock, other)
end
-- 芯片只有一个音量，按两者里大的来，小的那个把波形调小
local function chip_volume() sound.volume(LEVEL[max(S.vol, S.kvol)]) end
local function sized(c, v) return c[1], floor(c[2] * (v / max(S.vol, S.kvol)) ^ 1.5), c[3] end
local function ring(c) if S.vol > 0 then sound.play(sized(c, S.vol)) end end
local function tap(c) if S.kvol > 0 then sound.key(sized(c, S.kvol)) end end
local function remind(c) chime, rings, ring_wait, alarm, woke, dark = c, 2, 30000, true, dark, false ring(c) end -- 响一次，没人按键就每 30 秒再响，共三次

-- 鸡场：最多八只，没米就闲逛，有米就跑过去吃
local function low() return state == "break" and 196 or inside and 228 or 178 end -- 站在标签上时下面有字，活动范围小一点
local function pen() -- 休息时来最新的八只；鸡场里一次看八只，第一页最新
  local y0, y1, last = state == "break" and 84 or 96, low(), count() - 1 - (state == "farm" and page or 0) * 8
  farm = { y0 = y0, y1 = y1, birds = {}, grains = {} }
  for j = 0, min(7, last) do
    local i, s = last - j, j * 5 % 8
    local k, name = at_bird(i)
    farm.birds[j + 1] = { i = i, k = k, name = pet(name), hat = fifth[k] == i, x = 34 + s % 4 * 56 + random() * 12, y = y0 + (y1 - y0) * ((s // 4) * .55 + random() * .4), flip = random() < .5, wait = random() * 4, eat = 0, tag = 0 }
  end
end
local function toss(side)
  local cx, h, g = 120 + side * 62, farm.y1 - farm.y0, farm.grains
  for _ = 1, 8 do
    if #g < 40 then g[#g + 1] = { x = floor(cx + (random() - .5) * 66), y = floor((farm.y0 + farm.y1) / 2 + (random() - .5) * h * .8), up = .35 + random() * .25 } end
  end
end
local function free_spot(b) -- 随便看四个地方，去离别人最远的那个
  local bx, by, far = 0, 0, -1
  for _ = 1, 4 do
    local x, y, d = 24 + random() * 192, farm.y0 + random() * (farm.y1 - farm.y0), 1e9
    for _, o in ipairs(farm.birds) do if o ~= b then local u, v = (o.gx or o.x) - x, ((o.gy or o.y) - y) * 1.6 d = min(d, u * u + v * v) end end
    if d > far then bx, by, far = x, y, d end
  end
  return bx, by
end
local function step(dt) -- 秒
  local birds, g = farm.birds, farm.grains
  for _, r in ipairs(g) do if r.up > 0 then r.up = max(0, r.up - dt) end end
  for _, b in ipairs(birds) do
    b.tag, b.go = max(0, b.tag - dt), false
    if b.eat > 0 then
      b.eat = b.eat - dt
      if b.eat <= 0 then
        for i, r in ipairs(g) do if r == b.at then table.remove(g, i) b.tag = 1.6 tap(KEY_EAT) break end end
        b.at, b.wait = nil, .15
      end
    else
      if b.at then b.at.by, b.at = nil, nil end
      local best, far, tx, ty, v = nil, 1e9, nil, nil, b.k == 11 and .45 or 1
      for _, r in ipairs(g) do
        if r.up == 0 and not r.by then local x, y = r.x - b.x, (r.y - b.y) * 1.6 local d = x * x + y * y if d < far then best, far = r, d end end
      end
      if best then
        b.at, best.by, b.gx = best, b, nil
        tx, ty, v = max(16, min(224, best.x + (best.x < b.x and 22 or -22))), best.y, v * 52
      elseif b.wait > 0 then b.wait = b.wait - dt
      else
        if not b.gx then b.gx, b.gy = free_spot(b) end
        tx, ty, v = b.gx, b.gy, v * 16
      end
      if tx then
        local x, y = tx - b.x, ty - b.y
        local d = sqrt(x * x + y * y)
        if d < 3 then
          if best then b.flip, b.eat = best.x < b.x, .45 else b.gx, b.wait = nil, 2 + random() * 6 end
        else
          b.go = true
          if x > 2 or x < -2 then b.flip = x < 0 end
          local s = min(1, v * dt / d)
          b.x, b.y = b.x + x * s, b.y + y * s
        end
      end
    end
  end
  for _, a in ipairs(birds) do if a.eat <= 0 then for _, b in ipairs(birds) do -- 挤在一起就让一让
    local x, y = a.x - b.x, a.y - b.y
    if a ~= b and x < 36 and x > -36 and y < 16 and y > -16 then
      local p, first = 12 * dt, a.i < b.i
      a.y = max(farm.y0, min(farm.y1, a.y + ((y < 0 or y == 0 and first) and -p or p)))
      a.x = max(16, min(224, a.x + ((x < 0 or x == 0 and first) and -p or p)))
    end
  end end end
end

local function go(s)
  state, idle, waited, at, fresh, farm = s, 0, 0, 0, "all", nil
  if s == "break" or s == "farm" then pen() end
end
local function restore()
  local all, run, mins, k1, k2, n, tag, pos = blocks(load() or ""), 0, 0, 255, 255, 0, nil, nil
  other = all.PL1
  S = { off = 2, dur = 1, bright = 4, count = 0, secs = 0, streak = 0, best = 0, roast = 0, dry = 0, badges = 0, vol = 3, kvol = 3 }
  flock, resumed = "", false
  if all.CK1 then
    tag, S.dur, S.bright, S.count, S.secs, S.streak, S.best, S.roast, S.dry, S.badges, run, mins, k1, k2, n, pos = string.unpack(HEAD, all.CK1)
    flock, S.off, S.dur, S.bright = all.CK1:sub(pos), unpack_off(S.dur, S.bright), S.dur & 127, S.bright & 127
    S.vol, S.bright, S.kvol, S.dur = max(0, min(5, (S.bright >> 4) - 1)), min(4, S.bright & 15), max(0, min(5, (S.dur >> 4) - 1)), S.dur & 3
  end
  tally() chip_volume() go("home")
  if run > 0 and k1 < 16 then left, dur, kinds, resumed = run * 1000, mins * 60000, { k1, k2 < 16 and k2 or nil }, true go("paused") end
end
local function stage()
  local t = dur - left
  if t < 60000 then return "egg" elseif t < 90000 then return "crack" end
  local f = t / dur
  return f < .5 and "chick" or f < .85 and "teen" or "shadow"
end
local function napping() return state == "paused" and waited >= 300000 end
local function start() dur = DURS[S.dur + 1] * 60000 left, resumed, kinds = dur, false, roll(DURS[S.dur + 1]) go("focus") store() end
local REACHED = { count, function() return S.best end, function() return seen(0, 5) end, function() local n = 0 for k = 6, 11 do n = n + dn[k] end return n end, function() return seen(12, 15) end, function() return seen(0, 15) end,
  count, count, count, function() return S.secs // 3600 end, function() return S.secs // 3600 end, function() return S.roast end }
local function medals()
  for i = 1, 12 do
    if S.badges & 1 << i - 1 == 0 and REACHED[i]() >= NEED:byte(i) then S.badges = S.badges | 1 << i - 1 queue[#queue + 1] = { "badge", i } end
  end
end
local function hatch(k)
  local name, new = 0, dn[k] == 0
  for _ = 1, 20 do -- 附近不重名
    name = random(#PET // 6) - 1
    local twice = false
    for i = max(0, count() - 24), count() - 1 do local _, o = at_bird(i) if o == name then twice = true break end end
    if not twice then break end
  end
  S.dry = new and 0 or min(255, S.dry + 1)
  flock = flock .. string.char(k, name)
  if count() > MOST then -- 太多了：请走最早的一只，但每种至少留五只
    for i = 0, count() - 1 do local o = at_bird(i) if dn[o] > 5 then flock = flock:sub(1, i * 2) .. flock:sub(i * 2 + 3) break end end
  end
  tally()
  local i = count() - 1
  local hat = fifth[k] == i
  queue[#queue + 1] = { "hatch", k, pet(name), hat, new, hat and "第五只" .. kind_name(k) .. "，戴上小皇冠" or part(LINES, k * 2 + (new and 1 or 2)) }
  return new
end
local function finish()
  local new = false
  S.count, S.secs, S.streak = min(65535, S.count + 1), S.secs + dur // 1000, min(65535, S.streak + 1)
  S.best, left, queue = max(S.best, S.streak), 0, {}
  for _, k in ipairs(kinds) do new = hatch(k) or new end
  medals()
  after = "break"
  go("news") store() remind(new and CHIME_NEW or CHIME_FOCUS)
end
local function give_up() -- 还没破壳：蛋放回去，不算放弃
  local got = (dur - left) // 1000
  after, queue = "home", {}
  if got < 60 then queue[1] = { "back" }
  else
    S.streak, S.roast = 0, min(65535, S.roast + 1)
    if got >= 300 then S.secs = S.secs + got end
    queue[1] = { "roast", #kinds, got * 1000 >= dur * .85 and "差一点就长大了" or got >= 300 and got // 60 .. " 分钟照样记进总时长" or "不足 5 分钟，没有计入" }
    medals()
  end
  go("news") store()
end
local function rest() dur = (S.streak % 4 == 0 and 15 or 5) * 60000 left = dur go("break") end
local function tick(dt)
  idle, at = idle + dt, at + dt
  if alarm and rings > 0 then ring_wait = ring_wait - dt if ring_wait <= 0 then rings, ring_wait = rings - 1, 30000 ring(chime) end end
  if farm and #farm.birds > 0 and not dark then step(min(dt, 250) / 1000) end
  dt = dt * speed
  if state == "focus" then
    left, since = left - dt, since + dt
    if left <= 0 then finish() elseif since >= 300000 then store() end
  elseif state == "paused" then waited = min(waited + dt, 300000)
  elseif state == "break" then
    left = left - dt
    if left <= 0 then left = 0 go("rested") remind(CHIME_REST) end
  end
end
local function running() return state == "focus" or state == "paused" or state == "break" end
local function pages() return max(1, (count() + 7) // 8) end
local function listing() return inside and (state == "dex" or state == "badges") end
local function move(d, big) -- 走一格，或翻一行（到头就停在头上）
  local n, v = state == "dex" and 16 or 12, state == "dex" and dsel or bsel
  if big then v = max(0, min(n - 1, v + d * 4)) else v = (v + d) % n end
  if state == "dex" then dsel = v else bsel = v end
  if fresh ~= "all" then fresh = "sel" end
end
local function act(k) -- "-" "+" "m" "hold"。机身上加号在左、减号在右：调数值看加减，移动光标看左右
  local d = k == "+" and 1 or k == "-" and -1 or nil
  if alarm then sound.stop() end
  idle, alarm, rings, peek = 0, false, 0, peek and running()
  if state == "home" then
    if d then S.dur = max(0, min(3, S.dur + d)) fresh = "all"
    elseif k == "m" then start()
    else inside, page = false, 0 go("farm") end
  elseif state == "focus" then
    if d then S.bright = max(0, min(4, S.bright + d)) else go("paused") store() end -- 长按也只是暂停，不会误杀
  elseif state == "paused" then
    if k == "m" then resumed = false go("focus") store() elseif k == "hold" then give_up() end
  elseif state == "break" then
    if d then toss(-d) beep = KEY_TOSS elseif k == "m" then start() else go("home") end
  elseif state == "news" then
    if d then return end
    if k == "m" then table.remove(queue, 1) at, fresh = 0, "all" else queue, after = {}, "home" end
    if #queue == 0 then if after == "break" then rest() else go("home") end end
  elseif state == "rested" then if not d then if k == "m" then start() else go("home") end end
  elseif state == "detail" then
    if d then repeat dsel = (dsel - d) % 16 until dn[dsel] > 0 at, fresh = 0, "all" else go("dex") end
  elseif not inside then
    if d then for i, t in ipairs(TABS) do if t == state then page = 0 go(TABS[(i - 1 - d) % 4 + 1]) break end end
    elseif k == "hold" then go("home")
    elseif state ~= "farm" or count() > 0 then inside, fresh = true, "all" if farm then farm.y1 = low() end end
  elseif k == "hold" then inside, page, fresh = false, 0, "all" if state == "farm" then pen() end
  elseif state == "farm" then
    if k == "m" then toss((random() - .5) * 1.6) beep = KEY_TOSS
    else local p = max(0, min(pages() - 1, page - d)) if p ~= page then page, fresh = p, "all" pen() end end
  elseif state == "set" then
    if k == "m" then row, fresh = row % 4 + 1, "sel"
    else
      local n = part("vol|kvol|bright|off", row)
      local v = max(row // 4, min(row > 2 and 4 or 5, S[n] + d))
      if v ~= S[n] then S[n], fresh = v, "sel" chip_volume() store() if row == 1 then ring({ 900, CHIME_REST[2], { 0, 1319, 90 } }) beep = false end end
    end
  elseif d then move(-d)
  elseif state == "badges" then inside, fresh = false, "all"
  elseif dn[dsel] > 0 then go("detail") end
end
local function look_now() return table.concat({ state, tostring(inside), dsel, bsel, page, row, #queue, S.dur, S.bright, S.vol, S.kvol, S.off }, " ") end
local function press(k) -- 做完再决定配哪种声音
  local st, was_in, was = state, inside, look_now()
  beep = nil
  act(k)
  local changed = look_now() ~= was
  if beep ~= nil then if beep then tap(beep) end
  elseif k == "+" or k == "-" then if st ~= "news" and st ~= "rested" and st ~= "paused" then tap(changed and KEY_MOVE or KEY_EDGE) end
  elseif state == "focus" and st ~= "paused" then tap(KEY_START)
  elseif not changed then tap(KEY_EDGE)
  elseif k == "hold" and st ~= "home" or st == "focus" or st == "detail" or st == "badges" and was_in then tap(KEY_BACK)
  else tap(KEY_ENTER) end
end

---------- 画面 ----------
local text, rect, draw, clip = screen.text, screen.rect, screen.draw, screen.clip
local function clock() return (millis() % 36000000) / 1000 end
local function animal(id, how, x, y, k, flip, hat, shade) -- x、y 是脚底中心；shade 是影子颜色（各通道减半）
  local p = POSE[how]
  x, y = floor(x), floor(y)
  if shade then draw(mask, x - 16 * k, y - 30 * k, id % 4 * 32, id // 4 * 32, flip and -32 or 32, 32, k, shade) return end
  if id >= EGG then p, id = id % 4, id // 4 end
  draw(zoo, x - 16 * k, y - 30 * k, p * 32, id * 32, flip and -32 or 32, 32, k)
  if hat then
    local i = id * 8 + p * 2 + 1
    local u, v = TOP:byte(i) - 1, TOP:byte(i + 1) - 3
    draw(zoo, x + ((flip and 27 - u or u) - 16) * k, y + (v - 30) * k, 32, 608, flip and -5 or 5, 3, k)
  end
end
local DUST = { 8, 16, 222, 30, 16, 62, 226, 84, 6, 88, 214, 12 }
local function ground(y, bg, sand, dark)
  rect(0, 0, 240, y, bg or CREAM) rect(0, y, 240, 240 - y, sand or SAND) rect(0, y, 240, 3, dark or SANDD)
  for i = 1, 12, 2 do rect(DUST[i], y + DUST[i + 1], 6, 3, dark or SANDD) end
end
local function shadow(x, y, w, color) for j = -2, 2 do local r = floor(w * sqrt(1 - j * j / 7) / 2) * 2 rect(floor(x) - r, floor(y) + j * 2, r * 2, 2, color or SANDD) end end
local function nest(x, y, front)
  if not front then for j = -6, 6 do local r = floor(26 * sqrt(1 - j * j / 50)) * 2 rect(x - r, y + j * 2, r * 2, 2, 0xb57c3e) end end
  for i = 0, 23 do rect(x - 50 + i * 4, front and y + 4 + i * 5 % 9 or y - 8 + i * 7 % 13, 11, 3, i % 3 > 0 and 0xd9a457 or 0x8d5a2b) end
end
local function mood(t, seed) -- 大多站着，十几秒才动一下
  local u = (t + (seed or 0) * 3.7) % 13
  return (u < .2 or u > 6 and u < 6.2) and "blink" or (u > 9 and u < 9.35 or u > 9.7 and u < 10.05) and "step" or "stand"
end
-- 动画区：key 和上次一样就不画，省电也不闪
local function scene(key, y1)
  if key == drawn then return end
  drawn = key
  clip(0, 0, 240, y1)
  return true
end
local function eggs(x, y, wob) -- 窝和蛋，双黄蛋是两颗
  local two, id = #kinds > 1, EGG
  if state == "home" then two, id = S.dur > 1, S.dur == 0 and PLAIN or EGG elseif state == "focus" or state == "paused" then id = stage() == "crack" and CRACK or dur < 1500000 and PLAIN or EGG else two = false end
  nest(x, y)
  if two then id = id == CRACK and CRACK or DOUBLE animal(id, "stand", x - 20 + wob, y + 6, 3) animal(id, "stand", x + 20 - wob, y + 6, 3) else animal(id, "stand", x + wob, y + 6, 4) end
  nest(x, y, true)
end
local function wobble(t, every_s, long) return t % every_s < long and (floor(t * 8) % 2 == 0 and 4 or -4) or 0 end
local function hours(s) return s < 3600 and s // 60 .. " 分钟" or string.format("%d.%d 小时", s // 3600, s % 3600 // 360) end
local function tabs(right)
  rect(0, 0, 240, 34, BARK)
  for i, t in ipairs(TABS) do
    local on, x = t == state, i * 46 - 36
    text(TAB_NAMES[i], x, 17, 18, on and (inside and WHITE or 0xffd27a) or FADE, "left")
    if on then rect(x, 30, 36, 2, inside and FADE or 0xffd27a) end
  end
  if right then text(right, 234, 17, 18, WHITE, "right") end
end
local function yard(y0, y1)
  rect(0, y0, 240, 20, 0xbfe3ee) rect(0, y0 + 20, 240, y1 - y0 - 20, GRASS)
  for i = 0, 25 do local x, y = (i * i * 31 + i * 97) % 232, y0 + 40 + (i * i * 17 + i * 59) % 160 if y < y1 then rect(x, y, 2, 4, GRASSD) rect(x + 4, y - 2, 2, 6, GRASSD) end end
  for x = 4, 239, 20 do rect(x, y0 + 8, 6, 24, 0xc98f55) end
  rect(0, y0 + 13, 240, 5, 0xc98f55) rect(0, y0 + 23, 240, 5, 0xc98f55)
end
local order, by_y, by_tag = {}, function(a, b) return a.y < b.y end, function(a, b) return a.tag > b.tag end
local function herd(t)
  for i = 1, max(#order, #farm.birds) do order[i] = farm.birds[i] end
  table.sort(order, by_y)
  for _, r in ipairs(farm.grains) do local y = floor(r.y - 2 - r.up * 130) rect(r.x - 2, y, 5, 5, 0xa57a34) rect(r.x - 2, y, 4, 4, 0xfff1c2) end
  for _, b in ipairs(order) do shadow(b.x, b.y, 14, GRASSD) animal(b.k, b.eat > 0 and (b.eat % .3 > .12 and "peck" or "stand") or b.go and (floor(t * 7 + b.i) % 2 == 1 and "step" or "stand") or mood(t, b.i), b.x, b.y + 2, 2, b.flip, b.hat) end
  table.sort(order, by_tag)
  local x1, y1, x2, y2 = -99, 0, -99, 0
  for _, b in ipairs(order) do -- 吃到米的冒出名字，叠在一起的不写
    if b.tag <= 0 then break end
    local x, y = floor(max(24, min(216, b.x))), floor(max(farm.y0 - 34, b.y - 64))
    if not ((x - x1) ^ 2 < 46 ^ 2 and (y - y1) ^ 2 < 26 ^ 2 or (x - x2) ^ 2 < 46 ^ 2 and (y - y2) ^ 2 < 26 ^ 2) then
      rect(x - 22, y - 11, 44, 22, WHITE) text(b.name, x, y, 18, TXT)
      x2, y2, x1, y1 = x1, y1, x, y
    end
  end
end
local MEDAL_NUM, MEDAL_FACE = { [7] = "10", [8] = "50", [9] = "100", [10] = "10h", [11] = "50h" }, { [1] = CHICK, [3] = 4, [4] = 9, [5] = 12, [6] = 15, [12] = ROAST }
local function half(r, v) local q = r * r - (v + .5) * (v + .5) return q > 0 and floor(sqrt(q)) or 0 end
local function rim(x, y, k, color)
  for v = -11, 10 do local a, b = half(11, v), half(9.4, v) rect(x - a * 2 * k, y + v * 2 * k, (a - b) * 2 * k, 2 * k, color) rect(x + b * 2 * k, y + v * 2 * k, (a - b) * 2 * k, 2 * k, color) end
end
local function medal(i, x, y, got, k)
  for v = -10, 9 do local b = half(9.4, v) rect(x - b * 2 * k, y + v * 2 * k, b * 4 * k, 2 * k, got and 0xfff4d2 or 0xf3dfb0) end
  rim(x, y, k, got and 0xe09a1f or 0xdcc08c)
  if not got then text("?", x, y + 1, 20 * k, 0xc2a26a)
  elseif MEDAL_NUM[i] then text(MEDAL_NUM[i], x, y + 1, (#MEDAL_NUM[i] > 2 and 16 or 20) * k, WARN)
  elseif i == 2 then for j = 0, 3 do local u, v = x + (j % 2 * 14 - 7) * k, y + (j // 2 * 14 - 6) * k rect(u - 3 * k, v - 5 * k, 6 * k, 10 * k, 0xe8b27a) rect(u - 4 * k, v - 3 * k, 8 * k, 7 * k, 0xe8b27a) end
  else animal(MEDAL_FACE[i], "stand", x, y + 15 * k, k) end
end
local function two(a, b, big, c1, c2) text(a, 120, 186, big or 26, c1 or TXT) text(b, 120, 218, 18, c2 or SUB) end

local paint, animate = {}, {} -- paint 只在换画面或选中变化时画；animate 每 0.1 秒看一次要不要动
function paint.home()
  ground(142)
  text(tostring(DURS[S.dur + 1]), 104, 176, 42, TXT) text("分钟", 154, 182, 20, SUB)
  text(part(KIND_HINT, S.dur + 1), 120, 206, 18, SUB)
  text(unsaved and "存档没有写进去" or "长按 M 看鸡场", 120, 228, 18, unsaved and WARN or SUB)
  if S.dur < 3 then rect(22, 176, 16, 3, SUB) rect(28, 169, 3, 16, SUB) end
  if S.dur > 0 then rect(202, 176, 16, 3, SUB) end
end
function animate.home() local w = wobble(clock(), 7, .5) if scene(w, 148) then ground(142) eggs(120, 132, w) gauge(236, 12, SUB) clip() end end
local function spot(i, n) -- 一粒米一分钟，最多两行
  local r = i // 25
  local m = min(25, n - r * 25)
  return floor(120 + (i % 25 - (m - 1) / 2) * 8 + .5), 166 + r * 11
end
local vx, vt, shown_min = nil, 0, nil
local function time_left() -- 米和分钟，一分钟变一次
  local m = (left + 59999) // 60000
  if m == shown_min then return end
  shown_min = m
  local off, n, eaten = state == "paused", dur // 60000, (dur - left) // 60000
  rect(0, 164, 240, 76, SAND)
  for i = 5, 10, 2 do rect(DUST[i], 142 + DUST[i + 1], 6, 3, SANDD) end
  for i = 0, n - 1 do
    local x, y = spot(i, n)
    if i < eaten then rect(x - 1, y + 2, 3, 2, SANDD) else rect(x - 2, y - 1, 6, 6, 0xb9793a) rect(x - 1, y - 1, 4, 4, 0xfff1c2) end
  end
  if off then
    text("还有 " .. m .. " 分 · M 继续", 120, 202, 20, TXT)
    local egg = stage() == "egg"
    text(egg and "长按 M 把蛋放回去" or "长按 M 放弃，变成烤鸡", 120, 226, 18, egg and SUB or WARN)
  else text(tostring(m), 108, 211, 42, TXT) text("分钟", 156, 217, 18, SUB) end
end
function paint.focus() ground(142, state == "paused" and 0xefdfbf) shown_min, vt = nil, clock() end
paint.paused = paint.focus
function animate.focus()
  time_left()
  local t, st, off, nap = clock(), stage(), state == "paused", napping()
  local bg, pack, f = off and 0xefdfbf or CREAM, #kinds > 1, (dur - left) % 60000 / 60000
  local how, x, flip, id, key = "stand", 120, false, st == "teen" and TEEN or CHICK, nil
  local pecking = not off and f > .94 -- 每分钟最后几秒啄那粒米
  if st == "egg" or st == "crack" then x, vx = 120 + (off and 0 or wobble(t, 6, 1)), nil
  elseif st == "shadow" then how = nap and "stand" or mood(t) if how == "blink" then how = "stand" end
  elseif pack then how = nap and "blink" or pecking and floor(t * 4) % 2 == 0 and "peck" or mood(t, 1)
  else -- 一只小鸡：走到要吃的那粒米旁边
    local g = spot(min(dur // 60000 - 1, (dur - left) // 60000), dur // 60000)
    local want, dt = g + (g < 120 and 44 or -44), max(0, min(.5, t - vt))
    vx = vx or want
    local d = want - vx
    local walking = d > 3 or d < -3
    if not off then local s = max(16, (d < 0 and -d or d) * 1.5) * dt vx = vx + max(-s, min(s, d)) end
    flip = g < 120
    if walking and not off then flip = d < 0 end
    how = off and ((nap or t % 5 < .2) and "blink" or "stand") or walking and (floor(t * 5) % 2 == 1 and "step" or "stand") or pecking and (floor(t * 4) % 2 == 0 and "peck" or "stand") or mood(t)
    x = floor(vx / 2 + .5) * 2
  end
  vt = t
  local say = off and (nap and floor(t) % 2 or resumed and "回来啦" or part(CALL, at // 6000 % 3 + 1))
  if scene(st .. how .. x .. tostring(flip) .. tostring(say), 164) then
    rect(0, 0, 240, 142, bg) rect(0, 142, 240, 22, SAND) rect(0, 142, 240, 3, SANDD) rect(8, 158, 6, 3, SANDD) rect(214, 154, 6, 3, SANDD)
    if st == "egg" or st == "crack" then eggs(120, 146, x - 120) x = 120
    elseif pack then
      for j, k in ipairs(kinds) do
        local u = j == 1 and 70 or 170
        shadow(u, 150, 32)
        if st == "shadow" then animal(k, "stand", u, 153, 3, j == 2, false, 0x453525) else animal(id, how, u, 153, 3, j == 2) end
      end
    else shadow(x, 150, 38) if st == "shadow" then animal(kinds[1], how, x, 153, 4, false, false, 0x453525) else animal(id, how, x, 153, 4, flip) end end
    gauge(say and x < 130 and 56 or 236, 12, SUB)
    if say then
      local side = x < 130 and 1 or -1
      if nap then text("Z z", x + 58 * side, 40 + say * 4, 24, SUB)
      else rect(x + 64 * side - 40, 12, 80, 34, WHITE) rect(x + (side > 0 and 34 or -42), 46, 8, 6, WHITE) text(say, x + 64 * side, 29, 20, TXT) end
    end
    clip()
  end
end
animate.paused = animate.focus
function paint.news()
  local n = queue[1]
  if n[1] == "hatch" then
    ground(150, 0xffe08e)
    if at < 900 then text("是谁呀", 120, 188, 26, TXT) else two(kind_name(n[2]) .. "「" .. n[3] .. "」", n[6]) end
  elseif n[1] == "badge" then ground(150) medal(n[2], 120, 76, true, 3) two("勋章：" .. part(BADGES, n[2] * 2 - 1), part(BADGES, n[2] * 2))
  elseif n[1] == "back" then ground(150) eggs(120, 140, 0) two("蛋放回窝里了", "还没破壳，不算放弃")
  else ground(150, 0x55586b, 0x44475a, 0x3b3e50) two(n[2] > 1 and "完蛋，两只都熟了" or "完蛋，成烤鸡了", n[3], 26, WHITE, 0xc6c9d6) end
end
local shown_who
function animate.news()
  local n, t = queue[1], clock()
  if n[1] == "hatch" then
    if at < 900 then shown_who = nil elseif shown_who ~= n then shown_who, drawn = n, nil paint.news() end -- 先是影子，再亮出真身
    local hop, how, beam = 0, "stand", floor(t * 1.5) % 3
    if at < 900 then hop = floor(at / 70) % 2 == 0 and 4 or -4 else how = mood(t) if at < 1900 and floor(at / 160) % 2 == 1 then hop, how = 6, "step" end end
    if scene(tostring(at < 900) .. hop .. how .. beam, 164) then
      draw(rays, 0, 0, 0, beam * 75, 120, 75, 2)
      rect(0, 150, 240, 14, SAND) rect(0, 150, 240, 3, SANDD) shadow(120, 157, 42)
      if at < 900 then animal(n[2], "stand", 120 + hop, 160, 4, false, false, 0x453525) else animal(n[2], how, 120, 160 - hop, 4, false, n[4]) end
      if n[5] and at >= 900 then rect(164, 12, 70, 30, WARN) rect(167, 15, 64, 24, 0xffe08e) text("新品种", 199, 27, 18, WARN) end
      clip()
    end
  elseif n[1] == "roast" then
    local f = floor(t * 5)
    if scene(f, 164) then
      rect(0, 0, 240, 150, 0x55586b) rect(0, 150, 240, 14, 0x44475a) rect(0, 150, 240, 3, 0x3b3e50)
      for j = 1, n[2] do
        local x = n[2] > 1 and j * 108 - 42 or 120
        animal(ROAST, "stand", x, 160, n[2] > 1 and 3 or 4)
        for i = 0, 2 do for q = 0, 5 do local u = (q * 4 + f * 2 + i * 5) % 26 rect(x - 26 + i * 24 + floor(sin(u / 4 + i) * 1.4 + .5) * 3, 60 - u, 4, 4, 0x8d90a2) end end
      end
      clip()
    end
  end
end
local fresh_min
animate["break"] = function()
  local m, t = (left + 59999) // 60000, clock()
  if fresh_min ~= m then fresh_min = m rect(0, 206, 240, 34, BARK) text("休息 " .. m .. " 分", 10, 223, 18, AMBER, "left") text("左右键撒米", 230, 223, 18, 0xe0cdb8, "right") end
  clip(0, 0, 240, 206) yard(0, 206) herd(t) if power then rect(182, 0, 58, 22, BARK) end gauge(236, 11, AMBER) clip()
end
paint["break"] = function() fresh_min = nil end
function paint.rested() ground(142) two("休息好了", "有颗新蛋，按 M 开始") end
function animate.rested() local w = wobble(clock(), 2, .5) if scene(w, 148) then ground(142) eggs(120, 132, w) clip() end end
function paint.farm()
  tabs(inside and pages() > 1 and page + 1 .. "/" .. pages())
  if inside then return end
  local n = count()
  rect(0, 186, 240, 54, BARK)
  text(n > 0 and n .. " 只 · 累计 " .. hours(S.secs) or "还没有小鸡", 120, 201, 18, AMBER)
  text(n > 0 and "按 M 进去喂米" or "养大第一只，它就住进来", 120, 225, 18, 0xe0cdb8)
end
function animate.farm()
  local y1 = inside and 240 or 186
  if count() == 0 then if scene("empty", y1) then yard(34, y1) eggs(120, 140, 0) clip() end return end
  clip(0, 34, 240, y1 - 34) yard(34, y1) herd(clock()) clip()
end
local marked
local function cell(i, how)
  local x, y, on = 33 + i % 4 * 58, 77 + i // 4 * 40, inside and i == dsel
  rect(x - 26, y - 36, 52, 37, on and 0xffc35a or 0xf5dfb1)
  if dn[i] > 0 then animal(i, how or "stand", x, y - 1, 1) else animal(i, "stand", x, y - 1, 1, false, false, 0x6d5f44) end
end
function paint.dex()
  if fresh == "all" then rect(0, 0, 240, 240, CREAM) tabs() for i = 0, 15 do cell(i) end
  elseif marked then cell(marked) cell(dsel) end
  marked = dsel
  rect(0, 206, 240, 34, CREAM)
  if not inside then text("遇到 " .. seen(0, 15) .. "/16 种 · 按 M 进去", 120, 221, 18, SUB)
  elseif dn[dsel] > 0 then text(kind_name(dsel) .. " · 养过 " .. dn[dsel] .. " 只", 120, 221, 18, TXT) else text(part(CLUES, dsel + 1), 120, 221, 18, SUB) end
end
function animate.dex() if inside and dn[dsel] > 0 then local how = mood(clock()) if scene(how, 240) then cell(dsel, how) clip() end end end
function paint.detail() ground(150) local _, name = at_bird(df[dsel]) two(kind_name(dsel), "养过 " .. dn[dsel] .. " 只，最早是" .. pet(name)) end
function animate.detail()
  local hop, how = 0, mood(clock())
  if at < 500 and at // 125 % 2 == 1 then hop, how = 6, "step" end
  if scene(how .. hop, 164) then rect(0, 0, 240, 150, CREAM) rect(0, 150, 240, 14, SAND) rect(0, 150, 240, 3, SANDD) shadow(120, 157, 42) animal(dsel, how, 120, 160 - hop, 4, false, dn[dsel] > 4) clip() end
end
function paint.badges()
  local function has(i) return S.badges & 1 << i ~= 0 end
  local function place(i) return 36 + i % 4 * 56, 62 + i // 4 * 47 end
  local n = 0 for i = 0, 11 do if has(i) then n = n + 1 end end
  if fresh == "all" then rect(0, 0, 240, 240, CREAM) tabs() marked = nil for i = 0, 11 do local x, y = place(i) medal(i + 1, x, y, has(i), 1) end end
  rect(0, 184, 240, 56, CREAM)
  if not inside then text("得到 " .. n .. "/12 枚 · 按 M 进去", 120, 212, 18, SUB) return end
  if marked then local x, y = place(marked) rim(x, y, 1, has(marked) and 0xe09a1f or 0xdcc08c) end
  marked = bsel
  local x, y = place(bsel) rim(x, y, 1, WARN)
  local got, about, goal = has(bsel), part(BADGES, bsel * 2 + 2), NEED:byte(bsel + 1)
  text(part(BADGES, bsel * 2 + 1), 120, 199, 22, got and TXT or SUB)
  text((got or goal < 2) and about or about .. " · " .. min(goal, REACHED[bsel + 1]()) .. "/" .. goal, 120, 226, 18, SUB)
end
function paint.set()
  if fresh == "all" then rect(0, 0, 240, 240, CREAM) tabs() end
  for i, o in ipairs({ { "提示音", S.vol }, { "按键音", S.kvol }, { "亮度", S.bright + 1 }, { "自动黑屏" } }) do
    local y, on = 15 + i * 42, inside and i == row
    rect(10, y - 19, 220, 38, on and 0xffd98a or CREAM)
    text(o[1], 24, y, 20, on and TXT or SUB, "left")
    if i == 4 then text(OFF_NAMES[S.off], 218, y, 18, on and TXT or SUB, "right")
    elseif o[2] == 0 then text("静音", 218, y, 18, SUB, "right") else for j = 0, 4 do rect(128 + j * 18, y + 9 - j * 4, 12, 4 + j * 4, j < o[2] and 0xe0862f or 0xe3cb9b) end end
  end
  rect(0, 206, 240, 34, CREAM)
  text(not inside and "按 M 进去调" or row == 4 and "专注时按住左右键，马上黑" or "左键加，右键减，M 换一项", 120, 222, 18, SUB)
end

local function frame()
  if dark then return end
  if running() or state == "home" then local p = battery and battery() if p ~= power then power, drawn = p, nil end end
  if fresh then
    drawn = nil
    if paint[state] then paint[state]() end
    fresh = nil
  end
  if animate[state] then animate[state]() end
  local full = 20 + S.bright * 20
  if alarm then full = floor(65 + 35 * sin(clock() * 3)) elseif state == "focus" and idle > 10000 or napping() then full = full * 4 // 10 end
  if woke then screen.show() woke = false end -- 先换好画面再亮
  light(full)
end
local function wake() dark, woke, idle, fresh = false, true, 0, "all" frame() end

---------- 按键 ----------
local down, first, bright_before = {}, {}, 4
for _, k in ipairs({ "-", "+" }) do on_key(k, function() if dark then return wake() end down[k], first[k], bright_before = millis(), true, S.bright press(k) frame() end) end
on_key("m", function() if dark then return wake() end down.m = millis() sound.open() end) -- 声音要等松手才知道，先把通道打开
every(40, function()
  local t = millis()
  if down.m then
    if t - down.m >= 1000 then down.m = nil press("hold") frame() elseif not key("m") then down.m = nil press("m") frame() end
  end
  for _, k in ipairs({ "-", "+" }) do
    if down[k] and not key(k) then down[k] = nil
    elseif down[k] and t - down[k] >= 500 then -- 按住翻一行；先退回按下时走的那一格
      down[k] = t - 50
      if state == "set" and inside then press(k) frame()
      elseif running() then S.bright, down[k] = bright_before, nil sleep_now(true) -- 专注、暂停、休息时按住左右键：黑屏
      elseif listing() then local d, was = k == "+" and -1 or 1 if first[k] then move(-d) end was = look_now() move(d, true) tap(look_now() ~= was and KEY_PAGE or KEY_EDGE) first[k], idle = false, 0 frame() end
    end
  end
end)
local last, worst = millis(), 0
every(100, function()
  local t = millis() tick(t - last) last = t
  if state == "home" then peek = false end
  if sleepy(S.off, idle, alarm, rings) then sleep_now() end
  frame()
  worst = max(worst, millis() - t)
  if mem() > 78000 then collectgarbage() end -- 给系统多留一点
end)
-- 电脑上测试用：./xh.py msg speed 60、msg key hold、msg dump、msg wipe yes（只清鸡窝，不动星球）
on_message(function(a, b)
  if a == "speed" then speed = max(1, min(600, tonumber(b) or 1))
  elseif a == "key" then if dark then wake() else press(b) frame() end
  elseif a == "dark" then sleep_now(true)
  elseif a == "nap" then idle_sleep(b == "on")
  elseif a == "wipe" and b == "yes" then save_both(string.pack(HEAD, "CK1", 65, 68, 0, 0, 0, 0, 0, 0, 0, 0, 0, 255, 255, 0), other) restore() store()
  elseif a == "dump" then
    collectgarbage() -- 量的是真正在用的
    local f, m = sysmem()
    print("STATE", state, inside, "left", left, "count", S.count, "secs", S.secs, "flock", count(), "dex", seen(0, 15), "badges", S.badges, "roast", S.roast, "streak", S.streak, "dry", S.dry, "k1", kinds[1] or -1, "k2", kinds[2] or -1, "page", page, "dsel", dsel, "bsel", bsel, "vol", S.vol, "kvol", S.kvol, "bright", S.bright, "dur", S.dur, "off", S.off, "dark", dark and 1 or 0, "batt", battery and battery() or -1, "mv", battery and select(2, battery()) or -1, "grains", farm and #farm.grains or 0, "other", other and #other or 0, "worst", worst, "free", f, m, "lua", (mem()))
    worst = 0
  end
end)
sound.tune(640, 40, 6000) -- 真机量过：每块 40 毫秒、提前 40 毫秒最稳
for _, t in ipairs({ math, utf8, coroutine }) do for k in pairs(t) do if k ~= "randomseed" then t[k] = nil end end end -- 用不到的自带函数，省一点内存
for _, k in ipairs({ "rep", "reverse", "lower", "upper", "len", "dump", "find", "match", "gsub" }) do string[k] = nil end
restore()
frame()
