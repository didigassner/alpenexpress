const host = 'https://www.alpenexpress.at';

if (location.origin === host) {
  function count(type, target) {
    void fetch('/klickstatistik.php', {
      method: 'POST',
      body: JSON.stringify({ type, target }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    }).catch(() => {});
  }

  const path = location.pathname.endsWith('/') ? location.pathname : location.pathname + '/';
  if (!path.startsWith('/anfrage/')) count('seite', path);

  const destinations = new Map([
    ['/kontakt/', 'anfrage'],
    ['/mediathek/', 'hoerproben'],
    ['/veranstalter/', 'werbematerial'],
  ]);

  function countLink(event) {
    if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || link.origin !== host) return;
    const target = destinations.get(link.pathname);
    if (target) count('klick', target);
  }

  document.addEventListener('click', countLink);
  document.addEventListener('auxclick', countLink);
}
