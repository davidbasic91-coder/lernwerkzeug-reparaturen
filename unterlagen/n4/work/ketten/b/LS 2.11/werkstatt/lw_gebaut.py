"""Kennzeichen «aus Python gebaut» und Sicherung einer im Lernwerkzeug bearbeiteten Datei vor dem Neubau.

Beim Bau wird direkt nach <meta charset> (sonst nach <head>) eingefügt:
    <meta name="lw-gebaut" content="<werkzeug>;<sha256 der Datei ohne dieses meta>">
Das Lernwerkzeug ändert beim Speichern nur die betroffenen Stellen und lässt den Rest Byte für Byte stehen;
das meta bleibt also erhalten, die Prüfsumme der Datei ohne meta stimmt danach nicht mehr = «bearbeitet».

Vor jedem Schreiben (schreibe, entfernen, sichere_alle) gilt (Entscheid David 04.12.2026: sichern, dann überschreiben):
  - Datei fehlt                         -> nichts zu sichern, schreiben
  - Kennzeichen, Prüfsumme stimmt       -> unbearbeitet, keine Kopie, überschreiben
  - Kennzeichen, Prüfsumme weicht ab    -> bearbeitet: Kopie <name>.lernwerkzeug-<JJJJMMTT-HHMMSS>.html
                                           neben der Datei, Meldung mit Pfad, dann überschreiben
  - kein Kennzeichen (Bau vor Einführung, Stand unbekannt)
                                        -> Kopie <name>.vor-neubau-<JJJJMMTT-HHMMSS>.html, Meldung, überschreiben
                                           (LW_OHNE_KENNZEICHEN=ignorieren: keine Kopie)
Gibt es neben der Datei schon eine Kopie mit gleichem Inhalt, wird sie wiederverwendet (keine Doppelten,
wenn check.py, fuellen.py und build_lernpfad.py nacheinander laufen).
Der Schalter --ueberschreiben wird weiter aus sys.argv genommen (alte Aufrufe laufen unverändert), tut aber nichts mehr.
Nur Standardbibliothek.
"""
import glob, hashlib, os, re, shutil, sys, time

_META = re.compile(rb'<meta name="lw-gebaut" content="([^";<>]*);([0-9a-f]{64})">')
_EINFUEGEN = re.compile(rb'<meta charset=[^>]*>|<head[^>]*>', re.I)

if '--ueberschreiben' in sys.argv:  # Altlast: nicht mehr nötig, nur nicht als Argument stehen lassen
    sys.argv.remove('--ueberschreiben')


def ohne_kennzeichen(daten):
    """bytes oder str ohne das lw-gebaut-meta (ein Treffer)."""
    if isinstance(daten, str):
        return _META.sub(b'', daten.encode('utf-8'), count=1).decode('utf-8')
    return _META.sub(b'', daten, count=1)


def _sha(b):
    return hashlib.sha256(b).hexdigest()


def kennzeichnen(html, werkzeug):
    """Gibt den html-Text mit Kennzeichen zurück (Marker direkt nach <meta charset> bzw. <head>)."""
    b = ohne_kennzeichen(html.encode('utf-8'))
    m = _EINFUEGEN.search(b)
    if not m:
        raise ValueError('lw_gebaut: weder <meta charset> noch <head> gefunden')
    tag = ('<meta name="lw-gebaut" content="%s;%s">' % (werkzeug, _sha(b))).encode('utf-8')
    return (b[:m.end()] + tag + b[m.end():]).decode('utf-8')


def zustand(pfad):
    """('fehlt'|'unveraendert'|'veraendert'|'ohne-kennzeichen', werkzeug oder None)"""
    if not os.path.exists(pfad):
        return 'fehlt', None
    with open(pfad, 'rb') as f:
        b = f.read()
    m = _META.search(b)
    if not m:
        return 'ohne-kennzeichen', None
    wz = m.group(1).decode('utf-8')
    return ('unveraendert' if _sha(_META.sub(b'', b, count=1)) == m.group(2).decode() else 'veraendert'), wz


def sichern(pfad, art):
    """Kopie neben die Datei; art 'lernwerkzeug' oder 'vor-neubau'. Gibt (kopiepfad, neu_angelegt) zurück.
    Gibt es schon eine Kopie dieser Art mit gleichem Inhalt, wird sie wiederverwendet."""
    stamm, ext = os.path.splitext(pfad)
    with open(pfad, 'rb') as f:
        inhalt = f.read()
    for k in sorted(glob.glob(glob.escape(stamm) + '.' + art + '-*' + ext)):
        try:
            with open(k, 'rb') as f:
                if f.read() == inhalt:
                    return k, False
        except OSError:
            pass
    stempel = time.strftime('%Y%m%d-%H%M%S')
    ziel, n = '%s.%s-%s%s' % (stamm, art, stempel, ext), 1
    while os.path.exists(ziel):
        n += 1
        ziel = '%s.%s-%s-%d%s' % (stamm, art, stempel, n, ext)
    shutil.copy2(pfad, ziel)
    with open(ziel, 'rb') as f:  # nachprüfen: Kopie byte-gleich, sonst nichts überschreiben
        if f.read() != inhalt:
            os.remove(ziel)
            raise SystemExit('ABBRUCH: Sicherung von «%s» liess sich nicht prüfen. Nichts überschrieben.' % pfad)
    return ziel, True


def vorbereiten(pfad):
    """Sichert die Datei, falls sie im Lernwerkzeug bearbeitet wurde (oder kein Kennzeichen hat). Gibt den Zustand zurück."""
    z, _ = zustand(pfad)
    name = os.path.basename(pfad)
    if z == 'veraendert':
        k, neu = sichern(pfad, 'lernwerkzeug')
        sys.stderr.write('Hinweis: «%s» wurde seit dem letzten Bau im Lernwerkzeug bearbeitet. %s: %s\n' % (
            name, 'Kopie der bearbeiteten Fassung' if neu else 'Kopie liegt schon vor', k))
    elif z == 'ohne-kennzeichen' and os.environ.get('LW_OHNE_KENNZEICHEN') != 'ignorieren':
        k, neu = sichern(pfad, 'vor-neubau')
        sys.stderr.write('Hinweis: «%s» hat kein Kennzeichen (Bau vor der Warnung, Stand unbekannt). %s: %s\n' % (
            name, 'Kopie der bisherigen Datei' if neu else 'Kopie liegt schon vor', k))
    return z


def sichere_alle(pfade):
    """Am Anfang eines Laufs: alle genannten Zieldateien sichern, falls bearbeitet. Die Meldungen stehen dann im Log."""
    for p in pfade:
        vorbereiten(p)


def schreibe(pfad, html, werkzeug):
    """Schreibt html (str) mit Kennzeichen nach pfad (UTF-8, atomar). Sichert vorher eine bearbeitete Datei."""
    vorbereiten(pfad)
    daten = kennzeichnen(html, werkzeug).encode('utf-8')
    tmp = pfad + '.lw-tmp'
    with open(tmp, 'wb') as f:
        f.write(daten)
    os.replace(tmp, pfad)


def entfernen(pfad):
    """Für Skripte, die eine Zieldatei vor dem Bau löschen: erst sichern, dann löschen."""
    if os.path.exists(pfad):
        vorbereiten(pfad)
        os.remove(pfad)
