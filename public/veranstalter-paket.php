<?php
// Geschützte Verwaltung. Dieselbe Anmeldung wie bei der Klickstatistik, eigenes Cookie.
// Eine Buchung vorbereiten verschickt nichts. Die E-Mail geht erst nach dem Häkchen und dem Senden-Knopf hinaus.
// Den Link kann Didi auch selbst kopieren, nachdem er ihn freigegeben hat. Dann laufen die 72 Stunden.

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('session.use_cookies', '0');

require __DIR__ . '/veranstalter-daten.php';

$pfad = parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
if (!is_string($pfad) || $pfad === '') {
    $pfad = '/';
}
if ($pfad === '/veranstalter-paket' || $pfad === '/veranstalter-paket.php') {
    header('Location: /veranstalter-paket/', true, 301);
    exit;
}
if ($pfad !== '/veranstalter-paket/') {
    header('Location: /veranstalter-paket/', true, 302);
    exit;
}

$meldungen = [
    'plakat-fehler' => 'Das Plakat konnte nicht erstellt werden. Der Link wurde nicht verschickt.',
    'foto-gespeichert' => 'Das Pressefoto ist ausgewählt.',
    'foto-fehler' => 'Die Fotoauswahl konnte nicht geändert werden.',
    'vorbereitet' => 'Der Link ist vorbereitet. Es ist keine E-Mail hinausgegangen. Er gilt erst, wenn du ihn freigibst oder ausdrücklich sendest.',
    'freigegeben' => 'Die Buchung ist freigegeben. Vertragsnummer und Link gelten jetzt 72 Stunden.',
    'schon-frei' => 'Der Link war schon freigegeben. Die 72 Stunden laufen nicht neu.',
    'gesendet' => 'Die E-Mail ist raus. Der Link gilt 72 Stunden ab jetzt.',
    'nochmal' => 'Die E-Mail ist noch einmal raus. Die 72 Stunden laufen nicht neu.',
    'mail-fehler' => 'Die E-Mail ist nicht rausgegangen. Wenn der Link schon galt, läuft die Zeit weiter. Sonst ist er noch nicht gültig.',
    'geloescht' => 'Die Buchung ist gelöscht. Der Link gilt nicht mehr.',
    'eingabe' => 'Bitte prüfe die Angaben. Die Vertragsnummer muss aus sechs Ziffern bestehen und darf noch keiner Buchung zugeordnet sein.',
    'speicher' => 'Das konnte nicht gespeichert werden. Der Ordner audio/.veranstalter-intern auf dem Server ist nicht beschreibbar.',
    'unbekannt' => 'Diese Buchung wurde nicht gefunden.',
    'kein-okay' => 'Ohne das Häkchen geht keine E-Mail hinaus und es wird nichts gelöscht.',
];

$hash = statistikPasswortStatus();
$jetztUnix = time();
$cookie = $_COOKIE[VERANSTALTER_COOKIE] ?? '';
$eingeloggt = ($hash['aktiv'] ?? false) === true
    && is_string($hash['hash'] ?? null)
    && is_string($cookie)
    && $cookie !== ''
    && veranstalterTokenGueltig($cookie, $hash['hash'], $jetztUnix);

if ($eingeloggt && is_string($_GET['plakat'] ?? null)) {
    $plakatPfad = veranstalterDatei($_GET['plakat']);
    $plakatBuchung = $plakatPfad === null ? null : veranstalterLesen($plakatPfad);
    $pdf = is_array($plakatBuchung) && veranstalterBuchungGueltig($plakatBuchung)
        ? veranstalterPlakatPdf($plakatBuchung) : null;
    if ($pdf === null) {
        http_response_code(404);
        exit('Für diese Buchung ist kein Plakat verfügbar.');
    }
    header('Content-Type: application/pdf');
    header('Content-Disposition: inline; filename="Plakat-A2.pdf"');
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    echo $pdf;
    exit;
}

if ($eingeloggt && isset($_GET['foto'], $_GET['motiv']) && is_string($_GET['foto']) && is_string($_GET['motiv'])
    && in_array($_GET['motiv'], ['standard', 'lederhosen'], true)) {
    $fotoBuchungPfad = veranstalterDatei($_GET['foto']);
    $fotoBuchung = $fotoBuchungPfad === null ? null : veranstalterLesen($fotoBuchungPfad);
    if (is_array($fotoBuchung) && veranstalterBuchungGueltig($fotoBuchung)) {
        $fotoBuchung['fotomotiv'] = $_GET['motiv'];
        $name = veranstalterPressefoto($fotoBuchung);
        $paketPfad = veranstalterPaketPfad($fotoBuchung['paket']);
        $foto = $name !== null && $paketPfad !== null ? $paketPfad . '/Pressefotos/' . $name : '';
        if (is_file($foto)) {
            header('Content-Type: ' . (str_ends_with($name, '.webp') ? 'image/webp' : 'image/jpeg'));
            header('Cache-Control: private, no-store');
            header('X-Content-Type-Options: nosniff');
            readfile($foto);
            exit;
        }
    }
    http_response_code(404);
    exit;
}

