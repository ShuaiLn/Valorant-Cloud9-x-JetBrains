"""Local HTML and PDF measurement, including independent extraction and raster checks."""

import json
import sys
import time
from contextlib import closing
from pathlib import Path
from statistics import median

import psutil

from backend import printing, reports
from scripts.local import ROOT


def measure():
    sys.path.insert(0, str(ROOT / "cache/coach-pdf-check"))
    process = psutil.Process()
    results = []
    current = {"sections": reports.practice(), "created": "2026-12-15"}
    figures = []
    for paper in ("A4", "Letter"):
        view = printing.projection(current, [s["id"] for s in current["sections"]], paper)
        for format_name in ("HTML", "PDF"):
            initial = process.memory_info().rss
            timing = []
            start_cpu = time.process_time()
            for trial in range(101):
                start = time.perf_counter()
                cpu = time.thread_time()
                if format_name == "HTML":
                    data = printing.html(view).encode()
                else:
                    from backend.document import pdf

                    data = pdf(view)
                timing.append([(time.perf_counter() - start) * 1000, (time.thread_time() - cpu) * 1000])
            results.append(
                {
                    "paper": paper,
                    "type": format_name,
                    "firstMs": round(timing[0][0], 3),
                    "warmMs": round(median(t[0] for t in timing[1:]), 3),
                    "cpuMs": round((time.process_time() - start_cpu) * 1000 / len(timing), 4),
                    "rssDelta": process.memory_info().rss - initial,
                    "peakWorkingSet": process.memory_info().peak_wset,
                    "output": len(data),
                    "temporary": 0,
                }
            )
            if format_name == "PDF":
                figures.append((data, results[-1]))
    import pypdfium2 as pdfium

    for data, record in figures:
        with closing(pdfium.PdfDocument(data)) as doc:
            record["pages"] = len(doc)
            text = []
            for i, page in enumerate(doc):
                width, height = page.get_size()
                assert (width, height) == ((595, 842) if record["paper"] == "A4" else (612, 792))
                layer = page.get_textpage()
                text.append(layer.get_text_bounded())
                assert f"Page {i + 1} of {len(doc)}" in text[-1]
                for j in range(layer.count_chars()):
                    x, y, a, b = layer.get_charbox(j)
                    assert 0 <= x <= width and 0 <= a <= width and 0 <= y <= height and 0 <= b <= height
                bitmap = page.render(scale=1)
                pixels = bytes(bitmap.buffer)
                assert len(pixels) > 0 and pixels.count(0) > 150
                bitmap.close()
                layer.close()
                page.close()
            combined = " ".join(" ".join(text).split())
            for s in current["sections"]:
                assert s["response"] in combined and s["risk"] in combined
            assert "VCT" not in combined and "http" not in combined
    print(
        json.dumps(
            {
                "scope": "all printable project exercises",
                "rendererBytes": sum(
                    Path("backend/" + n).stat().st_size for n in ("document.py", "print-font.json")
                ),
                "runs": results,
            }
        )
    )


if __name__ == "__main__":
    measure()
