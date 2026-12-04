<?php
declare(strict_types=1);

ini_set('display_errors', '0');
date_default_timezone_set('Europe/Vienna');

const HOST = 'https://www.alpenexpress.at';
const BUTTONS = [
    'anfrage' => 'Auftritt anfragen',
    'hoerproben' => 'Hörproben & Videos',
    'werbematerial' => 'Werbematerial',
];

function database(): PDO
{
    $dsn = getenv('ALPENEXPRESS_STATS_DSN');
    $user = getenv('ALPENEXPRESS_STATS_USER');
    $password = getenv('ALPENEXPRESS_STATS_PASSWORD');
    if (!$dsn || !$user || $password === false) {
        throw new RuntimeException('Statistik-Datenbank fehlt');
    }
    return new PDO($dsn, $user, $password, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
}

function sendWeeklyReport(PDO $db): void
{
    $thisMonday = new DateTimeImmutable('monday this week');
    $lastMonday = $thisMonday->modify('-7 days');
    $week = $lastMonday->format('Y-m-d');
    if ($db->query("SELECT GET_LOCK('alpenexpress_klickbericht', 0)")->fetchColumn() != 1) {
        return;
    }

    try {
        $sent = $db->prepare('SELECT 1 FROM klickberichte WHERE woche = ?');
        $sent->execute([$week]);
        if ($sent->fetchColumn()) {
            return;
        }
        $query = $db->prepare('SELECT kategorie, ziel, anzahl FROM klickzahlen WHERE woche = ? ORDER BY kategorie, anzahl DESC, ziel');
        $query->execute([$week]);
        $groups = ['seite' => [], 'klick' => []];
        foreach ($query as $row) {
            $label = $row['kategorie'] === 'klick' ? (BUTTONS[$row['ziel']] ?? $row['ziel']) : $row['ziel'];
            $groups[$row['kategorie']][] = $label . ' — ' . $row['anzahl'];
        }
        $body = implode("\n", [
            'Alpenexpress – Website-Wochenübersicht',
            $lastMonday->format('d.m.Y') . ' bis ' . $thisMonday->modify('-1 day')->format('d.m.Y'),
            '',
            'Seitenaufrufe',
            ...($groups['seite'] ?: ['Keine erfassten Aufrufe']),
            '',
            'Klicks auf wichtige Links',
            ...($groups['klick'] ?: ['Keine erfassten Klicks']),
            '',
            'Mehrfachaufrufe werden mitgezählt. Die Zahlen sind keine Besucherzahlen.',
        ]);
        if (!mail('office@alpenexpress.at', 'Alpenexpress Website-Wochenbericht (KW ' . $lastMonday->format('W') . ')',
            chunk_split(base64_encode($body)), [
                'From' => 'website@alpenexpress.at',
                'Content-Type' => 'text/plain; charset=UTF-8',
                'Content-Transfer-Encoding' => 'base64',
            ], '-foffice@alpenexpress.at')) {
            throw new RuntimeException('Wochenbericht konnte nicht versendet werden');
        }
        $db->prepare('INSERT INTO klickberichte (woche) VALUES (?)')->execute([$week]);
    } finally {
        $db->query("SELECT RELEASE_LOCK('alpenexpress_klickbericht')");
    }
}

if (PHP_SAPI === 'cli') {
    try {
        sendWeeklyReport(database());
        exit(0);
    } catch (Throwable $error) {
        fwrite(STDERR, "Klickstatistik: Wochenbericht fehlgeschlagen\n");
        exit(1);
    }
}

header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== HOST) {
    http_response_code(403);
    exit;
}

$raw = file_get_contents('php://input', false, null, 0, 257);
$data = is_string($raw) && strlen($raw) <= 256 ? json_decode($raw, true) : null;
$type = $data['type'] ?? null;
$target = $data['target'] ?? null;

$valid = is_string($target) && (
    ($type === 'klick' && isset(BUTTONS[$target])) ||
    ($type === 'seite' && strlen($target) <= 160 &&
        preg_match('~^/(?:[a-z0-9][a-z0-9-]*/)*$~D', $target) === 1 &&
        !str_starts_with($target, '/anfrage/') &&
        is_file(__DIR__ . $target . 'index.html'))
);
if (!$valid) {
    http_response_code(400);
    exit;
}

try {
    $query = database()->prepare('INSERT INTO klickzahlen (woche, kategorie, ziel, anzahl) VALUES (?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE anzahl = anzahl + 1');
    $query->execute([(new DateTimeImmutable('monday this week'))->format('Y-m-d'), $type, $target]);
    http_response_code(204);
} catch (Throwable $error) {
    http_response_code(503);
}
