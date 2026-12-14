"""Build a local allowlisted ZIP and measure unpacked Linux wheels without installing them."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from packaging.requirements import Requirement
from packaging.utils import canonicalize_name, parse_wheel_filename

from scripts.validate import LEAK

ROOT = Path("D:/ValorantIntelligenceData/cache")
WHEELS = ROOT / "wheels"


def sources():
    rules = Path(".vercelignore").read_text().splitlines()
    assert rules[0] == "**" and all(rule.startswith("!") for rule in rules[1:])
    files = [
        f
        for pattern in rules
        if pattern.startswith("!") and not pattern.endswith("/")
        for f in Path().glob(pattern[1:])
        if f.is_file()
    ]
    for f in files:
        assert not f.is_symlink() and f.resolve().is_relative_to(Path.cwd())
        assert (
            f.suffix in {".py", ".tsx", ".ts", ".css", ".html", ".json", ".txt"}
            or f.name == ".python-version"
        )
        assert (
            f.name not in ("history.py", "stream.py", "store.py", "schema.py", "index.py")
            or f.as_posix() == "api/index.py"
        )
        assert not re.search(LEAK, f.read_text(encoding="utf8"))
    assert Path("api/index.py") in files and Path("frontend/src/Probe.tsx") in files
    return files


def build():
    assert (
        Path(sys.executable) == Path(r"D:\envs\env\Scripts\python.exe") and sys.base_prefix != sys.prefix
    )
    WHEELS.mkdir(exist_ok=True)
    pins = [
        Requirement(line)
        for line in Path("requirements.txt").read_text().splitlines()
        if line.strip() and not line.startswith("#")
    ]
    pins = [
        p
        for p in pins
        if not p.marker or p.marker.evaluate({"sys_platform": "linux", "platform_machine": "x86_64"})
    ]
    if "--download" in sys.argv:
        subprocess.run(
            [
                sys.executable,
                "-m",
                "pip",
                "download",
                "--disable-pip-version-check",
                "--only-binary=:all:",
                "--no-deps",
                "--platform",
                "manylinux_2_17_x86_64",
                "--platform",
                "manylinux_2_28_x86_64",
                "--platform",
                "manylinux2014_x86_64",
                "--platform",
                "manylinux_2_34_x86_64",
                "--dest",
                str(WHEELS),
                *[p.name + str(p.specifier) for p in pins],
            ],
            check=True,
            env={**os.environ, "PIP_CACHE_DIR": str(ROOT / "pip")},
        )
    wheels = {}
    for path in WHEELS.glob("*.whl"):
        name, version, _, tags = parse_wheel_filename(path.name)
        if any(
            p.specifier.contains(version) and canonicalize_name(p.name) == name for p in pins
        ) and all(
            t.platform == "any" or ("manylinux" in t.platform and "x86_64" in t.platform) for t in tags
        ):
            wheels[name] = path
    missing = {canonicalize_name(p.name) for p in pins} - wheels.keys()
    if missing:
        raise SystemExit("Missing Linux wheels " + str(sorted(missing)))
    target = ROOT / "phase2-preview-inputs.zip"
    files = sources()
    with ZipFile(target, "w", ZIP_DEFLATED) as bundle:
        for f in files:
            bundle.write(f, f.as_posix())
    with ZipFile(target) as z:
        assert z.testzip() is None
        inputs = sum(x.file_size for x in z.infolist())
    libs = {}
    for name, path in wheels.items():
        with ZipFile(path) as z:
            assert z.testzip() is None
            libs[name] = sum(x.file_size for x in z.infolist())
    code = sum(f.stat().st_size for f in files if f.suffix == ".py")
    info = {
        "inputs": inputs,
        "archive": target.stat().st_size,
        "files": len(files),
        "linux_libraries": sum(libs.values()),
        "python_source": code,
        "estimated_function": code + sum(libs.values()),
        "wheels": len(libs),
    }
    print(info)
    (ROOT.parent / "benchmarks/phase2-package.json").write_text(json.dumps({**info, "dependencies": libs}))


if __name__ == "__main__":
    build()
