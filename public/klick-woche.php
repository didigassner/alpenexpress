<?php
// Prüft, ob die Wochenmail der Vorwoche fällig ist, und verschickt sie höchstens einmal.
// POST nur von der eigenen Website. GET ist für einen späteren Aufruf ohne Geheimnis,
// zum Beispiel einen Cron bei easyname: https://www.alpenexpress.at/klick-woche.php

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('session.use_cookies', '0');

require __DIR__ . '/klick-daten.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

$methode = $_SERVER['REQUEST_METHOD'] ?? '';
if ($methode === 'POST' && !statistikUrsprungErlaubt()) {
    http_response_code(403);
    exit;
}
if ($methode !== 'POST' && $methode !== 'GET') {
    header('Allow: GET, POST');
    http_response_code(405);
    exit;
}

if ($methode === 'POST' && ($_GET['seitenaufruf'] ?? '') === '1') {
    $seite = $_GET['seite'] ?? null;
    if (!is_string($seite) || strlen($seite) > 160 || !preg_match('~^/(?:[a-z0-9][a-z0-9-]*/)*$~D', $seite)) {
        $seite = null;
    }
    statistikWochenzahlErhoehen('seitenaufrufe', null, $seite);
}
statistikWochenmailAnstossen();
http_response_code(204);
exit;
