"""Review of an assembled kit lamp (KitSpec parts / head / heads / mount: arms, off-axis heads, wall and floor lamps).

review.py hands these lamps over here: they are not turned about one axis, so the fit is no longer a half-width per row.
The spec's parts are sampled as 3D points in the lamp's frame (cm), seen through a level pinhole camera `--azimuth`
degrees off the lamp's front, fitted in height and distance to the photo, the lamp's left and right edges per row
compared with the photo's (its horizontal place fitted too): each row's outermost lamp pixels, across any gap between
arm, stem and shade (no `--gap` needed). A photo of the lamp in a room has no plain background: no fit then.
The renders are in the lamp's own frame (the render tool moves them with a wall or floor lamp), a tall lamp's lens
widened so the camera stays inside the room.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw

import review as R
from extract import OUT, background, distance, foreground, load_rgb

# the camera stays this close (m) to a wall or floor lamp: the room's walls are 2-3 m from it
MAX_DIST = 2.4


def is_assembly(spec: dict) -> bool:
    # a console lamp is a table lamp on another table: fitted as one
    return any(spec.get(k) for k in ("parts", "head", "heads")) or spec.get("mount", "table") not in ("table", "console")


# --- the spec's parts as points ----------------------------------------------------------------------------------


def pose_matrix(p: dict) -> np.ndarray:
    """A Pose (specs/index.ts): rotated z first, then x, then y (three.js Euler "YXZ"), then moved to `at`."""
    rx, ry, rz = np.radians(p.get("rot") or [0, 0, 0])
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    M = np.eye(4)
    M[:3, :3] = Ry @ Rx @ Rz
    M[:3, 3] = p.get("at") or [0, 0, 0]
    return M


def apply(M: np.ndarray, pts: np.ndarray) -> np.ndarray:
    return pts @ M[:3, :3].T + M[:3, 3]


def densify(line: np.ndarray, step: float = 0.15) -> np.ndarray:
    out = [line[:1]]
    for a, b in zip(line[:-1], line[1:]):
        n = max(1, int(math.ceil(np.linalg.norm(b - a) / step)))
        out.append(a + (b - a) * (np.arange(1, n + 1) / n)[:, None])
    return np.concatenate(out)


def revolve(outline: np.ndarray, k: int = 96) -> np.ndarray:
    o = densify(outline[:, :2])
    a = np.linspace(0, 2 * np.pi, k, endpoint=False)
    r, y = o[:, :1], o[:, 1:2]
    return np.stack([r * np.sin(a), np.repeat(y, k, 1), r * np.cos(a)], -1).reshape(-1, 3)


def tube_points(t: dict) -> np.ndarray:
    """A swept bar (Part "tube"): each leg's prism, carried past its corners and cut on the mitre planes there."""
    P = np.array(t["path"], float)
    d = [(b - a) / np.linalg.norm(b - a) for a, b in zip(P[:-1], P[1:])]
    if t.get("size"):
        w, h = t["size"][0] / 2, t["size"][1] / 2
        s = np.linspace(-1, 1, 24)
        sec = np.concatenate([np.stack([s * w, np.full_like(s, h)], 1), np.stack([s * w, np.full_like(s, -h)], 1),
                              np.stack([np.full_like(s, w), s * h], 1), np.stack([np.full_like(s, -w), s * h], 1)])
        ext = math.hypot(w, h)
    else:
        r = t.get("r", 0.5)
        a = np.linspace(0, 2 * np.pi, 32, endpoint=False)
        sec = np.stack([np.cos(a) * r, np.sin(a) * r], 1)
        ext = r
    n = np.array([0.0, 1.0, 0.0]) if abs(d[0][2]) > 0.99 else np.array([0.0, 0.0, 1.0])
    n = n - d[0] * (n @ d[0])
    n /= np.linalg.norm(n)
    out = []
    for i, di in enumerate(d):
        if i:
            # the frame carried from the last leg without twist
            ax = np.cross(d[i - 1], di)
            if np.linalg.norm(ax) > 1e-9:
                ax /= np.linalg.norm(ax)
                th = math.acos(np.clip(d[i - 1] @ di, -1, 1))
                n = n * math.cos(th) + np.cross(ax, n) * math.sin(th) + ax * (ax @ n) * (1 - math.cos(th))
        side = np.cross(di, n)
        L = np.linalg.norm(P[i + 1] - P[i])
        t0 = -ext if i else 0
        t1 = L + (ext if i < len(d) - 1 else 0)
        ts = np.linspace(t0, t1, max(2, int((t1 - t0) / 0.15)))
        pts = (P[i] + ts[:, None, None] * di + sec[None, :, :1] * side + sec[None, :, 1:] * n).reshape(-1, 3)
        if i:
            m = d[i - 1] + di
            pts = pts[(pts - P[i]) @ m >= 0]
        if i < len(d) - 1:
            m = di + d[i + 1]
            pts = pts[(pts - P[i + 1]) @ m <= 0]
        out.append(pts)
    return np.concatenate(out)


