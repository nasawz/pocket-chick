"""掌上鸡窝（games/chick）在模拟器上装好、按真机的方式操作。用法：test_chick.py 输出文件夹
分七段同时跑，各用各的模拟器。默认跑严格版（用了没声明的变量就报错）。XH_SIM 可以换成 32 位模拟器，看真实内存。"""
import os, random, re, shutil, struct, subprocess, sys, time
T = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(T); sys.path.insert(0, W); sys.dont_write_bytecode = True
import xh
xh.STATE_DIR = os.environ.get("XH_STATE", "/tmp/xh-test-%d" % os.getpid())  # 自己的锁，可以几个测试同时跑
OUT = sys.argv[1]; PART = sys.argv[2] if len(sys.argv) > 2 else ""; FLASH = OUT + "/flash_%d.bin" % os.getpid(); log, errors, fails, shots, worst, lua, low = [], [], 0, [], 0, 0, 1 << 30
PACK = W + "/games/chick"; STRICT = OUT + "/strict.luac"
def check(n, ok, i=""):
    global fails; fails += not ok; print("ok  " if ok else "FAIL", n, "" if ok else repr(i)[-500:], flush=True)
def start(old=None):
    global p, d; p = subprocess.Popen([os.environ.get("XH_SIM", T + "/sim"), FLASH], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True); d = xh.Device(p.stdout.readline().strip(), log.append); drain(.4)
def drain(t=.2):
    log.extend(d.lines(t)); r = "\n".join(log); log.clear()
    for e in re.findall(r"#ERR.*", r): errors.append((e, [(sys._getframe(i).f_code.co_name, sys._getframe(i).f_lineno) for i in (1, 2)], sim("stat"), r[-400:]))  # 记住发生在哪一步
    return r
def sim(c): p.stdin.write(c + "\n"); p.stdin.flush(); return p.stdout.readline().strip()
def cut(): p.kill(); p.wait(5); d.close()  # 突然断电
def key(k, hold=0.07): n = "-m+".index(k); sim("key %d 1" % n); time.sleep(hold); sim("key %d 0" % n); time.sleep(.1)
def msg(*a): d.ask("#MSG " + "\t".join(a), "#OK msg")
def dump(tag="STATE"):
    global worst, lua, low
    drain(.03); msg("dump"); r = drain(.15); m = re.search(r"#LOG STATE\t(.*)", r)
    if not m: raise SystemExit("no dump: %r %r" % (r, errors))
    v = m[1].split("\t"); o = dict(state=v[0], inside=v[1] == "true"); n = v[2:]; i = 0
    while i < len(n):
        o[n[i]] = int(n[i + 1]); i += 3 if n[i] == "free" else 2
    worst, lua, low = max(worst, o.get("worst", 0)), max(lua, o["lua"]), min(low, o["free"]); return o
def shot(n): time.sleep(.15); sim("shot %s/%02d_%s.ppm" % (OUT, dict(A=0, B=18, C=30, D=50, E=55, F=60, G=65)[PART] + len(shots), n)); shots.append(n)
def wait(state, t=8):
    end = time.time() + t
    while time.time() < end:
        s = dump()
        if s["state"] == state: return s
    return dump()
def boot(folder): xh.install(d, pack(folder)); d.ask("#BOOT", "#OK boot"); drain(.4)
def pack(folder):
    if folder != PACK or not os.path.exists(STRICT): return xh.make_pack(folder)
    t = OUT + "/pack" + PART; shutil.rmtree(t, True); shutil.copytree(folder, t); shutil.copy(STRICT, t + "/main.luac"); return xh.make_pack(t)
HEAD = "<3sBBHIHHHBHHBBBH"
def saved(flock, dur=1, bright=4, vol=3, kvol=3, count=None, secs=None, streak=0, best=0, roast=0, dry=0, badges=0, run=0, mins=0, k1=255, k2=255):
    n = len(flock); return struct.pack(HEAD, b"CK1", dur | kvol + 1 << 4, bright | vol + 1 << 4, count or n, secs if secs is not None else n * 1500, streak, best, roast, dry, badges, run, mins, k1, k2, n) + b"".join(bytes(q) for q in flock)
