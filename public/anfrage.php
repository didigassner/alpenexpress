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
declare(strict_types=1);

ini_set('display_errors', '0');

const RECIPIENT = 'office@alpenexpress.at';
const SENDER = 'website@alpenexpress.at';
const CONFIRM_FORM = 'kontakt';
const VERIFY_TTL = 3600;
const CONFIRM_LOCK_SECONDS = 600;
const CONFIRM_ATTEMPTS = 3;
const LIMIT_PER_IP = 10;    // pro Stunde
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
        respond(503, 'send');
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

    $attempts = count(array_filter($entries, function ($entry) use ($key) {
        return $entry['h'] === $key;
    }));
    if ($attempts >= CONFIRM_ATTEMPTS) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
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

function pendingRequestPath(): string
{
    return sys_get_temp_dir() . '/alpenexpress-pending-' . hash('sha256', __DIR__);
}

function verificationPage(string $heading, string $token = ''): void
{
    header('Content-Type: text/html; charset=UTF-8');
    header('Cache-Control: no-store');
    header('Referrer-Policy: no-referrer');
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><title>Anfrage bestätigen</title><main>';
    echo '<h1>' . htmlspecialchars($heading, ENT_QUOTES, 'UTF-8') . '</h1>';
    if ($token !== '') {
        echo '<form method="post" action="/anfrage.php"><input type="hidden" name="verify" value="' . $token
            . '"><button type="submit">Anfrage bestätigen und senden</button></form>';
    }
    echo '</main></html>';
    exit;
}

function deliverRequest(string $typ, string $subject, array $lines, string $replyTo): void
{
    sendMail($subject, $lines, $replyTo);
    if ($typ === CONFIRM_FORM && strpos($subject, '[Interner Test] ') !== 0) {
        try {
            require_once __DIR__ . '/klick-daten.php';
            statistikWochenzahlErhoehen('auftrittsanfragen');
        } catch (Throwable $e) {
            error_log('anfrage.php: Statistik konnte nicht aktualisiert werden');
        }
    }
}

function sendReceipt(string $typ, string $address): void
{
    $formal = $typ === 'hotel-special';
    $feedback = $typ === 'auftritt-bewerten';
    $subject = $formal ? 'Ihre Anfrage ist bei uns eingegangen'
        : ($feedback ? 'Deine Rückmeldung ist bei uns eingegangen' : 'Deine Anfrage ist bei uns eingegangen');
    $message = $formal
        ? 'Vielen Dank für Ihre Anfrage. Wir haben sie erhalten und melden uns bei Ihnen.'
        : ($feedback ? 'Vielen Dank für deine Rückmeldung. Wir haben sie erhalten.'
            : 'Vielen Dank für deine Anfrage. Wir haben sie erhalten und melden uns bei dir.');
    $headers = [
        'From: "Website Alpenexpress Partyband" <' . SENDER . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    $sent = mail(
        $address,
        '=?UTF-8?B?' . base64_encode($subject) . '?=',
        chunk_split(base64_encode($message . "\n\nAlpenexpress Partyband")),
        implode("\r\n", $headers),
        '-f' . RECIPIENT
    );
    if (!$sent) {
        error_log('anfrage.php: Empfangsmail fehlgeschlagen');
    }
}

function queueRequest(string $typ, string $subject, array $lines, string $replyTo): void
{
    if (!claimConfirmationSlot($replyTo)) {
        respond(429, 'limit');
    }

    $path = pendingRequestPath();
    if (!is_dir($path) && !@mkdir($path, 0700) && !is_dir($path)) {
        respond(500, 'send');
    }
    foreach (glob($path . '/*.json') ?: [] as $old) {
        $modified = @filemtime($old);
        if ($modified !== false && $modified < time() - VERIFY_TTL) {
            @unlink($old);
        }
    }

    $token = bin2hex(random_bytes(32));
    $file = $path . '/' . hash('sha256', $token) . '.json';
    $payload = json_encode([$typ, $subject, $lines, $replyTo, time() + VERIFY_TTL], JSON_THROW_ON_ERROR);
    if (file_put_contents($file, $payload, LOCK_EX) !== strlen($payload)) {
        @unlink($file);
        respond(500, 'send');
    }

    $link = 'https://www.alpenexpress.at/anfrage.php?verify=' . $token;
    $body = "Bitte bestätige deine E-Mail-Adresse, damit deine Anfrage an die Alpenexpress Partyband weitergeleitet wird.

"
        . $link . "

Der Link ist eine Stunde gültig. Falls du keine Anfrage gestellt hast, kannst du diese Mail ignorieren.";
    $headers = [
        'From: "Website Alpenexpress Partyband" <' . SENDER . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    if (!mail($replyTo, '=?UTF-8?B?' . base64_encode('Bitte bestätige deine Alpenexpress-Anfrage') . '?=',
        chunk_split(base64_encode($body)), implode("\r\n", $headers), '-f' . RECIPIENT)) {
        @unlink($file);
        respond(500, 'send');
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'POST' && ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    respond(403, 'origin');
}
$token = $method === 'POST' ? ($_POST['verify'] ?? null) : ($_GET['verify'] ?? null);
if ($token !== null && ($method === 'GET' || $method === 'POST')) {
    if (!is_string($token) || preg_match('/\A[a-f0-9]{64}\z/D', $token) !== 1) {
        http_response_code(400);
        verificationPage('Ungültiger Bestätigungslink');
    }
    if ($method === 'GET') {
        verificationPage('E-Mail-Adresse bestätigen', $token);
    }

    $file = pendingRequestPath() . '/' . hash('sha256', $token) . '.json';
    $handle = @fopen($file, 'r+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        http_response_code(410);
        verificationPage('Der Link wurde bereits verwendet oder ist abgelaufen');
    }
    $request = json_decode((string) stream_get_contents($handle), true);
    if (!is_array($request) || count($request) !== 5 || $request[4] <= time()) {
        @unlink($file);
        fclose($handle);
        http_response_code(410);
        verificationPage('Der Link wurde bereits verwendet oder ist abgelaufen');
    }

    [$typ, $subject, $lines, $replyTo] = $request;
    // Beim Versandfehler beendet sendMail die Anfrage. Der Link bleibt in diesem Fall verwendbar.
    deliverRequest($typ, $subject, $lines, $replyTo);
    ftruncate($handle, 0);
    @unlink($file);
    fclose($handle);
    sendReceipt($typ, $replyTo);
    verificationPage('Vielen Dank! Deine Anfrage ist bei uns eingegangen. Wir melden uns so bald wie möglich bei dir.');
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

if ($isTest && strcasecmp($replyTo, RECIPIENT) !== 0) {
    respond(422, 'placeholder');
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

if (rateLimited()) {
    respond(429, 'limit');
}
deliverRequest($typ, $isTest ? '[Interner Test] ' . $subject : $subject, $lines, $replyTo);
sendReceipt($typ, $replyTo);
respond(200);
