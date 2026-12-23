"""Game 4: traces the dashed outline of every shadow from its cut-out (v2.182).
Prints, per slot, the outline as points on the photo (0-1000 across, 0-1000 down) for the "out" field in app/content.js.
Run again if a cut-out or its box changes:  python3 tools/shadow-outlines/outlines.py   (needs opencv-python-headless)"""
import os, re
import cv2, numpy as np

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "app")
W, H = 2000, 1901   # the photos' size
GAP = 16            # space between the product and the line, in photo px

src = open(os.path.join(APP, "content.js"), encoding="utf-8").read()
SLOT = r'\{ p: (\d), cut: "([^"]+)", x: ([\d.]+), y: ([\d.]+), w: ([\d.]+), h: ([\d.]+)'
for p, cut, x, y, w, h in re.findall(SLOT, src):
    x, y, w, h = map(float, (x, y, w, h))
    a = cv2.imread(os.path.join(APP, cut), cv2.IMREAD_UNCHANGED)[:, :, 3]
    a = cv2.resize(a, (round(w * W), round(h * H)), interpolation=cv2.INTER_AREA)
    m = np.zeros((H, W), np.uint8)
    l, t = round(x * W), round(y * H)
    m[t:t + a.shape[0], l:l + a.shape[1]] = np.where(a > 128, 255, 0)
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, k(14)), k(GAP))
    m = np.where(cv2.GaussianBlur(m, (0, 0), 5) > 127, 255, 0).astype(np.uint8)
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 1.2, True)[:, 0, :]
    print(p, len(c), " ".join("%.1f,%.1f" % (px * 1000 / W, py * 1000 / H) for px, py in c))