def catmull_rom3(P: np.ndarray, closed: bool, n: int = 64) -> np.ndarray:
    """three.js CatmullRomCurve3 "centripetal" through the points."""
    k = len(P)
    pts = []
    segs = k if closed else k - 1
    for i in range(segs):
        if closed:
            p0, p1, p2, p3 = P[(i - 1) % k], P[i], P[(i + 1) % k], P[(i + 2) % k]
        else:
            p1, p2 = P[i], P[i + 1]
            p0 = P[i - 1] if i > 0 else 2 * p1 - p2
            p3 = P[i + 2] if i + 2 < k else 2 * p2 - p1
        dt0 = max(np.sum((p1 - p0) ** 2) ** 0.25, 1e-4)
        dt1 = max(np.sum((p2 - p1) ** 2) ** 0.25, dt0 * 1e-4 if dt0 else 1e-4)
        dt2 = max(np.sum((p3 - p2) ** 2) ** 0.25, 1e-4)
        if dt1 < 1e-4:
            dt1 = 1.0
        t1 = ((p1 - p0) / dt0 - (p2 - p0) / (dt0 + dt1) + (p2 - p1) / dt1) * dt1
        t2 = ((p2 - p1) / dt1 - (p3 - p1) / (dt1 + dt2) + (p3 - p2) / dt2) * dt1
        u = np.linspace(0, 1, n, endpoint=False)[:, None]
        h00, h10, h01, h11 = 2 * u**3 - 3 * u**2 + 1, u**3 - 2 * u**2 + u, -2 * u**3 + 3 * u**2, u**3 - u**2
        pts.append(h00 * p1 + h10 * t1 + h01 * p2 + h11 * t2)
    if not closed:
        pts.append(P[-1:])
    return np.concatenate(pts)


def rod_points(t: dict) -> np.ndarray:
    c = densify(catmull_rom3(np.array(t["points"], float), bool(t.get("closed"))), 0.1)
    r = t["r"]
    # a sphere of points round each centre point: the rod's outline from any side
    a = np.linspace(0, 2 * np.pi, 12, endpoint=False)
    b = np.linspace(-np.pi / 2, np.pi / 2, 7)
    s = np.stack([np.outer(np.cos(b), np.cos(a)), np.outer(np.sin(b), np.ones_like(a)), np.outer(np.cos(b), np.sin(a))], -1).reshape(-1, 3) * r
    return (c[:, None, :] + s[None]).reshape(-1, 3)


def plate_points(t: dict) -> np.ndarray:
    if t.get("d"):
        bw, bh = t["box"]
        k = t["w"] / bw
        loops = [np.array(re.findall(r"(-?[\d.]+)[\s,]+(-?[\d.]+)", l), float) for l in re.split(r"[Mm]", t["d"]) if l.strip()]
        outline = [np.stack([(q[:, 0] - bw / 2) * k, (bh / 2 - q[:, 1]) * k], 1) for q in loops]
    else:
        w, h = t["w"] / 2, t["h"] / 2
        rc = min(t.get("round", 0), w, h)
        a = np.linspace(0, np.pi / 2, 12)
        corners = [(w - rc, h - rc, 0), (-w + rc, h - rc, 1), (-w + rc, -h + rc, 2), (w - rc, -h + rc, 3)]
        outline = [np.concatenate([np.stack([cx + rc * np.cos(a + q * np.pi / 2), cy + rc * np.sin(a + q * np.pi / 2)], 1) for cx, cy, q in corners])]
    pts = []
    for o in outline:
        o = densify(np.vstack([o, o[:1]]), 0.15)
        for z in np.linspace(-t["t"] / 2, t["t"] / 2, 5):
            pts.append(np.column_stack([o, np.full(len(o), z)]))
    return np.concatenate(pts)


DUMMY_BODY = {"profile": [[0, 0], [0, 0]], "foot": {"r": 0, "h": 0}}