def planets(n): return struct.pack("<3sBBHBIIIHHHHBH", b"PL1", 2, 4, 6600, 4, 4243, 251, 366600, 2, 7, 0b1111, 0, 0, n) + b"".join(struct.pack("<IB", (i * 2654435761 + 12345) & 0xffffffff, 5 + i % 3) for i in range(n))
def put(data): # 用一段小脚本写存档，然后断电重开
    d.upload(("save('" + "".join("\\x%02x" % c for c in data) + "') print('saved')").encode()); check("写入准备好的存档", "saved" in drain(.4)); cut(); start(); return dump()
def raw(): # 设备里现在的存档
    d.upload(b"local s=load() or '' print('RAW',(s:gsub('.',function(c) return string.format('%02x',c:byte()) end)))"); r = drain(.5); return bytes.fromhex(re.search(r"RAW\t([0-9a-f]*)", r)[1])
FLOCK = [(k, i * 7 % 48) for i, k in enumerate([0, 1, 6, 3, 0, 8, 4, 1, 0, 9, 3, 0, 12, 2, 1, 9, 4, 0, 3, 1, 8, 6, 5])]
def A(): # 第一只
    start(); boot(PACK); s = dump(); check("开机在首页", s["state"] == "home" and s["count"] == 0, s); shot("home")
    key("+"); key("+"); s = dump(); check("左键加时长", s["dur"] == 3, s); shot("home50"); key("-"); key("-"); key("-"); shot("home15"); check("右键减", dump()["dur"] == 0); key("+")
    # 不到一分钟：蛋还你
    key("m"); s = dump(); check("M 开始 25 分钟", s["state"] == "focus" and 1490000 < s["left"] <= 1500000 and s["k1"] >= 0, s); shot("egg")
    t0, l0 = time.time(), s["left"]; time.sleep(2); l1 = dump()["left"]; check("走得准", abs((l0 - l1) / 1000 - (time.time() - t0)) < .4, (l0, l1))
    key("m", 1.15); a = dump(); check("专注时长按只是暂停", a["state"] == "paused", a); shot("paused_egg"); time.sleep(.6); check("暂停不走", dump()["left"] == a["left"]); key("m", 1.15); s = dump(); check("蛋放回去，不算放弃", s["state"] == "news" and s["roast"] == 0, s); shot("back"); key("m"); check("回首页", dump()["state"] == "home")
    # 养一只，中间断电
    key("m"); msg("speed", "60"); time.sleep(1.25); msg("speed", "1"); shot("crack"); msg("speed", "120"); time.sleep(1.6); msg("speed", "1"); time.sleep(.5); shot("chick"); key("m"); shot("paused"); key("m"); msg("speed", "120"); time.sleep(3.2); msg("speed", "1"); s = dump(); shot("growing"); cut(); start(); r = dump()
    check("断电不死", r["state"] == "paused" and 0 <= r["left"] - s["left"] <= 302000 and r["k1"] == s["k1"], (s, r)); shot("resumed"); key("m"); msg("speed", "300")
    s = wait("news", 9); msg("speed", "1"); shot("hatch"); time.sleep(1.2); c = sim("pcm %s/a.pcm" % OUT); check("到点响铃", int(c.split("samples=")[1].split()[0]) > 20000 and "plays=0" not in c, c); shot("hatch2")
    check("养大一只", s["count"] == 1 and s["flock"] == 1 and s["secs"] == 1500 and s["badges"] & 1 and s["dex"] == 1, s); key("m"); shot("badge"); key("m"); s = dump(); s = (key("m"), dump())[1] if s["state"] == "news" else s; check("休息五分钟", s["state"] == "break" and s["left"] <= 300000, s)
    key("+"); key("-"); s = dump(); check("撒米", s["grains"] > 8, s); time.sleep(1.5); shot("break"); msg("speed", "300"); wait("rested"); msg("speed", "1"); shot("rested"); key("m", 1.15); check("长按回首页", dump()["state"] == "home")
