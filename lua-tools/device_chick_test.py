"""真机检查掌上鸡窝：先 ./xh.py install games/chick。加速走一遍流程，量内存和每帧用时，测完只清鸡窝。
设备里已有鸡窝进度时拒绝运行。用法：device_chick_test.py [串口]"""
import os, re, struct, sys, time
sys.dont_write_bytecode = True; W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, W); import xh
L, fails, errs = [], 0, []; d = xh.Device(sys.argv[1] if len(sys.argv) > 1 else xh.find_port(), L.append)
def check(n, ok, i=""):
    global fails; fails += not ok; print("ok  " if ok else "FAIL", n, "" if ok else repr(i)[-400:], flush=True)
def msg(*a): d.ask("#MSG " + "\t".join(a), "#OK msg")
def dump():
    L.extend(d.lines(.03)); L.clear(); msg("dump"); end = time.time() + 1.5; m = None
    while not m and time.time() < end: L.extend(d.lines(.08)); m = re.search(r"#LOG STATE\t(.*)", "\n".join(L))
    errs.extend(x for x in L if "#ERR" in x)
    if not m: raise SystemExit("没有回应：%r" % L[-5:])
    v = m[1].split("\t"); o = dict(state=v[0], inside=v[1] == "true"); n = v[2:]; i = 0
    while i < len(n):
        o[n[i]] = int(n[i + 1])
        if n[i] == "free": o["block"] = int(n[i + 2]); i += 1
        i += 2
    return o
low = {}
def look(name, t=1.5): dump(); time.sleep(t); s = dump(); low[name] = s; print("    %-12s 每次计算 %3d ms，剩余内存 %6d（最大一块 %d），Lua %d" % (name, s["worst"], s["free"], s["block"], s["lua"]), flush=True); return s
def key(k): msg("key", k); time.sleep(.15)
def until(state, speed="600", t=12):
    msg("speed", speed); end = time.time() + t
    while time.time() < end:
        s = dump()
        if s["state"] == state: break
        time.sleep(.1)
    msg("speed", "1"); return dump()
s = dump()
if s["flock"] or s["count"] or s["secs"]: raise SystemExit("设备里有鸡窝进度，不测：%r" % s)
check("开机在首页", s["state"] == "home", s); look("首页")
key("m"); s = dump(); t0, l0 = time.time(), s["left"]; check("开始专注", s["state"] == "focus", s); look("专注，蛋"); time.sleep(8); s = dump(); check("计时准（10 秒左右误差 %.2f 秒）" % ((l0 - s["left"]) / 1000 - (time.time() - t0)), abs((l0 - s["left"]) / 1000 - (time.time() - t0)) < .3, s)
msg("speed", "120"); time.sleep(3.5); msg("speed", "1"); look("专注，雏鸡"); key("m"); look("暂停"); key("m"); s = until("news"); look("揭晓", 2.5); check("养大一只", s["flock"] == 1 and s["count"] == 1, s)
while dump()["state"] == "news": key("m")
key("+"); key("-"); s = look("休息撒米", 3); check("撒米会被吃掉", s["state"] == "break" and s["grains"] < 16, s); key("hold")
flock = [(i * 7 % 16, i % 48) for i in range(600)]; b = struct.pack("<3sBBHIHHHBHHBBBH", b"CK1", 1 | 4 << 4, 4 | 4 << 4, 700, 1080000, 1, 5, 1, 0, 0xFFF, 0, 0, 255, 255, 600) + b"".join(bytes(q) for q in flock)
d.upload(("save('" + "".join("\\x%02x" % c for c in b) + "') print('saved')").encode()); list(d.lines(.5)); d.ask("#BOOT", "#OK boot"); list(d.lines(1)); s = dump(); check("六百只能载入", s["flock"] == 600 and s["dex"] == 16, s)
key("hold"); look("鸡场标签"); key("m"); [key("m") for _ in range(3)]; s = look("鸡场，八只抢米", 4); key("hold"); key("-"); look("图鉴"); key("m"); key("m"); look("大图"); key("hold"); key("hold"); key("-"); look("勋章"); key("-"); look("设置"); key("hold")
key("m"); s = until("news"); check("第 601 只", s["flock"] == 600 and s["count"] == 701, s); key("hold")
msg("wipe", "yes"); s = dump(); check("测完清空", s["flock"] == 0 and s["count"] == 0 and s["state"] == "home", s); check("没有脚本错误", not errs, errs)
print("最少剩余内存 %d；Lua 最多 %d；失败 %d" % (min(v["free"] for v in low.values()), max(v["lua"] for v in low.values()), fails)); sys.exit(fails > 0)
