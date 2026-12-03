"""Review sheet for a kit lamp: product photo beside day, night and 3/4 renders of the model, plus a profile-fit score.

    python tools/model/review.py <modelKey> shots --slug <product-slug> [--finish <slug>] [--photo <imageId>]
    python tools/model/review.py <modelKey> sheet --slug <product-slug> [--finish <slug>] [--photo <imageId>] [--upload]
        camera options for both: [--under] (the photo shows the hat's/shade's underside) or [--cam-height <cm>]
        [--shade <slug>]: the Sanity shade option (krem, kirmizi, keten) for a lamp whose shade follows it (optionColor)

1. `shots` prints the window.shot calls. Run them in the console of a freshly loaded /dev-render page (dev server
   running); they save to public/renders/_test/. The front views are framed like the photo, so photo and renders line
   up side by side; the night card image is framed like the photo inside the 5:6 product card.
2. `sheet` writes tools/model/out/<key>-sheet.webp from the saved frames and prints the profile fit, in mm.
   --upload then sets public/renders/_test/night-<key>.webp as the product's nightImage (tools/upload-night.mjs).

The fit: the spec's parts (body, foot, hat, shade, top button) are turned and seen through a pinhole camera whose
height and distance are fitted to the photo, so the photo's perspective (a base seen from above, its top face
widening the silhouette above it) is in the model's outline too. Then the distance between the two outlines, row by
row (on a wall that is |dr|; at a shoulder it is the distance across it). The camera may see the bottom and the top
from different heights (studio photos are often composites), at a cost, so one camera wins unless two fit clearly
better. A silhouette looks the same from a camera some way above a flat face as from one as far below it, so when the
photo shows a hat's lit underside pass --under (or --cam-height when the height is known); check the fitted heights
the sheet prints. Glass and other see-through parts can't be
measured on the photo (see extract.py).

--slug is the Light Design / Sanity product slug (a prefix is enough to find the photo). The photo defaults to the
one whose file name names the finish, else the first; the finish defaults to the one the photo's name names.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from extract import OUT, ROOT, Silhouette, _smooth, find_product, image_path, load_rgb, silhouette  # noqa: E402

RENDERS = ROOT / "public" / "renders"
SPECS = ROOT / "src" / "three" / "kit" / "specs"

PANEL = (1000, 1200)  # 5:6 like the photos and the cards
CARD = (800, 1000)  # as the existing night images; the 5:6 card crops 2 % off top and bottom
# Azimuth 8 deg off the front keeps the glasses at 0 deg out of the frame and the wall behind the lamp dark and plain.
FRONT = {"fov": 17, "azimuth": 8}
THREE_Q = {"azimuth": 35, "elevation": 20, "fov": 22, "top": 0.17, "bottom": 0.85}
SHOT = {"samples": 32, "quality": 0.93}
NIGHT_K = 2700


def load_spec(key: str) -> dict:
    url = (SPECS / f"{key}.ts").resolve().as_uri()
    code = f"const s = (await import({json.dumps(url)})).default; console.log(JSON.stringify(s));"
    out = subprocess.run(["node", "--no-warnings", "--input-type=module", "-e", code], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def finishes() -> list[str]:
    src = (ROOT / "src" / "three" / "finishes.ts").read_text(encoding="utf-8")
    block = src[src.index("const FINISHES") : src.index("const SHADES")]
    return re.findall(r'^\s+"?([\w-]+)"?: \{', block, re.M)


# --- spec outline ---------------------------------------------------------------------------------------------------


def catmull_rom(pts: np.ndarray, n: int) -> np.ndarray:
    """THREE.SplineCurve through the points (uniform Catmull-Rom), as build.ts turns each run."""
    if len(pts) < 3:
        return pts
    t = np.linspace(0, 1, n) * (len(pts) - 1)
    i = np.minimum(t.astype(int), len(pts) - 2)
    w = (t - i)[:, None]
    p0, p1 = pts[np.maximum(i - 1, 0)], pts[i]
    p2, p3 = pts[i + 1], pts[np.minimum(i + 2, len(pts) - 1)]
    v0, v1 = (p2 - p0) / 2, (p3 - p1) / 2
    return (2 * p1 - 2 * p2 + v0 + v1) * w**3 + (-3 * p1 + 3 * p2 - 2 * v0 - v1) * w**2 + v0 * w + p1


def turned(profile: list) -> np.ndarray:
    runs = [[]]
    for k, p in enumerate(profile):
        runs[-1].append(p[:2])
        if len(p) > 2 and k < len(profile) - 1:
            runs.append([p[:2]])
    return np.concatenate([catmull_rom(np.array(r, float), 60 * len(r)) for r in runs])


def faceted(outline: np.ndarray, f: dict | None) -> np.ndarray:
    """An N-sided part's (Facets in specs/index.ts) half-width as the front camera sees it, in place of r."""
    if not f:
        return outline
    half = math.pi / f["n"]
    corner = 1 / math.cos(half) if f["across"] == "flats" else 1
    centres = np.radians(f.get("angle", 0)) + 2 * half * np.arange(f["n"])
    corners = np.concatenate([centres - half, centres + half]) - np.radians(FRONT["azimuth"])
    seen = corner * (np.sin(corners).max() + (-np.sin(corners)).max()) / 2
    if f.get("round"):
        # rounded edges: the polygon inset by the radius, grown back by it
        a = corner * math.cos(half)
        seen = seen * (a - f["round"]) / a + f["round"]
    lo, hi = f.get("from", -np.inf) - 1e-4, f.get("to", np.inf) + 1e-4
    out = outline.copy()
    inside = (out[:, 1] >= lo) & (out[:, 1] <= hi)
    out[inside, 0] *= seen
    return out


