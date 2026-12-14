"""Verify the supplemental 2F handoff without rotating any earlier archive."""

import argparse
import hashlib
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.artifacts import check, private_values
from scripts.local import ROOT
from scripts.package import sources
from scripts.preview import verify_local
from scripts.verify_phase2 import sha, verify

FOLDER = ROOT / "checkpoints"
NAME = "HANDOFF-2F-002"
ARCHIVE = FOLDER / (NAME + ".zip")
CHECKSUM = ARCHIVE.with_suffix(".zip.sha256")
EXTRA = {
    "docs/providers.md",
    "docs/providers.json",
    "scripts/provider_check.py",
    "scripts/provider_checkpoint.py",
    "tests/test_provider_check.py",
}


def main(create=False):
    verify_local()
    verify()
    forbidden = private_values()
    with ZipFile(FOLDER / "HANDOFF-2F-001.zip") as previous:
        names = set(previous.namelist()) | EXTRA
    with BytesIO() as inputs:
        with ZipFile(inputs, "w", ZIP_DEFLATED) as bundle:
            for path in sources():
                bundle.write(path, path.as_posix())
        check(inputs)
    if create:
        if (
            ARCHIVE.exists()
            or CHECKSUM.exists()
            or NAME not in Path("PROGRESS.md").read_text(encoding="utf8").splitlines()[2]
        ):
            raise RuntimeError("Check handoff and output paths")
        with BytesIO() as buf:
            with ZipFile(buf, "w", ZIP_DEFLATED) as bundle:
                for key in sorted(names):
                    path = Path(key)
                    if path.is_symlink() or not path.resolve().is_relative_to(Path.cwd()):
                        raise ValueError("Unexpected source path")
                    data = path.read_bytes()
                    if any(value in data for value in forbidden):
                        raise ValueError("Private setting in source")
                    bundle.writestr(key, data)
            with ARCHIVE.open("xb") as out:
                out.write(buf.getvalue())
            with CHECKSUM.open("x", encoding="ascii") as out:
                out.write(hashlib.sha256(buf.getvalue()).hexdigest() + "  " + ARCHIVE.name + "\n")
    if sha(ARCHIVE) != CHECKSUM.read_text().split()[0]:
        raise ValueError("Checksum mismatch")
    with ZipFile(ARCHIVE) as bundle:
        if bundle.testzip() or len(bundle.namelist()) != len(names) or set(bundle.namelist()) != names:
            raise ValueError("Archive inventory or CRC mismatch")
        for key in names:
            data = bundle.read(key)
            if data != Path(key).read_bytes() or any(value in data for value in forbidden):
                raise ValueError("Source drift or private setting")
    print(NAME, len(names), "files verified", sha(ARCHIVE))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    main(parser.parse_args().create)
