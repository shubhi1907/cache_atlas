"""Rebuild the seeded 28-day demand sample and browser dataset, standard library only."""
import csv
import gzip
import io
import json
import math
import random
import sqlite3
from pathlib import Path

root = Path(__file__).resolve().parents[1]
rng = random.Random(41)
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.execute("CREATE TABLE demand(city TEXT, hour INTEGER, title INTEGER, slots INTEGER, plays INTEGER)")
rows = []
for city, peak_plays, slots, exponent in [
    ("Jersey City", 4000, 4, 1.1), ("Chicago", 7000, 36, 1.2), ("Seattle", 2400, 13, 0.9)
]:
    weights = [rank ** -exponent for rank in range(1, 81)]
    total = sum(weights)
    for hour in range(28 * 24):
        load = 0.25 + 0.75 * (1 + math.cos((hour % 24 - 20) * math.pi / 12)) / 2
        for title, weight in enumerate(weights, 1):
            plays = round(peak_plays * load * weight / total * rng.uniform(.85, 1.15))
            rows.append((city, hour, title, slots, plays))
db.executemany("INSERT INTO demand VALUES (?,?,?,?,?)", rows)
with gzip.GzipFile(root / "docs/demand.csv.gz", "wb", mtime=0) as compressed:
    with io.TextIOWrapper(compressed, encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["city", "hour", "title", "slots", "plays"])
        writer.writerows(rows)
metrics = [dict(row) for row in db.execute((root / "analysis/metrics.sql").read_text())]
(root / "docs/data.js").write_text("const cities = " + json.dumps(metrics, indent=2) + ";\n")
