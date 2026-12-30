# foxhole — persönlicher Runtipi-App-Store

Eigenes App-Store-Repository für [Runtipi](https://runtipi.io). In Runtipi als Custom Store
eintragen: `https://github.com/KaiDeWitzka/foxhole`
(siehe [offizielle Anleitung: eigenen App-Store anlegen](https://runtipi.io/docs/guides/create-your-own-app-store)).

## Apps in diesem Store

| App | Beschreibung | Config |
|---|---|---|
| [fox_netmap](apps/fox_netmap) | Interaktive Netzwerkkarte des Heimnetzes (eigenes Projekt: [KaiDeWitzka/fox_netmap](https://github.com/KaiDeWitzka/fox_netmap)) | [config.json](apps/fox_netmap/config.json) |
| [fox_orgtool](apps/fox_orgtool) | Interne Werkzeug-App für Organigramme (JSON/TTL oder PDF-Import) | [config.json](apps/fox_orgtool/config.json) |
| [filezilla](apps/filezilla) | FTP/FTPS/SFTP-Client (linuxserver.io) | [config.json](apps/filezilla/config.json) |
| [jlesage-firefox](apps/jlesage-firefox) | Firefox im Browser oder per VNC (jlesage/docker-firefox) | [config.json](apps/jlesage-firefox/config.json) |
| [psitransfer](apps/psitransfer) | Self-hosted Datei-Transfer ohne Accounts (PsiTransfer) | [config.json](apps/psitransfer/config.json) |
| [whoami](apps/whoami) | Tiny Go-Webserver, gibt OS- und Request-Infos aus | [config.json](apps/whoami/config.json) |

Aktuelle `version`/`tipi_version` stehen jeweils in der `config.json` des Apps — dieses README
führt bewusst keine Versionsliste, die wäre beim nächsten Bump sofort wieder veraltet.

## Repository-Struktur

- `apps/<id>/` — je App ein Ordner mit:
  - `config.json` — App-Konfiguration (`version`, `tipi_version`, `updated_at`, Formularfelder, …)
  - `docker-compose.yml` — Docker-Setup (Runtipi `schema_version` 2, `x-runtipi`, Image als Digest-Pin `image:tag@sha256:…`)
  - `metadata/description.md`, `metadata/logo.jpg`
- `__tests__/` — `bun test`: validiert alle Apps (`apps.test.ts`) plus Guards (`freshness.test.ts`,
  `renovate.test.ts`, `workflows.test.ts`, `dependabot.test.ts`; Logik in `lib/freshness.ts`)
- `scripts/` — `update-config.ts` (Versions-Bump, siehe unten) + Host-Hilfsskripte (siehe Betrieb)
- `config.js` — `allowedCommands` für Runtipi
- `renovate.json` — Renovate aktualisiert Image-Tags/-Digests in `apps/*/docker-compose.yml` per Regex-Manager
- `.github/dependabot.yml` — Dependabot schlägt GitHub-Action-Updates monatlich in einem gemeinsamen PR vor;
  Renovate bleibt für Image-Updates zuständig
- `.github/workflows/` — `test.yml` (Tests, `fetch-depth: 0` wegen git-History im Guard), `gitleaks.yml`
  (Secret-Scan der kompletten History), `renovate.yml`; CodeQL läuft zusätzlich als GitHub-Default-Scan
- `docs/` — `runtipi-betrieb/` (Host-Troubleshooting) und `produktionsreife/` (KI-Workflow, siehe unten)

## App-Version bumpen (wichtig für Runtipi)

Runtipi erkennt Updates **nicht** über `version` oder `updated_at`, sondern über **`tipi_version`**:
Beim Installieren wird `app.version = config.tipi_version` gespeichert, und das Update-Badge
erscheint, wenn die `tipi_version` im Store höher ist als die installierte. Deshalb bei **jeder**
Änderung an `apps/<id>/` — config.json **oder** Image-Zeile im compose, auch ein reines
Digest-Update durch Renovate — das repo-eigene Skript verwenden:

```bash
bun scripts/update-config.ts apps/<id>/config.json <version>
```

Das setzt `tipi_version` +1, `version` und `updated_at` (jetzt) und schreibt die Datei mit
trailing newline. Danach `bun test` laufen lassen. Die Guards in `__tests__` prüfen u. a.:

- `updated_at` wird mit jedem Versions-Bump gesetzt (derselbe Commit wie die Versions-Zeile oder
  innerhalb von 10 min davor — robust gegen write→commit-Latenz und Squash-Merges; Logik in
  `__tests__/lib/freshness.ts`),
- jede Image-Änderung bekommt einen `tipi_version`-Bump,
- `tipi_version` ist ein positiver Integer, `updated_at` nicht in der Zukunft und nicht vor `created_at`.

## Betrieb & Troubleshooting (Runtipi-Host)

- [Fehleranalyse runtipi-Logs 2026-11](docs/runtipi-betrieb/logfehler-2026-11.md) — stale ACME-Zertifikate (NXDOMAIN), `middleware "runtipi@docker" does not exist` (sshwifty-migrated), ACME-Scan-Token (harmlos)
- Host-Skripte:
  - `scripts/prune-stale-acme-certs.sh` — stale Zertifikate sicher aus `acme.json` entfernen (Dry-Run default, Backup, `chmod 600`, Guard gegen laufendem `runtipi-reverse-proxy`)
  - `scripts/find-stale-traefik-routers.sh` — Container mit Routern auf nicht existierende `@docker`-Middlewares finden

## KI-Workflow (`docs/produktionsreife/`)

`KONTEXT.md` und `UEBERGABE.md` (Abschnitte 9–11) sind die Arbeitsgrundlage für KIs an diesem
Repo; Kampagnenstand in `STAND.md`, offene Review-Runden in `review.md`. Wellen starten nur auf
explizites Go von Kai; gearbeitet wird auf Branches `vibe/<slug>-<session>` mit Draft-PR, Merges
auf `main` erfolgen durch Kai im UI.
