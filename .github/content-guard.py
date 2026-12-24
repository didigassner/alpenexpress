#!/usr/bin/env python3
"""Content Guard: weist in einem Pull Request auf Sicherheitsrisiken hin.

Der Guard blockiert nichts, er warnt nur: Der Check bleibt grün, die Hinweise stehen
als Warnungen am Pull Request und in der Zusammenfassung des Laufs. Gestaltung
(Seiten, Komponenten, Layouts, Styles, Bilder, Texte, Kommentare, kleines JavaScript
im Browser) löst keine Warnung aus. Gewarnt wird bei Dingen, die die Website oder ihre
Besucher gefährden können: Server-Code, Infrastruktur, Pakete, fremde Scripts,
Tracking, Einbettungen von Fremddiensten, Netzwerkzugriffe und gefährliche Links.

Der Guard führt keinen Code aus dem Pull Request aus, er liest nur git-Daten.
Gesucht wird nur in Code, nicht in Kommentaren. Was es vorher schon in einer Datei gab,
wird nicht noch einmal gemeldet.

Aufruf: BASE_SHA=… HEAD_SHA=… python3 content-guard.py
"""

import html
import os
import re
import subprocess
import sys
from collections import Counter

BASE = os.environ["BASE_SHA"]
HEAD = os.environ["HEAD_SHA"]
HINWEIS = "Bitte die Auswirkungen auf Funktion und Datenschutz prüfen."
INFRA_MSG = "betrifft die Technik der Website (Bauen, Deploy, Server, Formulare oder die Anleitung für den Bot). " + HINWEIS

# Technik-Pfade (auch Löschen und Umbenennen zählt).
INFRA = [
    r"\.github/.*",
    r"scripts/.*",
    r"deploy/.*",
    r"\.claude/.*",
    r"\.deploy\.env.*",
    r"(.*/)?\.env(\..*)?",
    r"\.npmrc",
    r"\.nvmrc",
    r"\.gitignore",
    r"\.gitattributes",
    r"\.gitmodules",
    r"astro\.config\..*",
    r"tsconfig\.json",
    r"AGENTS\.md",
    # Anfrage-Framework: daraus entsteht die Whitelist, mit der public/anfrage.php prüft.
    r"src/lib/anfragen\.ts",
    r"src/components/Anfrage\.astro",
    r"src/pages/anfragen\.json\.ts",
    r"src/pages/anfrage/.*",
]
# Paketdateien (Lieferkette: neue Pakete können fremden Code einschleusen).
PACKAGES = [r"package\.json", r"package-lock\.json", r"npm-shrinkwrap\.json", r"yarn\.lock", r"pnpm-lock\.yaml", r"bun\.lockb?"]

SERVER_FILES = re.compile(
    r"(\.php\d?|\.phtml|\.phar|\.cgi|\.pl|\.py|\.rb|\.sh|\.bash|\.zsh|\.ps1|\.bat|\.cmd|\.asp|\.aspx|\.jsp"
    r"|\.exe|\.shtml|\.htaccess|\.htpasswd|\.user\.ini|php\.ini|\.conf)$|(^|/)web\.config$",
    re.I,
)

TEXT_EXT = {
    "astro", "html", "htm", "md", "mdx", "markdown", "ts", "tsx", "mts", "cts", "js", "jsx", "mjs", "cjs",
    "svg", "xml", "css", "scss", "sass", "less", "json", "webmanifest", "txt", "yml", "yaml", "vue", "svelte",
}
JS_EXT = {"ts", "tsx", "mts", "cts", "js", "jsx", "mjs", "cjs"}
CSS_EXT = {"css", "scss", "sass", "less"}
MARKUP_EXT = {"html", "htm", "svg", "xml", "md", "mdx", "markdown", "vue", "svelte"}

errors = []


def err(path, msg):
    errors.append(f"{path}: {msg}")


def git(*args, binary=False):
    out = subprocess.run(["git", *args], check=True, capture_output=True).stdout
    return out if binary else out.decode("utf-8", "replace")


