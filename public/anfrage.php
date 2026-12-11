<?php
// Anfrageformulare der Website. Einzige PHP-Datei, kommt ohne Zugangsdaten und Datenbank aus.
//
// Welche Formulare und Felder es gibt, steht nicht hier, sondern in src/data/anfragen.ts.
// Der Build legt daraus anfragen.json neben diese Datei. Neue Formulare brauchen also
// keine Änderung an diesem Skript.
//
// Fest vorgegeben und nicht über anfragen.json änderbar:
// - Empfänger und Absender (keine offene Mail-Schleuder)
// - erlaubte Feldtypen und Höchstlängen, Anzahl Felder
// - Rate-Limit, Honeypot, Mindest-Ausfülldauer, Origin-Prüfung
// Der Betreff besteht nur aus dem festen Text und Werten aus Auswahllisten oder Datum.
//
// Nur das Formular «kontakt» (Auftritt anfragen) schickt danach eine Eingangsbestätigung
// an die eingetragene Adresse. Nur die Anrede verwendet den geprüften Formularnamen.
// Schlägt die Bestätigung fehl, bleibt die Anfrage
// an das Büro trotzdem erhalten.

declare(strict_types=1);

ini_set('display_errors', '0');

const RECIPIENT = 'office@alpenexpress.at';
const SENDER = 'website@alpenexpress.at';
const CONFIRM_FORM = 'kontakt';
const CONFIRM_SUBJECT = 'Ihre Anfrage bei der Alpenexpress Partyband';
const CONFIRM_LOCK_SECONDS = 600;
const LIMIT_PER_IP = 5;    // pro Stunde
const LIMIT_TOTAL = 50;    // pro 24 Stunden, Schutz vor Mail-Flut aus vielen Quellen
const MIN_FILL_MS = 3000;  // schneller füllt kein Mensch das Formular aus
const MAX_FIELDS = 20;
const MAX_OPTIONS = 30;

// Höchstlänge in Zeichen je Feldtyp, unabhängig von anfragen.json
const TYPE_LIMITS = [
    'text' => 300,
    'email' => 254,
    'telefon' => 50,
    'datum' => 10,
    'zahl' => 6,
    'auswahl' => 100,
    'liste' => 100,
    'langtext' => 5000,
    'einwilligung' => 1,
];

$requestedType = 'kontakt';

function respond(int $status, string $error = ''): void
{
    global $requestedType;

    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    if (strpos($accept, 'application/json') !== false) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $error === '', 'error' => $error]);
        exit;
    }

    // Ohne JavaScript: Weiterleitung auf die Danke- bzw. Fehlerseite, funktioniert auch unter /dev/.
    // $requestedType ist immer eine geprüfte Kennung aus anfragen.json.
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
    $page = $error === '' ? 'danke' : 'fehler';
    header('Location: ' . $base . '/anfrage/' . $requestedType . '/' . $page . '/', true, 303);
    exit;
}

function chars(string $value): int
{
    return (int) preg_match_all('/./su', $value);
}

