<?php
// Persönlicher Veranstalter-Download.
// Buchungen und Pakete liegen in audio/.veranstalter-intern/ im Webroot.
// Die .htaccess dort und die Regel in der Haupt-.htaccess liefern 403 für direkte Abrufe.
// PHP liest den Ordner. Der rsync-Filter P /audio/*** löscht die Buchungen beim Veröffentlichen nicht.
//
// Ein Link wird vorbereitet und ist erst gültig, wenn Didi ihn freigibt oder ausdrücklich sendet.
// Ab diesem Zeitpunkt gilt er 72 Stunden. Die Seite anzusehen verbraucht ihn nicht.
// Nur ein vollständig übertragener Download verbraucht ihn. Ein Abbruch bleibt wiederholbar.
// mail() läuft nie aus der Kommandozeile und nie ohne das ausdrückliche Okay im Aufruf.

declare(strict_types=1);

require_once __DIR__ . '/veranstalter-plakat.php';

const VERANSTALTER_GUELTIG_SEKUNDEN = 259200; // 72 Stunden
const VERANSTALTER_COOKIE = 'ae_veranstalter';
const VERANSTALTER_COOKIE_PFAD = '/veranstalter-paket/';
const VERANSTALTER_COOKIE_MAX_AGE = 43200; // 12 Stunden
const VERANSTALTER_BREMSE_MAX = 8;
const VERANSTALTER_BREMSE_FENSTER = 900;
const VERANSTALTER_MAIL_AN = 'office@alpenexpress.at';

