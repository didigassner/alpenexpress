# alpenexpress.at – statische Website

Gebaut mit [Astro](https://astro.build). Ergebnis ist reines HTML/CSS mit ein paar Zeilen JavaScript – keine Datenbank, keine Plugins. Serverseitig laufen `public/anfrage.php` für alle Anfrageformulare, `public/klick.php` und `public/statistik.php` für die anonyme Klickzählung sowie `public/veranstalter-paket.php` und `public/veranstalter-download.php` für den persönlichen Veranstalter-Download. Alle anderen `.php`-Aufrufe sperrt die `.htaccess`. Die Zählung speichert Wochensummen und Monatssummen für externe Linkklicks in `audio/.statistik-intern/`. Die Buchungen und Pakete des Veranstalter-Downloads liegen in `audio/.veranstalter-intern/` (dieser Ordner unter `audio/` wird beim Veröffentlichen nicht geleert, direkte Abrufe liefert die `.htaccess` mit 403). Die Übersicht und die Verwaltung bleiben zu, solange in `src/statistik/passwort.hash` der Platzhalter steht. Beide Seiten nutzen denselben Benutzernamen und denselben Passwort-Hash. Eine Buchung verschickt keine E-Mail, bis sie in der Verwaltung ausdrücklich gesendet wird. Der Link gilt danach 72 Stunden und erlischt nach dem ersten vollständigen Download.

## Lokal ansehen

```bash
npm install
npm run dev        # Entwicklungsserver auf http://localhost:4321
npm run build      # erzeugt die fertige Website im Ordner dist/
```

## Inhalte pflegen

Änderungen laufen über Pull Requests: Branch, Pull Request, Merge, sobald `build` grün ist. `main` ist nicht geschützt, es gibt keine Pflicht-Checks. `content-guard` blockiert nichts, sondern weist mit Warnungen auf Sicherheitsrisiken hin (Server-Code, Technik-Dateien, fremde Scripts, Tracking usw.). Didi ist der Webmaster. Für seine Aufträge ist keine zusätzliche Freigabe durch einen Betreuer vorgesehen. Die Arbeitsweise und der Schutz von Kundendaten stehen in [AGENTS.md](AGENTS.md).

| Was | Wo |
| --- | --- |
| Telefon, E-Mail, Adresse, Navigation | `src/data/site.ts` |
| Repertoire (Songlisten) | `src/data/repertoire.ts` |
| Hörproben und YouTube-Videos | `src/data/media.ts`, MP3s in `public/audio/` |
| Anfrageformulare (Felder, Texte, Betreff) | `src/data/anfragen.ts`, eingebunden mit `<Anfrage typ="…" />` |
| Empfänger, Absender und Grenzen der Anfrageformulare | `public/anfrage.php` |
| Rückblick-Beiträge | `src/content/rueckblick/*.md` – neue Datei anlegen, Bild in `src/assets/rueckblick/` |
| Seitentexte | `src/pages/*.astro` |

## Veröffentlichen

Jeder Push auf `main` geht automatisch live (`.github/workflows/deploy.yml`): bauen, per rsync hochladen, danach prüft `scripts/smoke-test.sh` die Live-Seite. Schlägt etwas fehl, schickt GitHub eine Mail. Rückgängig machen: `git revert` und pushen.

- **Pull Requests** werden nur gebaut, ohne Zugriff auf Secrets.
- **Trockenlauf:** unter Actions → Build & Deploy → Run workflow; zeigt, was sich ändern würde.
- **Zugang:** `SSH_PRIVATE_KEY`, `SSH_HOST`, `SSH_PORT`, `SSH_USER` und `SSH_KNOWN_HOSTS` liegen als Secrets im GitHub-Environment `production` (nur Branch `main`). Keine Variablen verwenden: Die Actions-Logs dieses Repos sind öffentlich, und nur Secrets werden darin maskiert. Der Schlüssel ist auf dem Server auf den Webroot beschränkt.
- **Achtung:** rsync läuft mit `--delete`. Was nicht im Build liegt, wird im Webroot gelöscht (ausser `.well-known`). Dateien in `audio/` sind gegen Löschen geschützt: Eine aus dem Repo entfernte Hörprobe bleibt auf dem Server liegen und muss bei Bedarf per SFTP gelöscht werden.
- **Hörproben:** Sie liegen im Repo unter `public/audio/` (MP3 oder M4A, Dateiname in Kleinbuchstaben mit Bindestrichen, höchstens 15 MB) und werden mit jedem Deploy nach `audio/` im Webroot hochgeladen. Eintrag in `src/data/media.ts` nicht vergessen.

Von Hand geht es weiterhin per SFTP, dafür `.deploy.env.example` nach `.deploy.env` kopieren:

```bash
scripts/deploy.sh test     # Verbindung prüfen, Webroot auflisten
scripts/deploy.sh upload   # bauen und hochladen, fragt vorher nach
```

Der Varnish-Cache des Hosters ist deaktiviert, Änderungen sind also sofort sichtbar. Wird er wieder eingeschaltet: Er ignoriert sämtliche `Cache-Control`-Header (getestet: `no-store`, `private`, `s-maxage=0`), nur `Set-Cookie` umgeht ihn. Änderungen erscheinen dann erst, wenn der Cache im Controlpanel geleert wird oder abläuft: Webhosting → Webserver Einstellungen → Varnish → Verwalten.

Die `.htaccess` leitet alle alten WordPress-URLs per 301 auf die neuen Seiten um (wichtig für Google), sperrt `wp-admin`/`xmlrpc.php` und alle `.php`-Dateien ausser `anfrage.php`, `klick.php`, `statistik.php`, `veranstalter-paket.php` und `veranstalter-download.php` mit 410, sperrt den Abruf von `intern/` sowie von `audio/.statistik-intern/` und `audio/.veranstalter-intern/`, erzwingt HTTPS + www und setzt Sicherheits- und Cache-Header. Redirect-Ziele stehen absolut drin, weil der Webserver hinter dem Proxy des Hosters Schema und Port nicht kennt. Sie setzt einen Apache-Server mit `mod_rewrite` voraus.

## Anfrageformulare

Formulare werden nur beschrieben, nicht programmiert. `src/data/anfragen.ts` legt pro Formular Felder (feste Typen), Ton, Betreff und Danke-Text fest und wird beim Build mit zod geprüft (`src/lib/anfragen.ts`). Daraus entstehen:

- das Formular samt gemeinsamem Script (`src/components/Anfrage.astro`), ohne JavaScript per normalem POST,
- Danke- und Fehlerseiten unter `/anfrage/<typ>/danke/` und `/anfrage/<typ>/fehler/`,
- ein vorbereiteter mailto-Entwurf als Alternative,
- `dist/anfragen.json` (`src/pages/anfragen.json.ts`), die Whitelist für `anfrage.php`. Die `.htaccess` sperrt den Abruf von aussen.

`anfrage.php` kennt selbst keine Formulare mehr. Fest im Skript und nicht über die JSON änderbar sind Empfänger, Absender, erlaubte Feldtypen, Höchstlängen, Anzahl Felder, Rate-Limit, Honeypot und Origin-Prüfung. Der Betreff setzt sich nur aus dem festen Text und Werten aus Auswahllisten oder Datum zusammen. Neue Standardformulare lassen sich damit direkt in `src/data/anfragen.ts` ergänzen.
