<?php
// Gemeinsame Logik für die anonyme Klickzählung und die geschützte Übersicht.
// Besucher erreichen diese Datei nicht: die .htaccess sperrt sie, und ein direkter Aufruf endet hier.
//
// Gespeichert werden Wochen- und externe Monatssummen (ISO-Woche, Europe/Vienna) in
// audio/.statistik-intern/klicks.json im Webroot. Dort liegen auch die Sperre gegen
// doppelte Wochenmails und die Login-Bremse. Der Ordner steht unter /audio/, damit der
// bestehende rsync-Filter die Datei beim Veröffentlichen nicht löscht. Keine IP-Adresse,
// kein Besucher-Cookie, keine Kennung. Die Datendatei selbst liegt nicht im Repo.
//
// Der Zugang zur Übersicht ist der bcrypt-Hash in intern/passwort.hash (Quelle:
// src/statistik/passwort.hash). Solange dort der Platzhalter steht, gilt kein Passwort.

declare(strict_types=1);

const STATISTIK_EMPFAENGER = 'office@alpenexpress.at';
const STATISTIK_ABSENDER = 'website@alpenexpress.at';
const STATISTIK_COOKIE = 'ae_statistik';
const STATISTIK_COOKIE_PFAD = '/statistik/';
const STATISTIK_COOKIE_MAX_AGE = 2592000; // 30 Tage
const STATISTIK_BREMSE_MAX = 8;
const STATISTIK_BREMSE_FENSTER = 900;
const STATISTIK_TEMPO_MAX = 120;
const STATISTIK_EREIGNIS_STIL = 'stil-songliste';
const STATISTIK_EREIGNIS_ANFRAGE = 'anfrage-songliste';

if (PHP_SAPI !== 'cli' && realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === realpath(__FILE__)) {
    http_response_code(404);
    exit;
}

function statistikZeitzone(): DateTimeZone
{
    return new DateTimeZone('Europe/Vienna');
}

function statistikJetzt(): DateTimeImmutable
{
    return new DateTimeImmutable('now', statistikZeitzone());
}

function statistikIsoWoche(DateTimeImmutable $zeit): string
{
    return $zeit->setTimezone(statistikZeitzone())->format('o-\WW');
}

function statistikVorwoche(DateTimeImmutable $zeit): string
{
    return statistikIsoWoche($zeit->modify('-7 days'));
}

function statistikWocheZahl(string $woche): ?int
{
    if (preg_match('/^(\d{4})-W(\d{2})$/', $woche, $treffer) !== 1) {
        return null;
    }
    $wocheNr = (int) $treffer[2];
    if ($wocheNr < 1 || $wocheNr > 53) {
        return null;
    }
    return ((int) $treffer[1]) * 100 + $wocheNr;
}

function statistikDatum(DateTimeImmutable $tag): string
{
    $monate = [
        1 => 'Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni',
        'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
    ];
    return (int) $tag->format('j') . '. ' . $monate[(int) $tag->format('n')] . ' ' . $tag->format('Y');
}

function statistikWocheText(string $woche): ?array
{
    $zahl = statistikWocheZahl($woche);
    if ($zahl === null || preg_match('/^(\d{4})-W(\d{2})$/', $woche, $treffer) !== 1) {
        return null;
    }
    $montag = (new DateTimeImmutable('now', statistikZeitzone()))->setISODate((int) $treffer[1], (int) $treffer[2]);
    $sonntag = $montag->modify('+6 days');
    return [
        'nr' => (int) $treffer[2],
        'jahr' => (int) $treffer[1],
        'von' => statistikDatum($montag),
        'bis' => statistikDatum($sonntag),
    ];
}

function statistikStilSlug(string $name): string
{
    $name = strtr(trim($name), [
        'À' => 'A', 'Á' => 'A', 'Â' => 'A', 'Ä' => 'Ae', 'à' => 'a', 'á' => 'a', 'â' => 'a', 'ä' => 'ae',
        'È' => 'E', 'É' => 'E', 'Ê' => 'E', 'è' => 'e', 'é' => 'e', 'ê' => 'e',
        'Ì' => 'I', 'Í' => 'I', 'ì' => 'i', 'í' => 'i',
        'Ò' => 'O', 'Ó' => 'O', 'Ö' => 'Oe', 'ò' => 'o', 'ó' => 'o', 'ö' => 'oe',
        'Ù' => 'U', 'Ú' => 'U', 'Ü' => 'Ue', 'ù' => 'u', 'ú' => 'u', 'ü' => 'ue',
        'ß' => 'ss', '’' => '', "'" => '', '´' => '',
    ]);
    $name = strtolower($name);
    $name = preg_replace('/[^a-z0-9]+/', '-', $name) ?? '';
    return trim($name, '-');
}

function statistikStilKatalog(): array
{
    static $katalog = null;
    if (is_array($katalog)) {
        return $katalog;
    }
    $katalog = [];
    foreach ([
        'Après-Ski', 'Austropop', 'Balladen', 'Country', 'Disco', 'Evergreens',
        'Foxtrott / Discofox', 'Hardrock', 'Italo-Pop', 'Jive', 'Line Dance',
        'Neue Deutsche Welle', 'Oldies', 'Partymusik', 'Polka', 'Pop', 'Reggae',
        'Rock', 'Rock ’n’ Roll', 'Rumba', 'Schlager', 'Schweizer Mundart',
        'Tango', 'Tanzmusik', 'Volksmusik', 'Walzer',
    ] as $name) {
        $katalog[statistikStilSlug($name)] = $name;
    }
    return $katalog;
}

function statistikWebwurzel(): string
{
    $dokument = $_SERVER['DOCUMENT_ROOT'] ?? '';
    if (is_string($dokument)) {
        $dokument = rtrim(str_replace('\\', '/', $dokument), '/');
        if ($dokument !== '' && is_dir($dokument)) {
            return $dokument;
        }
    }
    return __DIR__;
}

function statistikDatenVerzeichnis(): string
{
    if (in_array(PHP_SAPI, ['cli', 'cli-server'], true)) {
        $ersatz = getenv('ALPENEXPRESS_STATISTIK_DIR');
        if (is_string($ersatz) && str_starts_with($ersatz, '/tmp/')) {
            return rtrim($ersatz, '/');
        }
    }
    return statistikWebwurzel() . '/audio/.statistik-intern';
}

function statistikSpeicherHinweis(): string
{
    return 'Die Zahlen können nicht gespeichert werden. Der Ordner audio/.statistik-intern auf dem Server ist nicht beschreibbar.';
}

