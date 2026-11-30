import type { APIRoute } from 'astro';
import { belegteTage, heuteISO } from '../../data/belegt';

// Dieselbe Quelle wie die sichtbare Verfügbarkeit: private Daten plus öffentliche Termine.
// Ein nicht aufgeführtes Datum ist voraussichtlich frei, eine Anfrage ist nötig.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      hinweis: 'Freie Tage sind unverbindlich. Die Zusage gibt Didi Martin. Ein Tag, der nicht in belegt steht, ist voraussichtlich frei, eine Anfrage ist nötig.',
      heute: heuteISO(),
      belegt: belegteTage(),
    }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