// Lädt die Formularbeschreibungen und prüft sie streng, bevor irgendetwas davon benutzt wird
function loadSchema(): array
{
    $raw = @file_get_contents(__DIR__ . '/anfragen.json');
    $data = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($data) || ($data['version'] ?? null) !== 1 || !is_array($data['typen'] ?? null)) {
        error_log('anfrage.php: anfragen.json fehlt oder ist ungültig');
        respond(500, 'config');
    }

    $types = [];
    foreach ($data['typen'] as $id => $def) {
        if (!is_string($id) || preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $id) !== 1 || strlen($id) > 40 || !is_array($def)) {
            continue;
        }
        $fields = $def['felder'] ?? null;
        if (!is_array($fields) || count($fields) < 1 || count($fields) > MAX_FIELDS) {
            continue;
        }

        $clean = [];
        $emails = 0;
        foreach ($fields as $f) {
            $name = $f['name'] ?? '';
            $typ = $f['typ'] ?? '';
            if (!is_string($name) || preg_match('/^[a-z][a-z0-9_]{0,30}$/', $name) !== 1
                || in_array($name, ['typ', 'homepage', 'dauer'], true) || isset($clean[$name])
                || !is_string($typ) || !isset(TYPE_LIMITS[$typ])) {
                continue 2;
            }
            $options = null;
            if ($typ === 'auswahl' || $typ === 'liste') {
                $options = $f['optionen'] ?? null;
                if (!is_array($options) || count($options) < 1 || count($options) > MAX_OPTIONS) {
                    continue 2;
                }
                foreach ($options as $o) {
                    if (!is_string($o) || chars($o) > TYPE_LIMITS[$typ]) {
                        continue 3;
                    }
                }
            }
            $max = is_int($f['max'] ?? null) ? min($f['max'], TYPE_LIMITS[$typ]) : TYPE_LIMITS[$typ];
            $required = ($f['pflicht'] ?? false) === true;
            // Datum und Ort sind Pflicht, sobald das Formular sie hat. Gleiche Ablehnung wie bei anderen Pflichtfeldern.
            if ($name === 'datum' || $name === 'ort') {
                $required = true;
            }
            if ($typ === 'email') {
                $emails++;
                $required = true;
            }
            $clean[$name] = [
                'typ' => $typ,
                'label' => is_string($f['label'] ?? null) ? mb_substr_safe($f['label'], 120) : $name,
                'pflicht' => $required,
                'max' => max(1, $max),
                'optionen' => $options,
            ];
        }
        if ($emails !== 1) {
            continue;
        }

        $subjectFields = [];
        foreach (is_array($def['betreffFelder'] ?? null) ? $def['betreffFelder'] : [] as $n) {
            if (is_string($n) && isset($clean[$n]) && in_array($clean[$n]['typ'], ['auswahl', 'liste', 'datum'], true)) {
                $subjectFields[] = $n;
            }
        }

        $types[$id] = [
            'titel' => is_string($def['titel'] ?? null) ? mb_substr_safe($def['titel'], 100) : $id,
            'betreff' => is_string($def['betreff'] ?? null) ? mb_substr_safe($def['betreff'], 120) : 'Anfrage',
            'betreffFelder' => array_slice($subjectFields, 0, 3),
            'felder' => $clean,
        ];
    }
    return $types;
}

function mb_substr_safe(string $value, int $length): string
{
    $value = trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $value));
    if (preg_match('//u', $value) !== 1) {
        return '';
    }
    preg_match('/^.{0,' . $length . '}/su', $value, $m);
    return $m[0] ?? '';
}

function field(string $key, int $maxChars, bool $multiline = false): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || strlen($value) > $maxChars * 4 || preg_match('//u', $value) !== 1) {
        respond(422, 'invalid');
    }
    if ($multiline) {
        $value = str_replace(["\r\n", "\r"], "\n", $value);
        $value = trim((string) preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/', '', $value));
    } else {
        $value = trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $value));
    }
    if (chars($value) > $maxChars) {
        respond(422, 'invalid');
    }
    return $value;
}

// Zählt Sendungen in einer temporären Datei. Die IP wird nur als Hash abgelegt
// und nach spätestens 24 Stunden verworfen.
function rateLimited(): bool
{
    $now = time();
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __DIR__);

    umask(0077);
    $handle = @fopen(sys_get_temp_dir() . '/alpenexpress-anfrage-' . md5(__DIR__) . '.json', 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        error_log('anfrage.php: Rate-Limit-Datei nicht verfügbar');
        return false;
    }

    $entries = json_decode((string) stream_get_contents($handle), true);
    $entries = array_values(array_filter(is_array($entries) ? $entries : [], function ($e) use ($now) {
        return is_array($e) && ($e['t'] ?? 0) > $now - 86400;
    }));

    $perIp = count(array_filter($entries, function ($e) use ($ip, $now) {
        return $e['ip'] === $ip && $e['t'] > $now - 3600;
    }));

    $limited = $perIp >= LIMIT_PER_IP || count($entries) >= LIMIT_TOTAL;
    if (!$limited) {
        $entries[] = ['ip' => $ip, 't' => $now];
    }

    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, (string) json_encode($entries));
    flock($handle, LOCK_UN);
    fclose($handle);

    return $limited;
}

function sendMail(string $subject, array $lines, string $replyTo): void
{
    if (rateLimited()) {
        respond(429, 'limit');
    }

    // Nur geprüfte Werte in den Headern: Betreff base64-kodiert und ohne Steuerzeichen, E-Mail per filter_var
    $headers = [
        'From: "Website Alpenexpress Partyband" <' . SENDER . '>',
        'Reply-To: ' . $replyTo,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];

    // Envelope-Absender: Unzustellbarkeits-Meldungen landen im echten Postfach
    $sent = mail(
        RECIPIENT,
        '=?UTF-8?B?' . base64_encode($subject) . '?=',
        chunk_split(base64_encode(implode("\n", $lines))),
        implode("\r\n", $headers),
        '-f' . RECIPIENT
    );

    if (!$sent) {
        error_log('anfrage.php: mail() fehlgeschlagen');
        respond(500, 'send');
    }
}

