// Gleicher Wortlaut in der FAQ (sichtbar und JSON-LD) und auf der Kontaktseite.
export const buchungSchritte = [
  'Du schickst uns eine unverbindliche Anfrage.',
  'Per WhatsApp erreichst du Didi am schnellsten. Auf E-Mails antwortet er innerhalb von 24 Stunden. Er prüft, ob dein Wunschtermin frei ist.',
  'Du bekommst ein kostenloses und unverbindliches Angebot. Der Preis hängt von Dauer, Ort und Besetzung ab.',
  'Den Termin bestätigst du am besten innerhalb von fünf Tagen nach dem Angebot, sonst kann er vergeben sein.',
  'Die schriftliche Bestätigung kommt in der Antwort per E-Mail.',
  'Es gibt einen Vertrag.',
  'Die Zahlungsbedingungen vereinbarst du direkt mit Didi. Die Details stehen im Angebot und im Vertrag.',
];

export const buchungAntwort = buchungSchritte.map((schritt, index) => `${index + 1}. ${schritt}`).join(' ');
