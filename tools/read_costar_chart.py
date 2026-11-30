"""Read quarterly bars and the vacancy line from CoStar's 'Net Absorption, Net Deliveries &
Vacancy' chart (a raster image in the PDF) by pixel measurement. Values are approximate
(about +/- 3k SF on bars, +/- 0.05 pt on vacancy) and must be labeled as chart readings.

  pdfimages -f 5 -l 5 -j <CoStar submarket report>.pdf img/p5     # the chart is the first image
  python3 -I tools/read_costar_chart.py img/p5-000.jpg <first year on axis> > data/costar-quarterly.json

Calibration is detected from the image: major tick marks on the bottom axis mark year
boundaries; dotted gridlines give the SF scale (200k SF apart, 1,200 at the top, -800 at the
bottom); the right axis runs 6.5% (top gridline) to 1.5% (bottom).
"""
import sys, json
from PIL import Image

img = Image.open(sys.argv[1]).convert("RGB")
FIRST_YEAR = int(sys.argv[2]) if len(sys.argv) > 2 else 2021
W, H = img.size
px = img.load()

def near(c, ref, tol): return all(abs(a - b) <= tol for a, b in zip(c, ref))
is_orange = lambda c: near(c, (245, 143, 33), 45)
is_blue = lambda c: near(c, (30, 130, 160), 45) and c[2] > c[0] + 60
is_yellow = lambda c: c[0] > 215 and c[1] > 195 and c[2] < 120

# Gridlines: rows where many pixels are light gray dots.
def gray_count(y):
    return sum(1 for x in range(int(W * .14), int(W * .85)) if 150 < px[x, y][0] < 215 and abs(px[x, y][0] - px[x, y][2]) < 12)
rows = [y for y in range(int(H * .03), int(H * .85)) if gray_count(y) > W * 0.13]
lines = []
for y in rows:
    if lines and y - lines[-1][-1] <= 3: lines[-1].append(y)
    else: lines.append([y])
grid = [sum(l) / len(l) for l in lines]            # dotted gridlines, 200k SF apart from 1,200 down
top_y = grid[0]
step = sorted(b - a for a, b in zip(grid, grid[1:]) if b - a > 40)
step = step[len(step) // 2]                           # px per 200k SF
k_per_px = 200.0 / step
zero_y = top_y + 1200.0 / k_per_px
bot_y = top_y + 2000.0 / k_per_px                     # -800 axis line

# Major ticks: on some row just below the axis only the longer year ticks are dark. Pick the
# lowest row whose dark clusters number 9 to 13 (one per year boundary).
def clusters(y):
    cols = [x for x in range(int(W * .1), int(W * .9)) if sum(px[x, y]) < 330]
    out = []
    for x in cols:
        if out and x - out[-1][-1] <= 2: out[-1].append(x)
        else: out.append([x])
    return [sum(c) / len(c) for c in out if len(c) <= 8]
ticks = []
for y in range(int(bot_y) + 2, int(bot_y) + 40):
    c = clusters(y)
    if 9 <= len(c) <= 13: ticks = c
yw = (ticks[-1] - ticks[0]) / (len(ticks) - 1)      # px per year
qw = yw / 4
x0 = ticks[0]                                         # start of FIRST_YEAR Q1

def quarter_at(xc):
    i = int((xc - x0) // qw)
    return f"{FIRST_YEAR + i // 4}-Q{i % 4 + 1}"

def bars(test):
    out = {}
    q_start = x0 - 8 * qw
    for i in range(int((W * .9 - q_start) / qw)):
        xa, xb = int(q_start + i * qw), int(q_start + (i + 1) * qw)
        best = 0.0
        for x in range(xa, xb):
            if not any(test(px[x, y]) for y in range(int(zero_y) - 6, int(zero_y) + 7)) and \
               not any(test(px[x, y]) for y in range(int(top_y), int(bot_y), 4)):
                continue
            ys = [y for y in range(int(top_y) - 5, int(bot_y) + 5) if test(px[x, y])]
            if not ys: continue
            up, dn = zero_y - min(ys), max(ys) - zero_y
            v = up if up >= dn else -dn
            if abs(v) > abs(best): best = v
        if best != 0.0 or True:
            mid = (xa + xb) / 2
            q = quarter_at(mid)
            if abs(best) >= 2: out[q] = round(best * k_per_px, 1)
    return out

absorp, deliv = bars(is_orange), bars(is_blue)
pct = lambda y: 1.5 + (bot_y - y) / (bot_y - top_y) * 5.0
vacancy = {}
for i in range(-8, 44):
    xc = int(x0 + (i + 0.5) * qw)
    if not (0 <= xc < W): continue
    ys = [y for y in range(int(top_y) - 10, int(bot_y)) for x in (xc - 1, xc, xc + 1) if is_yellow(px[x, y])]
    if ys: vacancy[quarter_at(xc)] = round(pct(sum(ys) / len(ys)), 2)

print(json.dumps({
    "method": "pixel measurement of CoStar chart image; approximate",
    "calibration": {"top_y": top_y, "bottom_y": bot_y, "zero_y": round(zero_y, 1), "ksf_per_px": round(k_per_px, 3), "px_per_quarter": round(qw, 2), "first_year_x": x0},
    "net_absorption_ksf": absorp, "net_deliveries_ksf": deliv, "vacancy_pct": vacancy}, indent=1))
