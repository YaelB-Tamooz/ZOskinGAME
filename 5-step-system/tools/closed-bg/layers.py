"""Closed-for-the-day background (v2.183): splits assets/results/closed-bg.jpg into a clean plate (closed-plate.jpg)
and the 3 gel drops with their own shadows (closed-drop-1..3.webp), so the drops can move.
python3 tools/closed-bg/layers.py   (needs opencv-python-headless). Prints each layer's box for css/app.css."""
import os
import cv2, numpy as np

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "app", "assets", "results")
im = cv2.imread(os.path.join(R, "closed-bg.jpg")); H, W = im.shape[:2]
# drop outline (centre, radii, angle) and the area its shadow reaches (x0, y0, x1, y1)
DROPS = [((1104, 62), (240, 272), 0, (780, 0, 1580, 500)),
         ((1808, 754), (308, 318), 0, (1430, 370, 2160, 1290)),
         ((852, 1427), (488, 484), 0, (280, 860, 1760, 2110))]
S = 8
# 1. plate: hide drops and shadows, fill the holes smoothly from around them (Laplace), at 1/8 size
def outline(d, grow=0):
    o = np.zeros((H, W), np.uint8); cv2.ellipse(o, d[0], (d[1][0] + grow, d[1][1] + grow), d[2], 0, 360, 255, -1); return o
def area(d):  # the drop and its shadow, which falls to the right and down
    o = np.zeros((H, W), np.uint8); (cx, cy), r = d[0], d[1]
    for k in range(0, 13):
        cv2.ellipse(o, (int(cx + r[0] * .055 * k), int(cy + r[1] * .035 * k)), (r[0] + 55, r[1] + 55), d[2], 0, 360, 255, -1)
    return o
areas = [area(d) for d in DROPS]
hide = np.maximum.reduce(areas)
sm = cv2.resize(im, (W // S, H // S), interpolation=cv2.INTER_AREA).astype(np.float32)
hm = cv2.resize(hide, (W // S, H // S), interpolation=cv2.INTER_NEAREST) > 0
fill = sm.copy(); fill[hm] = np.median(sm[:200], axis=(0, 1))
TOP = 2120 // S; hide[TOP * S:] = 0; hm[TOP:] = False; full = fill; fill = full[:TOP].copy(); hm = hm[:TOP]  # the podium starts below
for lvl in (16, 8, 4, 2, 1):      # coarse to fine
    for _ in range(500):
        g = cv2.blur(fill, (2 * lvl + 1, 2 * lvl + 1), borderType=cv2.BORDER_REPLICATE); fill[hm] = g[hm]
full[:TOP] = fill; fill = full
smooth = cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC)
m = cv2.GaussianBlur(hide, (0, 0), 13).astype(np.float32)[..., None] / 255
grain = np.random.default_rng(1).normal(0, 1.1, (H, W, 1)).astype(np.float32)
# the photo stays where nothing is hidden; the blend happens inside the hole's edge
m = np.where(hide[..., None] > 0, np.clip(m * 2 - 1, 0, 1), 0)
plate = np.clip(im * (1 - m) + (smooth + grain) * m, 0, 255)
cv2.imwrite(os.path.join(R, "closed-plate.jpg"), plate.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
# 2. each drop: its own pixels inside the outline; outside it, only the shadow, as black with the right transparency
clean = np.where(hide[..., None] > 0, smooth, im)
for i, (c, r, a, (x0, y0, x1, y1)) in enumerate(DROPS, 1):
    core = cv2.GaussianBlur(outline(DROPS[i - 1]), (0, 0), 5)[y0:y1, x0:x1].astype(np.float32) / 255
    I = im[y0:y1, x0:x1].astype(np.float32); P = clean[y0:y1, x0:x1].astype(np.float32)
    sh = np.clip(1 - cv2.GaussianBlur(I, (0, 0), 2) .mean(2) / P.mean(2), 0, 1)
    sh = np.clip(sh - .008, 0, 1) 
    own = areas[i - 1].copy()                            # not over a neighbouring drop
    for j, d in enumerate(DROPS, 1):
        if j != i: own[outline(d, 45) > 0] = 0
    sh *= cv2.GaussianBlur(cv2.erode(own, np.ones((41, 41), np.uint8)), (0, 0), 14)[y0:y1, x0:x1].astype(np.float32) / 255
    alpha = core + (1 - core) * sh
    bgr = I * (core / np.maximum(alpha, 1e-3))[..., None]
    out = np.dstack([bgr, alpha * 255]).clip(0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(R, "closed-drop-%d.webp" % i), out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(i, "left", x0, "top", y0, "width", x1 - x0, "height", y1 - y0)