function statistikHashDatei(): string
{
    if (in_array(PHP_SAPI, ['cli', 'cli-server'], true)) {
        $ersatz = getenv('ALPENEXPRESS_STATISTIK_HASH');
        if (is_string($ersatz) && str_starts_with($ersatz, '/tmp/') && is_file($ersatz)) {
            return $ersatz;
        }
    }
    return __DIR__ . '/intern/passwort.hash';
}

function statistikPasswortStatusAusText(string $roh): array
{
    $zeile = '';
    foreach (preg_split('/\R/u', $roh) ?: [] as $line) {
        $line = trim((string) $line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        $zeile = $line;
        break;
    }
    if ($zeile === '' || strcasecmp($zeile, 'PLATZHALTER') === 0) {
        return ['aktiv' => false, 'hash' => null, 'grund' => 'platzhalter'];
    }
    $info = password_get_info($zeile);
    if (($info['algoName'] ?? '') !== 'bcrypt') {
        return ['aktiv' => false, 'hash' => null, 'grund' => 'ungueltig'];
    }
    return ['aktiv' => true, 'hash' => $zeile, 'grund' => 'ok'];
}

function statistikPasswortStatus(): array
{
    $pfad = statistikHashDatei();
    if (!is_file($pfad) || !is_readable($pfad)) {
        return ['aktiv' => false, 'hash' => null, 'grund' => 'fehlt'];
    }
    $roh = file_get_contents($pfad);
    if (!is_string($roh)) {
        return ['aktiv' => false, 'hash' => null, 'grund' => 'fehlt'];
    }
    return statistikPasswortStatusAusText($roh);
}

function statistikLoginSchluessel(string $hash): string
{
    return hash('sha256', 'alpenexpress-statistik-login-v1|' . $hash, true);
}

function statistikToken(string $hash, int $jetzt): string
{
    $ablauf = $jetzt + STATISTIK_COOKIE_MAX_AGE;
    $signatur = hash_hmac('sha256', (string) $ablauf, statistikLoginSchluessel($hash));
    return $ablauf . '.' . $signatur;
}

function statistikTokenGueltig(string $token, string $hash, int $jetzt): bool
{
    $teile = explode('.', $token, 2);
    if (count($teile) !== 2 || preg_match('/^\d{1,12}$/', $teile[0]) !== 1) {
        return false;
    }
    $ablauf = (int) $teile[0];
    if ($ablauf <= $jetzt || $ablauf > $jetzt + STATISTIK_COOKIE_MAX_AGE + 120) {
        return false;
    }
    $signatur = hash_hmac('sha256', (string) $ablauf, statistikLoginSchluessel($hash));
    return hash_equals($signatur, $teile[1]);
}

function statistikCookieSetzen(string $token): string
{
    return 'Set-Cookie: ' . STATISTIK_COOKIE . '=' . rawurlencode($token)
        . '; Max-Age=' . STATISTIK_COOKIE_MAX_AGE
        . '; Path=' . STATISTIK_COOKIE_PFAD
        . '; Secure; HttpOnly; SameSite=Strict';
}

function statistikCookieLoeschen(): string
{
    return 'Set-Cookie: ' . STATISTIK_COOKIE . '=; Max-Age=0; Path=' . STATISTIK_COOKIE_PFAD
        . '; Secure; HttpOnly; SameSite=Strict';
}

function statistikUrsprungErlaubt(): bool
{
    $host = strtolower(explode(':', (string) ($_SERVER['HTTP_HOST'] ?? ''))[0]);
    if ($host === '') {
        return false;
    }
    $origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
    $referer = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));
    if ($origin === '' && $referer === '') {
        return false;
    }
    if ($origin !== '') {
        $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
        if ($originHost === '' || $originHost !== $host) {
            return false;
        }
    }
    $seite = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';
    if (is_string($seite) && $seite !== '' && $seite !== 'same-origin' && $seite !== 'none') {
        return false;
    }
    if ($referer !== '') {
        $refererHost = strtolower((string) parse_url($referer, PHP_URL_HOST));
        if ($refererHost === '' || $refererHost !== $host) {
            return false;
        }
    }
    return true;
}

function statistikDateiOeffnen()
{
    $verzeichnis = statistikDatenVerzeichnis();
    if (!is_dir($verzeichnis) && !@mkdir($verzeichnis, 0700, true) && !is_dir($verzeichnis)) {
        error_log('klickstatistik: Ablageordner nicht beschreibbar');
        return null;
    }
    umask(0077);
    $handle = @fopen($verzeichnis . '/klicks.json', 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        error_log('klickstatistik: Datendatei nicht sperrbar');
        if (is_resource($handle)) {
            fclose($handle);
        }
        return null;
    }
    return $handle;
}

function statistikDatenNorm(array $daten): array
{
    if (!isset($daten['wochen']) || !is_array($daten['wochen'])) {
        $daten['wochen'] = [];
    }
    if (!isset($daten['versendet']) || !is_array($daten['versendet'])) {
        $daten['versendet'] = [];
    }
    if (!isset($daten['mailVersuch']) || !is_array($daten['mailVersuch'])) {
        $daten['mailVersuch'] = [];
    }
    if (!isset($daten['tempo']) || !is_array($daten['tempo'])) {
        $daten['tempo'] = ['minute' => 0, 'zahl' => 0];
    }
    if (!isset($daten['bremse']) || !is_array($daten['bremse'])) {
        $daten['bremse'] = ['start' => 0, 'fehler' => 0, 'bis' => 0];
    }
    if (!isset($daten['start']) || !is_string($daten['start'])) {
        $daten['start'] = '';
    }
    if (!isset($daten['bereinigt']) || !is_array($daten['bereinigt'])) {
        $daten['bereinigt'] = [];
    }
    return $daten;
}

function statistikTestklickBereinigen(array &$daten): void
{
    if (($daten['bereinigt']['w50-stil-2026'] ?? '') !== '') {
        return;
    }
    $woche = '2026-W50';
    if (isset($daten['wochen'][$woche]) && is_array($daten['wochen'][$woche])) {
        $zahl = (int) ($daten['wochen'][$woche]['stilSongliste'] ?? 0);
        if ($zahl > 0) {
            $daten['wochen'][$woche]['stilSongliste'] = $zahl - 1;
        }
    }
    $daten['bereinigt']['w50-stil-2026'] = (new DateTimeImmutable('now', statistikZeitzone()))->format('c');
}