// Fester Text, unabhängig von den Formularfeldern. Zeilenumbrüche wie vorgegeben.
function confirmationBody(string $name): string
{
    // Nur ein Name in der Anrede, ohne Zeilenumbrüche, Links oder Steuerzeichen.
    $salutation = preg_match('/\A[\p{L}\p{M}][\p{L}\p{M} ’\x{0027}-]{0,119}\z/u', $name) === 1
        ? 'Guten Tag, ' . $name . '!'
        : 'Guten Tag!';

    return implode("\n", [
        $salutation,
        '',
        'Vielen Dank für Ihre Anfrage und Ihr Interesse an der Alpenexpress Partyband. Ihre Nachricht ist bei uns eingegangen. Wir kümmern uns um Ihr Anliegen und melden uns so schnell wie möglich persönlich bei Ihnen.',
        '',
        'Freundliche Grüße',
        'Didi und die Alpenexpress Partyband',
        '',
        '--',
        'ALPEN EXPRESS Didie',
        'Stimmungsvolle Livemusik!',
        'Tel. +43 664 197 55 15',
        'Web: www.alpenexpress.at',
    ]) . "\n";
}

function confirmationAddressOk(string $email): bool
{
    if ($email === '' || preg_match('/[\r\n\x00]/', $email) === 1) {
        return false;
    }
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Höchstens eine Bestätigung pro Adresse im kurzen Zeitfenster.
// Die Datei liegt ausserhalb des Webroots, enthält nur einen Hash und keine IP.
// Gibt true zurück, wenn diese Sendung die Bestätigung verschicken darf.
function claimConfirmationSlot(string $email): bool
{
    $now = time();
    $key = hash('sha256', strtolower($email) . '|' . __DIR__);

    umask(0077);
    $path = sys_get_temp_dir() . '/alpenexpress-bestaetigung-' . md5(__DIR__) . '.json';
    $handle = @fopen($path, 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        error_log('anfrage.php: Bestätigungs-Sperre nicht verfügbar');
        return false;
    }

    $raw = stream_get_contents($handle);
    $decoded = json_decode(is_string($raw) ? $raw : '', true);
    $entries = [];
    foreach (is_array($decoded) ? $decoded : [] as $entry) {
        if (!is_array($entry) || !is_string($entry['h'] ?? null) || !is_int($entry['t'] ?? null)) {
            continue;
        }
        if ($entry['t'] > $now - CONFIRM_LOCK_SECONDS) {
            $entries[] = $entry;
        }
    }

    foreach ($entries as $entry) {
        if ($entry['h'] === $key) {
            flock($handle, LOCK_UN);
            fclose($handle);
            return false;
        }
    }

    $entries[] = ['h' => $key, 't' => $now];
    $payload = (string) json_encode($entries);
    rewind($handle);
    $written = fwrite($handle, $payload);
    if ($written !== strlen($payload)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        error_log('anfrage.php: Bestätigungs-Sperre nicht schreibbar');
        return false;
    }
    fflush($handle);
    ftruncate($handle, strlen($payload));
    flock($handle, LOCK_UN);
    fclose($handle);

    return true;
}

// Läuft nur nach erfolgreicher Büro-Mail. Fehler hier dürfen die Anfrage nicht kippen.
function sendConfirmation(string $to, string $name): void
{
    if (!confirmationAddressOk($to)) {
        error_log('anfrage.php: Eingangsbestaetigung übersprungen, Empfänger ungültig');
        return;
    }
    if (!function_exists('mb_encode_mimeheader')) {
        error_log('anfrage.php: Eingangsbestaetigung fehlgeschlagen, mbstring fehlt');
        return;
    }

    $subject = mb_encode_mimeheader(CONFIRM_SUBJECT, 'UTF-8', 'B', "\r\n");
    if (!is_string($subject) || $subject === '' || preg_match('/[\r\n\x00]/', $subject) === 1) {
        error_log('anfrage.php: Eingangsbestaetigung fehlgeschlagen, Betreff ungültig');
        return;
    }
    if (!claimConfirmationSlot($to)) {
        return;
    }

    $headers = [
        'From: "Website Alpenexpress Partyband" <' . SENDER . '>',
        'Reply-To: ' . RECIPIENT,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];

    // Gleicher Absender und Envelope wie die Büro-Mail. Der Text geht base64-kodiert,
    // damit «Grüsse» als UTF-8 ankommt; der Inhalt bleibt Klartext.
    $sent = @mail(
        $to,
        $subject,
        chunk_split(base64_encode(confirmationBody($name))),
        implode("\r\n", $headers),
        '-f' . RECIPIENT
    );

    if (!$sent) {
        error_log('anfrage.php: Eingangsbestaetigung mail() fehlgeschlagen');
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'method');
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = explode(':', $_SERVER['HTTP_HOST'] ?? '')[0];
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== $host) {
    respond(403, 'origin');
}

$types = loadSchema();

// Ältere Formulare ohne "typ" waren immer die Kontaktanfrage
$typ = $_POST['typ'] ?? 'kontakt';
if (!is_string($typ) || !isset($types[$typ])) {
    respond(422, 'invalid');
}
$requestedType = $typ;
$def = $types[$typ];

// Spam bekommt eine Erfolgsmeldung, damit Bots nicht nachbessern
$elapsed = $_POST['dauer'] ?? '';
if (($_POST['homepage'] ?? '') !== '' || (is_string($elapsed) && $elapsed !== '' && (int) $elapsed < MIN_FILL_MS)) {
    respond(200);
}

$values = [];
$replyTo = '';
foreach ($def['felder'] as $name => $f) {
    $value = field($name, $f['max'], $f['typ'] === 'langtext');

    if ($value === '') {
        if ($f['pflicht']) {
            respond(422, 'invalid');
        }
        $values[$name] = '';
        continue;
    }

    switch ($f['typ']) {
        case 'email':
            if (filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                respond(422, 'invalid');
            }
            $replyTo = $value;
            break;
        case 'datum':
            if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m) !== 1 || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
                respond(422, 'invalid');
            }
            $value = $m[3] . '.' . $m[2] . '.' . $m[1];
            break;
        case 'zahl':
            if (preg_match('/^\d{1,6}$/', $value) !== 1) {
                respond(422, 'invalid');
            }
            break;
        case 'auswahl':
        case 'liste':
            if (!in_array($value, $f['optionen'], true)) {
                respond(422, 'invalid');
            }
            break;
        case 'einwilligung':
            if ($value !== '1') {
                respond(422, 'invalid');
            }
            $value = 'ja';
            break;
    }
    $values[$name] = $value;
}