def full(patterns, path):
    return any(re.fullmatch(p, path) for p in patterns)


# ---------------------------------------------------------------- Kommentare entfernen
# Kommentare werden durch Leerzeichen ersetzt (Zeilenumbrüche bleiben), Strings bleiben
# erhalten. So lösen Kommentare keine Fehlalarme aus und es lässt sich trotzdem kein Code
# in einem scheinbaren Kommentar verstecken.


def strip_js(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in "'\"`":
            j = i + 1
            while j < n and s[j] != c:
                if s[j] == "\\":
                    j += 1
                elif c != "`" and s[j] == "\n":
                    break
                j += 1
            out.append(s[i : j + 1])
            i = j + 1
        elif s.startswith("//", i) and (i == 0 or s[i - 1] != ":"):
            j = s.find("\n", i)
            j = n if j < 0 else j
            out.append(" " * (j - i))
            i = j
        elif s.startswith("/*", i):
            j = s.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r"[^\n]", " ", s[i:j]))
            i = j
        else:
            out.append(c)
            i += 1
    return "".join(out)


def strip_css(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c in "'\"":
            j = s.find(c, i + 1)
            j = n if j < 0 else j
            out.append(s[i : j + 1])
            i = j + 1
        elif s.startswith("/*", i):
            j = s.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r"[^\n]", " ", s[i:j]))
            i = j
        else:
            out.append(c)
            i += 1
    return "".join(out)


def blank(m):
    return re.sub(r"[^\n]", " ", m.group(0))


BLOCK_RE = re.compile(r"(<(script|style)\b[^>]*>)(.*?)(</\2\s*>)", re.I | re.S)


def strip_markup(s, astro=False):
    # Script- und Style-Blöcke einzeln behandeln, im Rest HTML-Kommentare entfernen.
    parts, last = [], 0
    for m in BLOCK_RE.finditer(s):
        parts.append(("m", s[last : m.start()]))
        body = strip_js(m.group(3)) if m.group(2).lower() == "script" else strip_css(m.group(3))
        parts.append(("c", m.group(1) + body + m.group(4)))
        last = m.end()
    parts.append(("m", s[last:]))
    res = []
    for kind, text in parts:
        if kind == "m":
            text = re.sub(r"<!--.*?(-->|$)", blank, text, flags=re.S)
            if astro:
                text = re.sub(r"\{\s*/\*.*?\*/\s*\}", blank, text, flags=re.S)  # {/* JSX-Kommentar */}
        res.append(text)
    return "".join(res)


def strip(path, s):
    ext = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    if ext == "astro":
        m = re.match(r"(\s*---\r?\n)(.*?)(\r?\n---)", s, re.S)
        if m:
            return m.group(1) + strip_js(m.group(2)) + m.group(3) + strip_markup(s[m.end() :], astro=True)
        return strip_markup(s, astro=True)
    if ext in JS_EXT:
        return strip_js(s)
    if ext in CSS_EXT:
        return strip_css(s)
    if ext in MARKUP_EXT:
        return strip_markup(s)
    return s


# ---------------------------------------------------------------- Prüfregeln

TAG_RE = re.compile(r"<([a-zA-Z][\w:-]*)((?:\s+(?:\{[^{}]*\}|[^\s=>/]+(?:\s*=\s*(?:\"[^\"]*\"|'[^']*'|\{[^{}]*\}|`[^`]*`|[^\s>]+))?))*)\s*/?>", re.S)
ATTR_RE = re.compile(r"([^\s=>/{}]+)(?:\s*=\s*(\"[^\"]*\"|'[^']*'|\{[^{}]*\}|`[^`]*`|[^\s>]+))?", re.S)


def attrs(raw):
    res = {}
    for m in ATTR_RE.finditer(raw or ""):
        res.setdefault(m.group(1).lower(), m.group(2) or "")
    return res


def value(v):
    """Attributwert so lesen wie der Browser: Anführungszeichen weg, Entities auflösen, Leerraum ignorieren."""
    v = v.strip()
    if v[:1] == "{" and v[-1:] == "}":
        v = v[1:-1].strip()
    if len(v) >= 2 and v[0] in "\"'`" and v[-1] == v[0]:
        v = v[1:-1]
    v = html.unescape(v)
    return re.sub(r"[\x00-\x20]", "", v).lower()


