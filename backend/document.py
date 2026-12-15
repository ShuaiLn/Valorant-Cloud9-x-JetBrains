"""Small deterministic tagged PDF writer. Inputs must already be policy-filtered."""

import base64
import json
import textwrap
import zlib
from functools import lru_cache
from pathlib import Path


@lru_cache(maxsize=1)
def font():
    data = json.loads(Path(__file__).with_name("print-font.json").read_bytes())
    return data["widths"], base64.b64decode(data["data"])


def stream(data, extra=""):
    data = zlib.compress(data)
    return (
        f"<< /Length {len(data)} /Filter /FlateDecode {extra} >>\nstream\n".encode()
        + data
        + b"\nendstream"
    )


def literal(text):
    text = text.replace("·", "-")
    if not text.isascii() or not text.isprintable():
        raise ValueError
    return "(" + text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)") + ")"


def pdf(view):
    width, height = {"A4": (595, 842), "Letter": (612, 792)}[view["paper"]]
    widths, ttf = font()
    objects = [None] * 4

    def add(data):
        objects.append(data)
        return len(objects)

    file = add(stream(ttf, "/Length1 " + str(len(ttf))))
    descriptor = add(
        f"<< /Type /FontDescriptor /FontName /COACHA+DejaVuSans /Flags 32 /FontBBox [-1021 -463 1794 1232] /ItalicAngle 0 /Ascent 928 /Descent -236 /CapHeight 729 /StemV 80 /FontFile2 {file} 0 R >>"
    )
    cmap = add(
        stream(b"""/CIDInit /ProcSet findresource begin 12 dict begin begincmap
    /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
    /CMapName /Room def /CMapType 2 def
    1 begincodespacerange <20> <7E> endcodespacerange
    1 beginbfrange <20> <7E> <0020> endbfrange
    endcmap CMapName currentdict /CMap defineresource pop end end""")
    )
    face = add(
        f"<< /Type /Font /Subtype /TrueType /BaseFont /COACHA+DejaVuSans /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 126 /Widths [{' '.join(map(str, widths))}] /FontDescriptor {descriptor} 0 R /ToUnicode {cmap} 0 R >>"
    )
    pages = []
    page = []
    y = height - 64

    def line(value, size=10, tag="P", x=46):
        nonlocal y
        if y < 56:
            raise ValueError
        page.append((tag, f"BT /F {size} Tf {x} {y} Td {literal(value)} Tj ET"))
        y -= size + 6

    line(view["title"], 22, "H1")
    line(view["audience"] + " / " + view["date"] + " / " + view["version"])
    line(view["summary"])
    line(view["method"])
    for s in view["blocks"]:
        rows = [(k, textwrap.wrap(v.replace("·", "-"), 60)) for k, v in s["rows"]]
        required = 92 + 16 * sum(len(v) for _, v in rows)
        if y - required < 68:
            pages.append(page)
            page = []
            y = height - 64
        y -= 14
        line(s["title"], 15, "H2")
        if s["percent"] is not None:
            page.append((None, f"q .8 g 46 {y} 400 6 re f .1 g 46 {y} {s['percent'] * 4:.2f} 6 re f Q"))
            y -= 14
        line("Review", 10)
        y += 16
        line("Coaching notes", 10, x=144)
        for label, lines in rows:
            line(label, 10, "P")
            y += 16
            for v in lines:
                if sum(widths[ord(c) - 32] for c in v) > 40500:
                    raise ValueError
                line(v, x=144)
    if y < 100:
        pages.append(page)
        page = []
        y = height - 64
    y -= 12
    for value in textwrap.wrap(view["notice"], 78):
        line(value, 9)
    pages.append(page)
    if len(pages) > 8:
        raise ValueError
    kids = []
    parents = []
    elements = []
    for i, commands in enumerate(pages):
        pid = add(None)
        kids.append(f"{pid} 0 R")
        refs = []
        drawing = [
            f"/Artifact BMC BT /F 9 Tf 46 {height - 33} Td (MATCH ROOM   /   COACH PREPARATION) Tj ET 46 {height - 40} {width - 92} 1 re f EMC"
        ]
        for tag, cmd in commands:
            if not tag:
                drawing.append("/Artifact BMC " + cmd + " EMC")
                continue
            n = len(refs)
            node = add(f"<< /Type /StructElem /S /{tag} /P 3 0 R /Pg {pid} 0 R /K {n} >>")
            refs.append(f"{node} 0 R")
            drawing.append(f"/{tag} <</MCID {n}>> BDC {cmd} EMC")
        elements.extend(refs)
        parents.append(f"{i} [{' '.join(refs)}]")
        drawing.append(
            f"/Artifact BMC BT /F 9 Tf 46 30 Td (Private coaching copy    /    Page {i + 1} of {len(pages)}) Tj ET EMC"
        )
        content = add(stream("\n".join(drawing).encode("ascii")))
        objects[pid - 1] = (
            f"<< /Type /Page /Parent 2 0 R /StructParents {i} /Tabs /S /MediaBox [0 0 {width} {height}] /Resources << /Font << /F {face} 0 R >> >> /Contents {content} 0 R >>"
        )
    objects[:4] = [
        "<< /Type /Catalog /Pages 2 0 R /Lang (en) /MarkInfo << /Marked true >> /StructTreeRoot 3 0 R /ViewerPreferences << /DisplayDocTitle true >> >>",
        f"<< /Type /Pages /Count {len(kids)} /Kids [{' '.join(kids)}] >>",
        f"<< /Type /StructTreeRoot /K [{' '.join(elements)}] /ParentTree << /Nums [{' '.join(parents)}] >> >>",
        "<< /Title (Match Room - Coach preparation) >>",
    ]
    out = bytearray(b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n")
    offsets = []
    for i, obj in enumerate(objects, 1):
        offsets.append(f"{len(out):010d} 00000 n \n")
        out.extend(f"{i} 0 obj\n".encode())
        out.extend(obj if isinstance(obj, bytes) else obj.encode("ascii"))
        out.extend(b"\nendobj\n")
    start = len(out)
    count = len(objects) + 1
    out.extend(
        f"xref\n0 {count}\n0000000000 65535 f \n{''.join(offsets)}trailer\n<< /Size {count} /Root 1 0 R /Info 4 0 R >>\nstartxref\n{start}\n%%EOF\n".encode()
    )
    return bytes(out)
