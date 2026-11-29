// Whitelist für public/anfrage.php: welche Formulare es gibt und welche Felder sie haben.
// Wird beim Build aus src/data/anfragen.ts erzeugt, die .htaccess sperrt den Abruf von aussen.
import { anfragen } from '../data/anfragen';
import { serverSchema } from '../lib/anfragen';

export const GET = () =>
  new Response(JSON.stringify(serverSchema(anfragen)), { headers: { 'Content-Type': 'application/json' } });
