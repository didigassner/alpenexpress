# Easyname: geschützter Download und Wochenstatistik

Nicht produktiv, bis die Abnahmetests bestanden sind.

- Pressepakete nur serverseitig in presse-privat ablegen, Apache-Zugriff mit Require all denied sperren. Keine privaten Dateien oder Zugangsdaten ins öffentliche Repository.
- Deployment muss private Verzeichnisse vor Löschung schützen.
- Pro Buchung zufälliger 256-Bit-Token, nur Hash speichern, optional Passwort-Hash. Ablauf Ende des siebten Kalendertags nach Auftritt, Zeitzone Europe/Vienna.
- Download nur per POST, keine Token im Querystring, feste Dateiliste, keine Cache-Auslieferung. Varnish deaktiviert lassen und vor Live-Schaltung testen.
- Statistik: nur aggregierte Wochenzahlen in MySQL, keine Besucherkennungen oder IP-Adressen speichern; geschützter HTTPS-Abruf. Datenbankzugang nur serverseitig hinterlegen.
- Access Logs deaktiviert lassen. Datenschutzerklärung prüfen.
- Abnahme: direkte Dateizugriffe, gültige/ungültige/abgelaufene Freigaben, Cache, Statistik-Authentifizierung, bestehende Anfrageformulare. Erst nach erfolgreichen Tests veröffentlichen.
