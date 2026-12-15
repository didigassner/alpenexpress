<?php
// Nimmt anonyme Klickzähler an. Nur POST, nur zugelassene Ereignisnamen, nur dieselbe Website.
// Setzt kein Cookie und speichert keine IP-Adresse.

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('session.use_cookies', '0');

require __DIR__ . '/klick-daten.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}

if (!statistikUrsprungErlaubt()) {
    http_response_code(403);
    exit;
}

if (statistikTestmodusAktiv()) {
    http_response_code(204);
    exit;
}

$roh = file_get_contents('php://input', false, null, 0, 2048);
if (!is_string($roh) || strlen($roh) > 2000) {
    http_response_code(413);
    exit;
}

$daten = json_decode($roh, true);
if (!is_array($daten)) {
    http_response_code(422);
    exit;
}

$ereignis = $daten['ereignis'] ?? '';
if (!is_string($ereignis)) {
    http_response_code(422);
    exit;
}

$liste = [];
if (isset($daten['stile']) && is_array($daten['stile'])) {
    $liste = $daten['stile'];
} elseif (isset($daten['stil']) && is_string($daten['stil'])) {
    $liste = [$daten['stil']];
}

$status = $ereignis === 'externer-link'
    ? statistikExternZaehlen(is_string($daten['ziel'] ?? null) ? $daten['ziel'] : '')
    : statistikEreignisZaehlen($ereignis, $liste);
if ($status === 'ok') {
    http_response_code(204);
    exit;
}
if ($status === 'tempo') {
    http_response_code(429);
    exit;
}
if ($status === 'speicher') {
    http_response_code(500);
    exit;
}
http_response_code(422);
exit;
