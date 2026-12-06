// Layout-Prüfung für die statische Website.
// Nicht in einen Workflow einhängen. Läuft nur lokal gegen astro preview.
//
// Voraussetzung: npm install --no-save playwright-core
// und ein laufendes Preview, zum Beispiel nach npm run build:
//   npm run preview -- --host 127.0.0.1 --port 4321
//
// Aufruf:
//   node scripts/layout-check.mjs --base http://127.0.0.1:4321 --shots /tmp/layout-shots
//
// Am Ende steht ein JSON-Bericht. Honeypot-Felder (.anfrage__hp) zählen nicht als Fehler.

import { chromium } from 'playwright-core';

const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '412x915', width: 412, height: 915 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const base = option('--base', 'http://127.0.0.1:4321').replace(/\/$/, '');
const shots = option('--shots', '');
const only = option('--only', '');

const probe = () => {
  const skip = (el) => {
    if (!el || el.closest('.anfrage__hp, .visually-hidden, [hidden]')) return true;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true;
    return false;
  };

  const box = (el) => {
    const rect = el.getBoundingClientRect();
    let left = rect.left;
    let right = rect.right;
    let top = rect.top;
    let bottom = rect.bottom;
    let node = el.parentElement;
    while (node) {
      const style = getComputedStyle(node);
      const clipX = ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX);
      const clipY = ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY);
      if (clipX || clipY) {
        const parent = node.getBoundingClientRect();
        if (clipX) {
          left = Math.max(left, parent.left);
          right = Math.min(right, parent.right);
        }
        if (clipY) {
          top = Math.max(top, parent.top);
          bottom = Math.min(bottom, parent.bottom);
        }
      }
      node = node.parentElement;
    }
    return { left, right, top, bottom, width: right - left, height: bottom - top };
  };

  const labelOf = (el) => {
    const text = (el.innerText || el.getAttribute('aria-label') || el.id || el.className || el.tagName || '')
      .toString()
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}: ${text}`;
  };

  const issues = [];
  const doc = document.documentElement;
  const overflow = Math.max(doc.scrollWidth, document.body.scrollWidth) - doc.clientWidth;
  if (overflow > 1) {
    issues.push({ type: 'horizontal-overflow', detail: `scrollWidth liegt ${overflow}px über der Fensterbreite` });
  }

  const toggle = document.querySelector('.header__toggle');
  const burger = toggle && getComputedStyle(toggle).display !== 'none';
  const nav = document.querySelector('#hauptnavigation');
  if (!burger && nav && getComputedStyle(nav).display !== 'none') {
    const items = [...nav.querySelectorAll('a')].filter((el) => !skip(el));
    const tops = items.map((el) => Math.round(el.getBoundingClientRect().top));
    if (tops.length && Math.max(...tops) - Math.min(...tops) > 10) {
      issues.push({ type: 'menu-wrap', detail: 'Hauptmenü steht in mehr als einer Zeile' });
    }
  } else {
    const inner = document.querySelector('.header__inner');
    if (inner) {
      const kids = [...inner.children].filter((el) => getComputedStyle(el).display !== 'none' && !skip(el));
      const rects = kids.map((el) => el.getBoundingClientRect());
      const firstLineBottom = Math.min(...rects.map((rect) => rect.bottom));
      if (rects.some((rect) => rect.top >= firstLineBottom - 2)) {
        issues.push({ type: 'header-wrap', detail: 'Kopfzeile bricht in eine zweite Zeile um' });
      }
    }
  }

  const offenders = [];
  for (const el of document.querySelectorAll('body *')) {
    if (skip(el)) continue;
    if (el.closest('.anfrage__hp')) continue;
    const rect = box(el);
    if (rect.width < 2 || rect.height < 2) continue;
    const pastRight = rect.right - window.innerWidth;
    const pastLeft = -rect.left;
    if (pastRight > 2 || pastLeft > 2) {
      offenders.push({ label: labelOf(el), pastRight: Math.round(pastRight), pastLeft: Math.round(pastLeft) });
    }
  }
  if (offenders.length) {
    issues.push({
      type: 'outside-viewport',
      detail: offenders.slice(0, 6).map((item) => item.label).join(' | '),
      count: offenders.length,
    });
  }

  const alpiParts = [...document.querySelectorAll('.alpi__oeffnen, .alpi__klickhinweis')].filter((el) => !skip(el));
  const alpiBoxes = alpiParts.map(box).filter((rect) => rect.width > 2 && rect.height > 2);
  const covered = [];
  if (alpiBoxes.length) {
    const targets = document.querySelectorAll('a, button, input, select, textarea, summary, h1, h2, h3');
    for (const el of targets) {
      if (skip(el) || el.closest('.alpi')) continue;
      const rect = box(el);
      if (rect.width < 8 || rect.height < 8) continue;
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
      for (const widget of alpiBoxes) {
        const overlapX = Math.min(rect.right, widget.right) - Math.max(rect.left, widget.left);
        const overlapY = Math.min(rect.bottom, widget.bottom) - Math.max(rect.top, widget.top);
        if (overlapX > 6 && overlapY > 6) {
          covered.push(labelOf(el));
          break;
        }
      }
    }
  }
  if (covered.length) {
    issues.push({ type: 'alpi-overlap', detail: [...new Set(covered)].slice(0, 8).join(' | '), count: covered.length });
  }

  const clipped = [];
  for (const el of document.querySelectorAll('button, h1, h2, h3, a.btn')) {
    if (skip(el)) continue;
    if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
      clipped.push(`${labelOf(el)} (${el.scrollWidth - el.clientWidth}px)`);
    }
  }
  if (clipped.length) {
    issues.push({ type: 'text-overflow', detail: clipped.slice(0, 6).join(' | '), count: clipped.length });
  }

  const menuHeight = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
  return { issues, menuHeight, burger: Boolean(burger), scrollWidth: doc.scrollWidth, innerWidth: window.innerWidth };
};

const urlsFromSitemap = async (page) => {
  await page.goto(`${base}/sitemap-index.xml`, { waitUntil: 'domcontentloaded' });
  const indexXml = await page.content();
  const nested = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const pages = [];
  for (const loc of nested) {
    const path = new URL(loc).pathname;
    await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' });
    const xml = await page.content();
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      pages.push(new URL(match[1]).pathname);
    }
  }
  return [...new Set(pages)];
};

const shotName = (pathname, viewport) => {
  const slug = pathname === '/' ? 'start' : pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-');
  return `${slug}--${viewport}.png`;
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
let paths = await urlsFromSitemap(page);
if (only) {
  const wanted = new Set(only.split(',').map((item) => (item.startsWith('/') ? item : `/${item}`)));
  paths = paths.filter((pathname) => wanted.has(pathname));
}

const report = [];
for (const pathname of paths) {
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`${base}${pathname}`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    const top = await page.evaluate(probe);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(50);
    const bottom = await page.evaluate(probe);
    const merged = new Map();
    for (const issue of [...top.issues, ...bottom.issues]) {
      const key = `${issue.type}:${issue.detail}`;
      if (!merged.has(key)) merged.set(key, issue);
    }
    const issues = [...merged.values()];
    report.push({
      path: pathname,
      viewport: viewport.name,
      menuHeight: top.menuHeight,
      burger: top.burger,
      overflowTop: top.scrollWidth - top.innerWidth,
      issues,
    });
    if (shots && (pathname === '/' || issues.length)) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${shots}/${shotName(pathname, viewport.name)}` });
    }
    const line = issues.length
      ? issues.map((issue) => issue.type).join(', ')
      : 'ok';
    console.error(`${pathname} ${viewport.name}: ${line}`);
  }
}

await browser.close();
console.log(JSON.stringify({ base, pages: paths.length, viewports: viewports.map((item) => item.name), report }, null, 2));