def foot(f: dict) -> np.ndarray:
    """The rubber foot's outline: a plain one as a box, a tapered or rounded one as footGeometry in build.ts."""
    r, h = f["r"], f["h"]
    if "rBottom" not in f and not f.get("round"):
        return np.array([[0, 0], [r, 0], [r, h], [0, h]], float)
    rb, rd = f.get("rBottom", r * 0.97), f.get("round", 0)
    wx, wy = (r - rb) / math.hypot(r - rb, h), h / math.hypot(r - rb, h)
    t = rd / math.tan(math.acos(-wx) / 2)
    end = math.atan2(wy * t - rd, t + wx * t)
    a = -math.pi / 2 + (end + math.pi / 2) * np.linspace(0, 1, 9)
    edge = np.stack([rb - t + rd * np.cos(a), rd + rd * np.sin(a)], 1) if rd > 0 else np.array([[rb, 0]])
    return np.concatenate([[[0, 0]], edge, [[r, h], [0, h]]]).astype(float)


def top_button(tb: dict, yb: float) -> np.ndarray:
    """The top button's outline on a part ending at yb: its `shape` (units of r and h) or the default dome."""
    shape = tb.get("shape") or [[0, 0], [1, 0], [1, 0.2], [0.9, 0.6], [0.55, 0.92], [0, 1]]
    pts = np.array([[p[0] * tb["r"], yb + p[1] * tb["h"]] for p in shape], float)
    return turned([[*q, *p[2:]] for q, p in zip(pts.tolist(), shape)]) if tb.get("shape") else pts


SQUARE, FLAT = 1, 2  # outline kinds in a third column: a square section (r its half-side), a flat part facing front
RECT = 3  # a rectangular section, r its half-width across the front, a fourth column its depth over its width
SEEN = 4  # already projected for the photo's azimuth: r is the half-width the camera sees (a strap loop)


def kind(o: np.ndarray) -> int:
    return int(o[0, 2]) if o.shape[1] > 2 else 0


def rounded(r: float, y0: float, y1: float, rc: float, k: int, bottom: bool = True) -> np.ndarray:
    """Half-width per height of an upright rectangle r wide each side from y0 to y1, its top corners (and the bottom
    ones unless not `bottom`) rounded by rc, as an outline of kind k."""
    a = np.linspace(0, np.pi / 2, 12)
    top = np.stack([r - rc + rc * np.cos(a), y1 - rc + rc * np.sin(a)], 1)
    bot = np.stack([r - rc + rc * np.cos(a[::-1]), y0 + rc - rc * np.sin(a[::-1])], 1) if bottom and rc else np.array([[r, y0]])
    pts = np.concatenate([[[0, y0]], bot, top if rc else [[r, y1]], [[0, y1]]])
    return np.column_stack([pts, np.full(len(pts), k)])


def lantern_parts(L: dict) -> list[np.ndarray]:
    """A frame lantern's (KitSpec lantern) outlines: the frame, plinth and raised plate as square sections, the handle
    flat, the candle turned."""
    w, h = L["w"] / 2, L["h"]
    y0 = L.get("base", L.get("plinth", {}).get("h", 0))
    s = L["sides"]
    if s["style"] == "bars":  # slats round a circle, leaning in to rTop
        out = [np.array([[0, y0], [w, y0], [s.get("rTop", w), h], [0, h]], float)]
    else:
        out = [rounded(w, y0, h, s.get("round", 0), SQUARE)]
    if p := L.get("plinth"):
        out.append(rounded(w - p["inset"], 0, p["h"], 0, SQUARE))
    rect = lambda o, a: np.column_stack([o, np.full(len(o), a)])  # noqa: E731
    for b in L.get("boxes", []):
        out.append(rect(rounded(b["w"] / 2, b["y"], b["y"] + b["h"], 0, RECT), b.get("d", b["w"]) / b["w"]))
    for t in L.get("turned", []):
        out.append(turned(t["profile"]))
    top = h
    t = L.get("top")
    if t:
        out.append(rounded(t["w"] / 2, h + t["raise"], h + t["raise"] + t["t"], 0, SQUARE))
        top = h + t["raise"] + t["t"]
    if (hd := L.get("handle")) and hd["style"] == "loop":
        out.append(rounded(hd["w"] / 2, top - 0.5, top + hd["h"], hd.get("round", hd["bar"]), FLAT, bottom=False))
    elif hd:
        py = h + t["raise"] + t["t"] / 2 if t else h
        out.append(rounded(hd["w"] / 2 + hd["wire"] / 2, py, top + hd["h"], 0.5, FLAT, bottom=False))
    if c := L.get("candle"):  # a salt pile stays inside the frame
        fy = L["floor"]["y"]
        out.append(np.array([[0, fy], [c["r"], fy], [c["r"], fy + c["h"]], [0, fy + c["h"]]], float))
    return out


