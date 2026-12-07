# Offene Fragen an Didi

Stand: 29. November 2026. Erledigte Punkte aus Didis Antworten vom selben Tag sind umgesetzt und hier nicht mehr aufgeführt. Offene Punkte bleiben, bis sie erledigt oder mit dem technischen Betreuer geklärt sind.

## Noch offen

### 4. Hotel-Special: automatische Bestätigungsmail

Das Hotel-Special hat seit 29. November 2026 eine eigene Seite (/hotel-special/) mit Anfrageformular in der Sie-Form. Auf der Startseite steht direkt unter dem Einstieg ein kurzer Hinweis mit dem Knopf «Hotel-Vorteil anfordern». Noch offen: Bestätigungsmail und Versand des Infoblatts nach Freigabe sollen automatisch laufen (das braucht Server-Code, bleibt beim technischen Betreuer). Wie das Angebot nach 2027 weitergeht, ist ebenfalls offen.

### 11. Neuere Auftrittsfotos

Die Rückblicke zu Lorüns (12. September 2026), Urdorf (4. Juli 2026) und zur Martinifeier des PVÖ Nüziders (10. November 2026) stehen online. Lorüns und Urdorf nutzen ein vorhandenes Duo-Foto, keine Fotos von den Festen. Nüziders zeigt ein Saalfoto des PVÖ, die Band ist darauf nicht zu sehen. Fotos von den Festen, auf denen die Band spielt, können nachgereicht werden, sobald Didi sie ausgesucht hat.

### 12. Vollständiger Terminplan

Eingetragen sind der Auftritt am 5. Dezember 2026 im Gasthaus Sternen in Kriessern und der öffentliche Auftritt am 30. Jänner 2027, ab 20 Uhr, im Schindlersaal in Kennelbach. Der vollständige Terminplan folgt, sobald er vorliegt.

### Klickstatistik freischalten

Die anonyme Zählung zweier Klicks und die Übersicht unter /statistik/ sind vorbereitet. Der bcrypt-Hash für den Benutzer didi steht in `src/statistik/passwort.hash`. Das Passwort selbst steht nicht im Repo. Die Seite ist erst benutzbar, wenn dieser Entwurf veröffentlicht ist. Die Wochensummen, die Sperre gegen doppelte Wochenmails und die Login-Bremse liegen in `audio/.statistik-intern/` im Webroot, nicht in einer Datenbank. PHP muss diesen Ordner beschreiben dürfen. MySQL wäre eine spätere Alternative, braucht aber neue Zugangsdaten und eine Änderung am Veröffentlichungsablauf. Es ist kein neues GitHub-Secret nötig. Die Wochenmail geht erst nach der Veröffentlichung und nur an office@alpenexpress.at, beim ersten Aufruf einer neuen Woche.

### Veranstalterpaket: Duo mit Alex

Im persönlichen Download gibt es «Duo mit Alex» für das Pressefoto mit Gitarre (beige Kappe) und «Duo mit Silvio» für das Pressefoto mit Bass. Bitte kurz bestätigen, ob der Gitarrist Alex ist. Wenn der Name nicht stimmt, wird nur die Beschriftung geändert.

### Alpi

Erledigt am 30. November 2026: Alpi ist als klickbare Fragenhilfe mit festen Antworten auf der Website sichtbar. Es läuft keine KI, und es wird kein externer Dienst angefragt. Die Songliste in Alpi nutzt das Repertoire der Website (Titel und Interpret oder Fassung). Wer das Lied bei Alpenexpress singt, ist in den Repertoiredaten noch nicht hinterlegt.
