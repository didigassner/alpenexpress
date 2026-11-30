import type { APIRoute } from 'astro';
import { kommendeTermine } from '../../data/termine';

// Öffentliche Termine zum Build-Zeitpunkt, ohne Kundennamen.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      termine: kommendeTermine().map((termin) => ({
        datum: termin.date.slice(0, 10),
        zeit: termin.time,
        titel: termin.title,
        ort: [termin.location, termin.place].filter(Boolean).join(', '),
      })),
    }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
