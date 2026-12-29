<?php
// Separater Kontaktweg für die statische HitComet-Startseite.
declare(strict_types=1);
ini_set('display_errors', '0');
umask(0077);
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: strict-origin');
header('Content-Type: text/html; charset=UTF-8');

function page(string $title, string $text, int $status = 200, bool $verify = false): void {
    http_response_code($status);
    ?>
<!doctype html>
<html lang="de"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>HitComet – Kontakt</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:1.5rem;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at top,#272348,#0c1020);color:#fffaf3;font:1.2rem/1.55 system-ui,sans-serif}
main{width:min(100%,32rem);text-align:center;overflow-wrap:anywhere}h1{font-size:clamp(1.6rem,6vw,2.1rem);line-height:1.2}
strong,a{color:#ffb47c}button{background:#ffb47c;color:#0c1020;cursor:pointer;font:inherit;font-weight:bold;border:0;border-radius:1rem;padding:.8rem 1.2rem;margin-bottom:1.5rem}
:focus-visible{outline:3px solid #fff;outline-offset:4px}
</style></head>
<body><main><strong>HitComet</strong>
<h1><?=htmlspecialchars($title, ENT_QUOTES, 'UTF-8')?></h1>
<p><?=htmlspecialchars($text, ENT_QUOTES, 'UTF-8')?></p>
<?php if ($verify): ?>
<form method="post" action="/hitcomet.php" hidden>
<input type="hidden" name="verify">
<button type="submit">Anfrage bestätigen und senden</button>
</form>
<noscript>Bitte aktiviere JavaScript und öffne den Link aus der E-Mail erneut.</noscript>
<script>
const token = location.hash.slice(1);
if (/^[a-f0-9]{64}$/.test(token)) {
  const form = document.querySelector("form");
  form.elements.verify.value = token;
  form.hidden = false;
} else {
  document.querySelector("p").textContent = "Bitte öffne den vollständigen Link aus deiner Bestätigungsmail.";
}
</script>
<?php endif; ?>
<a href="https://hitcomet.com/#kontakt">Zurück zu HitComet</a></main></body></html>
<?php
    exit;
}

function unavailable(): void {
    page('Versand gerade nicht möglich', 'Bitte versuche es später noch einmal.', 503);
}

function expired(): void {
    page('Link nicht mehr gültig', 'Dieser Link ist ungültig, abgelaufen oder bereits verwendet. Bei Bedarf kannst du eine neue Anfrage stellen.', 410);
}

function deliver(string $to, string $subject, string $body, string $reply = ''): bool {
    $headers = ['From: "HitComet" <website@alpenexpress.at>', 'MIME-Version: 1.0',
                'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64'];
    if ($reply !== '') $headers[] = 'Reply-To: ' . $reply;
    return mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=',
        chunk_split(base64_encode($body)), implode("\r\n", $headers), '-foffice@alpenexpress.at');
}

// Ein gemeinsames, gesperrtes Fenster begrenzt Bestätigungen je Adresse, IP und insgesamt.
function limitRequests(string $dir, string $email): void {
    $fp = @fopen($dir . '/limits', 'c+');
    if (!$fp || !flock($fp, LOCK_EX)) unavailable();
    $entries = json_decode(stream_get_contents($fp), true) ?: [];
    $now = time();
    $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    $recipient = hash('sha256', strtolower($email));
    $recent = [];
    $count = 0;
    $repeat = false;
    foreach ($entries as [$ts, $from, $to]) {
        if ($ts <= $now - 3600) continue;
        $recent[] = [$ts, $from, $to];
        if ($ip === $from) $count++;
        if ($recipient === $to && $ts > $now - 600) $repeat = true;
    }
    if ($repeat || $count >= 5 || count($recent) >= 40) {
        fclose($fp);
        page('Bitte warte einen Moment', 'Prüfe auch deinen Spamordner. Versuche es bei Bedarf später erneut.', 429);
    }
    $recent[] = [$now, $ip, $recipient];
    $json = json_encode($recent);
    rewind($fp);
    if (!ftruncate($fp, 0) || fwrite($fp, $json) !== strlen($json)) unavailable();
    fclose($fp);
}

function field(string $key, int $max, bool $multi = false): string {
    $value = $_POST[$key] ?? null;
    if (!is_string($value) || trim($value) === '' || strlen($value) > $max * 4 ||
        !preg_match('//u', $value) || preg_match($multi ? '/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/' : '/[\x00-\x1f\x7f]/', $value)
        || preg_match_all('/./us', str_replace("\r\n", "\n", $value)) > $max) {
        page('Bitte prüfe deine Angaben', 'Gehe im Browser zurück und fülle alle vier Felder aus.', 422);
    }
    return trim($value);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET' || $method === 'HEAD') {
    if (isset($_GET['confirm'])) {
        page('Anfrage bestätigen', 'Du hast HitComet geschrieben? Mit dem folgenden Klick leitest du deine Nachricht weiter. Andernfalls schliesse diese Seite.', 200, true);
    }
    page('Kontakt mit HitComet', 'Du findest das Kontaktformular auf der HitComet-Startseite.');
}
if ($method !== 'POST') page('Kontakt', 'Bitte benutze das Kontaktformular.', 405);
$confirm = isset($_POST['verify']);
$allowed = $confirm ? ['https://www.alpenexpress.at'] : ['https://hitcomet.com', 'https://www.hitcomet.com'];
if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', $allowed, true)) {
    page('Kontakt', 'Bitte öffne das Originalformular oder den Link in deiner Bestätigungsmail.', 403);
}
if (!empty($_POST['website']) || (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 80000) {
    page('Anfrage abgelehnt', 'Bitte prüfe deine Eingaben.', 400);
}
$dir = sys_get_temp_dir() . '/hitcomet-' . hash('sha256', __DIR__);
if ((!is_dir($dir) && !@mkdir($dir, 0700) && !is_dir($dir)) || is_link($dir)
    || (fileperms($dir) & 0077) !== 0 || !is_writable($dir)) unavailable();
if (function_exists('posix_geteuid') && fileowner($dir) !== posix_geteuid()) unavailable();
foreach (glob($dir . '/*.pending') ?: [] as $old) {
    if (@filemtime($old) < time() - 3600) @unlink($old);
}

if ($confirm) {
    $token = $_POST['verify'];
    if (!is_string($token) || !preg_match('/\A[a-f0-9]{64}\z/', $token)) expired();
    $file = $dir . '/' . hash('sha256', $token) . '.pending';
    $fp = @fopen($file, 'r+');
    if (!$fp || !flock($fp, LOCK_EX)) expired();
    $data = json_decode(stream_get_contents($fp), true);
    if (!$data || $data['until'] <= time()) {
        @unlink($file);
        fclose($fp);
        expired();
    }
    if (!deliver('info@hitcomet.com', 'HitComet – bestätigte Anfrage', $data['body'], $data['email'])) {
        fclose($fp);
        unavailable();
    }
    ftruncate($fp, 0);
    @unlink($file);
    fclose($fp);
    page('Vielen Dank!', 'Deine E-Mail-Adresse ist bestätigt. Deine Anfrage wurde an HitComet weitergeleitet.');
}

$name = field('name', 100);
$email = field('email', 254);
$subject = field('subject', 160);
$message = field('message', 5000, true);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/\A[a-zA-Z0-9_+.%~-]+@[a-zA-Z0-9.-]+\z/', $email)
    || $email[0] === '-') {
    page('E-Mail-Adresse prüfen', 'Gehe im Browser zurück und prüfe deine E-Mail-Adresse.', 422);
}
limitRequests($dir, $email);
$token = bin2hex(random_bytes(32));
$file = $dir . '/' . hash('sha256', $token) . '.pending';
$body = "Name: $name\nE-Mail: $email\nBetreff: $subject\n\n$message";
$json = json_encode(['email' => $email, 'until' => time() + 3600, 'body' => $body]);
if (@file_put_contents($file, $json, LOCK_EX) !== strlen($json)) {
    @unlink($file);
    unavailable();
}
// Fragment bleibt im Browser. Ein Link-Vorschauabruf versendet keine Anfrage.
$link = 'https://www.alpenexpress.at/hitcomet.php?confirm=1#' . $token;
$text = "Bitte bestätige deine Anfrage an HitComet innerhalb einer Stunde.\n\n"
      . "Öffne den Link und wähle „Anfrage bestätigen und senden“.\n$link\n\n"
      . "Der Versand läuft über unseren Server bei alpenexpress.at. Falls du keine Anfrage gestellt hast, ignoriere diese Nachricht.\n\nHitComet";
if (!deliver($email, 'Bitte bestätige deine Anfrage an HitComet', $text)) {
    @unlink($file);
    unavailable();
}
page('Bitte prüfe dein Postfach', 'Öffne innerhalb einer Stunde den Link in der E-Mail von HitComet und bestätige deine Anfrage. Erst dann wird sie weitergeleitet.');
