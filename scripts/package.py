"""Build a local allowlisted ZIP and measure unpacked Linux wheels without installing them."""

import hashlib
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
BRAND = "e106ac8ba2b06bbf155dd1689cd367d3131754dc5f7b3e9a6097dbd5322bf4ee"
DESIGN = {
    Path("frontend/src/echocore/design-system") / name
    for name in ("appearance.tsx", "content.ts", "controls.tsx", "tokens.css", "motion.ts")
}


DESIGN.update(
    {
        Path("frontend/src/echocore/administration/operations.ts"),
        Path("frontend/src/echocore/app/shell.css"),
        Path("frontend/src/echocore/authentication/Grant.tsx"),
        Path("frontend/src/echocore/authentication/errors.ts"),
        Path("frontend/src/echocore/design-system/Chart.tsx"),
        Path("frontend/src/echocore/design-system/Data.tsx"),
        Path("frontend/src/echocore/design-system/Picker.tsx"),
        Path("frontend/src/echocore/design-system/layers.ts"),
        Path("frontend/src/echocore/design-system/layout.css"),
        Path("frontend/src/echocore/replay/Board.tsx"),
        Path("frontend/src/echocore/replay/Deaths.tsx"),
        Path("frontend/src/echocore/replay/Footage.tsx"),
        Path("frontend/src/echocore/replay/footage.css"),
        Path("frontend/src/echocore/replay/Inspector.tsx"),
        Path("frontend/src/echocore/replay/Observations.tsx"),
        Path("frontend/src/echocore/replay/Round.tsx"),
        Path("frontend/src/echocore/replay/Swing.tsx"),
        Path("frontend/src/echocore/replay/Window.tsx"),
        Path("frontend/src/echocore/replay/identity.ts"),
        Path("frontend/src/echocore/replay/prepareAxis.ts"),
        Path("frontend/src/echocore/selection/Coverage.tsx"),
        Path("frontend/src/echocore/selection/state.ts"),
        Path("frontend/src/echocore/services/Notifications.tsx"),
        Path("frontend/src/echocore/services/device.ts"),
        Path("frontend/src/echocore/services/preparation.ts"),
        Path("frontend/src/echocore/services/updates.ts"),
        Path("frontend/src/echocore/spatial/Atlas.tsx"),
        Path("frontend/src/echocore/spatial/Tracks.tsx"),
        Path("frontend/src/echocore/state/practice.tsx"),
        Path("frontend/src/echocore/workspace/Briefing.tsx"),
        Path("frontend/src/echocore/workspace/Buys.tsx"),
        Path("frontend/src/echocore/workspace/Credits.tsx"),
        Path("frontend/src/echocore/workspace/DeviceEvidence.tsx"),
        Path("frontend/src/echocore/workspace/Economy.tsx"),
        Path("frontend/src/echocore/workspace/Exercises.tsx"),
        Path("frontend/src/echocore/workspace/Form.tsx"),
        Path("frontend/src/echocore/workspace/Lifecycle.tsx"),
        Path("frontend/src/echocore/workspace/LocalHistory.tsx"),
        Path("frontend/src/echocore/workspace/Notebook.tsx"),
        Path("frontend/src/echocore/workspace/Profiles.tsx"),
        Path("frontend/src/echocore/workspace/Purchases.tsx"),
        Path("frontend/src/echocore/workspace/Sources.tsx"),
        Path("frontend/src/echocore/workspace/Storage.tsx"),
        Path("frontend/src/echocore/workspace/Telemetry.tsx"),
        Path("frontend/src/echocore/spatial/Field.tsx"),
        Path("frontend/src/echocore/spatial/Movement.tsx"),
        Path("frontend/src/echocore/spatial/Relief.tsx"),
        Path("frontend/src/echocore/spatial/analysis.ts"),
        Path("frontend/src/echocore/spatial/projection.ts"),
        Path("frontend/src/echocore/spatial/render.ts"),
        Path("frontend/src/echocore/spatial/containment.ts"),
        Path("frontend/src/echocore/spatial/plane.ts"),
        Path("frontend/src/echocore/spatial/Scene.tsx"),
        Path("frontend/src/echocore/spatial/Radial.tsx"),
        Path("frontend/src/echocore/spatial/Interval.tsx"),
        Path("frontend/src/echocore/spatial/scene.css"),
        Path("frontend/src/echocore/spatial/products.ts"),
        Path("frontend/src/echocore/replay/marks.css"),
        Path("frontend/src/echocore/replay/Marks.tsx"),
        Path("frontend/src/echocore/spatial/samples.ts"),
        Path("frontend/src/echocore/spatial/spatial.css"),
        Path("frontend/src/echocore/replay/Detail.tsx"),
        Path("frontend/src/echocore/replay/Inspection.tsx"),
        Path("frontend/src/echocore/replay/Lanes.tsx"),
        Path("frontend/src/echocore/replay/Rail.tsx"),
        Path("frontend/src/echocore/replay/Workspace.tsx"),
        Path("frontend/src/echocore/replay/clock.ts"),
        Path("frontend/src/echocore/replay/index.ts"),
        Path("frontend/src/echocore/replay/model.ts"),
        Path("frontend/src/echocore/replay/pin.ts"),
        Path("frontend/src/echocore/replay/publisher.ts"),
        Path("frontend/src/echocore/replay/workspace.css"),
        Path("frontend/src/echocore/selection/model.ts"),
        Path("frontend/src/echocore/selection/Selection.tsx"),
        Path("frontend/src/echocore/selection/Assets.tsx"),
        Path("frontend/src/echocore/selection/Filters.tsx"),
        Path("frontend/src/echocore/selection/inventory.ts"),
        Path("frontend/src/echocore/selection/header.css"),
        Path("frontend/src/echocore/selection/Focus.tsx"),
        Path("frontend/src/echocore/services/evidence.ts"),
        Path("frontend/src/echocore/workspace/EvidenceLink.tsx"),
        Path("frontend/src/echocore/workspace/evidence.css"),
        Path("frontend/src/echocore/selection/Context.tsx"),
        Path("frontend/src/echocore/selection/Directory.tsx"),
        Path("frontend/src/echocore/selection/selection.css"),
        Path("frontend/src/echocore/workspace/Rehearsal.tsx"),
        Path("frontend/src/echocore/administration/Management.tsx"),
        Path("frontend/src/echocore/administration/Review.tsx"),
        Path("frontend/src/echocore/app/Entry.tsx"),
        Path("frontend/src/echocore/app/GridProgress.tsx"),
        Path("frontend/src/echocore/app/Participant.tsx"),
        Path("frontend/src/echocore/app/entry.css"),
        Path("frontend/src/echocore/authentication/Consent.tsx"),
        Path("frontend/src/echocore/authentication/SignIn.tsx"),
        Path("frontend/src/echocore/navigation/routes.ts"),
        Path("frontend/src/echocore/state/session.ts"),
        Path("frontend/src/echocore/state/consent.ts"),
        Path("frontend/src/echocore/state/retention.ts"),
        Path("frontend/src/echocore/state/replay.tsx"),
        Path("frontend/src/echocore/workspace/Findings.tsx"),
        Path("frontend/src/echocore/workspace/History.tsx"),
        Path("frontend/src/echocore/services/transport.ts"),
        Path("frontend/src/echocore/services/envelope.ts"),
        Path("frontend/src/echocore/services/activity.tsx"),
        Path("frontend/src/echocore/services/Manager.tsx"),
        Path("frontend/src/echocore/navigation/Evidence.tsx"),
        Path("frontend/src/echocore/workspace/Views.tsx"),
    }
)