if ($replyTo === '') {
    respond(422, 'invalid');
}

$placeholders = ['test', 'testmail', 'testanfrage'];
$message = $values['nachricht'] ?? '';
$isTest = in_array(strtolower($message), $placeholders, true)
    || preg_match('/\bhast\s+du\s+meinen\s+test\s+erhalten\s*\?/iu', $message) === 1;
foreach (['name', 'ort', 'hotel', 'uhrzeit'] as $key) {
    $isTest = $isTest || in_array(strtolower($values[$key] ?? ''), $placeholders, true);
}

if ($isTest) {
    $testSecret = getenv('ALPENEXPRESS_FORM_TEST_SECRET');
    $providedSecret = $_SERVER['HTTP_X_ALPENEXPRESS_FORM_TEST'] ?? '';
    if ($testSecret === false || $testSecret === '' || !hash_equals($testSecret, $providedSecret)) {
        respond(422, 'placeholder');
    }
}

$subjectParts = array_values(array_filter(array_map(function ($n) use ($values) {
    return $values[$n];
}, $def['betreffFelder']), 'strlen'));
$subject = $def['betreff'] . ($subjectParts ? ': ' . implode(', ', $subjectParts) : '');

$lines = ['Neue Anfrage «' . $def['titel'] . '» über www.alpenexpress.at', ''];
$long = [];
foreach ($def['felder'] as $name => $f) {
    if ($f['typ'] === 'langtext') {
        $long[] = '';
        $long[] = $f['label'] . ':';
        $long[] = $values[$name] !== '' ? $values[$name] : '-';
        continue;
    }
    $anzeige = $values[$name] !== '' ? $values[$name] : ($f['typ'] === 'einwilligung' ? 'nein' : '-');
    $lines[] = $f['label'] . ': ' . $anzeige;
}
$lines = array_merge($lines, $long, ['', '--', 'Mit „Antworten“ geht die Mail direkt an ' . $replyTo]);

sendMail($subject, $lines, $replyTo);
if ($typ === CONFIRM_FORM) {
    try {
        require_once __DIR__ . '/klick-daten.php';
        statistikWochenzahlErhoehen('auftrittsanfragen');
    } catch (Throwable $e) {
        error_log('anfrage.php: Statistik konnte nicht aktualisiert werden');
    }
    try {
        sendConfirmation($replyTo, $values['name'] ?? '');
    } catch (Throwable $e) {
        error_log('anfrage.php: Eingangsbestaetigung fehlgeschlagen');
    }
}
respond(200);
