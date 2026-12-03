# fox_orgtool

Interne Werkzeug-App für Organigramme: aus JSON/TTL-Dateien (oder per PDF-Import) werden
interaktive SVG-Karten und druckfertige PDF/A-Dokumente (DIN A4–A0) erzeugt — mit
Konsistenz-Bericht, Versionsvergleich, Suche, Kennzahlen, Freigabeprozess (admin/editor/view)
und Pseudonymisierung. Login-Pflicht per Session; REST-API `/api/v1` für externe Nutzung.

- Daten bleiben lokal im App-Volume (`/data`)
- Erster Start: `admin` mit `ORGT_AUTH_PASS` oder Zufallspasswort in `initial-admin-password.txt`
- Open Source (MIT): https://github.com/KaiDeWitzka/fox_orgtool