def external(v):
    v = value(v)
    return v.startswith(("http:", "https:", "//", "\\\\", "/\\", "\\/")) or "${" in v


DANGEROUS_URL = ("javascript:", "vbscript:", "data:text/html", "data:application/xhtml", "data:image/svg+xml")
URL_ATTRS = {"href", "src", "action", "formaction", "xlink:href", "data", "poster", "background", "srcset", "ping", "codebase", "cite", "manifest"}
LINK_OK_REL = {"canonical", "alternate", "me", "author", "license", "help", "next", "prev", "search", "shortlink", "bookmark"}


COMPONENT_EXT = {"astro", "mdx", "jsx", "tsx", "vue", "svelte"}


def check_tags(text, components):
    found = []
    for m in TAG_RE.finditer(text):
        if components and m.group(1)[0].isupper():
            continue  # <Base>, <Image> usw. sind Astro-Komponenten, keine HTML-Tags
        tag, a = m.group(1).lower(), attrs(m.group(2))
        snippet = re.sub(r"\s+", " ", m.group(0))[:150]
        for name, raw in a.items():
            if name in URL_ATTRS and value(raw).startswith(DANGEROUS_URL):
                found.append(("Link, der Code ausführt (javascript:, data:text/html o. ä.)", snippet))
            if name == "srcdoc":
                found.append(("eingebettete HTML-Seite (srcdoc)", snippet))
        if tag == "script" and "src" in a and external(a["src"]):
            found.append(("Script von einem fremden Server", snippet))
        if tag in ("iframe", "frame", "portal") and ("src" in a and external(a["src"]) or "src" in a and a["src"].startswith("{")):
            found.append(("Einbettung eines fremden Dienstes (iframe)", snippet))
        if tag in ("object", "embed", "applet", "frameset"):
            found.append((f"<{tag}>-Einbettung", snippet))
        if tag == "link" and "href" in a and external(a["href"]):
            rels = set(value(a.get("rel", "")).replace(",", " ").split()) if a.get("rel") else set()
            if not rels or not rels <= LINK_OK_REL:
                found.append(("Datei von einem fremden Server (z. B. Schrift oder Stylesheet)", snippet))
        for name in ("action", "formaction"):
            if name in a and external(a[name]):
                found.append(("Formular, das Daten an einen fremden Server schickt", snippet))
        if tag == "meta" and value(a.get("http-equiv", "")) in ("refresh", "set-cookie"):
            found.append(("automatische Weiterleitung oder Cookie per <meta>", snippet))
        if tag == "base":
            found.append(("<base>-Tag (verbiegt alle Links)", snippet))
    return found


