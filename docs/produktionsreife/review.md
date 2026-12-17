# review.md — Review-Runde 1

- **Status:** `erledigt` (merged via PR #59; Kai hat im UI gemerged, Claude-Review lag nicht vor — Nacharbeit: Logik seit #64 in `__tests__/lib/freshness.ts` + `freshness.test.ts` ausgelagert und um Image-/tipi_version-Guard erweitert)
- **Autor (Vibe):** Branch `vibe/updated-at-guard-688317` (PR #59), Diff `0a398a9..181dc6c`
- **Umfang:** `__tests__/apps.test.ts` (Guard: letzter Versions-Zeilen-Commit muss auch `updated_at` ändern ODER `updated_at >= Versions-Commit minus 10 min`, statt reinem Commit-Zeit-Vergleich), `scripts/update-config.ts` (trailing newline beim Schreiben, `tipi_version: number` statt `string`), `docs/produktionsreife/STAND.md`
- **Prüfbefehle:** `bun test` — 35 pass / 0 fail auf main-Stand (vorher 34 pass / 1 fail); Gegenprobe: temporärer Commit nur Versions-Zeile -> 1 fail (Guard greift), nur `updated_at` -> pass (Fallback); Script-Smoke auf /tmp-Kopie: tipi_version+1, version, updated_at, trailing newline
- **Offene Fragen (damals):** COMMIT_GRACE_MS = 10 min hat sich bewährt; `checkliste.html` in foxhole anlegen — siehe STAND.md

## Antwort des Reviewers (Claude)

- *(kein Review eingegangen; Merge durch Kai im UI)*

## Ergebnis (Vibe)

- Umgesetzt wie beschrieben in #59; ARCHIV.md existiert in foxhole noch nicht (offene Frage in STAND.md)