def loop_line(l: dict, t: float) -> np.ndarray:
    """A strap loop's centreline in its plane (u, y), as loopLine in kit/strap.ts."""
    tail = l.get("tail", 1)
    W = l["width"] / 2 - t / 2
    crown = l.get("crown", l["width"] / 2) - t / 2
    yc = max(l["top"] - t / 2 - crown, l["y"] + 0.5)
    k = (yc - l["y"]) * 0.45
    p = np.array([[-l["x"], l["y"]], [-l["x"], l["y"] + k], [-W, yc - k], [-W, yc]])
    s = np.linspace(0, 1, 49)[1:, None]
    leg = (1 - s) ** 3 * p[0] + 3 * (1 - s) ** 2 * s * p[1] + 3 * (1 - s) * s**2 * p[2] + s**3 * p[3]
    left = np.vstack([np.column_stack([np.full(9, -l["x"]), l["y"] - tail + tail * np.arange(9) / 8]), leg])
    a = np.pi - np.pi * np.arange(1, 64) / 64
    top = np.column_stack([W * np.cos(a), yc + crown * np.sin(a)])
    right = (left * [-1, 1])[::-1]
    return np.vstack([left, top, right])


def strap_part(S: dict) -> np.ndarray:
    """A leather strap (KitSpec strap) as the photo camera sees it: the half-width per height, already projected (SEEN)."""
    t, hw = S["t"], S["w"] / 2
    az = math.radians(AZIMUTH)
    if l := S.get("loop"):
        rel = math.radians(l["angle"]) + az
        c = loop_line(l, t)
        d = np.gradient(c, axis=0)
        nrm = np.column_stack([-d[:, 1], d[:, 0]]) / np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-9)[:, None]
        pts = [(c + sgn * nrm * t / 2) for sgn in (-1, 1)]
        xs = np.concatenate([p[:, 0] for p in pts])
        ys = np.concatenate([p[:, 1] for p in pts])
        r = np.abs(xs * math.cos(rel)) + hw * abs(math.sin(rel))
        if rv := S.get("rivets"):  # the dome heads on the outer face at the ends
            ry = l["y"] + np.linspace(-rv["r"], rv["r"], 9)
            rr = (l["x"] + t / 2 + rv["h"] * np.sqrt(1 - np.linspace(-1, 1, 9) ** 2)) * abs(math.cos(rel)) + rv["r"] * abs(math.sin(rel))
            r, ys = np.concatenate([r, rr]), np.concatenate([ys, ry])
    else:
        p = np.array(S["path"], float)
        a = np.array(S.get("across", [0, 0, 1]), float)
        a /= np.linalg.norm(a)
        r = np.abs(p[:, 0] * math.cos(az) + p[:, 2] * math.sin(az)) + hw * abs(a[0] * math.cos(az) + a[2] * math.sin(az)) + t / 2
        ys = p[:, 1]
    bins = np.arange(ys.min(), ys.max() + 0.2, 0.2)
    k = np.digitize(ys, bins)
    rows = [[r[k == i].max(), ys[k == i].mean()] for i in np.unique(k)]
    pts = np.array([[0, ys.min()], *rows, [0, ys.max()]], float)
    return np.column_stack([pts, np.full(len(pts), SEEN)])


def mosaic_box_parts(B: dict) -> list[np.ndarray]:
    """A mosaic box's (KitSpec mosaicBox) outlines: the tiled block, the slab and the feet's outer edges as rectangles."""
    p = B["pitch"] if isinstance(B["pitch"], list) else [B["pitch"], B["pitch"]]
    t = B["thickness"]
    w, d = B["cols"][0] * p[0] + 2 * t, B["cols"][1] * p[0] + 2 * t
    y0 = B["feet"]["h"] + B["base"]["h"]
    top = y0 + B["rows"] * p[1] + t
    bw, bd = w - 2 * B["base"]["inset"], d - 2 * B["base"]["inset"]
    f = B["feet"]
    rect = lambda o, a: np.column_stack([o, np.full(len(o), a)])  # noqa: E731
    return [
        rect(rounded(w / 2, y0, top, B["round"], RECT), d / w),
        rect(rounded(bw / 2, f["h"], y0, min(B["base"]["round"], B["base"]["h"] / 2), RECT), bd / bw),
        rect(rounded(bw / 2 - f["inset"] + f["r"], 0, f["h"], 0, RECT), (bd / 2 - f["inset"] + f["r"]) / (bw / 2 - f["inset"] + f["r"])),
    ]