def check_mark(path):
    """Only the owner's reviewed temporary mark, never an arbitrary PNG."""
    assert path == Path("logo.png") and not path.is_symlink() and path.stat().st_size == 1636512
    data = path.read_bytes()
    assert data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")
    assert data[16:26] == bytes.fromhex("000004e6000004e60806")
    assert hashlib.sha256(data).hexdigest() == BRAND


DESIGN.update({
    Path("frontend/src/echocore/briefing/Editor.tsx"),
    Path("frontend/src/echocore/briefing/Review.tsx"),
    Path("frontend/src/echocore/briefing/draft.ts"),
    Path("frontend/src/echocore/briefing/editor.css"),
    Path("frontend/src/echocore/intelligence/Details.tsx"),
    Path("frontend/src/echocore/intelligence/Intelligence.tsx"),
    Path("frontend/src/echocore/intelligence/Ledger.tsx"),
    Path("frontend/src/echocore/intelligence/Utility.tsx"),
    Path("frontend/src/echocore/intelligence/CastDensity.tsx"),
    Path("frontend/src/echocore/intelligence/sequences.ts"),
    Path("frontend/src/echocore/intelligence/utility.css"),
    Path("frontend/src/echocore/intelligence/Match.tsx"),
    Path("frontend/src/echocore/intelligence/Operator.tsx"),
    Path("frontend/src/echocore/intelligence/AdvancedPanels.tsx"),
    Path("frontend/src/echocore/intelligence/advanced.ts"),
    Path("frontend/src/echocore/intelligence/associations.ts"),
    Path("frontend/src/echocore/intelligence/followup.ts"),
    Path("frontend/src/echocore/intelligence/similarity.ts"),
    Path("frontend/src/echocore/intelligence/weapons.ts"),
    Path("frontend/src/echocore/intelligence/Plots.tsx"),
    Path("frontend/src/echocore/intelligence/Radar.tsx"),
    Path("frontend/src/echocore/intelligence/RoundStrip.tsx"),
    Path("frontend/src/echocore/intelligence/intelligence.css"),
    Path("frontend/src/echocore/intelligence/model.ts"),
    Path("frontend/src/echocore/simulation/Economy.tsx"),
    Path("frontend/src/echocore/simulation/Editor.tsx"),
    Path("frontend/src/echocore/simulation/history.ts"),
    Path("frontend/src/echocore/simulation/simulation.css"),
    Path("frontend/src/echocore/simulation/timing-worker.ts"),
    Path("frontend/src/echocore/simulation/timing.ts"),
    Path("frontend/src/echocore/findings/List.tsx"),
    Path("frontend/src/echocore/findings/list.css"),
    Path("frontend/src/echocore/findings/capacity.ts"),
    Path("frontend/src/echocore/findings/merge.ts"),
    Path("frontend/src/echocore/findings/observations.ts"),
    Path("frontend/src/echocore/findings/project-worker.ts"),
    Path("frontend/src/echocore/findings/project.ts"),
    Path("frontend/src/echocore/findings/reference.ts"),
    Path("frontend/src/echocore/findings/runtime.ts"),
})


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
    assert len(files) == len(set(files))
    assert {p for p in files if "echocore" in p.parts} == DESIGN
    assert {Path("logo.png"), Path("frontend/brand.ts")} <= set(files)
    assert not any("review" in p.parts or ".test" in p.suffixes for p in files)
    for f in files:
        assert not f.is_symlink() and f.resolve().is_relative_to(Path.cwd())
        if f == Path("logo.png"):
            check_mark(f)
            continue
        assert (
            f.suffix in {".py", ".tsx", ".ts", ".css", ".html", ".json", ".txt"}
            or f.name == ".python-version"
        )
        assert (
            f.name not in ("history.py", "stream.py", "store.py", "schema.py", "index.py")
            or f.as_posix() == "api/index.py"
        )
        assert not re.search(LEAK, f.read_text(encoding="utf8"))
    assert {Path("api/index.py"), Path("frontend/src/main.tsx"), Path("backend/team_catalog.py")} <= set(files)
    assert all("echocore" in p.parts or p.name == "main.tsx"
               for p in files if p.suffix in {".tsx", ".css"})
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
    (ROOT.parent / "benchmarks/phase2-package.json").write_text(
        json.dumps({**info, "dependencies": libs})
    )


if __name__ == "__main__":
    build()