def head_outlines(h: dict) -> list[np.ndarray]:
    """A head's turned parts (shade, hat, opal, glass, top button), as review.parts makes them, without the body."""
    return [o for o in R.parts({**h, "body": DUMMY_BODY})[2:] if len(o)]


def points(spec: dict) -> np.ndarray:
    """Every part of the lamp as points in its frame, cm."""
    out = []
    if b := spec.get("body"):
        out.append(revolve(R.faceted(R.turned(b["profile"]), b.get("facets"))))
        if b["foot"]["h"] > 0:
            out.append(revolve(R.foot(b["foot"])))
    head = pose_matrix(spec.get("head") or {})
    out += [apply(head, revolve(o)) for o in head_outlines(spec)]
    for h in spec.get("heads") or []:
        out += [apply(pose_matrix(h), revolve(o)) for o in head_outlines(h)]
    for p in spec.get("parts") or []:
        k = p["kind"]
        if k == "turned":
            pts = revolve(R.faceted(R.turned(p["profile"]), p.get("facets")))
        elif k == "tube":
            pts = tube_points(p)
        elif k == "rod":
            pts = rod_points(p)
        else:
            pts = plate_points(p)
        out.append(apply(pose_matrix(p), pts))
    P = np.concatenate(out)
    # a wall plane through the lamp (KitSpec wall): what is behind it is in the wall
    if spec.get("mount") == "wall" and spec.get("wall"):
        P = P[P[:, 2] >= spec["wall"]["z"] - 1e-6]
    return P


# --- the photo's camera and the fit -------------------------------------------------------------------------------


@dataclass
class Fit:
    eye: float  # camera height, cm in the lamp's frame
    dist: float  # from the lamp's middle, cm
    rows: np.ndarray
    left: np.ndarray  # photo edge columns per row
    right: np.ndarray
    lo: np.ndarray  # the model's, as the fitted camera sees it
    hi: np.ndarray
    cm_px: float
    y_at: object  # photo row -> height (cm) at the lamp's middle
    axis: float
    label: str = ""


def project(P: np.ndarray, az: float, eye: float, dist: float, centre: np.ndarray):
    a = math.radians(az)
    q = P - centre
    x = q[:, 0] * math.cos(a) - q[:, 2] * math.sin(a)
    depth = dist - (q[:, 0] * math.sin(a) + q[:, 2] * math.cos(a))
    return x / depth, -(P[:, 1] - eye) / depth


def edges(P, az, eye, dist, centre, sil):
    """Per photo row the model's leftmost and rightmost screen x (px, before the horizontal shift), and the scale."""
    u, v = project(P, az, eye, dist, centre)
    s = (sil.bottom - sil.top) / (v.max() - v.min())
    off = sil.top - s * v.min()
    row = np.clip(np.rint(off + s * v).astype(int) - sil.top, 0, sil.bottom - sil.top)
    n = sil.bottom - sil.top + 1
    lo = np.full(n, np.inf)
    hi = np.full(n, -np.inf)
    np.minimum.at(lo, row, u * s)
    np.maximum.at(hi, row, u * s)
    return lo, hi, s, off


@dataclass
class Outline:
    top: int  # first and last lamp row
    bottom: int
    left: np.ndarray  # per photo row its outermost lamp columns (NaN where empty)
    right: np.ndarray


def outline(img: np.ndarray) -> Outline | None:
    """The lamp's outline on a plain background, or None for a photo in a room."""
    colour, noise = background(img)
    mask = foreground(distance(img, colour), noise)
    if mask.mean() < 0.005:
        return None
    # a lone pixel is compression noise
    mask &= np.roll(mask, 1, 1) | np.roll(mask, -1, 1)
    h = mask.shape[0]
    left = np.full(h, np.nan)
    right = np.full(h, np.nan)
    for y in np.flatnonzero(mask.sum(1) >= 2):
        xs = np.flatnonzero(mask[y])
        left[y], right[y] = xs[0], xs[-1] + 1
    # the lamp is the longest run of rows, allowing short breaks
    rows = np.flatnonzero(np.isfinite(left))
    breaks = np.flatnonzero(np.diff(rows) > 4)
    starts, ends = np.r_[0, breaks + 1], np.r_[breaks, rows.size - 1]
    i = int(np.argmax(rows[ends] - rows[starts]))
    return Outline(int(rows[starts[i]]), int(rows[ends[i]]), left, right)


