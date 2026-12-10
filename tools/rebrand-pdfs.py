"""Replaces the source brand in supplier PDFs with the LUMENX logo.

  python -I tools/rebrand-pdfs.py pricelist <in.pdf> <out.pdf>
  python -I tools/rebrand-pdfs.py datasheets <in-dir> <out-dir> [--dry]

Both document families come from CorelDRAW and draw the source logo as the same 18 orange filled paths (top of
every price list page, bottom-left of datasheet page 1). Those path operators are cut out of the raw content
stream: MuPDF's redaction/clean_contents rewrites these Corel streams and shifts unrelated text, so nothing else in
the stream is touched. The price list's footer URL is a text block, replaced the same way. Two datasheets (Suma,
Dubhe) are a single JPEG page with the logo baked in: its pixels are painted white and the JPEG is replaced.
The LUMENX logo is then inserted as vectors, aligned to the old logo's outer edge and vertically centred on it.
--dry reports what would change without writing files. Exits non-zero if a file is left with brand traces.
"""
import io
import os
import re
import sys

import numpy as np
import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_SVG = os.path.join(ROOT, "public", "brand", "lumenx.svg")  # dark wordmark, for the white page backgrounds
LOGO_SCALE = 1.6  # LUMENX is ~3:1 against the old ~7:1 wordmark; same height would read too small
LOGO_PATHS = 18
# Orange CMYK fill, then path construction ops, then fill.
PATH_BLOCK = re.compile(rb"(0\.0000 0\.7[45]\d\d 1\.0000 0\.00\d\d k\r?\n)((?:[-\d. ]+ [mlc]\r?\n|h\r?\n)+f\r?\n)")
TEXT_BLOCK = re.compile(rb"BT\r?\n(?:(?!ET\r?\n).)*?ET\r?\n", re.S)
BRAND_TEXT = re.compile(r"light ?des.?gn|l.ghtdes.?gn|arstar", re.I)  # the PDFs map "i" to a stray glyph
BRAND_HEX = [s.encode("utf-16-be").hex().encode() for s in ("lightdesign", "arstar")]


def logo_doc():
    return pymupdf.open("pdf", pymupdf.open(LOGO_SVG).convert_to_pdf())


def place_logo(page, old, logo, align):
    """`old` is in page (top-left origin) coordinates."""
    h = old.height * LOGO_SCALE
    w = h * logo[0].rect.width / logo[0].rect.height
    y0 = (old.y0 + old.y1 - h) / 2
    x0 = old.x0 if align == "left" else old.x1 - w
    page.show_pdf_page(pymupdf.Rect(x0, y0, x0 + w, y0 + h), logo, 0)


