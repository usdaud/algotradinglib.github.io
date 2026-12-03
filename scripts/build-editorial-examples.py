"""Run the downloadable article examples and update their Jekyll result tables."""

import argparse
import json
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / "assets" / "downloads" / "editorial"
RESULTS = ROOT / "_data" / "editorial_worked_examples.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the checked-in results")
    options = parser.parse_args()
    examples = sorted(EXAMPLES.glob("*.py"))
    if not examples:
        parser.error(f"No working examples in {EXAMPLES}")

    results = {}
    for example in examples:
        process = subprocess.run(
            [sys.executable, str(example)], cwd=EXAMPLES, check=True,
            stdout=subprocess.PIPE, encoding="utf-8", timeout=30,
        )
        rows = json.loads(process.stdout)
        if (not isinstance(rows, list) or not rows or not isinstance(rows[0], list)
                or not rows[0] or any(not isinstance(row, list) or len(row) != len(rows[0]) for row in rows)):
            parser.error(f"{example.name} must print a non-empty rectangular list of rows")
        results[example.stem] = rows

    # Keep each result row on one line so the snapshots stay readable in diffs.
    blocks = [
        f"  {json.dumps(slug)}: [\n"
        + ",\n".join("    " + json.dumps(row, ensure_ascii=False, allow_nan=False) for row in rows)
        + "\n  ]"
        for slug, rows in results.items()
    ]
    snapshot = "{\n" + ",\n".join(blocks) + "\n}\n"
    if options.check:
        if not RESULTS.exists() or RESULTS.read_text(encoding="utf-8") != snapshot:
            parser.error("The checked-in article results differ from the example outputs")
    else:
        RESULTS.write_text(snapshot, encoding="utf-8", newline="\n")
    print(f"{len(examples)} editorial examples ran successfully")


if __name__ == "__main__":
    main()
