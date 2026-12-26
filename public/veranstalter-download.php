<?php
// Persönliche Paketseite. Die Adresse allein lädt nichts herunter.
// Erst der Knopf schickt die ZIP, und nur wenn sie vollständig ankommt, ist der Link verbraucht.

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('session.use_cookies', '0');

require __DIR__ . '/veranstalter-daten.php';

function veranstalterDownloadKopf(string $typ): void
{
    header('Content-Type: ' . $typ);
    header('Cache-Control: private, no-store, no-cache, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');
    header('Referrer-Policy: no-referrer');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('X-Robots-Tag: noindex, nofollow');
    header('Set-Cookie: ae_paket_cache=; Max-Age=0; Path=/veranstalter-download.php; Secure; HttpOnly; SameSite=Strict');
}

function veranstalterDownloadSeite(int $code, string $titel, string $text, string $zusatz = ''): void
{
    http_response_code($code);
    veranstalterDownloadKopf('text/html; charset=UTF-8');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    echo '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<meta name="robots" content="noindex, nofollow"><title>' . veranstalterEsc($titel) . '</title>'
        . '<style>body{margin:0;background:#fff;color:#111;font-family:Georgia,"Times New Roman",serif;font-size:1.45rem;line-height:1.45}'
        . 'main{max-width:40rem;margin:0 auto;padding:1.5rem 1rem 3rem}h1{font-size:2.2rem;line-height:1.15}'
        . 'button{min-height:3.6rem;font:inherit;font-weight:700;padding:.5rem 1.2rem;border:3px solid #111;border-radius:.4rem;background:#111;color:#fff}'
        . 'a:focus-visible,button:focus-visible{outline:4px solid #0b3a82;outline-offset:3px}</style></head><body><main>'
        . '<h1>' . veranstalterEsc($titel) . '</h1><p>' . veranstalterEsc($text) . '</p>' . $zusatz
        . '<p>Bei Fragen schreib an office@alpenexpress.at.</p></main></body></html>';
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && ($_POST['aktion'] ?? '') === 'pruefung') {
    if (!statistikUrsprungErlaubt()) {
        veranstalterDownloadSeite(403, 'Anfrage nicht möglich', 'Bitte öffne das Formular direkt auf unserer Website.');
    }
    $eingabe = $_POST;
    if (($eingabe['paket'] ?? '') === 'duo-gitarre') {
        $eingabe['paket'] = 'duo-alex';
    }
    $anfrage = veranstalterPruefungAnfordern($eingabe, veranstalterJetzt());
    if ($anfrage === null) {
        veranstalterDownloadSeite(400, 'Anfrage konnte nicht erfasst werden',
            'Bitte prüfe deine Angaben. Falls du die Anfrage schon abgeschickt hast, warte auf unsere Rückmeldung.',
            '<p><a href="/veranstalter/#pruefung">Zurück zum Formular</a></p>');
    }
    $id = $anfrage['_id'];
    $paket = veranstalterPakete()[$anfrage['paket']];
    veranstalterMailWirklich(VERANSTALTER_MAIL_AN, 'Veranstalterpaket: Buchung prüfen',
        'Veranstalter: ' . $anfrage['veranstalter'] . "\n"
        . 'E-Mail: ' . $anfrage['email'] . "\n"
        . 'Paket: ' . $paket . "\n"
        . 'Auftritt: ' . $anfrage['ort'] . ', ' . veranstalterDatumText($anfrage['datum'])
        . ', ab ' . $anfrage['beginn'] . " Uhr\n\n"
        . 'Buchung prüfen: https://www.alpenexpress.at/veranstalter-paket/?pruefen=' . $id . '#buchung-' . $id);
    veranstalterDownloadSeite(200, 'Anfrage erhalten',
        'Wir prüfen deine Angaben anhand des Vertrags. Danach bekommst du den persönlichen Downloadlink per E-Mail.');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && array_key_exists('vertragsnummer', $_POST)) {
    $nummer = $_POST['vertragsnummer'];
    $zugang = statistikUrsprungErlaubt() && is_string($nummer)
        ? veranstalterVertragsnummerEinloesen(trim($nummer), veranstalterJetzt())
        : null;
    if ($zugang === null) {
        veranstalterDownloadSeite(403, 'Paket momentan nicht verfügbar',
            'Prüfe die sechsstellige Nummer und die Freigabe. Warte bei mehreren Fehlversuchen 15 Minuten.',
            '<p><a href="/veranstalter/#vertragsnummer">Zur Eingabe der Vertragsnummer</a></p>');
    }
    veranstalterDownloadKopf('text/html; charset=UTF-8');
    header('Location: /veranstalter-download.php?zugang=' . $zugang, true, 303);
    exit;
}

