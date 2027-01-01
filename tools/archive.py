"""Archive the weekly scan: copy data/latest.json to data/archive/<date>.json and update the index.

Usage: python3 tools/archive.py YYYY-MM-DD   (run in the repository root after data/latest.json is updated)
Only the week_scan block and the stamp are archived (market data only).
"""

import json
import re
import sys
from pathlib import Path

day = sys.argv[1] if len(sys.argv) > 1 else ""
if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", day):
    sys.exit("Datum YYYY-MM-DD fehlt")
root = Path(__file__).resolve().parent.parent
latest = json.loads((root / "data" / "latest.json").read_text(encoding="utf-8"))
week = latest.get("week_scan")
if not week:
    sys.exit("Kein week_scan in data/latest.json – nichts archiviert")
arch = root / "data" / "archive"
arch.mkdir(parents=True, exist_ok=True)
(arch / f"{day}.json").write_text(
    json.dumps({"date": day, "generated_at": latest.get("generated_at"), "trading_day": latest.get("trading_day"), "week_scan": week}, ensure_ascii=False, separators=(",", ":")),
    encoding="utf-8",
)
idx_path = arch / "index.json"
idx = json.loads(idx_path.read_text(encoding="utf-8")) if idx_path.exists() else {"entries": []}
green = week.get("green") or []
entry = {
    "date": day,
    "month": week.get("month"),
    "file": f"archive/{day}.json",
    "green_etf": sum(1 for r in green if r.get("asset") == "etf"),
    "green_stock": sum(1 for r in green if r.get("asset") == "stock"),
    "red": len(week.get("red") or []),
    "puts": sum(1 for r in green if r.get("put")),
}
idx["entries"] = [e for e in idx.get("entries") or [] if e.get("date") != day] + [entry]
idx["entries"].sort(key=lambda e: e["date"])
idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"archiviert: {entry}")
