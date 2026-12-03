<?php
declare(strict_types=1);

header('Cache-Control: private, no-store, max-age=0');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex');

function unavailable(): never
{
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    exit('Dieser Download ist nicht verfügbar.');
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST');
    http_response_code(405);
    exit;
}

// The booking directory is selected by a digest of a random 256-bit token.
$token = $_GET['link'] ?? '';
if (!is_string($token) || !preg_match('/\A[a-f0-9]{64}\z/', $token)) {
    unavailable();
}

$booking = __DIR__ . '/presse-privat/' . hash('sha256', $token);
$metadataPath = $booking . '/buchung.json';
if (!is_readable($metadataPath)) {
    unavailable();
}

$metadata = json_decode(file_get_contents($metadataPath), true);
if (!is_int($metadata['expiresAt'] ?? null) || time() >= $metadata['expiresAt']) {
    unavailable();
}

$codeHash = $metadata['codeHash'] ?? null;
if ($codeHash !== null) {
    $code = $_POST['code'] ?? '';
    if ($method === 'GET') {
        header('Content-Type: text/html; charset=UTF-8');
        echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pressefotos herunterladen</title><h1>Pressefotos herunterladen</h1><form method="post"><label for="code">Zugangscode</label> <input id="code" name="code" type="password" required> <button>Herunterladen</button></form></html>';
        exit;
    }
    if (!is_string($code) || !is_string($codeHash) || !hash_equals($codeHash, hash('sha256', $code))) {
        unavailable();
    }
}

$archive = $booking . '/pressefotos.zip';
if (!is_readable($archive)) {
    unavailable();
}
header('Content-Type: application/zip');
header('Content-Disposition: attachment; filename="Alpenexpress-Pressefotos.zip"');
readfile($archive);