def parts(spec: dict) -> list[np.ndarray]:
    """(r, y) outlines of every turned part, in cm, as build.ts makes them."""
    if "mosaicBox" in spec:
        return mosaic_box_parts(spec["mosaicBox"])
    if "lantern" in spec:
        return lantern_parts(spec["lantern"]) + ([strap_part(spec["strap"])] if "strap" in spec else [])
    out = [faceted(turned(spec["body"]["profile"]), spec["body"].get("facets"))]
    out.append(foot(spec["body"]["foot"]))
    if hat := spec.get("hat"):
        out.append(faceted(turned(hat["profile"]), hat.get("facets")))
        if (o := hat.get("opal")) and "profile" in o:
            out.append(turned(o["profile"]))
        elif o:
            out.append(np.array([[0, o["y"]], [o["r"], o["y"]], [o["r"], o["y"] + o["h"]], [0, o["y"] + o["h"]]], float))
    for own in ("opal", "glass"):  # a lamp's own opal part, clear glass (its outer surface)
        if p := spec.get(own):
            out.append(turned(p["profile"]))
    if (s := spec.get("shade")) and "profile" in s:
        out.append(turned(s["profile"]))
        if s.get("profileTapes") and not s.get("opal"):  # the tape round each end, the ring round the top
            pad = s.get("tapeRoll", s["thickness"] / 2 + 0.08)
            (rb, yb), (rt, yt) = s["profile"][0][:2], s["profile"][-1][:2]
            if not (s.get("pleats") and s["tape"] == 0):
                out.append(np.array([[0, yb - pad], [rb + pad, yb - pad], [rb + pad, yb + pad], [0, yb + pad]]))
                out.append(np.array([[0, yt - pad], [rt + pad, yt - pad], [rt + pad, yt + pad], [0, yt + pad]]))
            if ring := s.get("ring"):
                out.append(np.array([[0, yt + pad - ring["h"]], [rt + pad + ring["t"], yt + pad - ring["h"]], [rt + pad + ring["t"], yt + pad], [0, yt + pad]]))
        if tb := spec.get("topButton"):
            out.append(top_button(tb, max(p[1] for p in s["profile"])))
    elif s:
        y0, y1, t2 = s["y"], s["y"] + s["h"], s["thickness"] / 2
        pad, tape = (t2, 0) if s.get("opal") else (s.get("tapeRoll", t2 + 0.08), s["tape"])  # the tape folded over each rim
        if s.get("pleats") and s["tape"] == 0:  # bare pleated rims
            pad = t2
        r_at = lambda y: s["rBottom"] + (s["rTop"] - s["rBottom"]) * (y - s["y"]) / s["h"]  # noqa: E731
        if not s.get("hem", {}).get("up"):  # a scalloped hem's lowest points (the side view sees them); an upward one's are at y
            y0 -= s.get("hem", {}).get("drop", 0)
        out.append(np.array([
            [0, y1 + t2], [r_at(y1) + pad, y1 + pad], [r_at(y1 - tape) + pad, y1 - tape], [r_at(y1 - tape) + t2, y1 - tape],
            [r_at(y0 + tape) + t2, y0 + tape], [r_at(y0 + tape) + pad, y0 + tape], [r_at(y0) + pad, y0 - pad], [0, y0 - pad],
        ]))
        if ring := s.get("ring"):  # the metal band round the top rim
            ro = r_at(y1) + pad + ring["t"]
            out.append(np.array([[0, y1 + pad - ring["h"]], [ro, y1 + pad - ring["h"]], [ro, y1 + pad], [0, y1 + pad]]))
        if tb := spec.get("topButton"):
            out.append(top_button(tb, y1 + t2))
    if pl := spec.get("plate"):  # a flat plate facing the front (Plate): its outer loop's half-width per height
        k = pl["width"] / pl["w"]
        loops = [np.array(re.findall(r"(-?[\d.]+)[\s,]+(-?[\d.]+)", l), float) for l in re.split(r"[Mm]", pl["d"]) if l.strip()]
        o = max(loops, key=lambda q: np.ptp(q[:, 0]) * np.ptp(q[:, 1]))
        o = np.vstack([o, o[:1]])
        out.append(np.stack([np.abs(o[:, 0] - pl["w"] / 2) * k, pl["y"] + (pl["h"] - o[:, 1]) * k], 1))
    if st := spec.get("strap"):
        out.append(strap_part(st))
    return out


def envelope(outlines: list[np.ndarray], ys: np.ndarray) -> np.ndarray:
    """Radius of the turned solid per height: the widest part crossing it."""
    r = np.zeros_like(ys)
    for o in outlines:
        for (ra, ya), (rb, yb) in zip(o[:-1, :2], o[1:, :2]):
            sel = (ys >= min(ya, yb)) & (ys <= max(ya, yb))
            if sel.any():
                rr = np.full(sel.sum(), max(ra, rb)) if yb == ya else ra + (rb - ra) * (ys[sel] - ya) / (yb - ya)
                r[sel] = np.maximum(r[sel], rr)
    return r


# --- the photo's camera and the profile fit -------------------------------------------------------------------------


@dataclass
class PhotoFit:
    eye: tuple[float, float]  # camera height seen from the lamp's bottom and from its top, cm
    dist: float  # camera distance from the axis, cm
    height: float
    rows: np.ndarray  # photo rows, top to bottom
    photo: np.ndarray  # photo half-width per row, px
    model: np.ndarray  # the model's half-width seen by the fitted camera, px
    cm_px: float  # at the axis
    to_row: object  # y (cm, on the axis) -> photo row

    def eye_at(self, y: float) -> float:
        return self.eye[0] + (self.eye[1] - self.eye[0]) * y / self.height

    @property
    def label(self) -> str:
        b, t = self.eye
        return f"{b:.1f} cm" if abs(t - b) < 0.5 else f"{b:.1f} cm (alt) → {t:.1f} cm (üst)"


def seen(outlines: list[np.ndarray], height: float, eye: tuple[float, float], dist: float, sil: Silhouette, n=(2500, 121)):
    """The turned model through a level pinhole camera dist from the axis, scaled so its top and bottom meet the
    photo's: half-width in px per photo row, px per screen unit and the screen offset.
    eye: camera height for the bottom and the top of the lamp, linear in between. Equal, it is one camera. Apart,
    each height is seen from its own camera height, as in a composite of two shots (the studio photos often show a
    hat's lit underside, so a camera below it, and a base's top face, so a camera well above that).
    n: samples along the height and around the half turn.
    Square and flat outlines (frame lanterns) are seen from AZIMUTH degrees off their front, all round."""
    if any(kind(o) for o in outlines):
        return seen_frame(outlines, height, eye, dist, sil, n)
    ys = np.linspace(0, height, n[0])
    r = envelope(outlines, ys)
    th = np.linspace(0, np.pi, n[1])
    x = np.outer(r, np.sin(th))
    z = np.outer(r, np.cos(th))
    depth = dist - z
    e = eye[0] + (eye[1] - eye[0]) * ys / height
    u = (x / depth).ravel()
    # the axis point at y lands at -y / dist; the ring around it opens by the camera height above it
    v = (-ys[:, None] / dist + (e - ys)[:, None] * (1 / depth - 1 / dist)).ravel()
    s = (sil.bottom - sil.top) / (v.max() - v.min())
    off = sil.top - s * v.min()
    row = np.clip(np.rint(off + s * v).astype(int) - sil.top, 0, sil.bottom - sil.top)
    half = np.zeros(sil.bottom - sil.top + 1)
    np.maximum.at(half, row, u * s)
    # rows no sample landed on take their neighbours'
    empty = half == 0
    if empty.any():
        k = np.arange(half.size)
        half[empty] = np.interp(k[empty], k[~empty], half[~empty])
    return half, s, off