Q = r"""["'`]"""
RISKY_MODULES = (
    r"node:[^'\"`]*|fs|fs/promises|child_process|os|net|tls|dgram|dns|http|https|http2|path|url|process"
    r"|worker_threads|vm|module|cluster|inspector|execa|cross-spawn|shelljs|undici|node-fetch|axios|got|ky"
)
CODE_RULES = [
    ("Code-Link in einem Text (javascript:/data:text/html)", rf"{Q}\s*(javascript|vbscript)\s*:|{Q}\s*data:text/html"),
    ("Code aus Text ausführen (eval, new Function)", r"(^|[^\w.$])eval\s*\(|new\s+Function\s*\(|set(Timeout|Interval)\s*\(\s*['\"`]"),
    ("Script oder Einbettung per JavaScript nachladen",
     r"createElement\s*\(\s*['\"`](script|iframe|object|embed)|document\.write(ln)?\s*\(|import\s*\(|importScripts|serviceWorker"),
    ("Code von einem fremden Server importieren", rf"(from|import)\s*{Q}(https?:)?//"),
    ("Zugriff aufs System beim Bauen (Dateien, Programme, Umgebungsvariablen)",
     rf"(from|import)\s*{Q}({RISKY_MODULES})(/[^'\"`]*)?{Q}|require\s*\(|child_process|(^|[^\w$])process\s*\.\s*(env|exit|cwd|binding|kill)|globalThis\s*\.\s*process|import\.meta\.env(?!\.(BASE_URL|SITE|DEV|PROD|MODE|SSR)\b)"),
    ("Netzwerkzugriff oder Datenversand (fetch, XMLHttpRequest, WebSocket, sendBeacon, Bild-Pixel)",
     r"(^|[^\w.$])fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection|new\s+Image\s*\("),
    ("Cookies", r"document\s*\.\s*cookie|cookieStore"),
    ("Weiterleitung oder Formular umbiegen per JavaScript",
     r"(window|document|top|self|parent)\s*\.\s*location(\s*\.\s*href)?\s*=(?!=)|location\s*\.\s*href\s*=(?!=)|location\s*\.\s*(assign|replace)\s*\(|\.\s*(action|formAction)\s*=(?!=)|setAttribute\s*\(\s*['\"`](action|formaction)"),
    ("Tracking oder Besucherstatistik",
     r"googletagmanager\.com|google-analytics\.com|gtag\s*\(|fbq\s*\(|connect\.facebook\.net|matomo\.(js|php)|static\.hotjar\.com|clarity\.ms|plausible\.io|umami\.is|cdn\.segment\.com|doubleclick\.net|pagead2\.googlesyndication"),
]
CSS_RULES = [
    ("Stylesheet von einem fremden Server (@import)", r"@import[^;]*(https?:)?//"),
    ("Code in CSS (expression, behavior, javascript:)", r"(^|[^-\w])expression\s*\(|(^|[^-\w])behavior\s*:|-moz-binding|url\(\s*['\"]?\s*javascript:"),
]
CODE_RULES = [(l, re.compile(p, re.I | re.M)) for l, p in CODE_RULES]
CSS_RULES = [(l, re.compile(p, re.I | re.M)) for l, p in CSS_RULES]


def line_of(text, pos):
    start = text.rfind("\n", 0, pos) + 1
    end = text.find("\n", pos)
    return re.sub(r"\s+", " ", text[start : end if end >= 0 else len(text)]).strip()[:150]


def braces(markup):
    """{…}-Ausdrücke in Astro-Markup (das ist JavaScript), verschachtelt."""
    res, depth, start = [], 0, 0
    for i, c in enumerate(markup):
        if c == "{":
            if depth == 0:
                start = i
            depth += 1
        elif c == "}" and depth:
            depth -= 1
            if depth == 0:
                res.append(markup[start : i + 1])
    return res


def code_parts(path, text):
    """Teile einer Datei, die Code sind. Fliesstext in Seiten und Markdown zählt nicht,
    damit Sätze wie «kein fetch() nötig» keinen Fehlalarm auslösen."""
    ext = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    if ext in CSS_EXT:
        return [], [text]
    if ext not in MARKUP_EXT | {"astro"}:
        return [text], []
    code, css, markup = [], [], text
    if ext == "astro":
        m = re.match(r"(\s*---\r?\n)(.*?)(\r?\n---)", text, re.S)
        if m:
            code.append(m.group(2))
            markup = text[m.end() :]
    for m in BLOCK_RE.finditer(markup):
        (code if m.group(2).lower() == "script" else css).append(m.group(3))
    rest = BLOCK_RE.sub(lambda m: m.group(1) + m.group(4), markup)
    code += [m.group(0) for m in TAG_RE.finditer(rest)]
    if ext in COMPONENT_EXT:
        code += braces(rest)
    css += [value(a["style"]) for m in TAG_RE.finditer(rest) if "style" in (a := attrs(m.group(2)))]
    return code, css


def findings(path, content):
    ext = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    text = strip(path, content)
    found = []
    if ext in MARKUP_EXT | {"astro"}:
        found += check_tags(text, ext in COMPONENT_EXT)
    code, css = code_parts(path, text)
    for rules, parts in ((CODE_RULES, code), (CSS_RULES, css)):
        for part in parts:
            for label, rx in rules:
                for m in rx.finditer(part):
                    found.append((label, line_of(part, m.start())))
    return found