def B(): # 烤鸡、双黄蛋、睡着
    start(); boot(PACK)
    # 烤鸡
    key("m"); msg("speed", "120"); time.sleep(1.4); msg("speed", "1"); key("m"); key("m", 1.15); s = dump(); check("破壳后放弃变烤鸡", s["state"] == "news" and s["roast"] == 1 and s["secs"] == 0 and s["badges"] >> 11 & 1, s); shot("roast"); key("m", 1.15)
    # 双黄蛋
    key("+"); key("m"); s = dump(); check("45 分钟两只", s["k2"] >= 0, s); shot("double_egg"); msg("speed", "300"); time.sleep(3.2); msg("speed", "1"); shot("double"); msg("speed", "600"); time.sleep(3.2); msg("speed", "1"); s = dump(); shot("double_shadow"); msg("speed", "600"); wait("news"); msg("speed", "1"); s = dump(); check("一次两只", s["flock"] == 2 and s["count"] == 1, s); key("m", 1.15)
    # 暂停久了睡着
    key("-"); key("m"); msg("speed", "300"); time.sleep(2.3); msg("speed", "1"); key("m"); msg("speed", "600"); time.sleep(1); msg("speed", "1"); shot("nap"); check("睡着也不死", dump()["state"] == "paused"); msg("speed", "600"); key("m"); wait("news"); msg("speed", "1"); key("m", 1.15)
def C(): # 鸡场、图鉴、勋章、设置
    start(); boot(PACK)
    pl = planets(40)
    s = put(saved(FLOCK, best=5, roast=1, badges=0b1001_0000_0001, dry=1) + pl); check("两份存档都认得", s["flock"] == 23 and s["dex"] == 10 and s["other"] == len(pl), s)
    key("m", 1.15); s = dump(); check("鸡场标签", s["state"] == "farm" and not s["inside"], s); time.sleep(1); shot("tab_farm"); key("m"); key("m"); time.sleep(1.5); s = dump(); check("进去撒米", s["inside"] and s["grains"] > 0, s); shot("farm"); key("-"); check("第二页", dump()["page"] == 1); shot("farm2"); key("-"); key("-"); check("到头", dump()["page"] == 2); shot("farm3"); key("m", 1.15); s = dump(); check("长按回标签", not s["inside"] and s["page"] == 0, s)
    key("-"); shot("tab_dex"); key("m"); shot("dex"); key("-"); sim("key 0 1"); time.sleep(.7); sim("key 0 0"); time.sleep(.2); s = dump(); check("按住翻一行", s["dsel"] in (5, 9), s); shot("dex2"); key("m"); s = dump(); shot("detail"); key("-"); key("m"); key("m", 1.15); key("-"); s = dump(); check("勋章", s["state"] == "badges", s); shot("tab_badges"); key("m"); [key("-") for _ in range(7)]; shot("badges"); check("选到第八枚", dump()["bsel"] == 7); key("m"); key("-"); s = dump(); check("设置", s["state"] == "set", s); key("m"); key("+"); key("m"); key("-"); key("-"); shot("set"); s = dump(); check("两种音量分开", s["vol"] == 4 and s["kvol"] == 1, s); key("m"); key("-"); check("亮度", dump()["bright"] == 3); [key("-") for _ in range(4)]; key("m"); key("m"); [key("-") for _ in range(5)]; s = dump(); check("调到静音", s["vol"] == 0 and s["bright"] == 0, s); shot("muted"); key("m"); key("m"); [key("+") for _ in range(4)]; key("m", 1.15); key("m", 1.15); s = dump(); check("回首页", s["state"] == "home", s)
