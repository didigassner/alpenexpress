# Offene Fragen an Didi

Stand: 29. November 2026. Erledigte Punkte aus Didis Antworten vom selben Tag sind umgesetzt und hier nicht mehr aufgeführt. Offene Punkte bleiben, bis sie erledigt oder mit dem technischen Betreuer geklärt sind.

## Noch offen

### 4. Hotel-Special: automatische Bestätigungsmail

Das Hotel-Special hat seit 29. November 2026 eine eigene Seite (/hotel-special/) mit Anfrageformular in der Sie-Form. Auf der Startseite steht direkt unter dem Einstieg ein kurzer Hinweis mit dem Knopf «Hotel-Vorteil anfordern». Noch offen: Bestätigungsmail und Versand des Infoblatts nach Freigabe sollen automatisch laufen (das braucht Server-Code, bleibt beim technischen Betreuer). Wie das Angebot nach 2027 weitergeht, ist ebenfalls offen.

### 11. Neuere Auftrittsfotos

Die Rückblicke zu Lorüns (12. September 2026), Urdorf (4. Juli 2026) und zur Martinifeier des PVÖ Nüziders (10. November 2026) stehen online. Lorüns und Urdorf nutzen ein vorhandenes Duo-Foto, keine Fotos von den Festen. Nüziders zeigt ein Saalfoto des PVÖ, die Band ist darauf nicht zu sehen. Fotos von den Festen, auf denen die Band spielt, können nachgereicht werden, sobald Didi sie ausgesucht hat.

### 12. Vollständiger Terminplan

Eingetragen sind der Auftritt am 5. Dezember 2026 im Gasthaus Sternen in Kriessern und der öffentliche Auftritt am 30. Jänner 2027, ab 20 Uhr, im Schindlersaal in Kennelbach. Der vollständige Terminplan folgt, sobald er vorliegt.

### Alpi

Das Chatfenster ist vorbereitet und auf der Website ausgeblendet (Schalter in src/data/alpi.ts). Der Proxy liegt als Vorlage, nicht im öffentlichen Ordner, und bleibt aus, solange der Schlüssel fehlt. Der technische Betreuer muss ausgehendes HTTPS bei easyname bestätigen, den Scaleway-Schlüssel ausserhalb des Webroots ablegen, die Vorlage freischalten und in der Server-Datei die PHP-Ausnahme setzen. Für Repertoirefragen soll Alpi die aktuelle Gesamtliste verwenden und bei jedem Titel den Gesang bei Alpenexpress nennen. Das ist noch nicht angebunden. Freie Tage heissen nur «voraussichtlich frei, Anfrage nötig».