$fehler = '';
$hinweis = '';
$code = is_string($_GET['m'] ?? null) ? $_GET['m'] : '';
if (isset($meldungen[$code])) {
    $hinweis = $meldungen[$code];
}

$pruefen = $_GET['pruefen'] ?? $_POST['pruefen'] ?? '';
$pruefen = is_string($pruefen) && preg_match('/\A[a-f0-9]{64}\z/', $pruefen) === 1 ? $pruefen : '';
$zurueck = static function (string $ziel) use ($pruefen): void {
    header('Location: /veranstalter-paket/?m=' . rawurlencode($ziel) . ($pruefen === '' ? '' : '#buchung-' . $pruefen), true, 303);
    exit;
};

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!statistikUrsprungErlaubt()) {
        http_response_code(403);
        $fehler = 'Das geht nur von dieser Website aus.';
    } elseif (isset($_POST['abmelden'])) {
        header(veranstalterCookieLoeschen(), false);
        $zurueck('abgemeldet');
    } elseif (!$eingeloggt) {
        $benutzer = is_string($_POST['benutzer'] ?? null) ? $_POST['benutzer'] : '';
        $passwort = is_string($_POST['passwort'] ?? null) ? $_POST['passwort'] : '';
        $ergebnis = veranstalterAnmeldung($benutzer, $passwort, $jetztUnix);
        $passwort = '';
        if ($ergebnis === 'ok' && is_string($hash['hash'] ?? null)) {
            header(veranstalterCookieSetzen(veranstalterToken($hash['hash'], $jetztUnix)), false);
            $zurueck('angemeldet');
        }
        if (PHP_SAPI !== 'cli') {
            usleep(300000);
        }
        if ($ergebnis === 'inaktiv') {
            $fehler = 'Die Anmeldung ist noch nicht freigeschaltet.';
        } elseif ($ergebnis === 'speicher') {
            $fehler = $meldungen['speicher'];
        } elseif ($ergebnis === 'gesperrt') {
            $fehler = 'Bitte warte eine Weile und versuche es dann noch einmal.';
        } else {
            $fehler = 'Das hat nicht gepasst.';
        }
    } else {
        $aktion = is_string($_POST['aktion'] ?? null) ? $_POST['aktion'] : '';
        $id = is_string($_POST['id'] ?? null) ? $_POST['id'] : '';
        $okay = ($_POST['okay'] ?? '') === 'ja';
        $jetzt = veranstalterJetzt();
        if ($aktion === 'anlegen') {
            $neu = veranstalterMitVertragsnummerAnlegen([
                'vertragsnummer' => $_POST['vertragsnummer'] ?? '',
                'paket' => $_POST['paket'] ?? '',
                'veranstalter' => $_POST['veranstalter'] ?? '',
                'email' => $_POST['email'] ?? '',
                'ort' => $_POST['ort'] ?? '',
                'motto' => $_POST['motto'] ?? '',
                'adresse' => $_POST['adresse'] ?? '',
                'eintritt' => $_POST['eintritt'] ?? '',
                'veranstaltung' => $_POST['veranstaltung'] ?? '',
                'datum' => $_POST['datum'] ?? '',
                'beginn' => $_POST['beginn'] ?? '',
            ], $jetzt);
            $zurueck($neu === null ? 'eingabe' : 'vorbereitet');
        } elseif ($aktion === 'foto') {
            $motiv = is_string($_POST['fotomotiv'] ?? null) ? $_POST['fotomotiv'] : '';
            $zurueck(veranstalterFotoAuswaehlen($id, $motiv) ? 'foto-gespeichert' : 'foto-fehler');
        } elseif ($aktion === 'freigeben') {
            $stand = veranstalterFreigeben($id, $jetzt);
            $zurueck(match ($stand) {
                'neu' => 'freigegeben',
                'schon' => 'schon-frei',
                'speicher' => 'speicher',
                default => 'unbekannt',
            });
        } elseif ($aktion === 'senden') {
            $stand = veranstalterVerschicken($id, $okay, $jetzt, 'veranstalterMailWirklich');
            $zurueck(isset($meldungen[$stand]) ? $stand : 'unbekannt');
        } elseif ($aktion === 'loeschen') {
            if (!$okay) {
                $zurueck('kein-okay');
            }
            $zurueck(veranstalterLoeschen($id) ? 'geloescht' : 'unbekannt');
        } else {
            $fehler = 'Diese Aktion gibt es nicht.';
        }
    }
}