def cut_logo_paths(doc, page, zone):
    """Removes the orange paths that lie inside `zone` (PDF user space, bottom-left origin) from the page's
    content stream. Returns their bounding box in page coordinates, or None unless exactly LOGO_PATHS matched."""
    (xref,) = page.get_contents()
    stream = doc.xref_stream(xref)
    hits, box = [], None
    for m in PATH_BLOCK.finditer(stream):
        nums = [float(x) for x in re.findall(rb"-?[\d.]+", m.group(2))]
        pts = list(zip(nums[0::2], nums[1::2]))
        r = pymupdf.Rect(min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
        if r in zone:
            hits.append(m.span(2))
            box = r if box is None else box | r
    if len(hits) != LOGO_PATHS:
        return None
    for a, b in reversed(hits):
        stream = stream[:a] + stream[b:]
    doc.update_stream(xref, stream)
    return box * page.transformation_matrix


def cut_text_blocks(doc, page, needle):
    """Empties BT..ET blocks containing `needle` (keeping their font selection, which later blocks may inherit)."""
    (xref,) = page.get_contents()
    stream = doc.xref_stream(xref)

    def keep_font(m):
        tf = re.search(rb"/\S+ [\d.]+ Tf\r?\n", m.group(0))
        return b"BT\r\n" + (tf.group(0) if tf else b"") + b"ET\r\n"

    n = sum(needle in m.group(0) for m in TEXT_BLOCK.finditer(stream))
    doc.update_stream(xref, TEXT_BLOCK.sub(lambda m: keep_font(m) if needle in m.group(0) else m.group(0), stream))
    return n


def cut_raster_logo(doc, page):
    """Single-image pages: paints the orange logo cluster in the image white. Returns the old logo's page rect."""
    info = page.get_image_info(xrefs=True)[0]
    pix = pymupdf.Pixmap(doc, info["xref"])
    a = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, pix.n)[:, :, :3].copy()
    orange = (a[:, :, 0] > 200) & (a[:, :, 1] > 60) & (a[:, :, 1] < 150) & (a[:, :, 2] < 90)
    # Only the white band between the hero and the spec sheet: photos and swatches have orange too.
    top, bottom = int(pix.height * 0.45), int(pix.height * 0.52)
    ys, xs = np.nonzero(orange[top:bottom, : pix.width // 2])
    if len(xs) < 1000:
        return None
    ys = ys + top
    pad = 30
    x0, x1, y0, y1 = xs.min() - pad, xs.max() + pad, ys.min() - pad, ys.max() + pad
    box = a[y0:y1, x0:x1]
    stray = (box.min(axis=2) < 235) & ~orange[y0:y1, x0:x1]
    if stray.sum() > 0.05 * stray.size:  # antialiased edges only; anything more means it is not on plain white
        raise RuntimeError("raster logo is not on a white background")
    a[y0:y1, x0:x1] = 255
    buf = io.BytesIO()
    Image.fromarray(a).save(buf, "JPEG", quality=95)
    page.replace_image(info["xref"], stream=buf.getvalue())
    sx, sy = (info["bbox"][2] - info["bbox"][0]) / pix.width, (info["bbox"][3] - info["bbox"][1]) / pix.height
    return pymupdf.Rect(xs.min() * sx, ys.min() * sy, xs.max() * sx, ys.max() * sy)


def brand_traces(doc):
    found = [f"metadata {k}" for k, v in doc.metadata.items() if v and BRAND_TEXT.search(v)]
    for page in doc:
        if BRAND_TEXT.search(page.get_text()):
            found.append(f"text p{page.number + 1}")
        raw = b"".join(doc.xref_stream(x) for x in page.get_contents()).lower()
        if any(h in raw for h in BRAND_HEX) or b"arstar" in raw or b"lightdesign" in raw:
            found.append(f"stream p{page.number + 1}")
        if len(PATH_BLOCK.findall(raw)) >= LOGO_PATHS:
            found.append(f"orange paths p{page.number + 1}")
    return found


def save(doc, out):
    doc.set_metadata({"title": "", "author": "LUMENX", "subject": "", "keywords": "", "creator": "LUMENX", "producer": ""})
    doc.del_xml_metadata()
    doc.save(out, garbage=4, deflate=True)


def pricelist(src, out):
    doc = pymupdf.open(src)
    logo = logo_doc()
    for page in doc:
        # The orange page-number badge sits above the logo zone (y > 800 in PDF space).
        old = cut_logo_paths(doc, page, pymupdf.Rect(0, 760, page.rect.width, 800))
        if not old:
            raise RuntimeError(f"logo not found on page {page.number + 1}")
        if cut_text_blocks(doc, page, BRAND_HEX[0]) != 1:
            raise RuntimeError(f"footer URL not found on page {page.number + 1}")
        place_logo(page, old, logo, "left" if old.x0 < page.rect.width / 2 else "right")
    save(doc, out)
    left = brand_traces(pymupdf.open(out))
    print(f"{os.path.basename(out)}: {doc.page_count} pages, traces: {left or 'none'}")
    return not left


def datasheets(src_dir, out_dir, dry):
    logo = logo_doc()
    failed = []
    for f in sorted(os.listdir(src_dir)):
        if not f.lower().endswith(".pdf"):
            continue
        doc = pymupdf.open(os.path.join(src_dir, f))
        page = doc[0]
        if doc.page_count == 1 and len(page.get_images()) == 1 and not page.get_drawings():
            kind, old = "raster", cut_raster_logo(doc, page)
        else:
            kind, old = "vector", cut_logo_paths(doc, page, pymupdf.Rect(0, 0, page.rect.width * 0.4, page.rect.height * 0.15))
        if not old:
            failed.append(f)
            print(f"FAIL {f}: logo not found")
            continue
        place_logo(page, old, logo, "left")
        if dry:
            print(f"ok   {f} ({kind})")
            continue
        out = os.path.join(out_dir, f)
        save(doc, out)
        left = brand_traces(pymupdf.open(out))
        if left:
            failed.append(f)
        print(f"{'FAIL' if left else 'ok  '} {f} ({kind}){' ' + str(left) if left else ''}")
    print(f"{len(failed)} failed: {failed}" if failed else "all ok")
    return not failed


if __name__ == "__main__":
    mode, a, b, *rest = sys.argv[1:]
    ok = pricelist(a, b) if mode == "pricelist" else datasheets(a, b, "--dry" in rest)
    sys.exit(0 if ok else 1)