if (PHP_SAPI !== 'cli' && realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === realpath(__FILE__)) {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/klick-daten.php';

function veranstalterNameFrei(?DateTimeImmutable $jetzt = null): bool
{
    return ($jetzt ?? veranstalterJetzt()) >= new DateTimeImmutable('2027-01-01T00:00:00+01:00');
}

function veranstalterPakete(): array
{
    return [
        'solo' => 'Solo',
        'duo' => 'Didi und Silvio – Alpenexpress Duo',
        'duo-alex' => veranstalterNameFrei() ? 'Didi und Alex – Alpenexpress Duo' : 'Duo mit Didi Martin und Gitarre',
        'trio' => 'Trio',
        'roy-black' => 'Didi Martin – Roy-Black-Hommage',
    ];
}

function veranstalterJetzt(): DateTimeImmutable
{
    return new DateTimeImmutable('now', new DateTimeZone('Europe/Vienna'));
}

function veranstalterBasis(): string
{
    if (in_array(PHP_SAPI, ['cli', 'cli-server'], true)) {
        $ersatz = getenv('ALPENEXPRESS_VERANSTALTER_DIR');
        if (is_string($ersatz) && str_starts_with($ersatz, '/tmp/') && is_dir($ersatz)) {
            return rtrim($ersatz, '/');
        }
    }
    return statistikWebwurzel() . '/audio/.veranstalter-intern';
}

function veranstalterSicherstellen(string $pfad): string
{
    if (!is_dir($pfad) && !@mkdir($pfad, 0700, true) && !is_dir($pfad)) {
        return '';
    }
    return $pfad;
}

function veranstalterBuchungenDir(): string
{
    return veranstalterSicherstellen(veranstalterBasis() . '/buchungen');
}

function veranstalterZeile(string $wert, int $max): ?string
{
    $wert = trim($wert);
    if (preg_match('/\A[^\p{C}]{1,' . $max . '}\z/u', $wert) !== 1) {
        return null;
    }
    return $wert;
}

function veranstalterEmailGueltig(string $email): bool
{
    if ($email === '' || strlen($email) > 200 || preg_match('/[\s,;<>]/', $email) === 1) {
        return false;
    }
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function veranstalterDatumGueltig(string $datum): bool
{
    $tag = DateTimeImmutable::createFromFormat('!Y-m-d', $datum, new DateTimeZone('Europe/Vienna'));
    return $tag !== false && $tag->format('Y-m-d') === $datum;
}

function veranstalterDatumText(string $datum): string
{
    $tag = DateTimeImmutable::createFromFormat('!Y-m-d', $datum, new DateTimeZone('Europe/Vienna'));
    if ($tag === false) {
        return $datum;
    }
    return $tag->format('d.m.Y');
}

function veranstalterBuchungGueltig(array $daten): bool
{
    $paket = $daten['paket'] ?? '';
    $token = $daten['token'] ?? '';
    $name = $daten['veranstalter'] ?? '';
    $email = $daten['email'] ?? '';
    $ort = $daten['ort'] ?? '';
    $datum = $daten['datum'] ?? '';
    $beginn = $daten['beginn'] ?? '';
    if (!is_string($paket) || !isset(veranstalterPakete()[$paket])) {
        return false;
    }
    if (!is_string($token) || preg_match('/\A[a-f0-9]{64}\z/', $token) !== 1) {
        return false;
    }
    if (!is_string($name) || veranstalterZeile($name, 200) !== $name) {
        return false;
    }
    if (!is_string($email) || !veranstalterEmailGueltig($email)) {
        return false;
    }
    if (!is_string($ort) || veranstalterZeile($ort, 200) !== $ort) {
        return false;
    }
    if (!is_string($datum) || !veranstalterDatumGueltig($datum)) {
        return false;
    }
    return is_string($beginn) && preg_match('/\A(?:[01][0-9]|2[0-3]):[0-5][0-9]\z/', $beginn) === 1;
}

function veranstalterStatus(array $daten, DateTimeImmutable $jetzt): string
{
    if (!veranstalterBuchungGueltig($daten)) {
        return 'ungueltig';
    }
    $verbraucht = $daten['verbrauchtAm'] ?? '';
    if (is_string($verbraucht) && $verbraucht !== '') {
        return 'verbraucht';
    }
    $frei = $daten['freigegebenAm'] ?? '';
    if (!is_string($frei) || $frei === '') {
        return 'nicht-freigegeben';
    }
    $start = date_create_immutable($frei);
    if ($start === false) {
        return 'ungueltig';
    }
    if ($jetzt->getTimestamp() >= $start->getTimestamp() + VERANSTALTER_GUELTIG_SEKUNDEN) {
        return 'abgelaufen';
    }
    return 'ok';
}

function veranstalterHinweis(string $status): string
{
    return match ($status) {
        'nicht-freigegeben' => 'Dieser Downloadlink ist noch nicht freigeschaltet.',
        'abgelaufen' => 'Dieser Downloadlink ist abgelaufen. Er gilt höchstens 72 Stunden nach dem Versand.',
        'verbraucht' => 'Dieser Downloadlink wurde schon verwendet. Nach dem ersten vollständigen Download ist er verbraucht.',
        'paket' => 'Das Paket ist gerade nicht verfügbar. Bitte schreib an office@alpenexpress.at.',
        default => 'Dieser Downloadlink ist nicht gültig.',
    };
}

function veranstalterHttpStatus(string $status): int
{
    return match ($status) {
        'ok' => 200,
        'nicht-freigegeben' => 403,
        'abgelaufen', 'verbraucht' => 410,
        'paket' => 503,
        default => 404,
    };
}

function veranstalterRestsekunden(array $daten, DateTimeImmutable $jetzt): ?int
{
    if (veranstalterStatus($daten, $jetzt) !== 'ok') {
        return null;
    }
    $start = date_create_immutable((string) $daten['freigegebenAm']);
    if ($start === false) {
        return null;
    }
    $rest = $start->getTimestamp() + VERANSTALTER_GUELTIG_SEKUNDEN - $jetzt->getTimestamp();
    return max(0, $rest);
}

function veranstalterStatusSatz(array $daten, DateTimeImmutable $jetzt): string
{
    $status = veranstalterStatus($daten, $jetzt);
    if ($status === 'ok') {
        $rest = veranstalterRestsekunden($daten, $jetzt) ?? 0;
        $stunden = intdiv($rest, 3600);
        $minuten = intdiv($rest % 3600, 60);
        return 'Freigegeben. Noch ' . $stunden . ' Stunden und ' . $minuten . ' Minuten.';
    }
    return match ($status) {
        'nicht-freigegeben' => 'Vorbereitet. Noch nicht verschickt und noch nicht gültig.',
        'abgelaufen' => 'Abgelaufen. Die 72 Stunden sind vorbei.',
        'verbraucht' => 'Verbraucht. Der Download wurde vollständig abgeschlossen.',
        default => 'Unklar. Bitte die Buchung prüfen oder neu anlegen.',
    };
}

function veranstalterEsc(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function veranstalterDatei(string $id): ?string
{
    if (preg_match('/\A[a-f0-9]{64}\z/', $id) !== 1) {
        return null;
    }
    $dir = veranstalterBuchungenDir();
    if ($dir === '') {
        return null;
    }
    $pfad = $dir . '/' . $id . '.json';
    return is_file($pfad) ? $pfad : null;
}

function veranstalterLesen(string $pfad): ?array
{
    $fh = fopen($pfad, 'rb');
    if ($fh === false || !flock($fh, LOCK_SH)) {
        if (is_resource($fh)) {
            fclose($fh);
        }
        return null;
    }
    $roh = stream_get_contents($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    if (!is_string($roh) || trim($roh) === '') {
        return null;
    }
    $daten = json_decode($roh, true);
    return is_array($daten) ? $daten : null;
}

function veranstalterMitSperre(string $pfad, callable $fn): ?bool
{
    $fh = fopen($pfad, 'c+');
    if ($fh === false || !flock($fh, LOCK_EX)) {
        if (is_resource($fh)) {
            fclose($fh);
        }
        return null;
    }
    rewind($fh);
    $roh = stream_get_contents($fh);
    $daten = is_string($roh) ? json_decode($roh, true) : null;
    if (!is_array($daten)) {
        flock($fh, LOCK_UN);
        fclose($fh);
        return null;
    }
    $schreiben = $fn($daten) === true;
    if (!$schreiben) {
        flock($fh, LOCK_UN);
        fclose($fh);
        return false;
    }
    $json = json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_string($json) || rewind($fh) === false || ftruncate($fh, 0) === false || fwrite($fh, $json . "\n") === false) {
        flock($fh, LOCK_UN);
        fclose($fh);
        return null;
    }
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return true;
}

function veranstalterFuerToken(string $token): ?array
{
    if (preg_match('/\A[a-f0-9]{64}\z/', $token) !== 1) {
        return null;
    }
    $id = hash('sha256', $token);
    $pfad = veranstalterDatei($id);
    if ($pfad === null) {
        return null;
    }
    $daten = veranstalterLesen($pfad);
    $gespeichert = is_array($daten) ? ($daten['token'] ?? '') : '';
    if (!is_array($daten) || !is_string($gespeichert) || !hash_equals($gespeichert, $token)) {
        return null;
    }
    $daten['_id'] = $id;
    $daten['_pfad'] = $pfad;
    return $daten;
}

function veranstalterListe(): array
{
    $dir = veranstalterBuchungenDir();
    if ($dir === '') {
        return [];
    }
    $liste = [];
    foreach (glob($dir . '/*.json') ?: [] as $pfad) {
        if (!is_string($pfad)) {
            continue;
        }
        $daten = veranstalterLesen($pfad);
        if ($daten === null) {
            continue;
        }
        $id = basename($pfad, '.json');
        if (preg_match('/\A[a-f0-9]{64}\z/', $id) !== 1) {
            continue;
        }
        $daten['_id'] = $id;
        $liste[] = $daten;
    }
    usort($liste, static function (array $a, array $b): int {
        return strcmp((string) ($b['erstelltAm'] ?? ''), (string) ($a['erstelltAm'] ?? ''));
    });
    return $liste;
}

function veranstalterVertragsnummerGueltig(string $nummer): bool
{
    return preg_match('/\A[0-9]{6}\z/', $nummer) === 1;
}

function veranstalterFuerVertragsnummer(string $nummer): ?array
{
    if (!veranstalterVertragsnummerGueltig($nummer)) {
        return null;
    }
    foreach (veranstalterListe() as $buchung) {
        $gespeichert = $buchung['vertragsnummer'] ?? null;
        if (is_string($gespeichert) && hash_equals($gespeichert, $nummer)) {
            return $buchung;
        }
    }
    return null;
}

function veranstalterMitVertragsnummerAnlegen(array $eingabe, DateTimeImmutable $jetzt): ?array
{
    $nummer = $eingabe['vertragsnummer'] ?? null;
    if (!is_string($nummer) || !veranstalterVertragsnummerGueltig($nummer)) {
        return null;
    }
    return veranstalterZustandAendern('vertragsnummer-anlegen', static function (array &$zustand) use ($eingabe, $nummer, $jetzt): ?array {
        if (veranstalterFuerVertragsnummer($nummer) !== null) {
            return null;
        }
        return veranstalterAnlegen($eingabe, $jetzt);
    });
}

function veranstalterPruefungAnfordern(array $eingabe, DateTimeImmutable $jetzt): ?array
{
    return veranstalterZustandAendern('pruefanfragen', static function (array &$zustand) use ($eingabe, $jetzt): ?array {
        $zeit = $jetzt->getTimestamp();
        if ($zeit - (int) ($zustand['start'] ?? 0) >= 900) {
            $zustand = ['start' => $zeit, 'fehler' => 0];
        }
        if ((int) ($zustand['fehler'] ?? 0) >= 12) {
            return null;
        }
        $zustand['fehler'] = (int) ($zustand['fehler'] ?? 0) + 1;
        $eingabe['selbstErfasst'] = true;
        return veranstalterMitVertragsnummerAnlegen($eingabe, $jetzt);
    });
}

function veranstalterVertragsnummerEinloesen(string $nummer, DateTimeImmutable $jetzt): ?string
{
    if (!veranstalterVertragsnummerGueltig($nummer)) {
        return null;
    }
    return veranstalterZustandAendern('vertragsnummer-versuche', static function (array &$zustand) use ($nummer, $jetzt): ?string {
        $zeit = $jetzt->getTimestamp();
        if ($zeit - (int) ($zustand['start'] ?? 0) >= 900) {
            $zustand = ['start' => $zeit, 'fehler' => 0];
        }
        if ((int) ($zustand['fehler'] ?? 0) >= 8) {
            return null;
        }
        $buchung = veranstalterFuerVertragsnummer($nummer);
        if ($buchung !== null && veranstalterStatus($buchung, $jetzt) === 'ok') {
            return $buchung['token'];
        }
        $zustand['fehler'] = (int) ($zustand['fehler'] ?? 0) + 1;
        return null;
    });
}

function veranstalterPaketPfad(string $paket): ?string
{
    if (!isset(veranstalterPakete()[$paket])) {
        return null;
    }
    $eltern = realpath(veranstalterBasis() . '/pakete');
    $pfad = realpath(veranstalterBasis() . '/pakete/' . $paket);
    if ($eltern === false || $pfad === false) {
        return null;
    }
    if ($pfad !== $eltern . DIRECTORY_SEPARATOR . $paket) {
        return null;
    }
    return $pfad;
}

function veranstalterAnlegen(array $eingabe, DateTimeImmutable $jetzt): ?array
{
    $paket = $eingabe['paket'] ?? '';
    if (!is_string($paket) || veranstalterPaketPfad($paket) === null) {
        return null;
    }
    $name = veranstalterZeile(is_string($eingabe['veranstalter'] ?? null) ? $eingabe['veranstalter'] : '', 200);
    $ort = veranstalterZeile(is_string($eingabe['ort'] ?? null) ? $eingabe['ort'] : '', 200);
    $email = is_string($eingabe['email'] ?? null) ? trim($eingabe['email']) : '';
    $datum = is_string($eingabe['datum'] ?? null) ? trim($eingabe['datum']) : '';
    $beginn = is_string($eingabe['beginn'] ?? null) ? trim($eingabe['beginn']) : '';
    if ($name === null || $ort === null || !veranstalterEmailGueltig($email) || !veranstalterDatumGueltig($datum)) {
        return null;
    }
    if (preg_match('/\A(?:[01][0-9]|2[0-3]):[0-5][0-9]\z/', $beginn) !== 1) {
        return null;
    }
    $dir = veranstalterBuchungenDir();
    if ($dir === '') {
        return null;
    }
    $token = bin2hex(random_bytes(32));
    $id = hash('sha256', $token);
    $pfad = $dir . '/' . $id . '.json';
    $record = [
        'v' => 1,
        'token' => $token,
        'vertragsnummer' => $eingabe['vertragsnummer'] ?? null,
        'selbstErfasst' => ($eingabe['selbstErfasst'] ?? false) === true,
        'paket' => $paket,
        'veranstalter' => $name,
        'email' => $email,
        'ort' => $ort,
        'motto' => is_string($eingabe['motto'] ?? null) ? (veranstalterZeile($eingabe['motto'], 100) ?? '') : '',
        'adresse' => is_string($eingabe['adresse'] ?? null) ? (veranstalterZeile($eingabe['adresse'], 120) ?? '') : '',
        'eintritt' => is_string($eingabe['eintritt'] ?? null) ? (veranstalterZeile($eingabe['eintritt'], 120) ?? '') : '',
        'veranstaltung' => is_string($eingabe['veranstaltung'] ?? null) ? (veranstalterZeile($eingabe['veranstaltung'], 160) ?? '') : '',
        'datum' => $datum,
        'beginn' => $beginn,
        'erstelltAm' => $jetzt->format('c'),
        'freigegebenAm' => '',
        'emailGesendetAm' => '',
        'verbrauchtAm' => '',
    ];
    $alt = umask(0077);
    $fh = fopen($pfad, 'x');
    umask($alt);
    if ($fh === false) {
        return null;
    }
    $json = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_string($json) || fwrite($fh, $json . "\n") === false) {
        fclose($fh);
        @unlink($pfad);
        return null;
    }
    fflush($fh);
    fclose($fh);
    $record['_id'] = $id;
    $record['_pfad'] = $pfad;
    return $record;
}

function veranstalterFreigeben(string $id, DateTimeImmutable $jetzt): string
{
    $pfad = veranstalterDatei($id);
    if ($pfad === null) {
        return 'unbekannt';
    }
    $code = 'unbekannt';
    $geschrieben = veranstalterMitSperre($pfad, static function (array &$daten) use ($jetzt, &$code): bool {
        if (!veranstalterBuchungGueltig($daten) || ($daten['selbstErfasst'] ?? false) === true) {
            $code = 'unbekannt';
            return false;
        }
        if (is_string($daten['freigegebenAm'] ?? null) && $daten['freigegebenAm'] !== '') {
            $code = 'schon';
            return false;
        }
        $daten['freigegebenAm'] = $jetzt->format('c');
        $code = 'neu';
        return true;
    });
    if ($geschrieben === null) {
        return 'speicher';
    }
    return $code;
}

function veranstalterLoeschen(string $id): bool
{
    $pfad = veranstalterDatei($id);
    if ($pfad === null) {
        return false;
    }
    $fh = fopen($pfad, 'c+');
    if ($fh === false || !flock($fh, LOCK_EX)) {
        if (is_resource($fh)) {
            fclose($fh);
        }
        return false;
    }
    $ok = unlink($pfad);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
}

function veranstalterOeffentlicheUrl(string $token): string
{
    $host = strtolower((string) preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
    if ($host !== 'www.alpenexpress.at' && $host !== 'alpenexpress.at') {
        $host = 'www.alpenexpress.at';
    }
    return 'https://' . $host . '/veranstalter-download.php?zugang=' . $token;
}

function veranstalterLinkWennFrei(array $daten): ?string
{
    $frei = $daten['freigegebenAm'] ?? '';
    $token = $daten['token'] ?? '';
    $id = $daten['_id'] ?? '';
    if (!is_string($frei) || $frei === '' || !is_string($token) || !is_string($id)) {
        return null;
    }
    if (hash('sha256', $token) !== $id) {
        return null;
    }
    return veranstalterOeffentlicheUrl($token);
}

function veranstalterMailInhalt(array $buchung, string $url): array
{
    $titel = veranstalterPakete()[$buchung['paket']] ?? '';
    $text = 'Hallo ' . $buchung['veranstalter'] . ",\n\n"
        . "hier ist der persönliche Link zu den Logos, Pressefotos und Texten für deinen Auftritt.\n\n"
        . $url . "\n\n"
        . "Der Link gilt 72 Stunden ab dieser E-Mail. Die Seite anzusehen verbraucht ihn nicht. "
        . "Nach dem ersten vollständig abgeschlossenen Download ist er verbraucht. "
        . "Wenn ein Download abbricht, kannst du es innerhalb der 72 Stunden noch einmal versuchen.\n\n"
        . 'Paket: ' . $titel . "\n"
        . 'Ort: ' . $buchung['ort'] . "\n"
        . 'Datum: ' . veranstalterDatumText((string) $buchung['datum']) . "\n"
        . 'Beginn: ab ' . $buchung['beginn'] . " Uhr\n\n"
        . "Freundliche Grüsse\nAlpenexpress Partyband\nDidi Martin\n";
    return [
        'betreff' => 'Dein Veranstalterpaket – ' . $titel,
        'text' => $text,
    ];
}

function veranstalterMailWirklich(string $an, string $betreff, string $text): bool
{
    if (in_array(PHP_SAPI, ['cli', 'phpdbg', 'cli-server'], true)) {
        error_log('veranstalter: kein mail() aus der Kommandozeile');
        return false;
    }
    if (!veranstalterEmailGueltig($an) || !function_exists('mail')) {
        error_log('veranstalter: mail() nicht möglich');
        return false;
    }
    $kopf = [
        'From: "Alpenexpress Partyband" <' . VERANSTALTER_MAIL_AN . '>',
        'Reply-To: ' . VERANSTALTER_MAIL_AN,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    $gesendet = mail(
        $an,
        '=?UTF-8?B?' . base64_encode($betreff) . '?=',
        chunk_split(base64_encode($text)),
        implode("\r\n", $kopf),
        '-f' . VERANSTALTER_MAIL_AN
    );
    if (!$gesendet) {
        error_log('veranstalter: mail() fehlgeschlagen');
    }
    return $gesendet;
}

function veranstalterVerschicken(string $id, bool $okay, DateTimeImmutable $jetzt, callable $senden): string
{
    if ($okay !== true) {
        return 'kein-okay';
    }
    $pfad = veranstalterDatei($id);
    if ($pfad === null) {
        return 'unbekannt';
    }
    $daten = veranstalterLesen($pfad);
    if ($daten === null || !veranstalterBuchungGueltig($daten)) {
        return 'unbekannt';
    }
    if ($daten['paket'] !== 'roy-black' && veranstalterPlakatPdf($daten) === null) {
        return 'plakat-fehler';
    }
    $inhalt = veranstalterMailInhalt($daten, veranstalterOeffentlicheUrl($daten['token']));
    if ($senden($daten['email'], $inhalt['betreff'], $inhalt['text']) !== true) {
        return 'mail-fehler';
    }
    $code = 'gesendet';
    $geschrieben = veranstalterMitSperre($pfad, static function (array &$aktuell) use ($jetzt, &$code): bool {
        if (!veranstalterBuchungGueltig($aktuell)) {
            return false;
        }
        if (!is_string($aktuell['freigegebenAm'] ?? null) || $aktuell['freigegebenAm'] === '') {
            $aktuell['freigegebenAm'] = $jetzt->format('c');
            $code = 'gesendet';
        } else {
            $code = 'nochmal';
        }
        $aktuell['emailGesendetAm'] = $jetzt->format('c');
        return true;
    });
    if ($geschrieben !== true) {
        return 'speicher';
    }
    return $code;
}

function veranstalterAnkuendigung(array $buchung): string
{
    $titel = veranstalterPakete()[$buchung['paket']] ?? '';
    return $titel . "\n\n"
        . 'Ort: ' . $buchung['ort'] . "\n"
        . 'Datum: ' . veranstalterDatumText((string) $buchung['datum']) . "\n"
        . 'Beginn: ab ' . $buchung['beginn'] . " Uhr\n\n"
        . "Wir freuen uns auf euren Besuch!\n\n"
        . "Alpenexpress Partyband\nDidi Martin\n";
}

function veranstalterTempAufraeumen(): void
{
    $dir = veranstalterBasis() . '/tmp';
    if (!is_dir($dir)) {
        return;
    }
    $grenze = time() - 86400;
    foreach (glob($dir . '/paket-*.zip') ?: [] as $alt) {
        if (!is_string($alt)) {
            continue;
        }
        $zeit = filemtime($alt);
        if ($zeit !== false && $zeit < $grenze) {
            @unlink($alt);
        }
    }
}

function veranstalterPressefoto(array $buchung): ?string
{
    $fotos = match ($buchung['paket'] ?? '') {
        'solo' => ['standard' => 'didi-martin-solo.jpg'],
        'duo' => ['standard' => 'silvio-bass.webp', 'lederhosen' => 'duo-silvio-lederhosen.webp'],
        'duo-alex' => ['standard' => 'alpenexpress-duo-gitarre.webp', 'lederhosen' => 'duo-alex-lederhosen.webp'],
        'trio' => ['standard' => 'trio-hemd.webp', 'lederhosen' => 'trio-lederhosen.webp'],
        'roy-black' => ['standard' => 'roy-black-frau-mit-herz.webp'],
        default => [],
    };
    return $fotos[veranstalterFotomotiv($buchung)] ?? $fotos['standard'] ?? null;
}

function veranstalterFotomotiv(array $buchung): string
{
    return $buchung['fotomotiv'] ?? (stripos((string) ($buchung['veranstaltung'] ?? ''), 'oktoberfest') !== false
        ? 'lederhosen' : 'standard');
}

function veranstalterFotoAuswaehlen(string $id, string $motiv): bool
{
    $pfad = veranstalterDatei($id);
    if ($pfad === null || !in_array($motiv, ['standard', 'lederhosen'], true)) {
        return false;
    }
    return veranstalterMitSperre($pfad, static function (array &$buchung) use ($motiv): bool {
        if (($buchung['freigegebenAm'] ?? '') !== ''
            || !in_array($buchung['paket'] ?? '', ['duo', 'duo-alex', 'trio'], true)) {
            return false;
        }
        $buchung['fotomotiv'] = $motiv;
        return true;
    }) === true;
}

function veranstalterZipErstellen(array $buchung, DateTimeImmutable $jetzt): ?string
{
    if (veranstalterStatus($buchung, $jetzt) !== 'ok') {
        return null;
    }
    if (!class_exists(ZipArchive::class)) {
        return null;
    }
    $quelle = veranstalterPaketPfad((string) $buchung['paket']);
    if ($quelle === null) {
        return null;
    }
    veranstalterTempAufraeumen();
    $tmpDir = veranstalterSicherstellen(veranstalterBasis() . '/tmp');
    if ($tmpDir === '') {
        return null;
    }
    $alt = umask(0077);
    $tmp = $tmpDir . '/paket-' . bin2hex(random_bytes(16)) . '.zip';
    $leer = fopen($tmp, 'x');
    umask($alt);
    if ($leer === false) {
        return null;
    }
    fclose($leer);
    $zip = new ZipArchive();
    if ($zip->open($tmp, ZipArchive::OVERWRITE) !== true) {
        @unlink($tmp);
        return null;
    }
    $quelleNorm = str_replace('\\', '/', $quelle);
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($quelle, FilesystemIterator::SKIP_DOTS)
    );
    $foto = veranstalterPressefoto($buchung);
    $vorStart = !veranstalterNameFrei($jetzt);
    $fotoImZip = $vorStart && $foto === 'duo-alex-lederhosen.webp' ? 'duo-gitarre-lederhosen.webp' : $foto;
    $dateiliste = [];
    foreach ($iterator as $datei) {
        if (!$datei instanceof SplFileInfo || !$datei->isFile()) {
            continue;
        }
        $name = $datei->getFilename();
        if ($name === '' || str_starts_with($name, '.')) {
            continue;
        }
        $real = realpath($datei->getPathname());
        if ($real === false || !str_starts_with(str_replace('\\', '/', $real), $quelleNorm . '/')) {
            continue;
        }
        $relativ = substr(str_replace('\\', '/', $real), strlen($quelleNorm) + 1);
        if (!is_string($relativ) || $relativ === '' || str_contains($relativ, '..') || str_starts_with($relativ, '/')) {
            continue;
        }
        if (in_array($relativ, ['Ankuendigung.txt', '00-Paketinhalt.txt'], true)
            || str_starts_with($relativ, '.plakat/')
            || (str_starts_with($relativ, 'Pressefotos/') && $relativ !== 'Pressefotos/' . $foto)) {
            continue;
        }
        if ($fotoImZip !== $foto && $relativ === 'Pressefotos/' . $foto) {
            $relativ = 'Pressefotos/' . $fotoImZip;
        }
        $angabe = $relativ;
        if (str_starts_with($relativ, 'Pressefotos/')) {
            $bild = @getimagesize($real);
            if (is_array($bild)) {
                $angabe .= ' (' . $bild[0] . ' × ' . $bild[1] . ' Pixel)';
            }
        }
        $dateiliste[] = $angabe;
        if ($relativ === 'Texte/Pressetext.txt' && $foto !== null) {
            $pressetext = file_get_contents($real);
            if ($vorStart && is_string($pressetext) && in_array($buchung['paket'], ['duo-alex', 'trio'], true)) {
                $pressetext = str_replace(
                    ['live im Duo – Didi und Alex', 'Didi Martin und Alex.', 'Alex an der Gitarre'],
                    ['live im Duo', 'Didi Martin und den Gitarristen.', 'der Gitarrist'],
                    $pressetext
                );
            }
            if (!is_string($pressetext) || $zip->addFromString($relativ,
                str_replace(['silvio-bass.webp', 'alpenexpress-duo-gitarre.webp'], $fotoImZip, $pressetext)) !== true) {
                $zip->close();
                @unlink($tmp);
                return null;
            }
            continue;
        }
        if ($zip->addFile($real, $relativ) !== true) {
            $zip->close();
            @unlink($tmp);
            return null;
        }
    }
    if ($buchung['paket'] !== 'roy-black') {
        $plakat = veranstalterPlakatPdf($buchung);
        if ($plakat === null || $zip->addFromString('Plakat-A2.pdf', $plakat) !== true) {
            $zip->close();
            @unlink($tmp);
            return null;
        }
        $dateiliste[] = 'Plakat-A2.pdf – Veranstaltungsplakat, A2 (42 × 59,4 cm)';
    }
    $dateiliste[] = 'Ankuendigung.txt – Ort, Datum und Beginn des Auftritts';
    sort($dateiliste);
    $beilage = "Vielen Dank für den Download!\n\n"
        . "In diesem Paket erhältst du:\n" . implode("\n", $dateiliste) . "\n";
    if ($zip->addFromString('Ankuendigung.txt', veranstalterAnkuendigung($buchung)) !== true
        || $zip->addFromString('00-Paketinhalt.txt', $beilage) !== true
        || $zip->close() !== true) {
        @unlink($tmp);
        return null;
    }
    return $tmp;
}

function veranstalterStrom(string $pfad, callable $schreiben, callable $abbruch, int $block = 8192): array
{
    $groesse = filesize($pfad);
    if (!is_int($groesse) || $groesse < 1) {
        return ['gesendet' => 0, 'groesse' => is_int($groesse) ? $groesse : 0, 'vollstaendig' => false];
    }
    $in = fopen($pfad, 'rb');
    if ($in === false) {
        return ['gesendet' => 0, 'groesse' => $groesse, 'vollstaendig' => false];
    }
    $gesendet = 0;
    while (!feof($in)) {
        if ($abbruch() === true) {
            break;
        }
        $stueck = fread($in, max(1, $block));
        if (!is_string($stueck) || $stueck === '') {
            break;
        }
        $schreiben($stueck);
        $gesendet += strlen($stueck);
        if ($abbruch() === true) {
            break;
        }
    }
    fclose($in);
    return [
        'gesendet' => $gesendet,
        'groesse' => $groesse,
        'vollstaendig' => $abbruch() !== true && $gesendet === $groesse,
    ];
}

function veranstalterVerbindungWeg(): bool
{
    return connection_aborted() === 1 || connection_status() !== CONNECTION_NORMAL;
}

function veranstalterIstDownload(string $methode, array $post): bool
{
    return strtoupper($methode) === 'POST' && (($post['download'] ?? '') === '1');
}

function veranstalterVerbrauchen(string $pfad, DateTimeImmutable $jetzt): bool
{
    $geschrieben = veranstalterMitSperre($pfad, static function (array &$daten) use ($jetzt): bool {
        if (veranstalterStatus($daten, $jetzt) !== 'ok') {
            return false;
        }
        $daten['verbrauchtAm'] = $jetzt->format('c');
        return true;
    });
    return $geschrieben === true;
}

function veranstalterDownloadBestaetigen(array $buchung, DateTimeImmutable $jetzt): void
{
    $paket = veranstalterPakete()[$buchung['paket']];
    $text = "Ein Veranstalterpaket wurde vollständig heruntergeladen.\n\n"
        . 'Veranstalter: ' . $buchung['veranstalter'] . "\n"
        . 'Paket: ' . $paket . "\n"
        . 'Auftritt: ' . $buchung['ort'] . ', ' . veranstalterDatumText($buchung['datum'])
        . ', ab ' . $buchung['beginn'] . " Uhr\n"
        . 'Download: ' . $jetzt->format('d.m.Y, H:i') . " Uhr\n";
    veranstalterMailWirklich(VERANSTALTER_MAIL_AN, 'Veranstalterpaket heruntergeladen', $text);
}

function veranstalterLoginSchluessel(string $hash): string
{
    return hash('sha256', 'alpenexpress-veranstalter-login-v1|' . $hash, true);
}

function veranstalterToken(string $hash, int $jetzt): string
{
    $ablauf = $jetzt + VERANSTALTER_COOKIE_MAX_AGE;
    $signatur = hash_hmac('sha256', (string) $ablauf, veranstalterLoginSchluessel($hash));
    return $ablauf . '.' . $signatur;
}

function veranstalterTokenGueltig(string $token, string $hash, int $jetzt): bool
{
    $teile = explode('.', $token, 2);
    if (count($teile) !== 2 || preg_match('/^\d{1,12}$/', $teile[0]) !== 1) {
        return false;
    }
    $ablauf = (int) $teile[0];
    if ($ablauf <= $jetzt || $ablauf > $jetzt + VERANSTALTER_COOKIE_MAX_AGE + 120) {
        return false;
    }
    $signatur = hash_hmac('sha256', (string) $ablauf, veranstalterLoginSchluessel($hash));
    return hash_equals($signatur, $teile[1]);
}

function veranstalterCookieSetzen(string $token): string
{
    return 'Set-Cookie: ' . VERANSTALTER_COOKIE . '=' . rawurlencode($token)
        . '; Max-Age=' . VERANSTALTER_COOKIE_MAX_AGE
        . '; Path=' . VERANSTALTER_COOKIE_PFAD
        . '; Secure; HttpOnly; SameSite=Strict';
}

function veranstalterCookieLoeschen(): string
{
    return 'Set-Cookie: ' . VERANSTALTER_COOKIE . '=; Max-Age=0; Path=' . VERANSTALTER_COOKIE_PFAD
        . '; Secure; HttpOnly; SameSite=Strict';
}

function veranstalterZustandAendern(string $name, callable $fn): mixed
{
    $basis = veranstalterSicherstellen(veranstalterBasis());
    if ($basis === '') {
        return null;
    }
    $pfad = $basis . '/' . $name . '.json';
    $alt = umask(0077);
    $fh = fopen($pfad, 'c+');
    umask($alt);
    if ($fh === false || !flock($fh, LOCK_EX)) {
        if (is_resource($fh)) {
            fclose($fh);
        }
        return null;
    }
    rewind($fh);
    $roh = stream_get_contents($fh);
    if (!is_string($roh) || trim($roh) === '') {
        $daten = ['start' => 0, 'fehler' => 0, 'bis' => 0];
    } else {
        $decoded = json_decode($roh, true);
        if (!is_array($decoded)) {
            flock($fh, LOCK_UN);
            fclose($fh);
            return null;
        }
        $daten = $decoded;
    }
    $ergebnis = $fn($daten);
    $json = json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if (!is_string($json) || rewind($fh) === false || ftruncate($fh, 0) === false || fwrite($fh, $json . "\n") === false) {
        flock($fh, LOCK_UN);
        fclose($fh);
        return null;
    }
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ergebnis;
}

function veranstalterAnmeldung(string $benutzer, string $passwort, int $jetzt): string
{
    $status = statistikPasswortStatus();
    if (($status['aktiv'] ?? false) !== true || !is_string($status['hash'] ?? null)) {
        return 'inaktiv';
    }
    if (strlen($benutzer) > 80 || strlen($passwort) < 1 || strlen($passwort) > 200) {
        return 'falsch';
    }
    $hash = $status['hash'];
    $ergebnis = veranstalterZustandAendern('anmeldung', static function (array &$daten) use ($benutzer, $passwort, $jetzt, $hash): string {
        $bis = (int) ($daten['bis'] ?? 0);
        if ($bis > $jetzt) {
            return 'gesperrt';
        }
        $start = (int) ($daten['start'] ?? 0);
        if ($jetzt - $start > VERANSTALTER_BREMSE_FENSTER) {
            $daten['start'] = $jetzt;
            $daten['fehler'] = 0;
            $daten['bis'] = 0;
        }
        if (statistikBenutzerPasst($benutzer) && password_verify($passwort, $hash)) {
            $daten['start'] = $jetzt;
            $daten['fehler'] = 0;
            $daten['bis'] = 0;
            return 'ok';
        }
        $fehler = (int) ($daten['fehler'] ?? 0) + 1;
        $neuBis = $fehler >= VERANSTALTER_BREMSE_MAX ? $jetzt + VERANSTALTER_BREMSE_FENSTER : 0;
        $daten['start'] = (int) ($daten['start'] ?? $jetzt);
        $daten['fehler'] = $fehler;
        $daten['bis'] = $neuBis;
        return $neuBis > 0 ? 'gesperrt' : 'falsch';
    });
    if (!is_string($ergebnis)) {
        return 'speicher';
    }
    return $ergebnis;
}

function veranstalterTestKopieren(string $von, string $nach): void
{
    if (!is_dir($nach) && !mkdir($nach, 0700, true) && !is_dir($nach)) {
        throw new RuntimeException('Ordner fehlt: ' . $nach);
    }
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($von, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );
    foreach ($it as $datei) {
        if (!$datei instanceof SplFileInfo) {
            continue;
        }
        $rel = substr($datei->getPathname(), strlen($von) + 1);
        $ziel = $nach . '/' . $rel;
        if ($datei->isDir()) {
            if (!is_dir($ziel)) {
                mkdir($ziel, 0700, true);
            }
            continue;
        }
        $eltern = dirname($ziel);
        if (!is_dir($eltern)) {
            mkdir($eltern, 0700, true);
        }
        if (!copy($datei->getPathname(), $ziel)) {
            throw new RuntimeException('Kopie fehlgeschlagen: ' . $rel);
        }
    }
}

function veranstalterZipNamen(string $pfad): array
{
    $zip = new ZipArchive();
    if ($zip->open($pfad) !== true) {
        return [];
    }
    $namen = [];
    for ($i = 0; $i < $zip->numFiles; $i++) {
        $name = $zip->getNameIndex($i);
        if (is_string($name)) {
            $namen[] = $name;
        }
    }
    $zip->close();
    return $namen;
}

function veranstalterZipText(string $pfad, string $name): string
{
    $zip = new ZipArchive();
    if ($zip->open($pfad) !== true) {
        return '';
    }
    $text = $zip->getFromName($name);
    $zip->close();
    return is_string($text) ? $text : '';
}

function veranstalterSelbsttest(): int
{
    $fehler = 0;
    $pruefe = static function (bool $ok, string $name) use (&$fehler): void {
        if ($ok) {
            echo "ok      {$name}\n";
            return;
        }
        $fehler++;
        echo "FEHLER  {$name}\n";
    };

    $wurzel = dirname(__DIR__);
    $haupt = (string) file_get_contents($wurzel . '/public/.htaccess');
    $ordner = (string) file_get_contents($wurzel . '/public/audio/.veranstalter-intern/.htaccess');
    $pruefe(str_contains($haupt, 'RewriteRule ^audio/\\.veranstalter-intern(/|$) - [F,L]'), 'Haupt-.htaccess sperrt audio/.veranstalter-intern');
    $pruefe(str_contains($haupt, 'RewriteRule ^veranstalter-download\\.php$ - [L]'), 'Download-Skript ist erlaubt');
    $pruefe(str_contains($haupt, 'RewriteRule ^veranstalter-paket\\.php$ - [L]'), 'Verwaltungsseite ist erlaubt');
    $pruefe(str_contains($haupt, 'RewriteRule ^veranstalter-paket/?$ veranstalter-paket.php [L]'), 'Verwaltung hat eine kurze Adresse');
    $pruefe(!str_contains($haupt, 'veranstalter-daten.php$ - [L]'), 'die Bibliothek bleibt von aussen gesperrt');
    $pruefe(str_contains($ordner, 'Require all denied'), 'Ordner-.htaccess verweigert alle Abrufe');

    $web = sys_get_temp_dir() . '/ae-va-web-' . bin2hex(random_bytes(3));
    mkdir($web, 0700);
    $alteWurzel = $_SERVER['DOCUMENT_ROOT'] ?? null;
    $_SERVER['DOCUMENT_ROOT'] = $web;
    putenv('ALPENEXPRESS_VERANSTALTER_DIR');
    $pruefe(veranstalterBasis() === $web . '/audio/.veranstalter-intern', 'Ablage liegt unter audio/.veranstalter-intern');
    if (is_string($alteWurzel)) {
        $_SERVER['DOCUMENT_ROOT'] = $alteWurzel;
    } else {
        unset($_SERVER['DOCUMENT_ROOT']);
    }
    rmdir($web);

    $quelle = $wurzel . '/src/veranstalter-pakete';
    $basis = sys_get_temp_dir() . '/ae-va-' . bin2hex(random_bytes(4));
    $hashDir = sys_get_temp_dir() . '/ae-va-hash-' . bin2hex(random_bytes(3));
    $aufraeumen = static function () use ($basis, $hashDir): void {
        $loeschen = static function (string $pfad) use (&$loeschen): void {
            if (!is_dir($pfad)) {
                return;
            }
            foreach (scandir($pfad) ?: [] as $eintrag) {
                if ($eintrag === '.' || $eintrag === '..') {
                    continue;
                }
                $voll = $pfad . '/' . $eintrag;
                if (is_dir($voll)) {
                    $loeschen($voll);
                    @rmdir($voll);
                } else {
                    @unlink($voll);
                }
            }
        };
        $loeschen($basis);
        @rmdir($basis);
        $loeschen($hashDir);
        @rmdir($hashDir);
    };

    try {
        mkdir($basis, 0700);
        veranstalterTestKopieren($quelle, $basis . '/pakete');
        putenv('ALPENEXPRESS_VERANSTALTER_DIR=' . $basis);
        mkdir($hashDir, 0700);
        $passwort = bin2hex(random_bytes(18));
        $hash = password_hash($passwort, PASSWORD_BCRYPT);
        if (!is_string($hash)) {
            throw new RuntimeException('Hash fehlt');
        }
        file_put_contents($hashDir . '/passwort.hash', $hash . "\n");
        putenv('ALPENEXPRESS_STATISTIK_HASH=' . $hashDir . '/passwort.hash');

        $verboten = '/Oskar|Reny|€|\bEuro\b|\bPreis\b|\bHonorar\b/u';
        $texte = '';
        $textIterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($quelle, FilesystemIterator::SKIP_DOTS));
        foreach ($textIterator as $datei) {
            if ($datei instanceof SplFileInfo && $datei->isFile() && str_ends_with($datei->getFilename(), '.txt')) {
                $texte .= (string) file_get_contents($datei->getPathname()) . "\n";
            }
        }
        $pruefe(preg_match($verboten, $texte) !== 1, 'Pakettexte ohne Preise und ohne die gesperrten Namen');

        $jetztLogin = time();
        $aktiv = statistikPasswortStatus();
        $pruefe(($aktiv['aktiv'] ?? false) === true && is_string($aktiv['hash'] ?? null), 'derselbe bcrypt-Hash wie bei der Statistik');
        $pruefe(veranstalterAnmeldung('jemand', $passwort, $jetztLogin) === 'falsch', 'falscher Benutzername');
        $pruefe(veranstalterAnmeldung('didi', $passwort . 'x', $jetztLogin) === 'falsch', 'falsches Passwort');
        $pruefe(veranstalterAnmeldung('didi', $passwort, $jetztLogin) === 'ok', 'richtige Anmeldung mit dem Statistik-Passwort');
        $tokenLogin = veranstalterToken($aktiv['hash'], $jetztLogin);
        $pruefe(veranstalterTokenGueltig($tokenLogin, $aktiv['hash'], $jetztLogin + 10) === true, 'Login gilt');
        $pruefe(veranstalterTokenGueltig($tokenLogin, $aktiv['hash'], $jetztLogin + VERANSTALTER_COOKIE_MAX_AGE + 5) === false, 'Login läuft nach 12 Stunden ab');
        $pruefe(statistikTokenGueltig($tokenLogin, $aktiv['hash'], $jetztLogin + 10) === false, 'Statistik-Cookie öffnet die Verwaltung nicht');
        $cookie = veranstalterCookieSetzen($tokenLogin);
        $pruefe(str_contains($cookie, 'Path=/veranstalter-paket/; Secure; HttpOnly; SameSite=Strict'), 'Cookie nur für die Verwaltung');
        $pruefe(!str_contains($cookie, $passwort), 'Cookie enthält das Passwort nicht');
        $gesperrt = false;
        for ($i = 0; $i < VERANSTALTER_BREMSE_MAX; $i++) {
            $stand = veranstalterAnmeldung('didi', 'falsch', $jetztLogin + 100 + $i);
            $gesperrt = $stand === 'gesperrt';
        }
        $pruefe($gesperrt === true, 'nach acht Fehlversuchen ist die Anmeldung gebremst');

        $pruefe(veranstalterIstDownload('GET', ['download' => '1']) === false, 'Seite öffnen, auch mit download=1, lädt nicht herunter');
        $pruefe(veranstalterIstDownload('POST', ['download' => '1']) === true, 'nur der Knopf lädt herunter');
        $pruefe(veranstalterFuerToken('../geheim') === null, 'ungültiges Zeichen im Token');
        $pruefe(veranstalterAnlegen(['paket' => '../solo', 'veranstalter' => 'A', 'email' => VERANSTALTER_MAIL_AN, 'ort' => 'Ort', 'datum' => '2026-12-20', 'beginn' => '20:00'], veranstalterJetzt()) === null, 'Paketpfad kann den Ordner nicht verlassen');
        $pruefe(veranstalterHinweis('ungueltig') === 'Dieser Downloadlink ist nicht gültig.', 'ungültiger Token, freundlicher Satz');
        $pruefe(veranstalterHinweis('abgelaufen') === 'Dieser Downloadlink ist abgelaufen. Er gilt höchstens 72 Stunden nach dem Versand.', 'abgelaufener Token, freundlicher Satz');
        $pruefe(str_contains(veranstalterHinweis('verbraucht'), 'vollständig'), 'verbrauchter Token, freundlicher Satz');

        $start = new DateTimeImmutable('2026-12-07T09:00:00+01:00');
        $nummerBuchung = [
            'paket' => 'duo',
            'vertragsnummer' => '012345',
            'veranstalter' => 'Fiktiver Verein Beispiel',
            'email' => VERANSTALTER_MAIL_AN,
            'ort' => 'Ort Beispiel',
            'datum' => '2026-12-20',
            'beginn' => '20:00',
        ];
        $nummerPaket = veranstalterMitVertragsnummerAnlegen($nummerBuchung, $start);
        $pruefe(is_array($nummerPaket), 'Vertragsnummer mit führender Null anlegen');
        $pruefe(veranstalterMitVertragsnummerAnlegen($nummerBuchung, $start) === null, 'doppelte Vertragsnummer ablehnen');
        $pruefe(veranstalterVertragsnummerEinloesen('012345', $start) === null, 'Vertragsnummer vor Freigabe ablehnen');
        if (is_array($nummerPaket)) {
            $pruefe(veranstalterFreigeben($nummerPaket['_id'], $start) === 'neu', 'Vertragsnummer freigeben');
            $pruefe(veranstalterVertragsnummerEinloesen('012345', $start) === $nummerPaket['token'], 'Nummer öffnet gebuchtes Paket');
            $pruefe(veranstalterVertragsnummerEinloesen('012345', $start->modify('+72 hours')) === null, 'Vertragsnummer läuft ab');
        }

        $duo = veranstalterAnlegen([
            'paket' => 'duo',
            'veranstalter' => 'Fiktiver Verein Beispiel',
            'email' => VERANSTALTER_MAIL_AN,
            'ort' => 'Gasthaus Sternen, Kriessern',
            'datum' => '2026-12-20',
            'beginn' => '20:00',
        ], $start);
        $pruefe(is_array($duo), 'fiktive Buchung Duo wird angelegt');
        if (!is_array($duo)) {
            throw new RuntimeException('Duo fehlt');
        }
        $pruefe(($duo['freigegebenAm'] ?? 'x') === '' && ($duo['emailGesendetAm'] ?? 'x') === '', 'Anlegen verschickt nichts und gibt nichts frei');
        $pruefe(veranstalterStatus($duo, $start) === 'nicht-freigegeben', 'Duo-Link ist vor der Freigabe nicht gültig');
        $pruefe(veranstalterZipErstellen($duo, $start) === null, 'vor der Freigabe entsteht keine ZIP');
        $frisch = veranstalterFuerToken($duo['token']);
        $pruefe(is_array($frisch) && ($frisch['verbrauchtAm'] ?? 'x') === '', 'Token lesen verbraucht den Link nicht');
        $pruefe(veranstalterFreigeben($duo['_id'], $start) === 'neu', 'Duo-Link selbst freigeben, ohne E-Mail');
        $pruefe(veranstalterFreigeben($duo['_id'], $start->modify('+1 hour')) === 'schon', 'zweite Freigabe setzt die 72 Stunden nicht neu');
        $duoFrei = veranstalterFuerToken($duo['token']);
        $pruefe(is_array($duoFrei) && veranstalterStatus($duoFrei, $start->setTimestamp($start->getTimestamp() + 71 * 3600)) === 'ok', 'Duo gilt nach 71 Stunden noch');
        $pruefe(is_array($duoFrei) && veranstalterStatus($duoFrei, $start->setTimestamp($start->getTimestamp() + 72 * 3600)) === 'abgelaufen', 'Duo erlischt nach 72 Stunden');
        $zipDuo = is_array($duoFrei) ? veranstalterZipErstellen($duoFrei, $start) : null;
        $pruefe(is_string($zipDuo), 'Duo-ZIP entsteht nach der Freigabe');
        $namenDuo = is_string($zipDuo) ? veranstalterZipNamen($zipDuo) : [];
        $textDuo = is_string($zipDuo) ? veranstalterZipText($zipDuo, 'Ankuendigung.txt') : '';
        $pruefe(in_array('Pressefotos/silvio-bass.webp', $namenDuo, true), 'Duo-ZIP enthält Silvio am Bass');
        $pruefe(in_array('Logos/Alpenexpress-Stahlblau.svg', $namenDuo, true), 'Duo-ZIP enthält die Bandlogos');
        $pruefe(!in_array('Pressefotos/roy-black-frau-mit-herz.webp', $namenDuo, true), 'Duo-ZIP enthält kein Roy-Black-Foto');
        $pruefe(!in_array('Logos/Alpenexpress-Didi-Solo-Logo.png', $namenDuo, true), 'Duo-ZIP enthält kein Solo-Logo');
        $pruefe(!in_array('Pressefotos/trio-hemd.webp', $namenDuo, true), 'Duo-ZIP enthält kein Trio-Foto');
        $duoPresse = is_string($zipDuo) ? veranstalterZipText($zipDuo, 'Texte/Pressetext.txt') : '';
        $pruefe(str_contains($duoPresse, 'Silvio am Bass') && !str_contains($duoPresse, 'Gitarre') && !str_contains($duoPresse, 'Alex'), 'Duo-Text nennt Silvio am Bass und nicht an der Gitarre');
        $pruefe(str_contains($textDuo, "Didi und Silvio – Alpenexpress Duo\n") && str_contains($textDuo, 'Gasthaus Sternen, Kriessern'), 'Ankündigung nennt Duo und Ort');
        $pruefe(str_contains($textDuo, 'Datum: 20.12.2026') && str_contains($textDuo, 'Beginn: ab 20:00 Uhr'), 'Ankündigung nennt Datum und Beginn aus dem Vertrag');
        $pruefe(!str_contains($textDuo, 'Fiktiver Verein Beispiel') && !str_contains($textDuo, VERANSTALTER_MAIL_AN), 'Ankündigung enthält weder Name noch E-Mail des Veranstalters');
        $pruefe(!str_contains($textDuo, 'Didi Martin – Roy-Black-Hommage') && !str_contains($textDuo, 'Alex'), 'Duo-Ankündigung ist nicht die Hommage und nennt Alex nicht');
        $pruefe(preg_match($verboten, $textDuo) !== 1, 'Duo-Ankündigung ohne Preise und ohne die gesperrten Namen');
        if (is_string($zipDuo)) {
            $abbruchPuffer = '';
            $abbruch = veranstalterStrom($zipDuo, static function (string $stueck) use (&$abbruchPuffer): void {
                $abbruchPuffer .= $stueck;
            }, static function () use (&$abbruchPuffer): bool {
                return strlen($abbruchPuffer) >= 64;
            }, 32);
            $pruefe($abbruch['vollstaendig'] === false && $abbruch['gesendet'] < $abbruch['groesse'], 'abgebrochener Strom ist unvollständig');
            $nachAbbruch = veranstalterFuerToken($duo['token']);
            $pruefe(is_array($nachAbbruch) && ($nachAbbruch['verbrauchtAm'] ?? '') === '', 'abgebrochener Download verbraucht den Link nicht');
            $puffer = '';
            $ganz = veranstalterStrom($zipDuo, static function (string $stueck) use (&$puffer): void {
                $puffer .= $stueck;
            }, static function (): bool {
                return false;
            }, 64);
            $pruefe($ganz['vollstaendig'] === true && strlen($puffer) === $ganz['groesse'], 'vollständiger Strom sendet alle Bytes');
            $pruefe(veranstalterVerbrauchen($duo['_pfad'], $start) === true, 'vollständiger Download verbraucht den Link');
            $danach = veranstalterFuerToken($duo['token']);
            $pruefe(is_array($danach) && veranstalterStatus($danach, $start) === 'verbraucht', 'zweiter Download nach Erfolg wird abgelehnt');
            $pruefe(veranstalterZipErstellen($danach ?? [], $start) === null, 'verbrauchter Link erzeugt keine neue ZIP');
            @unlink($zipDuo);
        }

        $mails = [];
        $senden = static function (string $an, string $betreff, string $text) use (&$mails): bool {
            $mails[] = ['an' => $an, 'betreff' => $betreff, 'text' => $text];
            return true;
        };
        $roy = veranstalterAnlegen([
            'paket' => 'roy-black',
            'veranstalter' => 'Fiktive Hommage Beispiel',
            'email' => VERANSTALTER_MAIL_AN,
            'ort' => 'Kulturhaus Beispiel, Ludesch',
            'datum' => '2027-01-16',
            'beginn' => '19:30',
        ], $start);
        $pruefe(is_array($roy), 'fiktive Buchung Roy-Black-Hommage wird angelegt');
        if (!is_array($roy)) {
            throw new RuntimeException('Roy-Black fehlt');
        }
        $pruefe(veranstalterVerschicken($roy['_id'], false, $start, $senden) === 'kein-okay' && $mails === [], 'ohne Okay geht keine E-Mail hinaus');
        $pruefe(veranstalterStatus(veranstalterFuerToken($roy['token']) ?? [], $start) === 'nicht-freigegeben', 'abgelehnter Versand gibt den Link nicht frei');
        $falsch = static function (): bool {
            return false;
        };
        $pruefe(veranstalterVerschicken($roy['_id'], true, $start, $falsch) === 'mail-fehler', 'fehlgeschlagene E-Mail');
        $pruefe((veranstalterFuerToken($roy['token'])['freigegebenAm'] ?? 'x') === '', 'fehlgeschlagene E-Mail gibt den Link nicht frei');
        $pruefe(veranstalterVerschicken($roy['_id'], true, $start, $senden) === 'gesendet' && count($mails) === 1, 'E-Mail nur nach ausdrücklichem Okay');
        $pruefe(($mails[0]['an'] ?? '') === VERANSTALTER_MAIL_AN, 'Testmail nur an office@alpenexpress.at');
        $royFrei = veranstalterFuerToken($roy['token']);
        $pruefe(is_array($royFrei) && ($royFrei['freigegebenAm'] ?? '') === $start->format('c'), 'Uhr startet mit dem Versand');
        $mailtext = (string) ($mails[0]['text'] ?? '');
        $pruefe(str_contains($mailtext, (string) $roy['token']) && str_contains($mailtext, 'Kulturhaus Beispiel, Ludesch'), 'Mail enthält Link, Ort und keine fremde Adresse');
        $pruefe(str_contains((string) ($mails[0]['betreff'] ?? ''), 'Didi Martin – Roy-Black-Hommage'), 'Mail nennt die Hommage');
        $pruefe(preg_match($verboten, $mailtext) !== 1, 'Mail ohne Preise und ohne die gesperrten Namen');
        $pruefe(!str_contains($mailtext, 'manuela@') && !str_contains($mailtext, 'example.com'), 'Mail nennt keine andere Adresse');
        $vorherFrei = is_array($royFrei) ? (string) $royFrei['freigegebenAm'] : '';
        $pruefe(veranstalterVerschicken($roy['_id'], true, $start->modify('+2 hours'), $senden) === 'nochmal', 'erneutes Senden ist ein eigener Knopfdruck');
        $royNoch = veranstalterFuerToken($roy['token']);
        $pruefe(is_array($royNoch) && ($royNoch['freigegebenAm'] ?? '') === $vorherFrei, 'erneutes Senden verlängert die 72 Stunden nicht');
        $pruefe(count($mails) === 2 && ($mails[1]['an'] ?? '') === VERANSTALTER_MAIL_AN, 'auch die zweite Mail nur an office@alpenexpress.at');
        $pruefe(is_array($royFrei) && veranstalterStatus($royFrei, $start->setTimestamp($start->getTimestamp() + 72 * 3600)) === 'abgelaufen', 'Hommage erlischt nach 72 Stunden, auch wenn der Auftritt später ist');
        $pruefe(is_array($royFrei) && veranstalterStatus($royFrei, $start->setTimestamp($start->getTimestamp() + 72 * 3600 - 60)) === 'ok', 'Hommage gilt kurz vor Ablauf noch');
        $zipRoy = is_array($royFrei) ? veranstalterZipErstellen($royFrei, $start) : null;
        $namenRoy = is_string($zipRoy) ? veranstalterZipNamen($zipRoy) : [];
        $textRoy = is_string($zipRoy) ? veranstalterZipText($zipRoy, 'Ankuendigung.txt') : '';
        $pruefe(in_array('Pressefotos/roy-black-frau-mit-herz.webp', $namenRoy, true), 'Hommage-ZIP enthält das Pressefoto');
        $pruefe(!in_array('Pressefotos/silvio-bass.webp', $namenRoy, true) && !in_array('Pressefotos/didi-martin-solo.jpg', $namenRoy, true), 'Hommage-ZIP enthält keine anderen Besetzungen');
        $pruefe(str_starts_with($textRoy, "Didi Martin – Roy-Black-Hommage\n"), 'Ankündigung beginnt mit dem Namen der Hommage');
        $pruefe(str_contains($textRoy, 'Datum: 16.01.2027') && str_contains($textRoy, 'Beginn: ab 19:30 Uhr') && str_contains($textRoy, 'Kulturhaus Beispiel, Ludesch'), 'Hommage-Ankündigung übernimmt Ort, Datum und Beginn');
        $pruefe(!str_contains($textRoy, 'Silvio am Bass') && !str_contains(veranstalterZipText((string) $zipRoy, 'Texte/Pressetext.txt'), 'Silvio am Bass'), 'Hommage-Texte sind nicht das Duo');
        if (is_string($zipRoy)) {
            @unlink($zipRoy);
        }

        $alt = veranstalterAnlegen([
            'paket' => 'trio',
            'veranstalter' => 'Fiktiver Verein Beispiel',
            'email' => VERANSTALTER_MAIL_AN,
            'ort' => 'Festzelt Beispiel',
            'datum' => '2020-05-01',
            'beginn' => '19:00',
        ], $start);
        $pruefe(is_array($alt) && veranstalterFreigeben($alt['_id'], $start) === 'neu', 'auch ein längst vergangener Auftritt kann freigegeben werden');
        $altFrei = is_array($alt) ? veranstalterFuerToken($alt['token']) : null;
        $pruefe(is_array($altFrei) && veranstalterStatus($altFrei, $start) === 'ok', 'der Auftrittstag selbst beendet den Link nicht mehr');

        $erwartet = [
            'solo' => ['Pressefotos/didi-martin-solo.jpg', 'Logos/Alpenexpress-Didi-Solo-Logo.png'],
            'trio' => ['Pressefotos/trio-hemd.webp', '00-Paketinhalt.txt'],
        ];
        $fremd = [
            'solo' => 'Pressefotos/trio-hemd.webp',
            'trio' => 'Pressefotos/silvio-bass.webp',
        ];
        foreach ($erwartet as $paket => $pflicht) {
            $buchung = veranstalterAnlegen([
                'paket' => $paket,
                'veranstalter' => 'Fiktiver Verein Beispiel',
                'email' => VERANSTALTER_MAIL_AN,
                'ort' => 'Ort Beispiel',
                'datum' => '2026-12-24',
                'beginn' => '18:00',
            ], $start);
            $frei = is_array($buchung) && veranstalterFreigeben($buchung['_id'], $start) === 'neu';
            $daten = is_array($buchung) ? veranstalterFuerToken($buchung['token']) : null;
            $zip = is_array($daten) ? veranstalterZipErstellen($daten, $start) : null;
            $namen = is_string($zip) ? veranstalterZipNamen($zip) : [];
            $komplett = $frei;
            foreach ($pflicht as $name) {
                $komplett = $komplett && in_array($name, $namen, true);
            }
            $komplett = $komplett && !in_array($fremd[$paket], $namen, true);
            if ($paket === 'trio' && is_string($zip)) {
                $trioText = veranstalterZipText($zip, 'Texte/Pressetext.txt');
                $komplett = $komplett && str_contains($trioText, 'Silvio am Bass') && (str_contains($trioText, 'Alex') === veranstalterNameFrei($start)) && !str_contains($trioText, 'Silvio an der Gitarre');
            }
            $pruefe($komplett, 'Paket ' . $paket . ' enthält nur seine eigenen Dateien');
            if (is_string($zip)) {
                @unlink($zip);
            }
        }

        $pruefe(veranstalterMailWirklich(VERANSTALTER_MAIL_AN, 'Test', 'Kein Versand') === false, 'die Kommandozeile versendet keine echte E-Mail');
        $pruefe(is_array($roy) && veranstalterLoeschen($roy['_id']) === true && veranstalterFuerToken($roy['token']) === null, 'gelöschte Testbuchung hat keinen Link mehr');
        $pruefe(is_array($duo) && veranstalterLoeschen($duo['_id']) === true, 'fiktive Duo-Buchung wird gelöscht');
    } catch (Throwable $fehlerLauf) {
        $fehler++;
        echo 'FEHLER  Ausnahme: ' . $fehlerLauf->getMessage() . "\n";
    } finally {
        putenv('ALPENEXPRESS_VERANSTALTER_DIR');
        putenv('ALPENEXPRESS_STATISTIK_HASH');
        $aufraeumen();
    }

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
        exit(veranstalterSelbsttest());
    }
    fwrite(STDERR, "Aufruf: php veranstalter-daten.php selbsttest\n");
    exit(2);
}