function statistikAendern(callable $fn): mixed
{
    $handle = statistikDateiOeffnen();
    if ($handle === null) {
        return null;
    }
    rewind($handle);
    $roh = stream_get_contents($handle);
    if (!is_string($roh)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return null;
    }
    if (trim($roh) === '') {
        $daten = statistikDatenNorm([]);
    } else {
        $decoded = json_decode($roh, true);
        if (!is_array($decoded)) {
            error_log('klickstatistik: Datendatei ungültig, nicht überschrieben');
            flock($handle, LOCK_UN);
            fclose($handle);
            return null;
        }
        $daten = statistikDatenNorm($decoded);
    }
    statistikTestklickBereinigen($daten);
    $ergebnis = $fn($daten);
    $json = json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_string($json) || rewind($handle) === false || ftruncate($handle, 0) === false || fwrite($handle, $json . "\n") === false) {
        error_log('klickstatistik: Datendatei nicht geschrieben');
        flock($handle, LOCK_UN);
        fclose($handle);
        return null;
    }
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    return $ergebnis;
}

function statistikLesen(): ?array
{
    $handle = statistikDateiOeffnen();
    if ($handle === null) {
        return null;
    }
    rewind($handle);
    $roh = stream_get_contents($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    if (!is_string($roh) || trim($roh) === '') {
        return statistikDatenNorm([]);
    }
    $decoded = json_decode($roh, true);
    if (!is_array($decoded)) {
        return null;
    }
    return statistikDatenNorm($decoded);
}

function statistikLeereWoche(): array
{
    return ['stilSongliste' => 0, 'anfrageSongliste' => 0, 'mitStil' => 0, 'stile' => []];
}

function statistikTempo(array &$daten, DateTimeImmutable $jetzt, string $zaehler = 'tempo'): bool
{
    $minute = intdiv($jetzt->getTimestamp(), 60);
    $tempo = is_array($daten[$zaehler] ?? null) ? $daten[$zaehler] : ['minute' => 0, 'zahl' => 0];
    if ((int) ($tempo['minute'] ?? 0) !== $minute) {
        $tempo = ['minute' => $minute, 'zahl' => 0];
    }
    if ((int) ($tempo['zahl'] ?? 0) >= STATISTIK_TEMPO_MAX) {
        $daten[$zaehler] = $tempo;
        return false;
    }
    $tempo['zahl'] = (int) $tempo['zahl'] + 1;
    $daten[$zaehler] = $tempo;
    return true;
}

function statistikStileNormalisieren(array $liste): array
{
    $katalog = statistikStilKatalog();
    $gesehen = [];
    foreach ($liste as $eintrag) {
        if (!is_string($eintrag) || strlen($eintrag) > 80) {
            continue;
        }
        $slug = statistikStilSlug($eintrag);
        if ($slug === '' || !isset($katalog[$slug]) || isset($gesehen[$slug])) {
            continue;
        }
        $gesehen[$slug] = true;
        if (count($gesehen) >= 8) {
            break;
        }
    }
    return array_keys($gesehen);
}

function statistikMailWirklich(string $betreff, string $text): bool
{
    if (!function_exists('mail')) {
        error_log('klickstatistik: mail() fehlt');
        return false;
    }
    $kopf = [
        'From: "Website Alpenexpress Partyband" <' . STATISTIK_ABSENDER . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    $gesendet = mail(
        STATISTIK_EMPFAENGER,
        '=?UTF-8?B?' . base64_encode($betreff) . '?=',
        chunk_split(base64_encode($text)),
        implode("\r\n", $kopf),
        '-f' . STATISTIK_EMPFAENGER
    );
    if (!$gesendet) {
        error_log('klickstatistik: mail() fehlgeschlagen');
    }
    return $gesendet;
}

function statistikTestmodusAktiv(): bool
{
    return ($_COOKIE['ae_statistik_testmodus'] ?? '') === '1';
}

function statistikSeitenliste(array $bucket, bool $monatspost): array
{
    $seiten = $bucket['seiten'] ?? [];
    $seiten = array_filter($seiten, static function ($anzahl, string $seite) use ($monatspost): bool {
        $istAusgabe = str_starts_with($seite, '/monatspost/') && $seite !== '/monatspost/';
        return !$monatspost || $istAusgabe;
    }, ARRAY_FILTER_USE_BOTH);
    ksort($seiten, SORT_STRING);
    arsort($seiten, SORT_NUMERIC);
    return $monatspost ? $seiten : array_slice($seiten, 0, 10, true);
}

function statistikMailInhalt(string $woche, array $bucket): array
{
    $text = statistikWocheText($woche);
    $nr = $text['nr'] ?? 0;
    $jahr = $text['jahr'] ?? 0;
    $von = $text['von'] ?? $woche;
    $bis = $text['bis'] ?? $woche;
    $stil = (int) ($bucket['stilSongliste'] ?? 0);
    $anfrage = (int) ($bucket['anfrageSongliste'] ?? 0);
    $aufrufe = $bucket['seitenaufrufe'] ?? 'keine Messdaten';
    $versendet = $bucket['auftrittsanfragen'] ?? 'keine Messdaten';
    $seiten = $bucket['seiten'] ?? null;
    $seitenzahl = static function (string $pfad) use ($seiten): string {
        if (!is_array($seiten)) {
            return 'keine Messdaten';
        }
        return (string) ((int) ($seiten[$pfad] ?? 0) + (int) ($seiten[rtrim($pfad, '/')] ?? 0));
    };
    $zeilen = [
        'Wochenübersicht der anonymen Klickzählung',
        'Woche ' . $nr . '/' . $jahr . ' (' . $von . ' bis ' . $bis . ')',
        '',
        'Seitenaufrufe: ' . $aufrufe,
        'Versendete Auftrittsanfragen: ' . $versendet,
        'Songliste öffnen: ' . $stil,
        'Wunschtitel anfragen: ' . $anfrage,
        '',
        'Künstlerseiten – Seitenaufrufe',
        'Didi Martin: ' . $seitenzahl('/didi-martin/'),
        'Roy-Black-Hommage: ' . $seitenzahl('/roy-black/'),
        '',
        'Gespeichert werden nur Summen. Keine Namen, keine IP-Adressen und keine Statistik-Cookies für Besucher.',
        '',
        'Die Übersicht steht unter https://www.alpenexpress.at/statistik/',
    ];
    $zeilen[] = '';
    $zeilen[] = 'Klicks auf externe Links (ab Einführung der Erweiterung)';
    $extern = statistikExterneListe($bucket['externeLinks'] ?? []);
    if (!$extern) {
        $zeilen[] = 'Keine externen Klicks erfasst.';
    }
    foreach ($extern as $name => $anzahl) {
        $zeilen[] = $name . ': ' . $anzahl;
    }
    if (isset($bucket['seiten'])) {
        foreach ([false => 'Meistbesuchte Seiten', true => 'Monatspost-Ausgaben'] as $monatspost => $titel) {
            $zeilen[] = '';
            $zeilen[] = $titel;
            $liste = statistikSeitenliste($bucket, (bool) $monatspost);
            if ($liste === []) {
                $zeilen[] = 'Keine Aufrufe erfasst.';
            }
            foreach ($liste as $seite => $anzahl) {
                $zeilen[] = ($seite === '/' ? 'Startseite' : $seite) . ': ' . $anzahl;
            }
        }
        $zeilen[] = '';
        $zeilen[] = 'Aufrufe je Seite werden ab Einführung der Erweiterung erfasst.';
    }
    return [
        'betreff' => 'Klickstatistik Alpenexpress, Woche ' . $nr . '/' . $jahr,
        'text' => implode("\n", $zeilen),
    ];
}

function statistikWochenmail(array &$daten, DateTimeImmutable $jetzt, callable $senden): bool
{
    $aktuell = statistikIsoWoche($jetzt);
    if ($daten['start'] === '') {
        $daten['start'] = $aktuell;
    }
    $vorher = statistikVorwoche($jetzt);
    $startZahl = statistikWocheZahl($daten['start']);
    $vorherZahl = statistikWocheZahl($vorher);
    if ($startZahl === null || $vorherZahl === null || $vorherZahl < $startZahl) {
        return false;
    }
    if (isset($daten['versendet'][$vorher])) {
        return false;
    }
    $versuch = (int) ($daten['mailVersuch'][$vorher] ?? 0);
    if ($versuch > $jetzt->getTimestamp()) {
        return false;
    }
    $inhalt = statistikMailInhalt($vorher, is_array($daten['wochen'][$vorher] ?? null) ? $daten['wochen'][$vorher] : []);
    if ($senden($inhalt['betreff'], $inhalt['text']) !== true) {
        $daten['mailVersuch'][$vorher] = $jetzt->getTimestamp() + 3600;
        return false;
    }
    $daten['versendet'][$vorher] = $jetzt->format('c');
    unset($daten['mailVersuch'][$vorher]);
    return true;
}


function statistikExterneZiele(): array
{
    return [
        'ziel-1' => 'Artisten für dich',
        'ziel-2' => 'Rheintal24 – Tanzabend im Sternen',
        'ziel-3' => 'Facebook',
        'ziel-4' => 'Instagram',
        'ziel-5' => 'YouTube – Alpenexpress-Kanal',
        'ziel-6' => 'YouTube – Adieu Cherie',
        'ziel-7' => 'YouTube – Bleib bei mir',
        'ziel-8' => 'YouTube – California Blue',
        'ziel-9' => 'YouTube – Ich denk an dich',
        'ziel-10' => 'WhatsApp – Kontakt',
        'ziel-11' => 'WhatsApp – Seite teilen',
        'ziel-12' => 'Google – Bewertung',
        'ziel-13' => 'Google – Datenschutz',
        'ziel-14' => 'WhatsApp – Datenschutz',
        'ziel-15' => 'Österreichische Datenschutzbehörde',
        'ziel-16' => 'PVÖ – Martinifeier Nüziders',
        'ziel-17' => 'Rheintaler – Grümpelturnier',
        'ziel-18' => 'SPÖ Bludenz – Kaffeekränzle',
        'ziel-19' => 'Feuerwehr Lorüns – Alpenexpress Duo',
        'ziel-20' => 'Feuerwehr Lorüns – Fest',
        'ziel-21' => 'MeinBezirk – Martinifeier',
        'ziel-22' => 'MeinBezirk – Rosenmontagsparty',
        'ziel-23' => 'Orell Füssli – CD',
        'ziel-24' => 'Thalia – CD',
        'ziel-25' => 'Tyrolis – CD',
        'ziel-26' => 'VOL.at – Martinifeier',
        'ziel-27' => 'RZG – Feuerwehr Lorüns',
        'email' => 'E-Mail-Klicks',
        'telefon' => 'Telefon-Klicks',
        'termin' => 'Terminprüfung geöffnet',
        'audio' => 'Hörprobe gestartet',
        'video' => 'Video gestartet',
        'weitere' => 'Weitere externe Links',
    ];
}

function statistikExterneListe(array $summen): array
{
    $liste = [];
    foreach (statistikExterneZiele() as $id => $name) {
        if (isset($summen[$id]) && (int) $summen[$id] > 0) {
            $liste[$name] = (int) $summen[$id];
        }
    }
    arsort($liste, SORT_NUMERIC);
    return $liste;
}

function statistikExternZaehlen(string $ziel, ?DateTimeImmutable $jetzt = null): string
{
    if (!isset(statistikExterneZiele()[$ziel])) {
        return 'ungueltig';
    }
    if (statistikTestmodusAktiv()) {
        return 'ok';
    }
    $jetzt ??= statistikJetzt();
    $jetzt = $jetzt->setTimezone(statistikZeitzone());
    $status = statistikAendern(function (array &$daten) use ($ziel, $jetzt): string {
        if (!statistikTempo($daten, $jetzt, 'tempoExtern')) {
            return 'tempo';
        }
        $woche = statistikIsoWoche($jetzt);
        $monat = $jetzt->format('Y-m');
        $bucket = $daten['wochen'][$woche] ?? statistikLeereWoche();
        $bucket['externeLinks'][$ziel] = (int) ($bucket['externeLinks'][$ziel] ?? 0) + 1;
        $daten['wochen'][$woche] = $bucket;
        $daten['externeMonate'][$monat][$ziel] = (int) ($daten['externeMonate'][$monat][$ziel] ?? 0) + 1;
        return 'ok';
    });
    return $status ?? 'speicher';
}

function statistikEreignisZaehlen(string $ereignis, array $stile, ?DateTimeImmutable $jetzt = null, ?callable $senden = null): string
{
    if ($ereignis !== STATISTIK_EREIGNIS_STIL && $ereignis !== STATISTIK_EREIGNIS_ANFRAGE) {
        return 'ungueltig';
    }
    $jetzt ??= statistikJetzt();
    $senden ??= 'statistikMailWirklich';
    $status = statistikAendern(function (array &$daten) use ($ereignis, $jetzt, $senden): string {
        if (!statistikTempo($daten, $jetzt)) {
            return 'tempo';
        }
        $woche = statistikIsoWoche($jetzt);
        if ($daten['start'] === '') {
            $daten['start'] = $woche;
        }
        if (!isset($daten['wochen'][$woche]) || !is_array($daten['wochen'][$woche])) {
            $daten['wochen'][$woche] = statistikLeereWoche();
        }
        if ($ereignis === STATISTIK_EREIGNIS_STIL) {
            $daten['wochen'][$woche]['stilSongliste'] = (int) $daten['wochen'][$woche]['stilSongliste'] + 1;
        } else {
            $daten['wochen'][$woche]['anfrageSongliste'] = (int) $daten['wochen'][$woche]['anfrageSongliste'] + 1;
        }
        statistikWochenmail($daten, $jetzt, $senden);
        return 'ok';
    });
    if ($status === null) {
        return 'speicher';
    }
    return $status;
}

function statistikWochenzahlErhoehen(string $feld, ?DateTimeImmutable $jetzt = null, ?string $seite = null): void
{
    if (statistikTestmodusAktiv()) {
        return;
    }
    $jetzt ??= statistikJetzt();
    statistikAendern(function (array &$daten) use ($feld, $jetzt, $seite): void {
        if ($feld === 'seitenaufrufe' && !statistikTempo($daten, $jetzt, 'tempoSeitenaufrufe')) {
            return;
        }
        $woche = statistikIsoWoche($jetzt);
        $bucket = $daten['wochen'][$woche] ?? statistikLeereWoche();
        $bucket += ['seitenaufrufe' => 0, 'auftrittsanfragen' => 0];
        $bucket[$feld]++;
        $monat = $jetzt->format('Y-m');
        $daten['monate'][$monat][$feld] = (int) ($daten['monate'][$monat][$feld] ?? 0) + 1;
        if ($feld === 'seitenaufrufe' && $seite !== null && (isset($daten['monate'][$monat]['seiten'][$seite]) || count($daten['monate'][$monat]['seiten'] ?? []) < 500)) {
            $daten['monate'][$monat]['seiten'][$seite] = (int) ($daten['monate'][$monat]['seiten'][$seite] ?? 0) + 1;
        }
        if ($feld === 'seitenaufrufe' && $seite !== null) {
            $bucket['seiten'] ??= [];
            if (isset($bucket['seiten'][$seite]) || count($bucket['seiten']) < 500) {
                $bucket['seiten'][$seite] = (int) ($bucket['seiten'][$seite] ?? 0) + 1;
            }
        }
        $daten['wochen'][$woche] = $bucket;
    });
}

function statistikZeitText(string $iso): string
{
    try {
        $zeit = (new DateTimeImmutable($iso))->setTimezone(statistikZeitzone());
    } catch (Exception $e) {
        return '';
    }
    return statistikDatum($zeit) . ' um ' . $zeit->format('H:i') . ' Uhr';
}

function statistikMailStand(?array $daten, ?DateTimeImmutable $jetzt = null): array
{
    $jetzt ??= statistikJetzt();
    $vorher = statistikVorwoche($jetzt);
    $text = statistikWocheText($vorher);
    $wann = '';
    if (is_array($daten) && is_string($daten['versendet'][$vorher] ?? null)) {
        $wann = statistikZeitText($daten['versendet'][$vorher]);
    }
    return ['woche' => $text, 'versendet' => $wann];
}

function statistikMonatsmail(array &$daten, DateTimeImmutable $jetzt, callable $senden): void
{
    $monat = $jetzt->modify('first day of last month')->format('Y-m');
    if (isset($daten['monatsmail'][$monat]) || !isset($daten['monate'][$monat])) return;
    if (($daten['monatsversuch'][$monat] ?? 0) > $jetzt->getTimestamp()) return;
    $bucket = $daten['monate'][$monat];
    $vor = $jetzt->modify('first day of last month')->modify('-1 month')->format('Y-m');
    $zeilen = ['Monatsrückblick Alpenexpress: ' . $monat, 'Nur erfasste Summen; Einführungsmonat möglicherweise unvollständig.'];
    foreach (['seitenaufrufe'=>'Seitenaufrufe','auftrittsanfragen'=>'Versendete Auftrittsanfragen'] as $key=>$label) {
        $zeilen[] = $label . ': ' . ($bucket[$key] ?? 'keine Messdaten') . ' | Vormonat: ' . ($daten['monate'][$vor][$key] ?? 'keine Messdaten');
    }
    $seiten = $bucket['seiten'] ?? [];
    arsort($seiten, SORT_NUMERIC);
    $zeilen[] = 'Seiten nach Aufrufen (nicht erfasste Seiten fehlen):';
    foreach ($seiten as $seite=>$zahl) $zeilen[] = $seite . ': ' . $zahl;
    $zeilen[] = 'Kontakt- und Medienklicks sowie externe Links:';
    foreach (statistikExterneZiele() as $id=>$name) {
        $zeilen[] = $name . ': ' . ($daten['externeMonate'][$monat][$id] ?? 0) . ' | Vormonat: ' . ($daten['externeMonate'][$vor][$id] ?? 'keine Messdaten');
    }
    $zeilen[] = 'Auswertung: stark besuchte Seiten als Einstieg nutzen; schwach besuchte Inhalte auf Auffindbarkeit und Buchungsnutzen prüfen. Klicks sind keine Buchungen.';
    if ($senden('Monatsrückblick Alpenexpress ' . $monat, implode("\n", $zeilen))) {
        $daten['monatsmail'][$monat] = $jetzt->format('c');
    } else {
        $daten['monatsversuch'][$monat] = $jetzt->getTimestamp() + 3600;
    }
}

function statistikWochenmailAnstossen(?DateTimeImmutable $jetzt = null, ?callable $senden = null): bool
{
    $jetzt ??= statistikJetzt();
    $senden ??= 'statistikMailWirklich';
    $status = statistikAendern(function (array &$daten) use ($jetzt, $senden): bool {
        statistikMonatsmail($daten, $jetzt, $senden);
        return statistikWochenmail($daten, $jetzt, $senden);
    });
    return $status === true;
}

function statistikBenutzerPasst(string $name): bool
{
    $name = trim($name);
    if ($name === '' || strlen($name) > 40) {
        return false;
    }
    return hash_equals(hash('sha256', 'didi'), hash('sha256', $name));
}

function statistikAnmeldung(string $benutzer, string $passwort, int $jetzt): string
{
    $status = statistikPasswortStatus();
    if ($status['aktiv'] !== true || !is_string($status['hash'])) {
        return 'inaktiv';
    }
    if (strlen($benutzer) > 80 || strlen($passwort) < 1 || strlen($passwort) > 200) {
        return 'falsch';
    }
    $hash = $status['hash'];
    $ergebnis = statistikAendern(function (array &$daten) use ($benutzer, $passwort, $jetzt, $hash): string {
        $bis = (int) ($daten['bremse']['bis'] ?? 0);
        if ($bis > $jetzt) {
            return 'gesperrt';
        }
        $start = (int) ($daten['bremse']['start'] ?? 0);
        if ($jetzt - $start > STATISTIK_BREMSE_FENSTER) {
            $daten['bremse'] = ['start' => $jetzt, 'fehler' => 0, 'bis' => 0];
        }
        if (statistikBenutzerPasst($benutzer) && password_verify($passwort, $hash)) {
            $daten['bremse'] = ['start' => $jetzt, 'fehler' => 0, 'bis' => 0];
            return 'ok';
        }
        $fehler = (int) ($daten['bremse']['fehler'] ?? 0) + 1;
        $neuBis = $fehler >= STATISTIK_BREMSE_MAX ? $jetzt + STATISTIK_BREMSE_FENSTER : 0;
        $daten['bremse'] = [
            'start' => (int) ($daten['bremse']['start'] ?? $jetzt),
            'fehler' => $fehler,
            'bis' => $neuBis,
        ];
        return $neuBis > 0 ? 'gesperrt' : 'falsch';
    });
    if ($ergebnis === null) {
        return 'speicher';
    }
    return $ergebnis;
}

function statistikSelbsttest(): int
{
    $fehler = 0;
    $pruefe = function (bool $ok, string $name) use (&$fehler): void {
        if ($ok) {
            echo "ok      {$name}\n";
            return;
        }
        $fehler++;
        echo "FEHLER  {$name}\n";
    };

    $quelle = dirname(__DIR__) . '/src/statistik/passwort.hash';
    if (is_file($quelle)) {
        $text = file_get_contents($quelle);
        $platzhalter = is_string($text) ? statistikPasswortStatusAusText($text) : ['aktiv' => false, 'grund' => ''];
        if (is_string($text) && str_contains($text, 'PLATZHALTER')) {
            $pruefe($platzhalter['aktiv'] === false && $platzhalter['grund'] === 'platzhalter', 'Platzhalter lehnt Anmeldung ab');
        } else {
            $pruefe($platzhalter['aktiv'] === true && $platzhalter['grund'] === 'ok', 'Hashdatei ist ein bcrypt-Hash');
        }
    }

    $basis = sys_get_temp_dir() . '/ae-webwurzel-' . bin2hex(random_bytes(2));
    mkdir($basis, 0700);
    $_SERVER['DOCUMENT_ROOT'] = $basis;
    putenv('ALPENEXPRESS_STATISTIK_DIR');
    $webPfad = statistikDatenVerzeichnis();
    $pruefe($webPfad === $basis . '/audio/.statistik-intern', 'Zählordner liegt unter audio/.statistik-intern');
    $pruefe(!str_contains($webPfad, '/home/alpenexpress/statistik'), 'kein fester Ordner ausserhalb des Webroots');
    unset($_SERVER['DOCUMENT_ROOT']);
    rmdir($basis);

    $dir = sys_get_temp_dir() . '/ae-klick-' . bin2hex(random_bytes(4));
    $hashDatei = $dir . '/passwort.hash';
    $mailDatei = $dir . '/wochenmail.txt';
    mkdir($dir, 0700, true);
    $passwort = bin2hex(random_bytes(18));
    $hash = password_hash($passwort, PASSWORD_BCRYPT);
    file_put_contents($hashDatei, $hash . "\n");
    putenv('ALPENEXPRESS_STATISTIK_DIR=' . $dir);
    putenv('ALPENEXPRESS_STATISTIK_HASH=' . $hashDatei);

    $aktiv = statistikPasswortStatus();
    $pruefe($aktiv['aktiv'] === true && is_string($aktiv['hash']), 'bcrypt-Hash wird erkannt');
    $pruefe(statistikAnmeldung('jemand', $passwort, time()) === 'falsch', 'falscher Benutzername');
    $pruefe(statistikAnmeldung('didi', $passwort . 'x', time()) === 'falsch', 'falsches Passwort');
    $pruefe(statistikAnmeldung('didi', $passwort, time()) === 'ok', 'richtige Anmeldung');

    $jetzt = time();
    $token = statistikToken($aktiv['hash'], $jetzt);
    $pruefe(statistikTokenGueltig($token, $aktiv['hash'], $jetzt + 10) === true, 'Login-Token gilt');
    $pruefe(statistikTokenGueltig($token, $aktiv['hash'], $jetzt + STATISTIK_COOKIE_MAX_AGE + 5) === false, 'Login-Token läuft nach 30 Tagen ab');
    $anderer = password_hash($passwort, PASSWORD_BCRYPT);
    $pruefe(statistikTokenGueltig($token, $anderer, $jetzt + 10) === false, 'neuer Hash macht alte Logins ungültig');
    $cookie = statistikCookieSetzen($token);
    $pruefe(str_contains($cookie, 'Path=/statistik/; Secure; HttpOnly; SameSite=Strict'), 'Cookie nur für /statistik/ und geschützt');
    $pruefe(str_contains($cookie, 'Max-Age=2592000'), 'Cookie hält 30 Tage');
    $pruefe(str_contains(statistikCookieLoeschen(), 'Max-Age=0; Path=/statistik/; Secure; HttpOnly; SameSite=Strict'), 'Abmelden löscht nur dieses Cookie');
    $pruefe(!str_contains($cookie, $passwort), 'Cookie enthält das Passwort nicht');

    $tz = statistikZeitzone();
    $silvester = new DateTimeImmutable('2026-12-31 12:00:00', $tz);
    $januar = new DateTimeImmutable('2027-01-04 12:00:00', $tz);
    $pruefe(statistikIsoWoche($silvester) === $silvester->format('o-\WW'), 'ISO-Woche Silvester');
    $pruefe(
        (statistikWocheZahl(statistikIsoWoche($silvester)) ?? 0) < (statistikWocheZahl(statistikIsoWoche($januar)) ?? 0),
        'ISO-Woche über den Jahreswechsel'
    );
    $pruefe(statistikVorwoche($januar) === statistikIsoWoche($januar->modify('-7 days')), 'Vorwoche');
    $pruefe(statistikStilSlug('Après-Ski') === 'apres-ski', 'Stil Après-Ski');
    $pruefe(statistikStilSlug('Rock ’n’ Roll') === 'rock-n-roll', 'Stil Rock ’n’ Roll');
    $pruefe(isset(statistikStilKatalog()['schlager']), 'Stil Schlager');

    $mails = 0;
    $senden = function (string $betreff, string $text) use (&$mails, $mailDatei): bool {
        $mails++;
        return file_put_contents($mailDatei, "BETREFF: {$betreff}\n\n{$text}\n") !== false;
    };
    $montag = (new DateTimeImmutable('2026-11-30 12:00:00', $tz));
    $pruefe(statistikEreignisZaehlen(STATISTIK_EREIGNIS_STIL, ['Schlager', 'Rock', '<script>'], $montag, $senden) === 'ok', 'Klick Songliste zählen');
    $pruefe(statistikEreignisZaehlen(STATISTIK_EREIGNIS_ANFRAGE, [], $montag, $senden) === 'ok', 'Klick Anfrage zählen');
    $pruefe(statistikEreignisZaehlen('alles', [], $montag, $senden) === 'ungueltig', 'fremdes Ereignis abgelehnt');
    $daten = statistikLesen();
    $woche = statistikIsoWoche($montag);
    $bucket = is_array($daten['wochen'][$woche] ?? null) ? $daten['wochen'][$woche] : [];
    $pruefe((int) ($bucket['stilSongliste'] ?? 0) === 1, 'Summe Songliste ist 1');
    $pruefe((int) ($bucket['anfrageSongliste'] ?? 0) === 1, 'Summe Anfrage ist 1');
    $pruefe(!isset($bucket['stile']['schlager']) && !isset($bucket['stile']['script']), 'Stile werden nicht mehr gespeichert');
    $rohDaten = (string) file_get_contents($dir . '/klicks.json');
    $pruefe(!preg_match('/"ip"|REMOTE_ADDR|passwort|localStorage/i', $rohDaten), 'keine IP und kein Passwort in der Datei');
    $pruefe($mails === 0, 'in der ersten Woche geht keine Mail raus');

    $pruefe(statistikExternZaehlen('ziel-1', $montag) === 'ok', 'Externer Partnerlink zählt');
    $pruefe(statistikExternZaehlen('ziel-2', $montag) === 'ok', 'Externer Presselink zählt');
    $dezember = $montag->modify('+1 day');
    $pruefe(statistikExternZaehlen('ziel-1', $dezember) === 'ok', 'Externer Klick am Monatswechsel');
    $pruefe(statistikExternZaehlen('https://fremd.example/?person=123', $montag) === 'ungueltig', 'Keine freien Ziel-URLs');
    $_COOKIE['ae_statistik_testmodus'] = '1';
    $pruefe(statistikExternZaehlen('ziel-1', $montag) === 'ok', 'Testmodus zählt nicht');
    unset($_COOKIE['ae_statistik_testmodus']);
    $externDaten = statistikLesen();
    $pruefe(($externDaten['wochen'][$woche]['externeLinks']['ziel-1'] ?? 0) === 2, 'Wochensumme über Monatswechsel');
    $pruefe(($externDaten['externeMonate']['2026-11']['ziel-1'] ?? 0) === 1 && ($externDaten['externeMonate']['2026-12']['ziel-1'] ?? 0) === 1, 'Getrennte Kalendermonate');
    $pruefe(($externDaten['wochen'][$woche]['externeLinks']['ziel-2'] ?? 0) === 1, 'Ziele separat zählen');
    $naechste = $montag->modify('+7 days');
    $pruefe(statistikWochenmailAnstossen($naechste, $senden) === true, 'Vorwoche wird einmal verschickt');
    $pruefe(statistikWochenmailAnstossen($naechste, $senden) === false, 'dieselbe Woche geht nicht ein zweites Mal raus');
    $pruefe($mails === 1 && is_file($mailDatei), 'Wochenmail nur als Datei, ohne mail()');
    $mail = (string) file_get_contents($mailDatei);
    $pruefe(str_starts_with($mail, 'BETREFF: Klickstatistik Alpenexpress, Woche '), 'Betreff der Wochenmail');
    $pruefe(str_contains($mail, 'Artisten für dich: 2'), 'Wochenmail enthält externe Ziele');
    $pruefe(str_contains($mail, 'Songliste öffnen: 1'), 'Mail enthält die Songliste');
    $pruefe(str_contains($mail, 'Wunschtitel anfragen: 1'), 'Mail enthält die Anfrage');
    $pruefe(!str_contains($mail, 'Schlager') && !str_contains($mail, 'Stilwahl'), 'Mail nennt keine Stile');
    $pruefe(!str_contains($mail, $passwort), 'Mail enthält kein Passwort');
    copy($mailDatei, sys_get_temp_dir() . '/klick-wochenmail-beispiel.txt');

    // Die Künstlerseiten unabhängig vom Rang in der Wochenmail prüfen.
    $testseiten = [];
    for ($i = 1; $i <= 10; $i++) {
        $testseiten["/test-{$i}/"] = 20;
    }
    $testseiten['/didi-martin/'] = 7;
    $testseiten['/roy-black/'] = 3;
    $testmail = statistikMailInhalt($woche, ['seiten' => $testseiten])['text'];
    $pruefe(str_contains($testmail, "Didi Martin: 7\nRoy-Black-Hommage: 3\n"), 'Beide Künstlerseiten auch ausserhalb der Top Ten');
    $pruefe(!str_contains($testmail, '/didi-martin/:') && str_contains($testmail, '/test-10/: 20'), 'Top Ten bleiben unverändert');
    $testmail = statistikMailInhalt($woche, ['seiten' => ['/didi-martin/' => 1]])['text'];
    $pruefe(str_contains($testmail, "Didi Martin: 1\nRoy-Black-Hommage: 0\n"), 'Keine Aufrufe als Null anzeigen');
    $testmail = statistikMailInhalt($woche, [])['text'];
    $pruefe(str_contains($testmail, "Didi Martin: keine Messdaten\nRoy-Black-Hommage: keine Messdaten\n"), 'Fehlende Messdaten von null Aufrufen unterscheiden');

    $beispielWoche = statistikIsoWoche($montag);
    $beispiel = statistikAendern(function (array &$daten) use ($beispielWoche): string {
        $daten['wochen'][$beispielWoche] = [
            'stilSongliste' => 12,
            'anfrageSongliste' => 4,
            'mitStil' => 10,
            'stile' => ['schlager' => 7, 'rock' => 3],
        ];
        unset($daten['versendet'][$beispielWoche]);
        return 'ok';
    });
    $pruefe($beispiel === 'ok', 'Beispielzahlen einsetzen');
    $vorschauZeit = $montag->modify('+7 days');
    $mailsVorher = $mails;
    $pruefe(statistikWochenmailAnstossen($vorschauZeit, $senden) === true, 'Beispielmail schreiben');
    $pruefe($mails === $mailsVorher + 1, 'Beispielmail ohne echten Versand');
    copy($mailDatei, sys_get_temp_dir() . '/klick-wochenmail-beispiel.txt');

    $_SERVER['HTTP_HOST'] = 'www.alpenexpress.at';
    $_SERVER['HTTP_ORIGIN'] = 'https://www.alpenexpress.at';
    $_SERVER['HTTP_SEC_FETCH_SITE'] = 'same-origin';
    unset($_SERVER['HTTP_REFERER']);
    $pruefe(statistikUrsprungErlaubt() === true, 'gleiche Website ist erlaubt');
    $_SERVER['HTTP_ORIGIN'] = 'https://example.test';
    $pruefe(statistikUrsprungErlaubt() === false, 'fremde Website ist gesperrt');
    $_SERVER['HTTP_ORIGIN'] = '';
    $_SERVER['HTTP_SEC_FETCH_SITE'] = 'cross-site';
    $pruefe(statistikUrsprungErlaubt() === false, 'Cross-Site ist gesperrt');
    $_SERVER['HTTP_ORIGIN'] = '';
    $_SERVER['HTTP_REFERER'] = '';
    $_SERVER['HTTP_SEC_FETCH_SITE'] = '';
    $pruefe(statistikUrsprungErlaubt() === false, 'ohne Origin und Referer abgelehnt');
    $_SERVER['HTTP_REFERER'] = 'https://www.alpenexpress.at/repertoire/';
    $pruefe(statistikUrsprungErlaubt() === true, 'Referer der eigenen Website reicht');

    $bereinigung = statistikAendern(function (array &$daten): string {
        $daten['wochen']['2026-W50'] = ['stilSongliste' => 2, 'anfrageSongliste' => 5, 'mitStil' => 0, 'stile' => []];
        unset($daten['bereinigt']['w50-stil-2026']);
        return 'ok';
    });
    $pruefe($bereinigung === 'ok', 'Testklick vorbereiten');
    $pruefe(statistikAendern(function (array &$daten): string {
        return 'ok';
    }) === 'ok', 'Testklick einmal abziehen');
    $nachBereinigung = statistikLesen();
    $woche50 = is_array($nachBereinigung['wochen']['2026-W50'] ?? null) ? $nachBereinigung['wochen']['2026-W50'] : [];
    $pruefe((int) ($woche50['stilSongliste'] ?? 0) === 1, 'Songliste in Woche 50 um eins kleiner');
    $pruefe((int) ($woche50['anfrageSongliste'] ?? 0) === 5, 'andere Zähler bleiben');
    statistikAendern(function (array &$daten): string {
        return 'ok';
    });
    $nochmal = statistikLesen();
    $woche50b = is_array($nochmal['wochen']['2026-W50'] ?? null) ? $nochmal['wochen']['2026-W50'] : [];
    $pruefe((int) ($woche50b['stilSongliste'] ?? 0) === 1, 'Bereinigung läuft nur einmal');

    $gesperrt = false;
    for ($i = 0; $i < STATISTIK_BREMSE_MAX; $i++) {
        $stand = statistikAnmeldung('didi', 'falsch', $jetzt + 100 + $i);
        $gesperrt = $stand === 'gesperrt';
    }
    $pruefe($gesperrt === true, 'nach acht Fehlversuchen ist die Anmeldung gebremst');
    $pruefe(statistikAnmeldung('didi', $passwort, $jetzt + 200) === 'gesperrt', 'während der Bremse gilt auch das richtige Passwort nicht');

    putenv('ALPENEXPRESS_STATISTIK_DIR');
    putenv('ALPENEXPRESS_STATISTIK_HASH');
    if (is_file($hashDatei)) {
        unlink($hashDatei);
    }
    if (is_file($dir . '/klicks.json')) {
        unlink($dir . '/klicks.json');
    }
    if (is_file($mailDatei)) {
        unlink($mailDatei);
    }
    @rmdir($dir);

    if ($fehler > 0) {
        echo "Selbsttest: {$fehler} Fehler\n";
        return 1;
    }
    echo "Selbsttest in Ordnung\n";
    return 0;
}

if (PHP_SAPI === 'cli' && realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === realpath(__FILE__)) {
    $befehl = $argv[1] ?? '';
    if ($befehl === 'selbsttest') {
        exit(statistikSelbsttest());
    }
    if ($befehl === 'wochenmail') {
        $ziel = '';
        foreach ($argv as $arg) {
            if (is_string($arg) && str_starts_with($arg, '--dry-run=')) {
                $ziel = substr($arg, 10);
            }
        }
        if ($ziel === '' || !str_starts_with($ziel, '/tmp/')) {
            fwrite(STDERR, "Nur als Trockenlauf: php klick-daten.php wochenmail --dry-run=/tmp/datei.txt\n");
            exit(2);
        }
        $daten = statistikLesen();
        if ($daten === null) {
            fwrite(STDERR, "Keine lesbare Zählung.\n");
            exit(1);
        }
        $inhalt = statistikMailInhalt(statistikVorwoche(statistikJetzt()), is_array($daten['wochen'][statistikVorwoche(statistikJetzt())] ?? null) ? $daten['wochen'][statistikVorwoche(statistikJetzt())] : []);
        $geschrieben = file_put_contents($ziel, "BETREFF: {$inhalt['betreff']}\n\n{$inhalt['text']}\n");
        if ($geschrieben === false) {
            fwrite(STDERR, "Datei nicht geschrieben.\n");
            exit(1);
        }
        echo "Trockenlauf geschrieben, keine Mail versendet.\n";
        exit(0);
    }
    if ($befehl === 'wochenmail-senden') {
        $gesendet = statistikWochenmailAnstossen();
        echo $gesendet ? "Wochenmail verschickt.\n" : "Keine neue Wochenmail. Entweder schon verschickt, oder es gibt noch keine Vorwoche.\n";
        exit(0);
    }
    fwrite(STDERR, "Aufruf: php klick-daten.php selbsttest | wochenmail --dry-run=/tmp/datei.txt | wochenmail-senden\n");
    exit(2);
}