def photo_edges(sil: Outline):
    rows = np.arange(sil.top, sil.bottom + 1)
    left = sil.left[sil.top : sil.bottom + 1]
    right = sil.right[sil.top : sil.bottom + 1]
    return rows, R._smooth(np.nan_to_num(left, nan=np.nanmedian(left)), 5), R._smooth(np.nan_to_num(right, nan=np.nanmedian(right)), 5), np.isfinite(left)


def loss_of(P, az, eye, dist, centre, sil, L, Rt, ok):
    lo, hi, _, _ = edges(P, az, eye, dist, centre, sil)
    good = ok & np.isfinite(lo)
    if good.sum() < 10:
        return 1e9, 0.0
    x0 = float(np.median(((L - lo) + (Rt - hi))[good] / 2))
    e = np.minimum(np.abs(L - x0 - lo), 8) + np.minimum(np.abs(Rt - x0 - hi), 8)
    return float(e[good].mean() / 2), x0


def fit(P: np.ndarray, az: float, sil, cam_height: float | None) -> Fit:
    H = float(P[:, 1].max())
    centre = np.array([(P[:, 0].min() + P[:, 0].max()) / 2, 0, (P[:, 2].min() + P[:, 2].max()) / 2])
    rows, L, Rt, ok = photo_edges(sil)
    Ps = P[:: max(1, len(P) // 60000)]
    eyes = [cam_height] if cam_height is not None else list(np.linspace(-0.2, 1.6, 19) * H)
    dists = [k * H for k in (1.5, 2, 3, 4, 5, 6, 8, 11, 16, 25)]
    _, e0, d0 = min((loss_of(Ps, az, e, d, centre, sil, L, Rt, ok)[0], e, d) for e in eyes for d in dists)
    for step in (0.05, 0.02, 0.01):
        _, e0, d0 = min(
            (loss_of(Ps, az, e, d, centre, sil, L, Rt, ok)[0], e, d)
            for e in ([e0] if cam_height is not None else e0 + step * H * np.array([-1, 0, 1]))
            for d in d0 * np.array([0.9, 1, 1.11])
            if d > 0.6 * H
        )
    _, x0 = loss_of(P, az, e0, d0, centre, sil, L, Rt, ok)
    lo, hi, s, off = edges(P, az, e0, d0, centre, sil)
    lo, hi = lo + x0, hi + x0
    return Fit(e0, d0, rows, np.where(ok, L, np.nan), np.where(ok, Rt, np.nan), lo, hi, d0 / s, lambda row: e0 - (row - off) / s * d0, x0,
               f"{e0:.1f} cm yükseklik, {d0:.0f} cm uzaklık, azimut {az:g}°")


def score(f: Fit) -> dict:
    both = []
    signed = {}
    rows, wider = [], []
    for side, photo, model in (("left", f.left, f.lo), ("right", f.right, f.hi)):
        good = np.isfinite(photo) & np.isfinite(model)
        p = np.column_stack([photo[good], f.rows[good]])
        m = np.column_stack([model[good], f.rows[good]])
        d_p = R.seg_distance(p, m) * f.cm_px * 10
        d_m = R.seg_distance(m, p) * f.cm_px * 10
        both.append(np.r_[d_p, d_m])
        # + where the photo reaches further out than the model
        out_ = (photo - model)[good] * (1 if side == "right" else -1)
        sg = np.full(f.rows.size, np.nan)
        sg[good] = d_p * np.sign(out_)
        signed[side] = sg
        rows.append(np.r_[f.rows[good], f.rows[good]])
        wider.append(np.r_[out_, out_] > 0)
    allv, rows, wider = np.concatenate(both), np.concatenate(rows), np.concatenate(wider)
    k = int(np.argmax(allv))
    return {
        "meanMm": float(allv.mean()),
        "p95Mm": float(np.percentile(allv, 95)),
        "maxMm": float(allv[k]),
        "maxAtCm": float(f.y_at(rows[k])),
        "maxSide": "model narrower" if wider[k] else "model wider",
        "edge": "left" if k < both[0].size else "right",
        "signed": signed,
    }


# --- sheet panels -------------------------------------------------------------------------------------------------


def profile_panel(img, sil, f: Fit, size):
    im = Image.fromarray((255 - (255 - img) * 0.45).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    for xs in (f.lo, f.hi):
        pts = [(x, r) for x, r in zip(xs, f.rows) if np.isfinite(x)]
        for a, b in zip(pts[:-1], pts[1:]):
            if b[1] - a[1] <= 2:
                dr.line([a, b], fill=(220, 20, 30), width=3)
    return im.resize(size, Image.LANCZOS)


def delta_panel(f: Fit, photo_h, height, sc, size):
    w, h = size
    im = Image.new("RGB", size, (250, 250, 248))
    dr = ImageDraw.Draw(im)
    to_y = lambda row: row * h / photo_h  # noqa: E731
    lim = max(2.0, min(20.0, math.ceil(sc["p95Mm"] * 1.5)))
    x0, x1 = 100, w - 40
    to_x = lambda mm: (x0 + x1) / 2 + mm / lim * (x1 - x0) / 2  # noqa: E731
    ft = R.font(22)
    y_top, y_bot = to_y(f.rows[0]), to_y(f.rows[-1])
    for mm in (-lim, -lim / 2, 0, lim / 2, lim):
        dr.line([(to_x(mm), y_top - 10), (to_x(mm), y_bot + 10)], fill=(150, 150, 150) if mm == 0 else (222, 222, 219), width=1)
        dr.text((to_x(mm), y_bot + 16), f"{mm:+.1f}" if mm else "0", fill=(110, 110, 110), font=ft, anchor="mt")
    for side, col in (("left", (200, 60, 30)), ("right", (30, 60, 200))):
        sg = sc["signed"][side]
        pts = [(to_x(float(np.clip(v, -lim, lim))), to_y(r)) for v, r in zip(sg, f.rows) if np.isfinite(v)]
        for a, b in zip(pts[:-1], pts[1:]):
            if b[1] - a[1] <= 3 * h / photo_h:
                dr.line([a, b], fill=col, width=2)
    dr.text((to_x(0), y_bot + 52), "mm, + fotoğraf geniş · sol kenar turuncu, sağ kenar mavi", fill=(90, 90, 90), font=ft, anchor="mt")
    dr.text((to_x(0), y_bot + 84), f"fotoğraf kamerası: {f.label}", fill=(90, 90, 90), font=ft, anchor="mt")
    return im


# --- render cameras -----------------------------------------------------------------------------------------------


def frame(pts, centre, top, bottom, fov, place):
    """Distance and target height that make the lamp span screen v top..bottom; place(d, ty) -> offset from the centre."""
    d, ty = 1.0, float(pts[:, 1].mean())
    for _ in range(200):
        tgt = np.array([centre[0], ty, centre[2]])
        v = R.project_v(pts, np.array([centre[0], 0, centre[2]]) + place(d, ty), tgt, fov)
        span, mid = v.max() - v.min(), (v.max() + v.min()) / 2
        d *= (span / (bottom - top)) ** 0.7
        ty -= (mid - (top + bottom) / 2) * 2 * d * math.tan(math.radians(fov) / 2) * 0.7
    pos = np.array([centre[0], 0, centre[2]]) + place(d, ty)
    return [round(float(c), 4) for c in pos], [round(float(centre[0]), 4), round(ty, 4), round(float(centre[2]), 4)], d


def cameras(P_cm, az, eye_cm, top, bottom):
    pts = P_cm[:: max(1, len(P_cm) // 20000)] / 100
    centre = np.array([(pts[:, 0].min() + pts[:, 0].max()) / 2, 0, (pts[:, 2].min() + pts[:, 2].max()) / 2])
    fa = math.radians(az)
    out = {}
    card = lambda v: 0.02 + 0.96 * v  # noqa: E731
    qa, qe = math.radians(R.THREE_Q["azimuth"]), math.radians(R.THREE_Q["elevation"])
    for name, (t, b), base_fov, place in (
        ("front", (top, bottom), R.FRONT["fov"], lambda d, ty: np.array([d * math.sin(fa), eye_cm / 100, d * math.cos(fa)])),
        ("card", (card(top), card(bottom)), R.FRONT["fov"], lambda d, ty: np.array([d * math.sin(fa), eye_cm / 100, d * math.cos(fa)])),
        ("quarter", (R.THREE_Q["top"], R.THREE_Q["bottom"]), R.THREE_Q["fov"], lambda d, ty: np.array([d * math.cos(qe) * math.sin(qa), ty + d * math.sin(qe), d * math.cos(qe) * math.cos(qa)])),
    ):
        fov = base_fov
        while True:
            pos, tgt, d = frame(pts, centre, t, b, fov, place)
            if d <= MAX_DIST or fov >= 60:
                break
            fov += 2
        out[name] = ((pos, tgt), fov)
    return out


def no_fit_sheet(key, product, finish, photo, frames, out):
    """review.compose's sheet for a photo in a room: the photo beside the renders, no profile panels."""
    blank = lambda img, sil, f, size: Image.new("RGB", size, (250, 250, 248))  # noqa: E731
    R.profile_panel, R.delta_panel = (lambda img, sil, f, size: Image.open(photo).convert("RGB").resize(size)), (lambda f, h, height, sc, size: blank(0, 0, 0, size))
    R.compose(key, product, finish, photo, frames, None, None, 0, {"meanMm": 0, "p95Mm": 0, "maxMm": 0, "maxAtCm": 0, "maxSide": ""}, out)
    im = Image.open(out)
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 85, im.width, 135], fill=(255, 255, 255))
    dr.text((24, 90), "Profil uyumu yok: fotoğraf sahnede (düz fon yok), göz ile karşılaştırılır", fill=(60, 60, 60), font=R.font(30))
    # the profile tile's label (review.compose's layout): the photo again, without the model's outline
    dr.rectangle([848, 1174, 1648, 1212], fill=(255, 255, 255))
    dr.text((848, 1174), "Fotoğraf", fill=(40, 40, 40), font=R.font(26, True))
    im.save(out, quality=92)


# --- main -----------------------------------------------------------------------------------------------------------


def run(args, spec: dict, product: dict, image: dict, finish: str, photo) -> None:
    az = args.azimuth if args.azimuth is not None else 0.0
    P = points(spec)
    img = load_rgb(photo)
    height = float(P[:, 1].max())
    # a photo of the lamp in a room has no outline: shots and sheet without the fit
    sil = outline(img)
    f = fit(P, az, sil, args.cam_height) if sil else None
    names = {k: f"_test/review-{args.key}-{k}.webp" for k in ("day", "night", "quarter")}
    card_name = f"_test/night-{args.key}.webp"
    if args.action == "shots":
        lo_y = float(P[:, 1].min())
        eye = min(max(f.eye, lo_y + 0.3 * (height - lo_y)), lo_y + 1.1 * (height - lo_y)) if f else lo_y + 0.55 * (height - lo_y)
        top, bottom = (sil.top / img.shape[0], sil.bottom / img.shape[0]) if sil else (0.15, 0.85)
        cams = cameras(P, az, eye, top, bottom)
        if not sil:
            print("// the photo has no plain background: no silhouette fit, the shots frame the lamp in the middle")
        print(f"// {product['slug']}  photo {image['fileName']}  finish {finish}  height {height:.2f} cm  eye {eye:.1f} cm  (assembly, azimuth {az:g})")
        print("// freshly loaded /dev-render tab, then in its console:")
        sh = {"shade": args.shade} if args.shade else {}
        (front, ffov), (card, cfov), (quarter, qfov) = cams["front"], cams["card"], cams["quarter"]
        print(R.shot_call(args.key, finish, names["day"], "gunduz", False, front, ffov, R.PANEL, **sh))
        print(R.shot_call(args.key, finish, names["night"], "gece", True, front, ffov, R.PANEL, **sh))
        print(R.shot_call(args.key, finish, names["quarter"], "aksam", True, quarter, qfov, R.PANEL, **sh))
        print(R.shot_call(args.key, finish, card_name, "gece", True, card, cfov, R.CARD, quality=0.9, **sh))
        return
    missing = [n for n in [*names.values(), card_name] if not (R.RENDERS / n).exists()]
    if missing:
        raise SystemExit(f"missing renders (run `shots` first): {missing}")
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = OUT / f"{args.key}-sheet.webp"
    if not f:
        no_fit_sheet(args.key, product, finish, photo, {k: R.RENDERS / n for k, n in names.items()}, sheet)
        print(f"no plain-background photo: sheet without the profile fit, compare by eye")
        print(f"wrote {sheet}")
        return
    sc = score(f)
    print(f"{product['slug']}  photo {image['fileName']}  finish {finish}  height {height:.2f} cm  (assembly, azimuth {az:g})")
    print(f"photo camera: {f.eye:.1f} cm high, {f.dist:.0f} cm from the lamp's middle")
    print(f"profile fit: mean {sc['meanMm']:.2f} mm, 95% {sc['p95Mm']:.2f} mm, max {sc['maxMm']:.2f} mm at y {sc['maxAtCm']:.2f} cm ({sc['edge']} edge, {sc['maxSide']})")
    R.profile_panel, R.delta_panel = profile_panel, delta_panel
    R.compose(args.key, product, finish, photo, {k: R.RENDERS / n for k, n in names.items()}, sil, f, height, sc, sheet)
    print(f"wrote {sheet}")
