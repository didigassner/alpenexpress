// Gleicher Wortlaut in der FAQ (sichtbar und JSON-LD) und auf der Kontaktseite.
export const buchungSchritte = [
  'Du schickst uns eine unverbindliche Anfrage.',
  'Wir antworten so schnell wie möglich, innerhalb von 24 Stunden, und prüfen in dieser Zeit die Verfügbarkeit.',
  'Du bekommst ein kostenloses und unverbindliches Angebot. Der Preis hängt von Dauer, Ort und Besetzung ab.',
  'Den Termin bestätigst du am besten innerhalb von fünf Tagen nach dem Angebot, sonst kann er vergeben sein.',
  'Die schriftliche Bestätigung kommt in der Antwort per E-Mail.',
  'Es gibt einen Vertrag.',
  'Eine Anzahlung ist fällig.',
];

export const buchungAntwort = buchungSchritte.map((schritt, index) => `${index + 1}. ${schritt}`).join(' ');