AZIMUTH = FRONT["azimuth"]  # the photo's angle off the lamp's front (--azimuth), for square and flat parts


def seen_frame(outlines: list[np.ndarray], height: float, eye: tuple[float, float], dist: float, sil: Silhouette, n=(2500, 121)):
    """seen() for outlines with square sections and flat parts: every part all round, the extent per row."""
    ys = np.linspace(0, height, n[0])
    e = eye[0] + (eye[1] - eye[0]) * ys / height
    az = math.radians(AZIMUTH)
    t = np.linspace(-1, 1, n[1])
    one = np.ones_like(t)
    sq = np.concatenate([np.stack([t, one]), np.stack([one, -t]), np.stack([-t, -one]), np.stack([-one, t])], 1)
    ring = np.linspace(0, 2 * np.pi, 2 * n[1])
    shapes = {
        0: (np.sin(ring), np.cos(ring)),
        SQUARE: (sq[0] * math.cos(az) + sq[1] * math.sin(az), -sq[0] * math.sin(az) + sq[1] * math.cos(az)),
        FLAT: (np.array([-math.cos(az), math.cos(az)]), np.array([math.sin(az), -math.sin(az)])),
        SEEN: (np.array([-1.0, 1.0]), np.zeros(2)),
    }
    us, vs = [], []
    for k, (sx, sz) in shapes.items():
        own = [o for o in outlines if kind(o) == k]
        if not own:
            continue
        r = envelope(own, ys)
        depth = dist - np.outer(r, sz)
        us.append((np.outer(r, sx) / depth).ravel())
        vs.append((-ys[:, None] / dist + (e - ys)[:, None] * (1 / depth - 1 / dist)).ravel())
    for a in sorted({float(o[0, 3]) for o in outlines if kind(o) == RECT}):  # rectangles, each depth over width
        own = [o for o in outlines if kind(o) == RECT and float(o[0, 3]) == a]
        r = envelope(own, ys)
        qx, qz = sq[0], sq[1] * a
        sx, sz = qx * math.cos(az) + qz * math.sin(az), -qx * math.sin(az) + qz * math.cos(az)
        depth = dist - np.outer(r, sz)
        us.append((np.outer(r, sx) / depth).ravel())
        vs.append((-ys[:, None] / dist + (e - ys)[:, None] * (1 / depth - 1 / dist)).ravel())
    u, v = np.concatenate(us), np.concatenate(vs)
    s = (sil.bottom - sil.top) / (v.max() - v.min())
    off = sil.top - s * v.min()
    row = np.clip(np.rint(off + s * v).astype(int) - sil.top, 0, sil.bottom - sil.top)
    hi = np.full(sil.bottom - sil.top + 1, -np.inf)
    lo = np.full(sil.bottom - sil.top + 1, np.inf)
    np.maximum.at(hi, row, u * s)
    np.minimum.at(lo, row, u * s)
    half = np.where(np.isfinite(hi), (hi - lo) / 2, 0)
    empty = half == 0
    if empty.any():
        k = np.arange(half.size)
        half[empty] = np.interp(k[empty], k[~empty], half[~empty])
    return half, s, off


# px of mean error a camera-height difference of one lamp height must save before the fit takes it over one camera
SPLIT_COST = 0.3


def fit_camera(outlines: list[np.ndarray], height: float, sil: Silhouette, cam_height: float | None = None, below: float | None = None) -> PhotoFit:
    """cam_height: a known single camera height (cm); only the distance is fitted then.
    below: the camera that sees the lamp's top is below this height (cm). A silhouette can't tell a camera some way
    above a flat face from one as far below it, so where the photo shows a hat's underside the fit needs telling."""
    rows = np.arange(sil.top, sil.bottom + 1)
    photo = sil.r[sil.top : sil.bottom + 1]
    ok = np.isfinite(photo)
    # smoothed as extract.measure does: webp blocks shift faint edges by a few px in steps
    photo = np.convolve(np.pad(_smooth(np.interp(rows, rows[ok], photo[ok]), 9), 1, mode="edge"), np.ones(3) / 3, "valid")

    def loss(eb, et, d):
        half, _, _ = seen(outlines, height, (eb * height, et * height), d * height, sil, (1200, 61))
        return float(np.minimum(np.abs(half - photo), 8).mean()) + SPLIT_COST * abs(et - eb)

    dists = (2, 3, 4, 5, 6, 8, 11, 16, 25)
    near = 1
    if any(kind(o) for o in outlines):  # frame lanterns: their photos are often shot from close by
        dists, near = (0.8, 1.1, 1.5, *dists), 0.5
    if cam_height is not None:
        e = cam_height / height
        _, d0 = min((loss(e, e, d), d) for d in dists)
        for _ in range(3):
            _, d0 = min((loss(e, e, d), d) for d in d0 * np.linspace(0.8, 1.25, 7))
        eb = et = e
    else:
        top = below / height - 0.005 if below is not None else 1.6
        _, eb, d0 = min((loss(e, e, d), e, d) for e in np.linspace(0, min(1.4, top), 15) for d in dists)
        # then the two heights apart, at that distance
        _, eb, et = min((loss(b, t, d0), b, t) for b in np.linspace(0, 1.6, 17) for t in np.linspace(0, top, 17))
        for step in (0.05, 0.02):  # finer around the best, all three together
            _, eb, et, d0 = min(
                (loss(b, t, d), b, t, d)
                for b in eb + step * np.array([-1, 0, 1])
                for t in np.minimum(et + step * np.array([-1, 0, 1]), top)
                for d in d0 * np.array([0.88, 1, 1.13])
                if d > near
            )
    eye, dist = (eb * height, et * height), d0 * height
    half, s, off = seen(outlines, height, eye, dist, sil)
    return PhotoFit(eye, dist, height, rows, photo, half, dist / s, lambda y: off - s * y / dist)


