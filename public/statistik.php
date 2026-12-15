<?php
// Geschützte Wochenübersicht. Solange in intern/passwort.hash nur der Platzhalter steht,
// kommt niemand hinein. Das Anmelde-Cookie gilt nur für /statistik/.

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('session.use_cookies', '0');

require __DIR__ . '/klick-daten.php';

$pfad = parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
if (!is_string($pfad) || $pfad === '') {
    $pfad = '/';
}
if ($pfad === '/statistik') {
    header('Location: /statistik/', true, 301);
    exit;
}
if ($pfad !== '/statistik/') {
    header('Location: /statistik/', true, 302);
    exit;
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

function statistikEsc(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

$hash = statistikPasswortStatus();
$jetzt = time();
$cookie = $_COOKIE[STATISTIK_COOKIE] ?? '';
$eingeloggt = $hash['aktiv'] === true
    && is_string($hash['hash'])
    && is_string($cookie)
    && $cookie !== ''
    && statistikTokenGueltig($cookie, $hash['hash'], $jetzt);

$hinweis = '';
$meldung = '';
$testmodus = statistikTestmodusAktiv();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!statistikUrsprungErlaubt()) {
        http_response_code(403);
        $meldung = 'Die Anmeldung ist nur von dieser Website aus möglich.';
    } elseif (isset($_POST['abmelden'])) {
        if (is_string($cookie) && $cookie !== '') {
            header(statistikCookieLoeschen(), false);
        }
        $eingeloggt = false;
        $hinweis = 'Du bist abgemeldet.';
    } elseif ($eingeloggt && isset($_POST['testmodus'])) {
        $testmodus = $_POST['testmodus'] === '1';
        setcookie('ae_statistik_testmodus', $testmodus ? '1' : '', [
            'expires' => $testmodus ? time() + 31536000 : time() - 3600,
            'path' => '/',
            'secure' => true,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        $hinweis = $testmodus ? 'Testmodus ist in diesem Browser eingeschaltet.' : 'Testmodus ist in diesem Browser ausgeschaltet.';
    } elseif (!$eingeloggt) {
        $benutzer = $_POST['benutzer'] ?? '';
        $passwort = $_POST['passwort'] ?? '';
        $benutzer = is_string($benutzer) ? $benutzer : '';
        $passwort = is_string($passwort) ? $passwort : '';
        $ergebnis = statistikAnmeldung($benutzer, $passwort, $jetzt);
        $passwort = '';
        if ($ergebnis === 'ok' && is_string($hash['hash'])) {
            header(statistikCookieSetzen(statistikToken($hash['hash'], $jetzt)), false);
            $eingeloggt = true;
        } elseif ($ergebnis === 'inaktiv') {
            $meldung = 'Die Statistik ist noch nicht freigeschaltet.';
        } elseif ($ergebnis === 'speicher') {
            $meldung = statistikSpeicherHinweis();
        } elseif ($ergebnis === 'gesperrt') {
            if (PHP_SAPI !== 'cli') {
                usleep(300000);
            }
            $meldung = 'Bitte warte eine Weile und versuche es dann noch einmal.';
        } else {
            if (PHP_SAPI !== 'cli') {
                usleep(300000);
            }
            $meldung = 'Das hat nicht gepasst.';
        }
    }
}

$daten = null;
if ($eingeloggt) {
    statistikWochenmailAnstossen();
    $daten = statistikLesen();
}

$wochen = [];
if (is_array($daten) && is_array($daten['wochen'] ?? null)) {
    $wochen = $daten['wochen'];
    krsort($wochen, SORT_STRING);
}

ob_start();
?>
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Klickstatistik</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #fff; color: #111; font-family: Georgia, "Times New Roman", serif; font-size: 1.6rem; line-height: 1.45; }
    main { max-width: 52rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
    h1 { font-size: 2.6rem; line-height: 1.15; margin: 0 0 0.6rem; }
    p, li, caption { font-size: 1.6rem; }
    .hinweis, .fehler { padding: 0.8rem 1rem; border: 3px solid #111; }
    .fehler { border-color: #8a1f11; }
    form p { margin: 0 0 1rem; }
    label { display: block; font-weight: 700; margin-bottom: 0.35rem; }
    input { width: 100%; max-width: 28rem; min-height: 3.6rem; font: inherit; padding: 0.4rem 0.7rem; border: 3px solid #111; border-radius: 0.4rem; background: #fff; color: #111; }
    button { min-height: 3.6rem; font: inherit; font-weight: 700; padding: 0.4rem 1.2rem; border: 3px solid #111; border-radius: 0.4rem; background: #111; color: #fff; }
    button.neben { background: #fff; color: #111; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; vertical-align: top; padding: 0.8rem 0.5rem; border-bottom: 2px solid #111; font-size: 1.75rem; }
    .zahl { display: block; font-size: 2.6rem; font-weight: 700; line-height: 1.1; }
    a:focus-visible, button:focus-visible, input:focus-visible { outline: 4px solid #0b3a82; outline-offset: 3px; }
    @media (max-width: 40rem) {
      thead { display: none; }
      table, tbody, tr, th, td { display: block; width: 100%; }
      tr { margin: 0 0 1.4rem; padding: 0.2rem 0.4rem 0.6rem; border: 3px solid #111; }
      th, td { border: 0; padding: 0.55rem 0.2rem; }
      td::before { content: attr(data-label); display: block; font-size: 1.6rem; font-weight: 700; }
    }
  </style>
</head>
<body>
<main>
  <h1>Klickstatistik</h1>
  <p>Wochen- und Monatssummen. Keine Namen und keine einzelnen Besucher. Woche heisst Montag bis Sonntag, Zeitzone Wien.</p>
  <?php if ($hinweis !== ''): ?>
    <p class="hinweis"><?= statistikEsc($hinweis) ?></p>
  <?php endif; ?>
  <?php if ($eingeloggt): ?>
    <form method="post" action="/statistik/">
      <p><button class="neben" type="submit" name="abmelden" value="1">Abmelden</button></p>
    </form>
    <form method="post" action="/statistik/">
      <p>Testmodus für diesen Browser: <strong><?= $testmodus ? 'Ein' : 'Aus' ?></strong></p>
      <p>Im Testmodus werden Seitenaufrufe, Klicks auf die Songliste, externe Links und Formularanfragen aus diesem Browser in der Statistik ausgelassen. Formularanfragen werden weiterhin verschickt.</p>
      <p><button class="neben" type="submit" name="testmodus" value="<?= $testmodus ? '0' : '1' ?>"><?= $testmodus ? 'Testmodus ausschalten' : 'Testmodus einschalten' ?></button></p>
    </form>
    <?php if ($daten === null): ?>
      <p class="fehler"><?= statistikEsc(statistikSpeicherHinweis()) ?></p>
    <?php else: ?>
      <?php $mailStand = statistikMailStand($daten); ?>
      <?php if (is_array($mailStand['woche'] ?? null)): ?>
        <p class="hinweis">
          <?php if (($mailStand['versendet'] ?? '') !== ''): ?>
            Die Wochenmail für Woche <?= (int) $mailStand['woche']['nr'] ?>/<?= (int) $mailStand['woche']['jahr'] ?> wurde am <?= statistikEsc($mailStand['versendet']) ?> verschickt.
          <?php else: ?>
            Die Wochenmail für Woche <?= (int) $mailStand['woche']['nr'] ?>/<?= (int) $mailStand['woche']['jahr'] ?> ist noch nicht verschickt. Ab Montag geht sie automatisch raus, sobald jemand die Website besucht, und nur einmal.
          <?php endif; ?>
        </p>
      <?php endif; ?>
      <h2>Externe Links – Monatssummen</h2>
      <p>Nur erfasste Klicks auf externe Webseiten seit Einführung dieser Zählung, nicht die Anzahl unterschiedlicher Besucher.</p>
      <?php
        $monate = is_array($daten['externeMonate'] ?? null) ? $daten['externeMonate'] : [];
        krsort($monate, SORT_STRING);
      ?>
      <?php if ($monate === []): ?>
        <p>Noch keine externen Klicks erfasst.</p>
      <?php else: ?>
        <?php foreach ($monate as $monat => $summen): ?>
          <?php if (!is_string($monat) || !preg_match('/^\d{4}-\d{2}$/', $monat) || !is_array($summen)) continue; ?>
          <h3><?= statistikEsc(substr($monat, 5, 2) . '/' . substr($monat, 0, 4)) ?></h3>
          <ul>
          <?php foreach (statistikExterneListe($summen) as $name => $anzahl): ?>
            <li><?= statistikEsc($name) ?>: <strong><?= $anzahl ?></strong></li>
          <?php endforeach; ?>
          </ul>
        <?php endforeach; ?>
      <?php endif; ?>
    <h2>Wochenübersicht</h2>
    <?php if ($wochen === []): ?>
      <p>Bisher ist noch kein Klick gezählt.</p>
    <?php else: ?>
      <table>
        <caption>Gezählte Wochen, die neueste zuerst. <?= count($wochen) ?> <?= count($wochen) === 1 ? 'Woche' : 'Wochen' ?>.</caption>
        <thead>
          <tr>
            <th scope="col">Woche</th>
            <th scope="col">Songliste öffnen</th>
            <th scope="col">Wunschtitel anfragen</th>
            <th scope="col">Externe Links</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($wochen as $schluessel => $bucket): ?>
            <?php
              if (!is_string($schluessel) || !is_array($bucket)) {
                  continue;
              }
              $text = statistikWocheText($schluessel);
              if ($text === null) {
                  continue;
              }
            ?>
            <tr>
              <th scope="row">Woche <?= (int) $text['nr'] ?>/<?= (int) $text['jahr'] ?><br><?= statistikEsc($text['von']) ?> bis <?= statistikEsc($text['bis']) ?></th>
              <td data-label="Songliste öffnen">
                <strong class="zahl"><?= (int) ($bucket['stilSongliste'] ?? 0) ?></strong>
              </td>
              <td data-label="Wunschtitel anfragen"><strong class="zahl"><?= (int) ($bucket['anfrageSongliste'] ?? 0) ?></strong></td>
              <td data-label="Externe Links"><strong class="zahl"><?= array_sum(statistikExterneListe($bucket['externeLinks'] ?? [])) ?></strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
    <?php endif; ?>
  <?php else: ?>
    <?php if ($meldung !== ''): ?>
      <p class="fehler" role="alert"><?= statistikEsc($meldung) ?></p>
    <?php endif; ?>
    <form method="post" action="/statistik/">
      <p>
        <label for="benutzer">Benutzername</label>
        <input id="benutzer" name="benutzer" type="text" autocomplete="username" maxlength="40" required>
      </p>
      <p>
        <label for="passwort">Passwort</label>
        <input id="passwort" name="passwort" type="password" autocomplete="current-password" maxlength="200" required>
      </p>
      <p><button type="submit">Statistik anzeigen</button></p>
    </form>
    <p>Die Anmeldung gilt etwa 30 Tage auf diesem Gerät und nur für diese Seite.</p>
  <?php endif; ?>
</main>
</body>
</html>
<?php
echo ob_get_clean();
