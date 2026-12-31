# Kampagnenstand foxhole

- **Stand:** 2026-12-17, `main` `eb8c30b` (README-Refresh #103 gemerged); main-CI grün (Test 48958769612, gitleaks 48958769577, CodeQL 48958769613); lokal `bun test` 61 pass / 0 fail
- **Nächste Welle:** startet erst nach Go von Kai und grünem Gate der aktuellen Welle. Kandidat: Store-Update fox_orgtool auf v1.2.4 (upstream Release v1.2.4 vom 2026-12-16; Multi-Arch-Digest aus dem fox_orgtool-release.yml-Run, dann `bun scripts/update-config.ts apps/fox_orgtool/config.json 1.2.4` + Digest-Pin im compose, Draft-PR `vibe/fox-orgtool-1.2.4-688317`)
- **Offene Fragen:** `checkliste.html`/`ARCHIV.md` in foxhole anlegen (bisher nur Templates)? Issue #88 (Renovate Dependency Dashboard) offen lassen oder schließen? `whoami` ohne Digest-Pin (`traefik/whoami:v1.12.0`) — Digest nachtragen?
- **Getroffene Entscheidungen:** CI-Guard für `updated_at`/`tipi_version` robust gegen write→commit-Latenz und Squash-Merges: derselbe Versions-Commit muss `updated_at` mitbumpen ODER `updated_at` liegt ≤ 10 min vor dem Versions-Commit (seit #59, Logik + Regressionstests seit #64 in `__tests__/lib/freshness.ts` / `freshness.test.ts`); jede Image-Änderung (auch Renovate-Digest) braucht einen `tipi_version`-Bump; `scripts/update-config.ts` schreibt trailing newline; README führt keine harte Versionsliste (wäre sofort stale), sondern verweist auf die jeweilige `config.json`
- **Fortsetzungsschritte:** Store-Updates und Renovate-Digest-PRs kommen als PRs rein, Kai merged im UI, `vibe/…`-Branches werden nach dem Merge gelöscht. Review-Runde 1 (review.md) ist mit #59 erledigt. Issue #88 ist nur das Renovate-Dashboard (informativ; Config-Migration-Checkbox gesetzt, Migrations-PR kommt automatisch)

- **CI-Rollout (2026-12-30, Go von Kai):** `.github/dependabot.yml` und `__tests__/dependabot.test.ts` neu;
  monatlich gruppierte Action-Updates, Renovate bleibt unverändert auf `custom.regex` für Image-Updates.
  Regressionstest zuerst rot (Konfiguration fehlte), danach `bun test`. Rein mechanisch, kein Advisor.
  `CHANGELOG.md`, `ARCHIV.md` und `checkliste.html` sind nicht vorhanden; README und dieser Stand werden gepflegt.

Ein frischer Kontext muss daraus weiterarbeiten können, ohne das Sitzungsprotokoll zu lesen
(siehe UEBERGABE 9.8).