$token = $_GET['zugang'] ?? '';
$buchung = is_string($token) ? veranstalterFuerToken($token) : null;
$jetzt = veranstalterJetzt();
$status = $buchung === null ? 'ungueltig' : veranstalterStatus($buchung, $jetzt);
$post = [];
foreach ($_POST as $feld => $wert) {
    if (is_string($feld) && is_string($wert)) {
        $post[$feld] = $wert;
    }
}

if (veranstalterIstDownload((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'), $post)) {
    if (!statistikUrsprungErlaubt()) {
        veranstalterDownloadSeite(403, 'Download nicht möglich', 'Der Download ist nur über den Knopf auf dieser Seite möglich.');
    }
    if ($status !== 'ok' || $buchung === null) {
        veranstalterDownloadSeite(veranstalterHttpStatus($status), 'Downloadlink', veranstalterHinweis($status));
    }
    $zip = veranstalterZipErstellen($buchung, veranstalterJetzt());
    if ($zip === null) {
        veranstalterDownloadSeite(503, 'Paket nicht verfügbar', veranstalterHinweis('paket'));
    }
    ignore_user_abort(true);
    @ini_set('zlib.output_compression', '0');
    @set_time_limit(0);
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    $groesse = filesize($zip);
    if (!is_int($groesse) || $groesse < 1) {
        @unlink($zip);
        veranstalterDownloadSeite(503, 'Paket nicht verfügbar', veranstalterHinweis('paket'));
    }
    veranstalterDownloadKopf('application/zip');
    header('Content-Disposition: attachment; filename="Alpenexpress-Veranstalterpaket.zip"');
    header('Content-Length: ' . (string) $groesse);
    header('Content-Encoding: identity');
    if (function_exists('apache_setenv')) {
        @apache_setenv('no-gzip', '1');
    }
    $ergebnis = veranstalterStrom(
        $zip,
        static function (string $stueck): void {
            echo $stueck;
            flush();
        },
        'veranstalterVerbindungWeg'
    );
    @unlink($zip);
    if ($ergebnis['vollstaendig'] === true) {
        $downloadZeit = veranstalterJetzt();
        if (veranstalterVerbrauchen($buchung['_pfad'], $downloadZeit)) {
            veranstalterDownloadBestaetigen($buchung, $downloadZeit);
        }
    }
    exit;
}

if ($status !== 'ok' || $buchung === null) {
    veranstalterDownloadSeite(veranstalterHttpStatus($status), 'Downloadlink', veranstalterHinweis($status));
}

$titel = veranstalterPakete()[$buchung['paket']] ?? 'Veranstalterpaket';
$ort = (string) $buchung['ort'];
$datum = veranstalterDatumText((string) $buchung['datum']);
$beginn = (string) $buchung['beginn'];
$aktion = veranstalterEsc('/veranstalter-download.php?zugang=' . $token);
$zusatz = '<p><strong>' . veranstalterEsc($titel) . '</strong><br>Ort: ' . veranstalterEsc($ort)
    . '<br>Datum: ' . veranstalterEsc($datum) . '<br>Beginn: ab ' . veranstalterEsc($beginn) . ' Uhr</p>'
    . '<p>Die Seite anzusehen verbraucht den Link nicht. Nach dem ersten vollständigen Download ist er verbraucht. '
    . 'Wenn ein Download abbricht, kannst du es innerhalb der 72 Stunden noch einmal versuchen.</p>'
    . '<form method="post" action="' . $aktion . '"><p><button type="submit" name="download" value="1">Paket herunterladen</button></p></form>';
veranstalterDownloadSeite(200, 'Dein Veranstalterpaket', 'Hier ist das Paket für deinen gebuchten Auftritt.', $zusatz);
