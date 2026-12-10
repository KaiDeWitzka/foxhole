# Kampagnenstand foxhole

- **Stand:** 2026-12-06, `main` `9463d94` (#89 impeccable-Doku gemerged); fox_netmap **v2.3.0 released** (Tag auf f8edeec, Release-Run 47668439805 success, GHCR `2.3.0@sha256:a26efd84…`, SBOM + trivy-report am GitHub-Release); Store-Update auf `vibe/foxnetmap-2.3.0-0da5c5` (tipi_version 24, Digest-Pin) als Draft-PR
- **Stand:** 2026-11-30, `main` `0a398a9`, Arbeits-Branch `vibe/updated-at-guard-688317`
- **Nächste Welle:** startet erst nach Go von Kai und grünem Gate der aktuellen Welle
- **Offene Fragen:** `checkliste.html` / `ARCHIV.md` existieren in foxhole noch nicht (aus coding_vorlage nur als Template übernommen) — anlegen?
- **Getroffene Entscheidungen:** CI-Guard (`__tests__/apps.test.ts`) vergleicht `updated_at` nicht mehr mit der rohen Commit-Zeit des letzten Versions-Zeilen-Commits, sondern akzeptiert: derselbe Commit hat auch die `updated_at`-Zeile geändert ODER `updated_at` liegt innerhalb von 10 min vor dem Versions-Commit. Damit sind write->commit-Latenz auf PR-Branches und Squash-Merges auf main (Commit-Zeit = Merge-Zeitpunkt) abgedeckt. Auslöser: main war nach Squash-Merge von #57 rot (Push-Run 46385118754), PRs #56/#57/#58 liefen wegen `updated_at` < Commit-Zeit rot.
- **Fortsetzungsschritte:** Kai merged den PR zu `vibe/updated-at-guard-688317` im UI; danach main-Push-CI prüfen (sollte grün sein); PR #58 (fox_netmap 1.9.5) kann danach gemerged werden — dessen manueller `updated_at`-Fix ist dann redundant, schadet aber nicht.

Ein frischer Kontext muss daraus weiterarbeiten können, ohne das Sitzungsprotokoll zu lesen
(siehe UEBERGABE 9.8).