def blob(rev, path):
    try:
        data = git("show", f"{rev}:{path}", binary=True)
    except subprocess.CalledProcessError:
        return ""
    if b"\0" in data[:8000]:
        return None
    return data.decode("utf-8", "replace")


# ---------------------------------------------------------------- Prüfung

rng = f"{BASE}...{HEAD}"
merge_base = git("merge-base", BASE, HEAD).strip()

# 1. Pfade und Dateitypen
for path in filter(None, git("diff", "--name-only", "--no-renames", rng).splitlines()):
    if full(PACKAGES, path):
        err(path, "Paketdatei. Neue oder geänderte Pakete können fremden Code einschleusen. " + HINWEIS)
    elif full(INFRA, path):
        err(path, INFRA_MSG)
    if SERVER_FILES.search(path):
        err(path, "Server-Code oder Server-Einstellung (z. B. PHP, Shell-Skript, .htaccess). Fehler hier können "
            "die Website angreifbar machen. Neue .php-Dateien sperrt der Server ausser anfrage.php ohnehin. " + HINWEIS)

# 2. Symlinks/Submodule, Dateigrössen, Hörproben
for line in git("diff", "--raw", "--no-abbrev", "--no-renames", rng).splitlines():
    meta, path = line.lstrip(":").split("\t", 1)
    _, newmode, _, newsha, status = meta.split()
    if newmode in ("120000", "160000"):
        err(path, "Verknüpfungen (Symlinks) und Submodule können beim Hochladen Dateien ausserhalb der Website erreichen. " + HINWEIS)
        continue
    if status == "D":
        continue
    limit, limit_text = 5_000_000, "5 MB"
    low = path.lower()
    if low.startswith("public/audio/"):
        if re.fullmatch(r"public/audio/[a-z0-9]+(-[a-z0-9]+)*\.(mp3|m4a)", path):
            limit, limit_text = 15_000_000, "15 MB"
        else:
            err(path, "In public/audio/ sind nur .mp3/.m4a mit Namen wie mein-lied.mp3 erlaubt.")
    elif re.search(r"\.(mp3|m4a|wav|flac|ogg|aac)$", low):
        err(path, "Hörproben gehören als .mp3 oder .m4a nach public/audio/.")
    if int(git("cat-file", "-s", newsha)) > limit:
        err(path, f"Datei ist grösser als {limit_text}, bitte verkleinern.")

# 3. Inhalte: nur neue Fundstellen zählen (bestehender Code wird nicht noch einmal gemeldet)
for path in filter(None, git("diff", "--name-only", "--no-renames", "--diff-filter=ACMRT", rng).splitlines()):
    ext = path.rsplit(".", 1)[-1].lower() if "." in path else ""
    if ext not in TEXT_EXT or path.startswith(".github/") or full(PACKAGES, path):
        continue
    new = blob(HEAD, path)
    if new is None:
        continue
    old = blob(merge_base, path) or ""
    before = Counter(findings(path, old))
    for item, count in Counter(findings(path, new)).items():
        if count > before.get(item, 0):
            # Fundstellen können persönliche Daten oder private Links enthalten.
            label, _ = item
            err(path, f"{label}: mögliches Sicherheitsrisiko, bitte die Änderung prüfen.")

if errors:
    for e in errors:
        print(f"::warning::{e}")
    summary = [
        "## Content Guard: Hinweise",
        "",
        "Der Check blockiert nichts. Diese Stellen sind aber heikel und sollten bewusst entschieden werden:",
        "",
        *[f"- {e}" for e in errors],
        "",
        "Didi ist Webmaster. Hinweise erfordern keine zusätzliche Freigabe.",
        "Kundendaten und Zugangsdaten vertraulich behandeln.",
    ]
    print("\n".join(summary))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("\n".join(summary) + "\n")
else:
    print("Alles in Ordnung: keine Sicherheitshinweise.")
sys.exit(0)
