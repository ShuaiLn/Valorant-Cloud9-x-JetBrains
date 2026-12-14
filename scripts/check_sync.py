"""Check the staged development tree without printing content or private values."""

import hashlib
import io
import re
import subprocess
from pathlib import Path
from zipfile import ZipFile

from scripts.artifacts import private_values
from scripts.validate import LEAK, require

# Exact reviewed lines from a4812d2. Three URL templates, test placeholders and variable references.
REVIEWED = {
    "benchmarks/hosted.py": {"74217855d46476315c3fa389"},
    "scripts/local.py": {"aba70107aed0cc8ae0866805"},
    "scripts/preview.py": {"62beffb36da21f75db4eda64", "1545c49ac6d4d47c27f183d1"},
    "tests/test_foundation.py": {"c6d64007a07fee06db9713c3"},
    "tests/test_hosted_report.py": {"0382789c2b400e2834f8500c"},
    "tests/test_preview.py": {"30d55fc9ca730f9fc520f38a", "72023f9babcb03d453614cf5"},
}


def git(*args):
    return subprocess.check_output(["git", *args])


def check():
    branch = git("branch", "--show-current").decode().strip()
    require(branch == "development/phase-5", "Unexpected branch")
    tree = git("write-tree").decode().strip()
    secrets = private_values()
    allowed = {
        ".ts",
        ".tsx",
        ".css",
        ".mjs",
        ".js",
        ".html",
        ".py",
        ".sql",
        ".ps1",
        ".md",
        ".txt",
        ".toml",
        ".in",
        ".json",
        ".csv",
    }
    files = 0
    with ZipFile(io.BytesIO(git("archive", "--format=zip", tree))) as z:
        for item in z.infolist():
            if item.is_dir():
                continue
            name = item.filename
            p = Path(name)
            require(
                p.suffix in allowed
                or name
                in {".gitignore", ".gitattributes", ".vercelignore", ".env.example", ".python-version"},
                "Unapproved file " + name,
            )
            require(
                not set(p.parts)
                & {
                    "cache",
                    "data",
                    "node_modules",
                    "models",
                    "processed",
                    "temporary",
                    "checkpoints",
                    "compressed",
                    "dist",
                    "metadata",
                    ".vercel",
                    ".idea",
                    ".awb",
                },
                "Private path " + name,
            )
            require(p.suffix != ".csv" or name == "docs/revision-5-trace.csv", "Data table " + name)
            require(
                not re.search(
                    r"(?i)(?:\.private|\.env\.|\.local|dump|events_\d+|\.jsonl|\.zst|\.sqlite|\.duckdb)",
                    name,
                )
                or name == ".env.example",
                "Restricted path " + name,
            )
            data = z.read(item)
            require(not any(s in data for s in secrets), "Private value in " + name)
            text = data.decode("utf-8-sig")
            require(
                "\0" not in text
                and all(
                    hashlib.sha256(line.strip().encode()).hexdigest()[:24] in REVIEWED.get(name, set())
                    for line in text.splitlines()
                    if re.search(LEAK, line)
                ),
                "Unexpected credential or binary in " + name,
            )
            if p.suffix == ".json":
                require(
                    not re.search(
                        r'"(?:seriesState|stateDelta|tickNs|includesFullState|deviceKey|modelWeights)"\s*:',
                        text,
                    ),
                    "Restricted content " + name,
                )
            require(
                p.is_file() and not p.is_symlink() and p.read_bytes() == data,
                "Staged file differs " + name,
            )
            files += 1
    print("Checked", branch, tree, files, "source files")


if __name__ == "__main__":
    check()
