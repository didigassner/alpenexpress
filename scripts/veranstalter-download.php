<?php
declare(strict_types=1);

// Entwurf: erst nach Einrichtung des privaten Paketverzeichnisses auf dem Testserver anbinden.
function unavailable(): never
{
    http_response_code(404);
    exit('Dieser Downloadlink ist nicht verfügbar.');
}

header('Cache-Control: private, no-store');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');

$token = $_GET['zugang'] ?? '';
if (!is_string($token) || preg_match('/\A[a-f0-9]{64}\z/', $token) !== 1) {
    unavailable();
}

$storage = realpath(getenv('ALPENEXPRESS_PAKETE') ?: '/nonexistent');
$webRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
if ($storage === false || $webRoot === false || $storage === $webRoot
    || str_starts_with($storage, $webRoot . DIRECTORY_SEPARATOR)) {
    unavailable();
}

$bookingPath = $storage . '/buchungen/' . hash('sha256', $token) . '.json';
if (!is_file($bookingPath) || !is_readable($bookingPath)) {
    unavailable();
}

$raw = file_get_contents($bookingPath);
$booking = $raw === false ? null : json_decode($raw, true);
if (!is_array($booking)) {
    unavailable();
}

$packages = [
    'solo' => 'Alpenexpress Didi Solo live',
    'duo-silvio' => 'Alpenexpress Partyband live im Duo',
    'duo-alex' => 'Alpenexpress Partyband live im Duo',
    'trio' => 'Alpenexpress Partyband live im Trio',
    'roy-black' => 'Didi Martin live – Roy-Black-Hommage',
];
$package = $booking['paket'] ?? '';
$venue = $booking['ort'] ?? '';
$event = $booking['datum'] ?? '';
$start = $booking['beginn'] ?? '';
if (!is_string($package) || !isset($packages[$package])
    || !is_string($venue) || preg_match('/\A[^\p{C}\r\n]{1,200}\z/u', $venue) !== 1
    || !is_string($event) || preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $event) !== 1
    || !is_string($start) || preg_match('/\A(?:[01][0-9]|2[0-3]):[0-5][0-9]\z/', $start) !== 1) {
    unavailable();
}

$zone = new DateTimeZone('Europe/Vienna');
$date = DateTimeImmutable::createFromFormat('!Y-m-d', $event, $zone);
if ($date === false || $date->format('Y-m-d') !== $event
    || new DateTimeImmutable('now', $zone) >= $date->modify('+4 days')) {
    unavailable();
}

$source = $storage . '/vorlagen/' . $package . '.zip';
if (!is_file($source) || !is_readable($source)) {
    unavailable();
}

if (($_GET['download'] ?? '') !== '1') {
    $title = htmlspecialchars($packages[$package], ENT_QUOTES, 'UTF-8');
    header('Content-Type: text/html; charset=UTF-8');
    header("Content-Security-Policy: default-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>Ihr Veranstalterpaket</title><main><h1>Ihr Veranstalterpaket</h1><p>' . $title . '</p>'
        . '<a href="?zugang=' . $token . '&amp;download=1">Werbematerial herunterladen</a></main>';
    exit;
}

if (!class_exists(ZipArchive::class)) {
    unavailable();
}
$temp = tempnam(sys_get_temp_dir(), 'alpenexpress-');
if ($temp === false) {
    unavailable();
}
register_shutdown_function(static function () use ($temp): void { unlink($temp); });
if (!copy($source, $temp)) {
    unavailable();
}
$zip = new ZipArchive();
if ($zip->open($temp) !== true) {
    unavailable();
}
$text = $packages[$package] . "\n\nOrt: " . $venue . "\nDatum: " . $date->format('d.m.Y')
    . "\nBeginn: ab " . $start . " Uhr\n\nWir freuen uns auf Ihren Besuch!\n";
if (!$zip->addFromString('Dokumente/Online-Ankuendigung.txt', $text) || !$zip->close()) {
    unavailable();
}
header('Content-Type: application/zip');
header('Content-Disposition: attachment; filename="Alpenexpress-Veranstalterpaket.zip"');
readfile($temp);
