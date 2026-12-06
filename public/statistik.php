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
            $meldung = 'Die Statistik ist gerade nicht erreichbar.';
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
    body { margin: 0; background: #fff; color: #111; font-family: Georgia, "Times New Roman", serif; font-size: 1.5rem; line-height: 1.45; }
    main { max-width: 52rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
    h1 { font-size: 2.4rem; line-height: 1.15; margin: 0 0 0.6rem; }
    p, li { font-size: 1.45rem; }
    .hinweis, .fehler { padding: 0.8rem 1rem; border: 3px solid #111; }
    .fehler { border-color: #8a1f11; }
    form p { margin: 0 0 1rem; }
    label { display: block; font-weight: 700; margin-bottom: 0.35rem; }
    input { width: 100%; max-width: 28rem; min-height: 3.6rem; font: inherit; padding: 0.4rem 0.7rem; border: 3px solid #111; border-radius: 0.4rem; background: #fff; color: #111; }
    button { min-height: 3.6rem; font: inherit; font-weight: 700; padding: 0.4rem 1.2rem; border: 3px solid #111; border-radius: 0.4rem; background: #111; color: #fff; }
    button.neben { background: #fff; color: #111; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; vertical-align: top; padding: 0.8rem 0.5rem; border-bottom: 2px solid #111; }
    th { font-size: 1.2rem; }
    .zahl { display: block; font-size: 2.2rem; font-weight: 700; line-height: 1.1; }
    ul { margin: 0.4rem 0 0; padding-left: 1.2rem; }
    a:focus-visible, button:focus-visible, input:focus-visible { outline: 4px solid #0b3a82; outline-offset: 3px; }
  </style>
</head>
<body>
<main>
  <h1>Klickstatistik</h1>
  <p>Nur Wochensummen. Keine Namen und keine einzelnen Besucher. Woche heisst Montag bis Sonntag, Zeitzone Wien.</p>
  <?php if ($hinweis !== ''): ?>
    <p class="hinweis"><?= statistikEsc($hinweis) ?></p>
  <?php endif; ?>
  <?php if ($eingeloggt): ?>
    <form method="post" action="/statistik/">
      <p><button class="neben" type="submit" name="abmelden" value="1">Abmelden</button></p>
    </form>
    <?php if ($daten === null): ?>
      <p class="fehler">Die Zahlen konnten gerade nicht gelesen werden.</p>
    <?php elseif ($wochen === []): ?>
      <p>Bisher ist noch kein Klick gezählt.</p>
    <?php else: ?>
      <table>
        <caption>Gezählte Wochen, die neueste zuerst. <?= count($wochen) ?> <?= count($wochen) === 1 ? 'Woche' : 'Wochen' ?>.</caption>
        <thead>
          <tr>
            <th scope="col">Woche</th>
            <th scope="col">Von der Stilwahl zur Songliste</th>
            <th scope="col">Von der Songliste auf Auftritt anfragen</th>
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
              $katalog = statistikStilKatalog();
              $stile = is_array($bucket['stile'] ?? null) ? $bucket['stile'] : [];
            ?>
            <tr>
              <th scope="row">Woche <?= (int) $text['nr'] ?>/<?= (int) $text['jahr'] ?><br><?= statistikEsc($text['von']) ?> bis <?= statistikEsc($text['bis']) ?></th>
              <td>
                <strong class="zahl"><?= (int) ($bucket['stilSongliste'] ?? 0) ?></strong>
                <?php
                  $hatStil = false;
                  foreach ($katalog as $slug => $name) {
                      if ((int) ($stile[$slug] ?? 0) > 0) {
                          $hatStil = true;
                          break;
                      }
                  }
                ?>
                <?php if ($hatStil): ?>
                  <ul>
                    <?php foreach ($katalog as $slug => $name): ?>
                      <?php $zahl = (int) ($stile[$slug] ?? 0); ?>
                      <?php if ($zahl > 0): ?>
                        <li><?= statistikEsc($name) ?>: <?= $zahl ?></li>
                      <?php endif; ?>
                    <?php endforeach; ?>
                    <?php $ohne = (int) ($bucket['stilSongliste'] ?? 0) - (int) ($bucket['mitStil'] ?? 0); ?>
                    <?php if ($ohne > 0): ?>
                      <li>Ohne einzelne Stilangabe: <?= $ohne ?></li>
                    <?php endif; ?>
                  </ul>
                <?php endif; ?>
              </td>
              <td><strong class="zahl"><?= (int) ($bucket['anfrageSongliste'] ?? 0) ?></strong></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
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