if ($code === 'angemeldet') {
    $hinweis = 'Du bist angemeldet. Der Veranstalter erhält seinen Link erst, wenn du bei der Buchung das Häkchen setzt und auf Senden drückst.';
} elseif ($code === 'abgemeldet') {
    $hinweis = 'Du bist abgemeldet.';
    $eingeloggt = false;
}

$buchungen = $eingeloggt ? veranstalterListe() : [];
$anzeigeJetzt = veranstalterJetzt();

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

?>
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Veranstalterpaket</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #fff; color: #111; font-family: Georgia, "Times New Roman", serif; font-size: 1.4rem; line-height: 1.45; }
    main { max-width: 46rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
    h1 { font-size: 2.3rem; line-height: 1.15; margin: 0 0 .6rem; }
    h2 { font-size: 1.7rem; margin: 1.4rem 0 .4rem; }
    p, li, label { font-size: 1.35rem; }
    .hinweis, .fehler { padding: .8rem 1rem; border: 3px solid #111; }
    .fehler { border-color: #8a1f11; }
    label { display: block; font-weight: 700; margin: .8rem 0 .3rem; }
    input, select { width: 100%; max-width: 32rem; min-height: 3.4rem; font: inherit; padding: .4rem .7rem; border: 3px solid #111; border-radius: .4rem; background: #fff; color: #111; }
    input[type="checkbox"] { width: 1.4rem; min-height: 1.4rem; margin-right: .5rem; vertical-align: middle; }
    button { min-height: 3.4rem; font: inherit; font-weight: 700; padding: .4rem 1rem; border: 3px solid #111; border-radius: .4rem; background: #111; color: #fff; }
    button.neben { background: #fff; color: #111; }
    article { border-top: 3px solid #111; padding: 1rem 0; }
    .link { overflow-wrap: anywhere; font-size: 1.15rem; }
    a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible { outline: 4px solid #0b3a82; outline-offset: 3px; }
  </style>
</head>
<body>
<main>
  <h1>Veranstalterpaket</h1>
  <p>Hier bereitest du den persönlichen Download vor. Den Link verschickst du selbst, oder du setzt das Häkchen und drückst auf Senden. Nach dem vollständigen Download geht eine Bestätigung an office@alpenexpress.at.</p>
  <?php if ($hinweis !== ''): ?>
    <p class="hinweis"><?= veranstalterEsc($hinweis) ?></p>
  <?php endif; ?>
  <?php if ($fehler !== ''): ?>
    <p class="fehler" role="alert"><?= veranstalterEsc($fehler) ?></p>
  <?php endif; ?>
  <?php if ($eingeloggt): ?>
    <form method="post" action="/veranstalter-paket/">
      <p><button class="neben" type="submit" name="abmelden" value="1">Abmelden</button></p>
    </form>
    <h2>Neue Buchung aus dem Vertrag</h2>
    <form method="post" action="/veranstalter-paket/">
      <input type="hidden" name="aktion" value="anlegen">
      <label for="paket">Paket</label>
      <select id="paket" name="paket" required>
        <?php foreach (veranstalterPakete() as $kennung => $name): ?>
          <option value="<?= veranstalterEsc($kennung) ?>"><?= veranstalterEsc($name) ?></option>
        <?php endforeach; ?>
      </select>
      <label for="vertragsnummer">Sechsstellige Nummer aus dem Vertrag</label>
      <input id="vertragsnummer" name="vertragsnummer" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off">
      <label for="veranstalter">Name des Veranstalters</label>
      <input id="veranstalter" name="veranstalter" required maxlength="200" autocomplete="organization">
      <label for="email">E-Mail des Veranstalters</label>
      <input id="email" name="email" type="email" required maxlength="200" autocomplete="email">
      <label for="ort">Ort</label>
      <input id="ort" name="ort" required maxlength="200" autocomplete="off">
      <label for="datum">Datum</label>
      <input id="datum" name="datum" type="date" required>
      <label for="beginn">Beginn</label>
      <input id="beginn" name="beginn" type="time" required step="60">
      <p><button type="submit">Link vorbereiten</button></p>
    </form>
    <h2>Vorbereitete Buchungen</h2>
    <?php if ($buchungen === []): ?>
      <p>Noch keine Buchung.</p>
    <?php endif; ?>
    <?php foreach ($buchungen as $buchung): ?>
      <?php
        $id = (string) ($buchung['_id'] ?? '');
        $paketName = veranstalterPakete()[$buchung['paket']] ?? 'Unbekannt';
        $link = veranstalterLinkWennFrei($buchung);
        $email = (string) ($buchung['email'] ?? '');
      ?>
      <article id="buchung-<?= veranstalterEsc($id) ?>">
        <h3><?= veranstalterEsc($paketName) ?></h3>
        <p><?= veranstalterEsc((string) ($buchung['veranstalter'] ?? '')) ?>, <?= veranstalterEsc($email) ?><br>
          <?= veranstalterEsc((string) ($buchung['ort'] ?? '')) ?><br>
          <?= veranstalterEsc(veranstalterDatumText((string) ($buchung['datum'] ?? ''))) ?>, ab <?= veranstalterEsc((string) ($buchung['beginn'] ?? '')) ?> Uhr</p>
        <?php if (is_string($buchung['vertragsnummer'] ?? null)): ?>
          <p>Vertragsnummer: <?= veranstalterEsc($buchung['vertragsnummer']) ?></p>
        <?php endif; ?>
        <?php if (($buchung['selbstErfasst'] ?? false) && ($buchung['freigegebenAm'] ?? '') === ''): ?>
          <p><strong>Zur Prüfung</strong></p>
        <?php endif; ?>
        <?php if ($buchung['paket'] !== 'roy-black'): ?>
          <p><a href="/veranstalter-paket/?plakat=<?= veranstalterEsc($id) ?>">A2-Plakat ansehen</a></p>
        <?php endif; ?>
        <p><?= veranstalterEsc(veranstalterStatusSatz($buchung, $anzeigeJetzt)) ?></p>
        <?php if ($link !== null): ?>
          <p class="link">Link zum Kopieren: <?= veranstalterEsc($link) ?></p>
        <?php endif; ?>
        <?php if ($link === null && !($buchung['selbstErfasst'] ?? false)): ?>
          <form method="post" action="/veranstalter-paket/">
            <input type="hidden" name="aktion" value="freigeben">
            <input type="hidden" name="id" value="<?= veranstalterEsc($id) ?>">
            <p><button type="submit">Freigeben</button></p>
          </form>
        <?php endif; ?>
        <?php if (($buchung['freigegebenAm'] ?? '') === '' && in_array($buchung['paket'], ['duo', 'duo-alex', 'trio'], true)): ?>
          <form method="post" action="/veranstalter-paket/">
            <input type="hidden" name="aktion" value="foto">
            <input type="hidden" name="id" value="<?= veranstalterEsc($id) ?>">
            <fieldset>
              <legend>Pressefoto</legend>
              <label><input type="radio" name="fotomotiv" value="standard" <?= veranstalterFotomotiv($buchung) === 'standard' ? 'checked' : '' ?>> Standardfoto <img src="/veranstalter-paket/?foto=<?= veranstalterEsc($id) ?>&amp;motiv=standard" width="160" alt="" loading="lazy"></label>
              <label><input type="radio" name="fotomotiv" value="lederhosen" <?= veranstalterFotomotiv($buchung) === 'lederhosen' ? 'checked' : '' ?>> Lederhosen <img src="/veranstalter-paket/?foto=<?= veranstalterEsc($id) ?>&amp;motiv=lederhosen" width="160" alt="" loading="lazy"></label>
              <p><button type="submit">Fotoauswahl speichern</button></p>
            </fieldset>
          </form>
        <?php endif; ?>
        <form method="post" action="/veranstalter-paket/">
          <input type="hidden" name="aktion" value="senden">
          <input type="hidden" name="id" value="<?= veranstalterEsc($id) ?>">
          <p>
            <label>
              <input type="checkbox" name="okay" value="ja">
              Ich habe den Vertrag geprüft und möchte den Link jetzt an <?= veranstalterEsc($email) ?> senden.
            </label>
          </p>
          <p><button type="submit"><?= $link === null ? 'Link per E-Mail senden' : 'Dieselbe E-Mail noch einmal senden. Die 72 Stunden laufen nicht neu.' ?></button></p>
        </form>
        <form method="post" action="/veranstalter-paket/">
          <input type="hidden" name="aktion" value="loeschen">
          <input type="hidden" name="id" value="<?= veranstalterEsc($id) ?>">
          <p>
            <label>
              <input type="checkbox" name="okay" value="ja">
              Diese Buchung und ihren Link löschen.
            </label>
          </p>
          <p><button class="neben" type="submit">Buchung löschen</button></p>
        </form>
      </article>
    <?php endforeach; ?>
  <?php else: ?>
    <form method="post" action="/veranstalter-paket/">
      <p>
        <input type="hidden" name="pruefen" value="<?= veranstalterEsc($pruefen) ?>">
        <label for="benutzer">Benutzername</label>
        <input id="benutzer" name="benutzer" type="text" autocomplete="username" maxlength="40" required>
      </p>
      <p>
        <label for="passwort">Passwort</label>
        <input id="passwort" name="passwort" type="password" autocomplete="current-password" maxlength="200" required>
      </p>
      <p><button type="submit">Anmelden</button></p>
    </form>
    <p>Dieselbe Anmeldung wie bei der Klickstatistik. Sie gilt zwölf Stunden und nur für diese Seite.</p>
  <?php endif; ?>
</main>
</body>
</html>