def seg_distance(pts: np.ndarray, line: np.ndarray) -> np.ndarray:
    """Distance from each point to a polyline."""
    a, b = line[:-1], line[1:]
    ab = b - a
    l2 = np.maximum((ab**2).sum(1), 1e-12)
    best = np.full(len(pts), np.inf)
    for k in range(0, len(pts), 256):
        p = pts[k : k + 256, None, :]
        t = np.clip(((p - a) * ab).sum(2) / l2, 0, 1)
        best[k : k + 256] = np.sqrt(((a + t[..., None] * ab - p) ** 2).sum(2)).min(1)
    return best


def score(f: PhotoFit) -> dict:
    photo = np.column_stack([f.photo, f.rows])
    model = np.column_stack([f.model, f.rows])
    # closed along the axis, so the top and bottom edges count as lines, not as their end rows
    close = lambda line: np.r_[[[0, f.rows[0]]], line, [[0, f.rows[-1]]]]  # noqa: E731
    # both ways, so a part the photo has and the model lacks counts as much as the other way round
    d_photo = seg_distance(photo, close(model)) * f.cm_px * 10
    d_model = seg_distance(model, close(photo)) * f.cm_px * 10
    both = np.r_[d_photo, d_model]
    k = int(np.argmax(both))
    row = f.rows[k % f.rows.size]
    sign = np.sign(f.photo - f.model)
    return {
        "meanMm": float(both.mean()),
        "p95Mm": float(np.percentile(both, 95)),
        "maxMm": float(both[k]),
        "maxAtCm": float((f.to_row(0) - row) * f.cm_px),
        "maxSide": "model narrower" if sign[k % f.rows.size] > 0 else "model wider",
        "signed": d_photo * sign,  # per photo row: + where the photo is wider
    }


# --- render cameras -------------------------------------------------------------------------------------------------


def project_v(pts: np.ndarray, cam: np.ndarray, target: np.ndarray, fov: float) -> np.ndarray:
    """Screen v (0 top, 1 bottom) of world points for a three.js camera looking at target, up +y."""
    f = target - cam
    f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    d = pts - cam
    return 0.5 - 0.5 * (d @ u) / ((d @ f) * math.tan(math.radians(fov) / 2))


def lamp_points(outlines: list[np.ndarray], height: float) -> np.ndarray:
    ys = np.linspace(0, height, 300)
    r = envelope(outlines, ys)
    if any(kind(o) == SQUARE for o in outlines):  # square sections by their corners
        r = np.maximum(r, envelope([o for o in outlines if kind(o) == SQUARE], ys) * math.sqrt(2))
    for o in (o for o in outlines if kind(o) == RECT):  # rectangles by their corners
        r = np.maximum(r, envelope([o], ys) * math.hypot(1, o[0, 3]))
    a = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    return np.stack([np.outer(r, np.sin(a)), np.repeat(ys[:, None], a.size, 1), np.outer(r, np.cos(a))], -1).reshape(-1, 3) / 100


def frame(points: np.ndarray, top: float, bottom: float, fov: float, place) -> tuple[list, list]:
    """Camera distance and target height that make the lamp span screen v top..bottom. place(d, ty) -> position."""
    d, ty = 1.0, float(points[:, 1].mean())
    for _ in range(200):
        v = project_v(points, place(d, ty), np.array([0, ty, 0]), fov)
        span, mid = v.max() - v.min(), (v.max() + v.min()) / 2
        d *= (span / (bottom - top)) ** 0.7
        ty -= (mid - (top + bottom) / 2) * 2 * d * math.tan(math.radians(fov) / 2) * 0.7
    return [round(float(c), 4) for c in place(d, ty)], [0, round(ty, 4), 0]


def cameras(outlines: list[np.ndarray], height: float, eye: float, top: float, bottom: float) -> dict:
    """Front views from the photo camera's height, framed as the photo; the 3/4 view as a seated guest sees it."""
    pts = lamp_points(outlines, height)
    fa = math.radians(AZIMUTH)
    front = lambda d, ty: np.array([d * math.sin(fa), eye / 100, d * math.cos(fa)])  # noqa: E731
    az, el = math.radians(THREE_Q["azimuth"]), math.radians(THREE_Q["elevation"])
    quarter = lambda d, ty: np.array([d * math.cos(el) * math.sin(az), ty + d * math.sin(el), d * math.cos(el) * math.cos(az)])  # noqa: E731
    card = lambda v: 0.02 + 0.96 * v  # noqa: E731
    return {
        "front": frame(pts, top, bottom, FRONT["fov"], front),
        "card": frame(pts, card(top), card(bottom), FRONT["fov"], front),
        "quarter": frame(pts, THREE_Q["top"], THREE_Q["bottom"], THREE_Q["fov"], quarter),
    }