def D(): # 和星球那段存档共存
    start(); boot(PACK)
    pl = planets(40); s = put(saved(FLOCK, vol=0, best=5) + pl); key("+"); key("-"); key("m"); time.sleep(.2); key("m", 1.15); key("m", 1.15)
    mine = raw(); check("保存后星球那段一字不差", mine.endswith(pl) and mine[:3] == b"CK1", mine[:40]); ck = mine[:-len(pl)]
    other_app = OUT + "/other_app"; os.makedirs(other_app, exist_ok=True); open(other_app + "/main.lua", "w").write("while true do sleep(1000) end")
    boot(other_app); boot(PACK); s = dump(); check("装过别的程序再装回来，两份存档都还在", s["flock"] == 23 and s["other"] == len(pl), s)
    put(pl + ck); key("m"); key("m", 1.15); time.sleep(.2); r = raw(); check("星球段在前也能认，鸡窝保存后星球段一字不差", r[:3] == b"CK1" and r.endswith(pl) and len(r) == len(ck) + len(pl), (len(r), len(ck + pl))); boot(PACK); s = dump(); check("23 只都在", s["flock"] == 23 and s["other"] == len(pl) and s["bright"] == 4 and s["vol"] == 0, s)
    msg("wipe", "yes"); s = dump(); r = raw(); check("清空鸡窝不动星球", s["flock"] == 0 and r.endswith(pl), r[:60])
    s = put(pl); check("只有星球存档时能开机，不丢星球", s["flock"] == 0 and s["other"] == len(pl), s); s = put(b"CK1\xff\xff" + bytes(random.Random(3).randbytes(60))); check("坏存档能开机", s["state"] in ("home", "paused"), s)
def E(): # 六百只
    start(); boot(PACK)
    big = [(i % 16, i % 48) for i in range(600)]; s = put(saved(big, count=1200, secs=1800000, badges=0xFFF)); check("六百只", s["flock"] == 600 and s["dex"] == 16, s); key("m"); msg("speed", "600"); wait("news"); msg("speed", "1"); s = dump(); check("第六百零一只：请走一只，总数照加", s["flock"] == 600 and s["count"] == 1201 and s["dex"] == 16, s); key("m", 1.15); key("m", 1.15); time.sleep(.5); shot("many"); key("m", 1.15)
def mash(seed): # 乱按
    start(); boot(PACK)
    random.seed(seed); n = 80
    for i in range(n):
        key(random.choice("-m+m"), random.choice([.05, .05, .05, .6, 1.1]))
        if i % 20 == 0: msg("speed", random.choice(["1", "600"]))
    msg("speed", "1"); s = dump(); cut(); start(); r = dump(); check("乱按后断电，进度还在", r["count"] == s["count"] and r["flock"] == s["flock"], (s, r))
def F(): mash(7)
def G(): mash(8)
if __name__ == "__main__":
    if PART:
        globals()[PART](); check("没有脚本错误", not errors, errors); print("    Lua 最多 %d 字节；最慢一帧 %d 毫秒（电脑上）；%s" % (lua, worst, sim("stat"))); p.kill(); os.remove(FLASH); sys.exit(fails > 0)
    for f in os.listdir(OUT):
        if f.endswith(".ppm"): os.remove(OUT + "/" + f)
    if shutil.which("node"): subprocess.run(["node", W + "/game-art/chick/make_lua.js", "--strict", OUT + "/strict.lua"], check=True, stdout=subprocess.DEVNULL); subprocess.run([T + "/luac", OUT + "/strict.lua", STRICT], check=True)
    run = [subprocess.Popen([sys.executable, __file__, OUT, k], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k in "ABCDEFG"]; bad = 0
    for k, r in zip("ABCDEFG", run): t = r.communicate()[0]; bad += r.returncode != 0; print("==", k, "通过" if not r.returncode else "失败"); print(t, end="")
    print("失败的段:", bad); sys.exit(bad > 0)
