# GROWleads Signale

Öffentliche Webseite (GitHub Pages) mit den neutralen Tagesdaten: grüne Monatskerzen (UpVolume),
Strikepreise für Aktien/ETFs, Put-Ideen und GROWleads-Monats-Scan – Deutsch/Englisch.

- `index.html`, `assets/` – statische Seite, kein Build nötig
- `data/latest.json` – wird werktags vom Tagesscan erzeugt (nur Marktdaten, keine Depotdaten); `backtest` = Rückblick 24 Monate
- `data/archive/` – Wochenscans (`tools/archive.py`); 30 Tage später schreibt der Scanner (`python -m meine_depots.archive_eval`) die Auswertung „verfallen/ausgeübt“ hinein

Nur Bildungsinhalte, keine Anlageberatung. Herausgeber: GROWleads Sp. z o.o., Rzeszów.
