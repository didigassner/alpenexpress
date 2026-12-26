<?php
declare(strict_types=1);

function veranstalterPlakatZeilen(string $text, int $groesse, int $maxZeilen): array
{
    $text = trim($text);
    if ($text === '') {
        return [];
    }
    $zeichen = max(10, (int) floor(1040 / ($groesse * .75)));
    $teile = preg_split('/\s+/u', $text) ?: [];
    $zeilen = [];
    $zeile = '';
    foreach ($teile as $wort) {
        while (iconv_strlen($wort, 'UTF-8') > $zeichen) {
            if ($zeile !== '') {
                $zeilen[] = $zeile;
                $zeile = '';
            }
            $zeilen[] = iconv_substr($wort, 0, $zeichen, 'UTF-8');
            $wort = iconv_substr($wort, $zeichen, iconv_strlen($wort, 'UTF-8'), 'UTF-8');
        }
        $kandidat = $zeile === '' ? $wort : $zeile . ' ' . $wort;
        if ($zeile !== '' && iconv_strlen($kandidat, 'UTF-8') > $zeichen) {
            $zeilen[] = $zeile;
            $zeile = $wort;
        } else {
            $zeile = $kandidat;
        }
    }
    if ($zeile !== '') {
        $zeilen[] = $zeile;
    }
    if (count($zeilen) > $maxZeilen) {
        $zeilen = array_slice($zeilen, 0, $maxZeilen);
        $zeilen[$maxZeilen - 1] = rtrim(iconv_substr($zeilen[$maxZeilen - 1], 0, $zeichen - 3, 'UTF-8')) . '...';
    }
    return $zeilen;
}

function veranstalterPlakatPdf(array $buchung): ?string
{
    $paket = $buchung['paket'] ?? '';
    $farben = [
        'solo' => ['0.27 0.41 0.54', '1 1 1', 'LIVE SOLO'],
        'duo' => ['0.96 0.80 0.29', '0.09 0.15 0.22', 'LIVE IM DUO – DIDI UND SILVIO'],
        'duo-alex' => ['0.96 0.80 0.29', '0.09 0.15 0.22', veranstalterNameFrei() ? 'LIVE IM DUO – DIDI UND ALEX' : 'LIVE IM DUO'],
        'trio' => ['0.95 0.47 0.20', '0.09 0.15 0.22', 'LIVE IM TRIO'],
    ];
    if (!isset($farben[$paket]) || !function_exists('iconv') ) {
        return null;
    }
    $quelle = veranstalterPaketPfad($paket);
    $name = veranstalterPressefoto($buchung);
    if ($quelle === null || $name === null) {
        return null;
    }
    $pfad = $quelle . '/.plakat/' . $name . '.jpg';
    $bild = is_file($pfad) ? @getimagesize($pfad) : false;
    $jpeg = $bild === false ? false : @file_get_contents($pfad);
    if (!is_string($jpeg) || $bild[2] !== IMAGETYPE_JPEG) {
        return null;
    }

    [$farbe, $kopfFarbe, $besetzung] = $farben[$paket];
    $stream = "0.99 0.98 0.95 rg 0 0 1190.55 1683.78 re f\n"
        . "$farbe rg 0 1140 1190.55 543.78 re f\n";
    $zeile = static function (string $text, int $x, int $y, int $groesse, string $farbe = '0.09 0.15 0.22') use (&$stream): void {
        $encoded = iconv('UTF-8', 'Windows-1252//TRANSLIT', $text);
        if (!is_string($encoded)) {
            return;
        }
        $stream .= "BT $farbe rg /F1 $groesse Tf 1 0 0 1 $x $y Tm <" . bin2hex($encoded) . "> Tj ET\n";
    };
    $zeile('ALPENEXPRESS', 75, 1510, 100, $kopfFarbe);
    $zeile('PARTYBAND', 75, 1398, 100, $kopfFarbe);
    $zeile($besetzung, 79, 1285, 37, $kopfFarbe);

    $breite = min(570, 465 * $bild[0] / $bild[1]);
    $hoehe = $breite * $bild[1] / $bild[0];
    $bildX = 595 - $breite / 2;
    $bildY = 720 + (465 - $hoehe) / 2;
    $stream .= sprintf("q %F 0 0 %F %F %F cm /Im1 Do Q\n", $breite, $hoehe, $bildX, $bildY);

    $titel = trim((string) ($buchung['veranstaltung'] ?? ''));
    $y = 665;
    $titel = $titel !== '' ? $titel : 'Live-Musik';
    $titelGroesse = iconv_strlen($titel, 'UTF-8') > 66 ? 33 : 55;
    foreach (veranstalterPlakatZeilen($titel, $titelGroesse, 3) as $text) {
        $zeile($text, 75, $y, $titelGroesse);
        $y -= $titelGroesse + 7;
    }
    foreach (veranstalterPlakatZeilen((string) ($buchung['motto'] ?? ''), 34, 3) as $text) {
        $zeile($text, 75, $y, 34);
        $y -= 38;
    }
    $tag = DateTimeImmutable::createFromFormat('!Y-m-d', (string) $buchung['datum']);
    $wochentage = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
    $datum = $tag === false ? (string) $buchung['datum'] : $wochentage[(int) $tag->format('N') - 1] . ', ' . $tag->format('d.m.Y');
    $y -= 15;
    $zeile($datum . '  |  Beginn ab ' . $buchung['beginn'] . ' Uhr', 75, $y, 38);
    $y -= 55;
    foreach ([(string) $buchung['ort'], (string) ($buchung['adresse'] ?? ''), (string) ($buchung['eintritt'] ?? '')] as $angabe) {
        foreach (veranstalterPlakatZeilen($angabe, 27, 3) as $text) {
            $zeile($text, 75, $y, 27);
            $y -= 30;
        }
    }

    $objekte = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1190.55 1683.78] /Resources << /Font << /F1 4 0 R >> /XObject << /Im1 5 0 R >> >> /Contents 6 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        '<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'
            . ' /Width ' . $bild[0] . ' /Height ' . $bild[1] . ' /Length ' . strlen($jpeg) . " >>\nstream\n"
            . $jpeg . "\nendstream",
        '<< /Length ' . strlen($stream) . " >>\nstream\n" . $stream . "endstream",
    ];
    $pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
    $xref = "0000000000 65535 f \n";
    foreach ($objekte as $index => $objekt) {
        $xref .= sprintf("%010d 00000 n \n", strlen($pdf));
        $pdf .= ($index + 1) . " 0 obj\n" . $objekt . "\nendobj\n";
    }
    $position = strlen($pdf);
    return $pdf . "xref\n0 7\n" . $xref . "trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n" . $position . "\n%%EOF\n";
}
