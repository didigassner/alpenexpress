import type { APIRoute } from 'astro';
import { musiker } from '../../data/musiker';

// Dieselben Kurzbiografien wie auf /didie/, ohne Kalenderjahre.
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ musiker }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
