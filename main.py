import random
import sys
import time

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

nm = "Huỳnh Nhật Ánh"
st = "⭐"
tr = "[|||]"
dl = 0.04
cols = ["\033[91m", "\033[92m", "\033[93m", "\033[94m", "\033[95m", "\033[96m"]
grn, ylw, brn, wht, rst = "\033[32m", "\033[93m", "\033[38;5;94m", "\033[97m", "\033[0m"
n = len(nm)


def p(s, slp=0, nl=False):
    print(s, end="\n" if nl else "", flush=True)
    if slp:
        time.sleep(slp)


def draw_top(anim=False, twk=False):
    d = dl if anim else 0
    for _ in range(n // 2):
        p(" ", d)
    p(f"{ylw}{st}{rst}", nl=True)

    for i in range(1, n + 1):
        for _ in range((n - i) // 2):
            p(" ", d)
        cl = random.choice(cols) if twk else grn
        p(f"{cl}*{rst}")
        for j in range(i):
            cc = random.choice(cols) if (twk and random.random() < 0.35) else grn
            p(f"{cc}{nm[j]}{rst}", d)
        cr = random.choice(cols) if twk else grn
        p(f"{cr}*{rst}", nl=True)

def draw_base(anim=False):
    d = dl if anim else 0
    le_than = max(0, (n - len(tr) + 1) // 2)
    for _ in range(3):
        for _ in range(le_than):
            p(" ", d)
        p(f"{brn}{tr}{rst}", nl=True)
    for _ in range(n + 4):
        p(f"{wht}-{rst}", d)
    p("", nl=True)


p("\033[2J\033[H")
draw_top(anim=True)
draw_base(anim=True)
try:
    while True:
        time.sleep(0.5)
        p("\033[H")
        draw_top(twk=True)
except KeyboardInterrupt:
    p(f"\n{rst}", nl=True)