# --- sheet ----------------------------------------------------------------------------------------------------------


def font(size: int, bold: bool = False):
    for name in ("segoeuib.ttf", "arialbd.ttf") if bold else ("segoeui.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def profile_panel(img: np.ndarray, sil: Silhouette, f: PhotoFit, size: tuple[int, int]) -> Image.Image:
    """The photo, faded, with the model's outline as the fitted camera sees it (red) over it."""
    im = Image.fromarray((255 - (255 - img) * 0.45).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    for side in (-1, 1):
        dr.line([(sil.axis + side * h, r) for h, r in zip(f.model, f.rows)], fill=(220, 20, 30), width=3)
    return im.resize(size, Image.LANCZOS)


def delta_panel(f: PhotoFit, photo_h: int, height: float, sc: dict, size: tuple[int, int]) -> Image.Image:
    """Signed outline distance per photo row (+: photo wider than the model), lined up with the photo panel."""
    w, h = size
    im = Image.new("RGB", size, (250, 250, 248))
    dr = ImageDraw.Draw(im)
    to_y = lambda row: row * h / photo_h  # noqa: E731
    lim = max(2.0, min(10.0, math.ceil(sc["p95Mm"] * 1.5)))
    x0, x1 = 100, w - 40
    to_x = lambda mm: (x0 + x1) / 2 + mm / lim * (x1 - x0) / 2  # noqa: E731
    ft = font(22)
    y_top, y_bot = to_y(f.rows[0]), to_y(f.rows[-1])
    for y in range(0, int(height) + 1, 2):
        py = to_y(f.to_row(y))
        dr.line([(x0, py), (x1, py)], fill=(236, 236, 233), width=1)
        dr.text((x0 - 12, py), f"{y} cm", fill=(130, 130, 130), font=ft, anchor="rm")
    for mm in (-lim, -lim / 2, 0, lim / 2, lim):
        dr.line([(to_x(mm), y_top - 10), (to_x(mm), y_bot + 10)], fill=(150, 150, 150) if mm == 0 else (222, 222, 219), width=1)
        dr.text((to_x(mm), y_bot + 16), f"{mm:+.1f}" if mm else "0", fill=(110, 110, 110), font=ft, anchor="mt")
    pts = [(to_x(float(np.clip(v, -lim, lim))), to_y(r)) for v, r in zip(sc["signed"], f.rows)]
    dr.line(pts, fill=(30, 60, 200), width=2)
    dr.text((to_x(0), y_bot + 52), "mm, + fotoğraf geniş (model ince), − model geniş", fill=(90, 90, 90), font=ft, anchor="mt")
    dr.text(
        (to_x(0), y_bot + 84),
        f"fotoğraf kamerası: {f.label} yükseklik, {f.dist:.0f} cm uzaklık",
        fill=(90, 90, 90),
        font=ft,
        anchor="mt",
    )
    return im


def compose(key: str, product: dict, finish: str, photo: Path, frames: dict[str, Path], sil, f: PhotoFit, height, sc, out: Path):
    W, H = 800, 960
    gap, head, label = 24, 150, 40
    sheet = Image.new("RGB", (3 * W + 4 * gap, head + 2 * (H + label) + gap + 30), (255, 255, 255))
    dr = ImageDraw.Draw(sheet)
    dr.text((gap, 26), f"{product['name']}  ·  model {key}  ·  {finish}", fill=(20, 20, 20), font=font(44, True))
    side = "model ince" if sc["maxSide"] == "model narrower" else "model geniş"
    dr.text(
        (gap, 90),
        f"Profil uyumu: ortalama {sc['meanMm']:.2f} mm · %95 {sc['p95Mm']:.2f} mm · en büyük {sc['maxMm']:.2f} mm (y {sc['maxAtCm']:.1f} cm, {side})",
        fill=(60, 60, 60),
        font=font(30),
    )
    img = load_rgb(photo)
    tiles = [
        ("Fotoğraf", Image.open(photo).convert("RGB")),
        ("Gündüz · lamba kapalı", Image.open(frames["day"]).convert("RGB")),
        (f"Gece · {NIGHT_K} K", Image.open(frames["night"]).convert("RGB")),
        ("3/4 · akşam", Image.open(frames["quarter"]).convert("RGB")),
        ("Profil: model (kırmızı) fotoğrafın üstünde", profile_panel(img, sil, f, (W, H))),
        ("Fark", delta_panel(f, img.shape[0], height, sc, (W, H))),
    ]
    for i, (text, tile) in enumerate(tiles):
        x = gap + (i % 3) * (W + gap)
        y = head + (i // 3) * (H + label + gap)
        sheet.paste(tile.resize((W, H), Image.LANCZOS), (x, y + label))
        dr.text((x, y), text, fill=(40, 40, 40), font=font(26, True))
    sheet.save(out, quality=92)


# --- main -----------------------------------------------------------------------------------------------------------


def shot_call(model: str, finish: str, out: str, mode: str, on: bool, cam: tuple, fov: float, size: tuple[int, int], **extra) -> str:
    args = {"model": model, "finish": finish, "mode": mode, "on": on, "k": NIGHT_K, "pos": cam[0], "target": cam[1], "fov": fov,
            "size": list(size), **SHOT, **extra, "out": out}
    return f"await window.shot({json.dumps(args)});"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("key", help="modelKey (src/three/kit/specs/<key>.ts)")
    ap.add_argument("action", choices=["shots", "sheet"])
    ap.add_argument("--slug", required=True, help="product slug (or prefix)")
    ap.add_argument("--finish", help="finish slug (src/three/finishes.ts)")
    ap.add_argument("--photo", help="image id or prefix")
    ap.add_argument("--cam-height", type=float, help="the photo camera's height in cm, when the fit gets it wrong (one camera)")
    ap.add_argument("--shade", help="the Sanity shade option's slug for the renders (krem, kirmizi, keten), for lamps whose shade follows it")
    ap.add_argument("--under", action="store_true", help="the photo shows the hat's or shade's underside: camera below it")
    ap.add_argument("--upload", action="store_true", help="sheet: upload the night card image as the product's nightImage")
    ap.add_argument("--gap", type=int, help="as extract.py --gap, for the photo's silhouette")
    ap.add_argument("--azimuth", type=float, help=f"the photo's angle off the lamp's front, degrees (default {FRONT['azimuth']}); a face-on frame lantern: 0")
    args = ap.parse_args()
    if args.azimuth is not None:
        global AZIMUTH
        AZIMUTH = args.azimuth
    if args.gap:
        import extract
        extract.GAP = args.gap

    spec = load_spec(args.key)
    product = find_product(args.slug)
    images = product["images"]
    known = finishes()
    if args.photo:
        image = next(i for i in images if i["id"].startswith(args.photo))
    else:
        image = next((i for i in images if args.finish and args.finish in i["fileName"]), images[0])
    finish = args.finish or next((f for f in known if f in image["fileName"]), "ceviz" if spec.get("body", {}).get("grain") else "gold")
    if finish not in known:
        raise SystemExit(f"unknown finish '{finish}': {known}")
    # a finish that is another casting is fitted with its own spec (KitSpec variants)
    spec = spec.get("variants", {}).get(finish, spec)
    photo = image_path(image)
    # an assembly (arms, off-axis heads, wall and floor lamps) is fitted by its 3D outline (assembly.py)
    import assembly
    if assembly.is_assembly(spec):
        assembly.run(args, spec, product, image, finish, photo)
        return

    outlines = parts(spec)
    height = float(max(o[:, 1].max() for o in outlines))
    img = load_rgb(photo)
    sil = silhouette(img)
    under = (spec["hat"]["led"]["y"] if spec.get("hat") else spec["shade"]["y"]) if args.under and "lantern" not in spec else None
    f = fit_camera(outlines, height, sil, args.cam_height, under)
    names = {k: f"_test/review-{args.key}-{k}.webp" for k in ("day", "night", "quarter")}
    card_name = f"_test/night-{args.key}.webp"

    if args.action == "shots":
        # the photo camera's height, kept to the lamp's lower and upper thirds' range so the view stays a front view
        # the photo camera's height where the head (hat, shade) is, kept to a front view
        eye = min(max(f.eye_at(0.8 * height), 0.3 * height), 1.1 * height)
        cams = cameras(outlines, height, eye, sil.top / img.shape[0], sil.bottom / img.shape[0])
        print(f"// {product['slug']}  photo {image['fileName']}  finish {finish}  height {height:.2f} cm  eye {eye:.1f} cm")
        print("// freshly loaded /dev-render tab, then in its console:")
        sh = {"shade": args.shade} if args.shade else {}
        print(shot_call(args.key, finish, names["day"], "gunduz", False, cams["front"], FRONT["fov"], PANEL, **sh))
        print(shot_call(args.key, finish, names["night"], "gece", True, cams["front"], FRONT["fov"], PANEL, **sh))
        print(shot_call(args.key, finish, names["quarter"], "aksam", True, cams["quarter"], THREE_Q["fov"], PANEL, **sh))
        print(shot_call(args.key, finish, card_name, "gece", True, cams["card"], FRONT["fov"], CARD, quality=0.9, **sh))
        if math.hypot(*cams["front"][0]) > 2.2:
            print("// note: the camera is over 2 m away; check it isn't behind something in the room, else raise FRONT['fov']")
        return

    missing = [n for n in [*names.values(), card_name] if not (RENDERS / n).exists()]
    if missing:
        raise SystemExit(f"missing renders (run `shots` first): {missing}")
    sc = score(f)
    print(f"{product['slug']}  photo {image['fileName']}  finish {finish}  height {height:.2f} cm")
    b, t = f.eye
    print(f"photo camera: {b:.1f} cm high seen from the bottom, {t:.1f} cm from the top, {f.dist:.0f} cm away")
    print(
        f"profile fit: mean {sc['meanMm']:.2f} mm, 95% {sc['p95Mm']:.2f} mm, max {sc['maxMm']:.2f} mm"
        f" at y {sc['maxAtCm']:.2f} cm ({sc['maxSide']})"
    )
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = OUT / f"{args.key}-sheet.webp"
    compose(args.key, product, finish, photo, {k: RENDERS / n for k, n in names.items()}, sil, f, height, sc, sheet)
    print(f"wrote {sheet}")
    if args.upload:
        card = RENDERS / card_name
        sys.stdout.flush()
        subprocess.run(["node", "--no-warnings", "--env-file=.env.local", "tools/upload-night.mjs", args.slug, str(card)], cwd=ROOT, check=True)


if __name__ == "__main__":
    main()
