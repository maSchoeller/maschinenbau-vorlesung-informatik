/* =============================================================
   aufgaben.js – wiederverwendbare Aufgabentypen für die Python-Werkstatt
   Typen (data-a): trace | parsons | gap | code | run | klausur
   Braucht kurs.js (window.KursPy) nur für Aufgaben mit Ausführung.
   Speicher über KursSpeicher (speicher.js), funktioniert auch ohne editor.js.
   Python-Seite der Prüfung: siehe PY_PRELUDE (zwischen den Markern).
   ============================================================= */
(function () {
  'use strict';


  /* ── Hilfsfunktionen ─────────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function lessonId() { return document.body.getAttribute('data-lesson') || 'V03'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* ── Lernprotokoll (app/protokoll.js; fehlt es, passiert nichts) ── */
  function protokoll(was, root, a, b) {
    var P = window.KursProtokoll, id = root.getAttribute('data-id');
    if (!P || !P[was] || !id) return;
    try { P[was](document.body.getAttribute('data-lesson'), id, a, b); } catch (e) { /* die Aufgabe läuft auch ohne */ }
  }
  /* Ein Prüflauf mit Tests (Code, Klausur, Lücken, PAP). Startet Python gar nicht, ist es kein Versuch. */
  function protokollLauf(root, r, ok, code) {
    if (r.loadError || r.jsError) return;
    var tests = r.results || [], rot = tests.filter(function (t) { return !t.ok; })[0];
    protokoll('versuch', root, {
      ok: ok, code: code, gesamt: tests.length, bestanden: tests.filter(function (t) { return t.ok; }).length,
      fehler: ok ? null : (r.timedOut ? 'Zeitlimit' : (r.fatal || (rot && rot.m) || 'Ergebnis'))
    });
  }

  /* ── Speicher (Muster wie kurs.js, mit try/catch) ────────── */
  var KS = window.KursSpeicher;
  function bucketGet(lesson, name) { return KS.sofort.lesen(KS.pfad(lesson, name)) || {}; }
  function bucketMark(lesson, name, id) {
    var b = bucketGet(lesson, name);
    if (b[id]) return false;
    b[id] = 1; KS.sofort.schreiben(KS.pfad(lesson, name), b); return true;
  }
  var Store = {
    solved: function (lesson) { return bucketGet(lesson, 'aufg'); },
    setSolved: function (lesson, id) { bucketMark(lesson, 'aufg', id); },
    started: function (lesson) { return bucketGet(lesson, 'begonnen'); },
    setStarted: function (lesson, id) { return bucketMark(lesson, 'begonnen', id); }
  };

  /* ── Bearbeitungsstand (Schlüssel siehe docs/app/ARCHITEKTUR.md, 4.4a) ──────────
     Je Aufgabe ein Eintrag inf-mb/<lektion>/<art>:<kennung>, entprellt gespeichert, beim Laden wiederhergestellt.
     Passt ein gespeicherter Stand nicht mehr zur Aufgabe (Vorlage geändert), wird er verworfen. */
  var KEIN_STAND = { pfad: '', lesen: function () {}, aendern: function () {}, sichern: function () {}, loeschen: function () {}, wiederherstellen: function () {} };
  function stand(schluessel) { return KS && KS.stand ? KS.stand(lessonId(), schluessel) : KEIN_STAND; }
  function kurzHash(t) { return KS && KS.hash ? KS.hash(t) : String(String(t).length); }

  /* ── Fortschritt „x von y gelöst“ ────────────────────────── */
  /* Knobelaufgaben (data-knobel, freiwillig) haben Status und Abzeichen wie jede Aufgabe, zählen aber nicht mit:
     taskNodes() ist die Menge, die zählt; badgeNodes() die, die „gelöst“ gezeigt bekommt. */
  function taskNodes() { return $$('[data-a][data-id]:not([data-count="0"]):not([data-knobel]):not([data-freiwillig])'); }
  function badgeNodes() { return $$('[data-a][data-id]:not([data-count="0"])'); }
  function updateProgress() {
    var lesson = lessonId(), sv = Store.solved(lesson);
    var nodes = taskNodes(), n = 0;
    nodes.forEach(function (t) { var ok = !!sv[t.getAttribute('data-id')]; if (ok) n++; t.classList.toggle('is-solved', ok); });
    $$('[data-a][data-id][data-knobel],[data-a][data-id][data-freiwillig]').forEach(function (t) { t.classList.toggle('is-solved', !!sv[t.getAttribute('data-id')]); });
    $$('[data-a-progress]').forEach(function (p) {
      var pct = nodes.length ? Math.round(100 * n / nodes.length) : 0;
      var fill = $('.a-progress__fill', p), txt = $('.a-progress__text', p), bar = $('.a-progress__bar', p);
      if (fill) fill.style.width = pct + '%';
      if (txt) txt.textContent = n + ' von ' + nodes.length + ' Aufgaben gelöst';
      if (bar) { bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(pct)); bar.setAttribute('aria-label', 'Aufgabenfortschritt'); }
    });
    try { document.dispatchEvent(new CustomEvent('kurs:progress', { detail: { lesson: lesson, solved: n, total: nodes.length } })); } catch (e) { /* ältere Browser */ }
  }
  function markStarted(root) {
    var id = root.getAttribute('data-id');
    if (!id || root.getAttribute('data-count') === '0' || root.classList.contains('is-solved')) return;
    if (Store.setStarted(lessonId(), id)) updateProgress();
  }
  function markSolved(root) {
    var id = root.getAttribute('data-id');
    if (!id) return;
    Store.setSolved(lessonId(), id);
    root.classList.add('is-solved');
    updateProgress();
  }
  function addBadge(root) {
    var karte = root.closest ? root.closest('.k-karte') : null, stat = karte ? $('.k-karte__kopf .k-status', karte) : null;
    if (stat) { stat.classList.add('is-ok'); stat.textContent = 'gelöst'; return; }   // Karte: der Stand steht im Kopf schon da
    var head = $('.a-task__head', root);
    if (!head) { var station = root.closest ? root.closest('.l-task') : null; head = station ? $('.a-task__head', station) : null; }   // im Labor steht der Kopf links neben dem Editor
    if (head && !$('.a-badge', head)) head.appendChild(el('span', { class: 'a-badge' }, [window.KIcon('check'), 'gelöst']));
  }

  /* ── Python-Seite der Prüfung (wird als Text an KursPy.run übergeben) ── */
  /*PY-BEGIN*/
  var PY_PRELUDE = String.raw`
import builtins, io, sys, json, math, re, contextlib, traceback

_FILE = "<dein Code>"

def _hint(e):
    m = str(e)
    if isinstance(e, IndentationError):
        return "Einrückung prüfen: Zeilen im selben Block stehen gleich weit eingerückt (4 Leerzeichen), nach einem Doppelpunkt eine Stufe tiefer."
    if isinstance(e, SyntaxError) and re.match(r"\s*for\s+\w+\s+von\b", e.text or ""):
        return "In der Zählschleife steht Python, zum Beispiel  i in range(1, 6)."
    if isinstance(e, SyntaxError) and "invalid decimal literal" in m:
        return "Eine Zahl klebt direkt an einem Namen. Mal schreibt Python mit *: 2 * d."
    if isinstance(e, SyntaxError):
        return "Syntaxfehler: Klammern, Anführungszeichen und Doppelpunkte prüfen. Dezimalzahlen schreibt Python mit Punkt, nicht mit Komma."
    if isinstance(e, UnboundLocalError):
        return "Dieser Name bekommt auf diesem Weg durch die Funktion noch keinen Wert. Steht in jedem Zweig eine Zeile, die ihn setzt? Oder gib den Wert über einen Parameter hinein."
    if isinstance(e, NameError) and ("'random'" in m or "'math'" in m):
        return "Ganz oben fehlt das import, zum Beispiel: import " + ("math" if "'math'" in m else "random")
    if isinstance(e, NameError):
        return "Dieser Name ist unbekannt. Soll es ein Text sein? Dann gehört er in Anführungszeichen. Sonst: Tippfehler? Groß-/Kleinschreibung? Oder die Variable wird erst weiter unten definiert? Oder der Name gilt nur in einer Funktion?"
    if isinstance(e, TypeError) and ("positional argument" in m or "unexpected keyword" in m):
        return "Anzahl oder Namen der Argumente beim Aufruf prüfen: Passen sie zu den Parametern im def?"
    if isinstance(e, TypeError) and "takes" in m and "argument" in m:
        return "Diese Funktion nimmt andere Werte in der Klammer. Stimmt der Name der Funktion?"
    if isinstance(e, TypeError) and "'dict' and 'dict'" in m:
        return "Zwei Körper verbindest du mit vereinige(a, b), nicht mit +."
    if isinstance(e, TypeError) and "NoneType" in m:
        return "Ein Wert ist None (nichts). Fehlt in der Funktion ein return? print() zeigt nur an, gibt aber nichts zurück."
    if isinstance(e, TypeError) and "not subscriptable" in m:
        return "Mit [ ] kann man nur in Listen, Tupel, Strings oder Dictionaries greifen. Welcher Wert ist hier gar keine Sammlung?"
    if isinstance(e, KeyError):
        return "Diesen Schlüssel gibt es im Dictionary nicht. Tippfehler? Mit  if schluessel in d:  vorher prüfen."
    if isinstance(e, IndexError):
        return "Index außerhalb der Liste. Eine Liste mit n Elementen hat die Indizes 0 bis n-1."
    if isinstance(e, FileNotFoundError):
        return "Datei nicht gefunden. Stimmen Name, Endung und Ordner? Groß-/Kleinschreibung beachten."
    if isinstance(e, TypeError) and "ord() expected" in m and "int found" in m:
        return "ord() macht aus einem Zeichen eine Zahl. Aus einer Zahl macht chr() ein Zeichen."
    if isinstance(e, TypeError) and "ord() expected a character" in m:
        return "ord() nimmt genau ein Zeichen. Mit  for zeichen in text:  bekommst du sie nacheinander."
    if isinstance(e, TypeError) and "can only concatenate str" in m:
        return 'Text plus Zahl geht nicht. In einer Ausgabe hilft ein Komma: print("Summe:", summe). Soll gerechnet werden, wandle den Text vorher mit int() oder float() um.'
    if isinstance(e, TypeError):
        return "Die Typen passen nicht zusammen. input() liefert immer Text: mit int() oder float() in eine Zahl umwandeln, bevor du rechnest. Beim Roboter gilt das auch für lies()."
    if isinstance(e, ValueError) and m.endswith(": ''"):
        return "Der Text ist leer, daraus wird keine Zahl. Fehlt eine Eingabe? Beim Roboter: Liegt hier überhaupt ein Paket? Frag vorher mit if paket_da():"
    if isinstance(e, ValueError) and "invalid literal for int() with base 10" in m:
        return "int() nimmt nur ganze Zahlen. Kommazahlen liest du mit float(input(...)) ein."
    if isinstance(e, ValueError) and "could not convert string to float" in m:
        return "Daraus wird keine Zahl. Kommazahlen brauchen einen Punkt, zum Beispiel 2.5."
    if isinstance(e, ValueError) and "invalid literal" not in m:
        return ""
    if isinstance(e, ValueError):
        return "Dieser Text passt nicht zur Umwandlung. Prüfe Komma statt Punkt und das Zahlensystem: int('2.5') geht nicht, int('102', 2) auch nicht (2 ist keine Binärziffer)."
    if isinstance(e, EOFError):
        return "Das Programm wollte mehr Eingaben lesen, als vorgesehen sind. Zählt dein Programm die input()-Aufrufe richtig?"
    if isinstance(e, ZeroDivisionError):
        return "Division durch null. Welcher Nenner ist null?"
    if isinstance(e, AttributeError) and "NoneType" in m:
        return "Ein Wert ist None (nichts). Fehlt in der Funktion ein return? print() zeigt nur an, gibt aber nichts zurück."
    if isinstance(e, AttributeError) or isinstance(e, ModuleNotFoundError):
        return "Name im Modul falsch geschrieben, oder import vergessen? Beispiel: import math, dann math.pi."
    return ""

def _format_exc(e, src):
    lines = src.split("\n")
    out = []
    lineno = None
    if isinstance(e, SyntaxError) and e.filename == _FILE:
        lineno = e.lineno
        out.append('  File "%s", line %s' % (_FILE, e.lineno))
        if e.lineno and 1 <= e.lineno <= len(lines):
            out.append("    " + lines[e.lineno - 1].strip())
        out.append("%s: %s" % (type(e).__name__, e.msg))
    else:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == _FILE]
        if frames:
            out.append("Traceback (most recent call last):")
        for f in frames:
            lineno = f.lineno
            out.append('  File "%s", line %s, in %s' % (_FILE, f.lineno, f.name))
            if 1 <= f.lineno <= len(lines):
                out.append("    " + lines[f.lineno - 1].strip())
        out.append("%s: %s" % (type(e).__name__, e))
    return "\n".join(out), _hint(e), lineno

# Terminal-Dialog beim Ausführen (term = Startwert für random): Sind die Eingaben aufgebraucht, endet der Lauf mit
# dem Signal _KcEingabe (an "except Exception" vorbei; ein nacktes "except:" löst es in seiner ersten Zeile erneut aus).
class _KcEingabe(BaseException):
    pass

_NEED = [None]

# Roboter im Lager (assets/py/roboter.py): Lagerkarten der Aufgabe und welche davon der nächste Lauf benutzt.
_WELTEN = []
_WELT = [0]

# Endlosschleifenschutz im Testlauf: Schrittzähler über sys.settrace. Gezählt werden nur Zeilen des Studierendencodes
# (_FILE); Bibliotheks- und Testcode bekommt keinen Zeilen-Tracer. Nach _MAX_ZEILEN Zeilen bricht der einzelne Lauf ab.
_MAX_ZEILEN = 200000
_MAX_AUSGABE = 1000000
_ENDLOS = "Dein Programm läuft nicht zu Ende. Ändert sich in der Schleife etwas an der Bedingung?"
_ENDLOS_D = [["Fehler", "Programm läuft nicht zu Ende"], ["Tipp", "Ändert sich in der Schleife etwas an der Bedingung?"]]

class _KcZuLang(BaseException):
    pass

_STEP = [0]

def _zaehl_zeile(frame, event, arg):
    if event == "line":
        _STEP[0] += 1
        if _STEP[0] > _MAX_ZEILEN:
            raise _KcZuLang(_ENDLOS)
    return _zaehl_zeile

def _zaehl(frame, event, arg):
    if frame.f_code.co_filename == _FILE:
        return _zaehl_zeile
    return None

class _Puffer(io.StringIO):
    def write(self, s):
        if self.tell() > _MAX_AUSGABE:
            raise _KcZuLang(_ENDLOS)
        return super().write(s)

def _kc_stopp(prompt):
    def _tr(frame, event, arg):
        if event == "line" and frame.f_code.co_filename == _FILE:
            raise _KcEingabe(prompt)
        return _tr
    f = sys._getframe(1)
    while f is not None:
        if f.f_code.co_filename == _FILE:
            f.f_trace = _tr
        f = f.f_back
    sys.settrace(_tr)
    raise _KcEingabe(prompt)

# Stelle in der Ausgabe direkt nach der letzten Eingabe (nur im Testlauf); pruefe_ausgabe schaut standardmäßig nur dahinter.
_NACH_EINGABE = [0]

def _run_user(src, inputs, capture, echo, term=None):
    buf = _Puffer() if capture else io.StringIO()
    ns = {"__name__": "__main__"}
    queue = list(inputs or [])
    real_input = builtins.input
    _NEED[0] = None
    _NACH_EINGABE[0] = 0
    def fake_input(prompt=""):
        o = buf if capture else sys.stdout
        if term is not None and (_NEED[0] is not None or not queue):
            if _NEED[0] is None:
                _NEED[0] = str(prompt)
            _kc_stopp(_NEED[0])
        o.write(str(prompt))
        if not queue:
            raise EOFError("input() wurde aufgerufen, aber es gibt keine Eingabe mehr")
        v = str(queue.pop(0))
        if echo:
            o.write(v + "\n")
        elif capture:
            o.write("\n")
        if capture:
            _NACH_EINGABE[0] = len(buf.getvalue())
        return v
    err = None
    vorher, schritte = sys.gettrace(), _STEP[0]
    builtins.input = fake_input
    if _WELTEN:
        roboter._neu(_WELTEN[_WELT[0]])
    if "bauteil3d" in sys.modules:
        sys.modules["bauteil3d"]._neu()
    if term:
        import random
        random.seed(int(term))
        if "numpy" in sys.modules:
            try:
                sys.modules["numpy"].random.seed(int(term) % 4294967296)
            except Exception:
                pass
    try:
        try:
            code = compile(src, _FILE, "exec")
        except SyntaxError as e:
            err = _format_exc(e, src)
        else:
            try:
                if capture:
                    _STEP[0] = 0
                    sys.settrace(_zaehl)
                    with contextlib.redirect_stdout(buf):
                        exec(code, ns)
                else:
                    exec(code, ns)
            except _KcEingabe:
                pass
            except _KcZuLang:
                err = (_ENDLOS, "", None)
            except SystemExit:
                pass
            except BaseException as e:
                if _NEED[0] is None:
                    err = _format_exc(e, src)
    finally:
        if term is not None:
            sys.settrace(None)
        if capture:
            sys.settrace(vorher)
            _STEP[0] = schritte
        builtins.input = real_input
    return ns, buf.getvalue(), err

def _emit(obj):
    sys.stdout.write("\x1e" + json.dumps(obj, ensure_ascii=False) + "\n")

def zeilen(text):
    return [l.strip() for l in str(text).split("\n") if l.strip()]

def ausgabe_text(ausgabe):
    teile = ([ausgabe] if ausgabe else []) if isinstance(ausgabe, str) else [str(x) for x in ausgabe]
    return "\n".join(teile) if teile else "(keine Ausgabe)"

def zahlen(text):
    return [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?", str(text))]

# ── Ergebnis und Aussage prüfen, nicht den Wortlaut (Regel: docs/app/INHALTE.md, „Tests für Programmausgaben“) ──
# normal(): klein, ä→ae, ö→oe, ü→ue, ß→ss, Satzzeichen weg. enthaelt(): Wort oder Wortgruppe am Wortanfang; Wörter
# mit mehr als 3 Buchstaben dürfen weitergehen („groß“ trifft „große“), kurze nur als ganzes Wort („ja“ trifft nicht „Jacke“).
# Ein Wort darf ein Tupel von Alternativen sein: ("gewinnt", "sieger").
def normal(text):
    t = str(text).lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        t = t.replace(a, b)
    return " ".join(re.sub(r"[^a-z0-9]+", " ", t).split())

def _alternativen(wort):
    return list(wort) if isinstance(wort, (list, tuple)) else [wort]

def _stelle(text_normal, wort):
    beste = None
    for w in _alternativen(wort):
        n = normal(w)
        if not n:
            continue
        ende = r"(?![a-z0-9])" if len(n.split()[-1]) <= 3 else ""
        m = re.search(r"(?<![a-z0-9])" + re.escape(n) + ende, text_normal)
        if m and (beste is None or m.start() < beste):
            beste = m.start()
    return beste

def enthaelt(text, wort):
    return _stelle(normal(text), wort) is not None

_VERNEINUNG = ("kein", "keine", "keinen", "keiner", "keinem", "keines", "nicht", "ohne")

def _bejaht(text, wort):
    # wie enthaelt, aber „kein Treffer“, „keine Jacke“, „nicht zu klein“ zählen nicht als Nennung
    t = normal(text)
    for w in _alternativen(wort):
        n = normal(w)
        if not n:
            continue
        ende = r"(?![a-z0-9])" if len(n.split()[-1]) <= 3 else ""
        for m in re.finditer(r"(?<![a-z0-9])" + re.escape(n) + ende, t):
            davor = t[:m.start()].split()
            if not davor or davor[-1] not in _VERNEINUNG or n.split()[0] in _VERNEINUNG:
                return True
    return False

def _zeige_wort(wort):
    return "„%s“" % _alternativen(wort)[0]

def _zeige_zahl(x):
    return str(int(x)) if float(x) == int(x) else ("%.10g" % x)

def _zahlen_de(text):
    # 1,28 zählt wie 1.28 (deutsches Komma); "3, 4" bleibt zwei Zahlen
    # ... aber nicht in Listen wie 3,2,1
    return zahlen(re.sub(r"(?<![\d,])(\d+),(\d+)(?![,\d])", r"\1.\2", str(text)))

def _tipps_fuer(ist, tipps, toleranz):
    aus = []
    for x in ist:
        for k, tipp in (tipps or {}).items():
            if abs(x - k) <= toleranz and ("Tipp: " + tipp) not in aus:
                aus.append("Tipp: " + tipp)
    return aus[:1]

def _zahl_falsch(soll, ist):
    if not ist:
        return "Zahl %s fehlt" % _zeige_zahl(soll)
    naechste = min(ist, key=lambda x: abs(x - soll))
    return "%s statt %s" % (_zeige_zahl(naechste), _zeige_zahl(soll))

# Strukturierte Meldung: höchstens drei beschriftete Zeilen (Deine Ausgabe, Fehler, Tipp).
# Die Oberfläche zeigt sie als kleine Tabelle; m (Text) bleibt für Tutor und Prüfskripte.
_KC_MELDUNG = "\x1fKC"

def _kurz(text, n=80):
    text = str(text)
    return text if len(text) <= n else text[:n - 1] + "…"

def fehler(problem, ausgabe=None, tipp=None):
    """Für eigene Prüfungen: kurze, einheitliche Meldung. problem knapp („1.25 statt 1.28“, „„Treffer“ fehlt“),
    ausgabe die betroffene Zeile des Programms (None: nicht zeigen, "": „(nichts)“), tipp ein Satz."""
    zeilen_ = []
    if ausgabe is not None:
        zeilen_.append(["Deine Ausgabe", _kurz(ausgabe) if ausgabe else "(nichts)"])
    zeilen_.append(["Fehler", problem])
    if tipp:
        zeilen_.append(["Tipp", tipp])
    raise AssertionError(_KC_MELDUNG + json.dumps(zeilen_, ensure_ascii=False))

def _abbruch(err, mit=None):
    # Programmabbruch kurz: welche Zeile, welcher Fehler, ein Tipp (statt Traceback)
    text, hinweis, zeile = err
    letzte = text.strip().split("\n")[-1]
    code = ""
    for z in text.split("\n"):
        if z.startswith("    "):
            code = z.strip()
    stelle = ("Zeile %s: %s" % (zeile, code)) if zeile and code else ("Zeile %s" % zeile if zeile else "")
    zeilen_ = [["Abbruch", stelle or letzte], ["Fehler", letzte if stelle else ""]]
    zeilen_ = ([["Mit", mit]] if mit else []) + [z for z in zeilen_ if z[1]]
    if hinweis:
        zeilen_.append(["Tipp", hinweis])
    raise AssertionError(_KC_MELDUNG + json.dumps(zeilen_, ensure_ascii=False))

def _probleme(zeile, soll_zahlen, woerter, zuerst, toleranz, tipps, ungeordnet=False):
    p = []
    n = normal(zeile)
    if soll_zahlen and ungeordnet:
        ist = _zahlen_de(zeile)
        rest, fehlt = list(ist), None
        for s in soll_zahlen:
            k = next((j for j, x in enumerate(rest) if abs(x - s) <= toleranz), None)
            if k is None:
                fehlt = s
                break
            rest.pop(k)
        if fehlt is not None:
            p.append(_zahl_falsch(fehlt, ist))
            p += _tipps_fuer(ist, tipps, toleranz)
    elif soll_zahlen:
        ist = _zahlen_de(zeile)
        i = 0
        fehlt = None
        for s in soll_zahlen:
            while i < len(ist) and abs(ist[i] - s) > toleranz:
                i += 1
            if i >= len(ist):
                fehlt = s
                break
            i += 1
        if fehlt is not None:
            alle_da = all(any(abs(x - s) <= toleranz for x in ist) for s in soll_zahlen)
            if alle_da:
                p.append("Reihenfolge: erst %s" % ", dann ".join(_zeige_zahl(s) for s in soll_zahlen))
            else:
                p.append(_zahl_falsch(fehlt, ist))
                p += _tipps_fuer(ist, tipps, toleranz)
    fehlende = [w for w in woerter if _stelle(n, w) is None]
    if fehlende:
        p.append("%s fehlt" % " und ".join(_zeige_wort(w) for w in fehlende))
    if zuerst:
        erst = _stelle(n, zuerst[0])
        andere = [(_stelle(n, w), w) for w in zuerst[1:]]
        andere = [(s, w) for s, w in andere if s is not None]
        if erst is None:
            if zuerst[0] not in fehlende:
                p.append("%s fehlt" % _zeige_wort(zuerst[0]))
        else:
            frueher = [w for s, w in andere if s < erst]
            if frueher:
                p.append("%s statt %s" % (_zeige_wort(frueher[0]), _zeige_wort(zuerst[0])))
    return p

def _verboten_meldung(wort, zeile, region):
    fund = [z for z in region if _bejaht(z, wort)]
    if not fund or fund[0] == zeile:
        return "%s passt hier nicht" % _zeige_wort(wort)
    return "%s passt hier nicht: „%s“" % (_zeige_wort(wort), _kurz(fund[0], 40))

def _gewicht(probleme):
    return len([x for x in probleme if not x.startswith("Tipp: ")])

def _pruefe_ausgabe(lauf, eingaben=(), zahlen=(), woerter=(), zuerst=(), nicht=(), zeile_mit=None, zusammen=False,
                    bereich="nach_eingabe", toleranz=0.01, tipps=None, beispiel="", bei="", zufall=None, liste=None, ungeordnet=False, none_erlaubt=False):
    """Prüft eine Programmausgabe auf Ergebnis und Aussage statt auf den genauen Wortlaut.
    eingaben   Eingaben für input(), der Reihe nach
    zahlen     erwartete Zahlen, in dieser Reihenfolge in einer Zeile (weitere Zahlen dazwischen sind erlaubt), ± toleranz;
               ungeordnet=True: Reihenfolge egal
    woerter    müssen in derselben Zeile vorkommen (siehe enthaelt)
    zuerst     [a, b, ...]: a steht in der Zeile, und zwar vor b, ... (z. B. wer gewinnt)
    nicht      darf nirgends im geprüften Bereich vorkommen (z. B. das Gegenteil); verneint („kein Treffer“) zählt nicht
    Außerdem scheitert der Test, wenn im Bereich None steht (none_erlaubt=True schaltet das ab) oder eine andere Zeile
    die zuerst-Wörter in falscher Reihenfolge nennt (z. B. beide Sätze, weil das else fehlt).
    zeile_mit  nur Zeilen, die dieses Wort enthalten, kommen in Frage
    zusammen   True: alle Zeilen des Bereichs zählen als eine Zeile (Ergebnis über mehrere Zeilen verteilt)
    bereich    "nach_eingabe" (Standard: Ausgabe nach der letzten Eingabe) oder "alles"
    tipps      {falscher Wert: Tipp} für typische Rechenfehler
    beispiel   eine richtige Zeile für die Meldung; bei: Beschreibung der Eingaben für die Meldung
    zufall     Werte für random.randint (wie mit_zufall); liste: (name, werte) wie mit_liste
    Gibt die passende Zeile zurück (für weitere Prüfungen)."""
    eingaben = [str(e) for e in (eingaben or [])]
    text = lauf(eingaben, zufall, liste)
    ab = _NACH_EINGABE[0] if bereich == "nach_eingabe" else 0
    region = zeilen(text[ab:])
    if zeile_mit:
        region_kandidaten = [z for z in region if enthaelt(z, zeile_mit)]
    else:
        region_kandidaten = region
    kandidaten = [" ".join(region_kandidaten)] if zusammen and region_kandidaten else region_kandidaten
    soll_zahlen = [float(z) for z in (zahlen or [])]
    woerter, zuerst = list(woerter or []), list(zuerst or [])
    region_normal = normal("\n".join(region))
    verboten = [w for w in (nicht or []) if any(_bejaht(z, w) for z in region)]
    zusatz = []
    # print statt return: das Hauptprogramm zeigt None
    if not none_erlaubt and _stelle(region_normal, "none") is not None:
        zusatz += ["None in der Ausgabe", "Tipp: Fehlt in der Funktion das return? print zeigt nur an."]
    # Widerspruch: eine andere Zeile nennt zuerst das Falsche (z. B. fehlendes else, beide Sätze erscheinen)
    # Zwischenausgaben im Stil „Fläche groß: 784“ oder „x = 3“ zählen dabei nicht.
    if len(zuerst) > 1:
        for z in region:
            if ":" in z or "=" in z:
                continue
            n = normal(z)
            erst = _stelle(n, zuerst[0])
            frueher = [w for w in zuerst[1:] if erst is not None and _stelle(n, w) is not None and _stelle(n, w) < erst]
            if frueher:
                zusatz += ["Zweite Aussage: „%s“" % _kurz(z, 40), "Tipp: Fehlt ein else? Es darf nur eine Aussage erscheinen."]
                break
    beste, beste_p = None, None
    for z in kandidaten:
        p = _probleme(z, soll_zahlen, woerter, zuerst, toleranz, tipps, ungeordnet) + [_verboten_meldung(w, z, region) for w in verboten]
        if not p:
            p = list(zusatz)
        if not p:
            beste, beste_p = z, []
        elif beste_p is None or _gewicht(p) <= _gewicht(beste_p):
            beste, beste_p = z, p
    if beste_p == []:
        return beste
    if not kandidaten:
        if not region:
            fehler("Keine Ausgabe nach der letzten Eingabe" if bereich == "nach_eingabe" and eingaben else "Keine Ausgabe", ausgabe="")
        fehler("Keine Zeile mit %s" % _zeige_wort(zeile_mit), ausgabe=region[-1])
    sach = [x for x in (beste_p or []) if not x.startswith("Tipp: ")]
    tipp = [x[6:] for x in (beste_p or []) if x.startswith("Tipp: ")]
    fehler(sach[0] if sach else "Ergebnis passt nicht", ausgabe=beste, tipp=tipp[0] if tipp else None)

def _main(kind, src, inputs, tests_src, mode, term=None):
    if kind == "run":
        ns, text, err = _run_user(src, inputs, False, True, term)
        if term is not None and _NEED[0] is not None:
            sys.stdout.write("\x1d")
            sys.stdout.flush()
            _emit({"need": _NEED[0]})
            return
        if err:
            sys.stderr.write(err[0] + ("\nHinweis: " + err[1] if err[1] else "") + "\n")
        return
    if mode == "programm":
        ns = {"__name__": "__main__"}
        try:
            compile(src, _FILE, "exec")
        except SyntaxError as e:
            t, h, n = _format_exc(e, src)
            _emit({"fatal": t, "hint": h})
            return
    else:
        ns, text, err = _run_user(src, [], True, False)
        if err:
            _emit({"fatal": err[0], "hint": err[1]})
            return
        ns["AUSGABE"] = text
    def run_program(eingaben=()):
        n2, out, err = _run_user(src, list(eingaben), True, False)
        if err and err[0] == _ENDLOS:
            raise AssertionError(_ENDLOS)
        if err:
            _abbruch(err)
        return out
    def mit_zufall(werte, eingaben=()):
        # Lässt random.randint nacheinander die Werte liefern (der letzte gilt weiter) und merkt sich die Aufrufe (a, b).
        # Gibt (zeilen, aufrufe) zurück. So sind Tests mit Zufall wiederholbar; aufrufe == [(1, 100)] prüft „genau einmal gezogen“.
        import random
        werte = list(werte)
        aufrufe = []
        echt = random.randint
        def fest(a, b):
            aufrufe.append((a, b))
            return werte[min(len(aufrufe), len(werte)) - 1]
        random.randint = fest
        try:
            text = run_program([str(e) for e in eingaben])
        finally:
            random.randint = echt
        return zeilen(text), aufrufe
    def mit_liste(name, werte, eingaben=()):
        # Ersetzt im Quelltext des Studierenden die Anweisung "<name> = [...]" (oberste Ebene, auch über mehrere Zeilen)
        # durch die Liste werte und führt das Programm aus. Gibt (ausgabe, ns) zurück: die Ausgabe als Text (wie
        # run_program) und den Namensraum nach dem Lauf. So besteht keine Aufgabe mit fest eingetragener Ausgabe.
        import ast
        fehlt = "Die Zeile %s = [...] fehlt, sie darf nicht gelöscht werden." % name
        try:
            baum = ast.parse(src)
        except SyntaxError:
            raise AssertionError(fehlt)
        ziel = None
        for k in baum.body:
            if isinstance(k, ast.Assign) and len(k.targets) == 1 and isinstance(k.targets[0], ast.Name) and k.targets[0].id == name and isinstance(k.value, ast.List):
                ziel = k
                break
        if ziel is None:
            raise AssertionError(fehlt)
        zl = src.split("\n")
        neu = "\n".join(zl[:ziel.lineno - 1] + ["%s = %s" % (name, repr(list(werte)))] + zl[ziel.end_lineno:])
        n2, out, err = _run_user(neu, [str(e) for e in eingaben], True, False)
        if err and err[0] == _ENDLOS:
            raise AssertionError(_ENDLOS)
        if err:
            _abbruch(err, "%s = %s" % (name, repr(list(werte))))
        return out, n2
    # Hilfsfunktionen für Tests: immer unter _zeilen/_zahlen/_run_program; die kurzen Namen nur,
    # wenn der Studierendencode sie nicht selbst belegt (sonst würde z. B. eine Liste "zahlen" überschrieben)
    def _lauf(eingaben, zufall, liste):
        if liste is not None:
            return mit_liste(liste[0], liste[1], eingaben)[0]
        if zufall is not None:
            # wie mit_zufall, aber mit dem Text der Ausgabe
            import random
            werte, n = list(zufall), [0]
            echt = random.randint
            def fest(a, b):
                n[0] += 1
                return werte[min(n[0], len(werte)) - 1]
            random.randint = fest
            try:
                return run_program(eingaben)
            finally:
                random.randint = echt
        return run_program(eingaben)
    def pruefe_ausgabe(eingaben=(), **kw):
        return _pruefe_ausgabe(_lauf, eingaben, **kw)
    ns.update(_run_program=run_program, _zeilen=zeilen, _zahlen=zahlen, _ausgabe_text=ausgabe_text, _mit_zufall=mit_zufall, _mit_liste=mit_liste,
              _pruefe_ausgabe=pruefe_ausgabe,_normal=normal, _enthaelt=enthaelt)
    ns.setdefault("pruefe_ausgabe", pruefe_ausgabe)
    ns.setdefault("normal", normal)
    ns.setdefault("enthaelt", enthaelt)
    ns.setdefault("fehler", fehler)
    ns["_fehler"] = fehler
    ns.setdefault("run_program", run_program)
    ns.setdefault("zeilen", zeilen)
    ns.setdefault("zahlen", zahlen)
    ns.setdefault("mit_zufall", mit_zufall)
    ns.setdefault("mit_liste", mit_liste)
    ns.setdefault("ausgabe_text", ausgabe_text)
    ns.setdefault("math", math)
    if _WELTEN:
        def fahre(nr):
            _WELT[0] = nr
            try:
                return _run_user(src, [], True, False)[2]
            finally:
                _WELT[0] = 0
        ns.update(roboter._pruefhilfen(src, _WELTEN, fahre, fehler))
    before = set(ns)
    exec(compile(tests_src, "<tests>", "exec"), ns)
    n = 0
    for name, f in list(ns.items()):
        if name.startswith("test_") and name not in before and callable(f):
            n += 1
            doc = (f.__doc__ or name).strip().split("\n")[0]
            try:
                _STEP[0] = 0
                sys.settrace(_zaehl)
                try:
                    f()
                finally:
                    sys.settrace(None)
                _emit({"t": doc, "ok": True})
            except AssertionError as e:
                m = str(e)
                k = m.find(_KC_MELDUNG)
                if k >= 0:
                    zeilen_ = json.loads(m[k + len(_KC_MELDUNG):])
                    # Ein Test hat eine eigene Erklärung davorgesetzt: Sie ersetzt den allgemeinen Tipp.
                    davor = m[:k].strip()
                    if davor:
                        zeilen_ = [z for z in zeilen_ if z[0] != "Tipp"] + [["Tipp", davor.split("\n")[0]]]
                    _emit({"t": doc, "ok": False, "m": "\n".join("%s: %s" % (k, v) for k, v in zeilen_), "d": zeilen_})
                elif m == _ENDLOS:
                    _emit({"t": doc, "ok": False, "m": _ENDLOS, "d": _ENDLOS_D})
                else:
                    _emit({"t": doc, "ok": False, "m": m or "Die Prüfung ist fehlgeschlagen."})
            except _KcZuLang:
                _emit({"t": doc, "ok": False, "m": _ENDLOS, "d": _ENDLOS_D})
            except BaseException as e:
                # Fehler beim Aufruf einer Funktion aus dem Test (Modus code): kurz als Fehler und Tipp
                h = _hint(e)
                zeilen_ = [["Fehler", "%s: %s" % (type(e).__name__, e)]] + ([["Tipp", h]] if h else [])
                _emit({"t": doc, "ok": False, "m": "%s: %s" % (type(e).__name__, e) + (("\nHinweis: " + h) if h else ""), "d": zeilen_})
    if _WELTEN:
        _emit({"roboter": roboter._testspuren()})
    _emit({"done": n})
`;
  /*PY-END*/

  function jq(v) { return JSON.stringify(v).split(String.fromCharCode(8232)).join('\u2028').split(String.fromCharCode(8233)).join('\u2029'); }
  /* term: Startwert (Zahl) für den Terminal-Dialog beim Ausführen; sonst weglassen (Prüfen läuft immer mit festen Eingaben) */
  function pyProgram(kind, src, inputs, tests, mode, term, welten) {
    var args = [kind, src, inputs, tests, mode].map(jq);
    if (term != null) args.push(String(Math.floor(Number(term)) || 0));
    /* „import roboter“ uneingerückt: Daran erkennt KursPy, dass es assets/py/roboter.py bereitlegen muss */
    var lager = welten && welten.length ? '\nimport roboter\n_WELTEN = ' + jq(welten) : '';
    return PY_PRELUDE + lager + '\n_main(' + args.join(', ') + ')\n';
  }

  /* Führt kind=run|test über KursPy aus. Ergebnis: Promise {results, fatal, hint, done, timedOut, loadError, jsError, need, roboter}
     hooks.welten: Lagerkarten einer Roboteraufgabe (run fährt in der ersten, test in allen; res.roboter = {fahrten, gescheitert})
     hooks.term: Startwert für den Terminal-Dialog (nur kind=run); res.need ist dann die Aufforderung, falls eine Eingabe fehlt */
  function runPython(kind, src, inputs, tests, mode, timeout, hooks) {
    hooks = hooks || {};
    var res = { results: [], fatal: null, hint: '', done: false, timedOut: false, loadError: null, jsError: null, need: null };
    if (!window.KursPy) { res.loadError = 'kurs.js nicht geladen'; return Promise.resolve(res); }
    var buf = '';
    function line(l) {
      /* Terminal-Dialog: "\x1d" beendet eine angefangene Ausgabezeile (print(..., end="")) ohne Zeilenumbruch */
      var k = l.indexOf('\u001d');
      if (k >= 0) {
        if (k > 0 && hooks.onLine) hooks.onLine(l.slice(0, k));
        l = l.slice(k + 1);
        if (!l) return;
      }
      if (l.charAt(0) === '\u001e') {
        try {
          var o = JSON.parse(l.slice(1));
          if (o.fatal) { res.fatal = o.fatal; res.hint = o.hint || ''; }
          else if (o.need !== undefined) res.need = String(o.need);
          else if (o.done !== undefined) res.done = true;
          else if (o.roboter) res.roboter = o.roboter;
          else res.results.push(o);
        } catch (e) { /* ignorieren */ }
      } else if (hooks.onLine) hooks.onLine(l + '\n');
    }
    var ro = {
      timeout: timeout, scan: src, files: hooks.files || null,
      onOut: function (t) { buf += t; var parts = buf.split('\n'); buf = parts.pop(); parts.forEach(line); },
      onErr: function (t) { if (hooks.onErr) hooks.onErr(t); }
    };
    if (hooks.py && window.KursPy.mix) window.KursPy.mix(ro, hooks.py);
    return window.KursPy.run(pyProgram(kind, src, inputs, tests, mode, kind === 'run' ? hooks.term : null, hooks.welten), ro).then(function (r) {
      if (hooks.py && hooks.py.finish) hooks.py.finish();
      if (buf) { line(buf); buf = ''; }
      if (r.timedOut) res.timedOut = true;
      else if (r.error) res.jsError = r.error;
      return res;
    }, function (err) { res.loadError = err && err.message ? err.message : String(err); return res; });
  }

  function readScript(root, role) {
    var s = $('script[data-role="' + role + '"]', root);
    return s ? s.textContent.replace(/^\n/, '').replace(/\s+$/, '') : '';
  }
  /* Startcode aus einer Vorstufe (Knopf „Meinen Code laden“, Attribut data-start-aus):
     parse: „w-stufe2“ (diese Lektion) oder „V10:w-stufe2“ -> {lektion, id}; waehle: gespeicherter Stand {code} vor Musterlösung. */
  var Startcode = {
    parse: function (spec, heute) {
      var t = String(spec == null ? '' : spec).trim();
      if (!t) return null;
      var i = t.indexOf(':');
      var lek = i < 0 ? heute : t.slice(0, i).trim(), id = (i < 0 ? t : t.slice(i + 1)).trim();
      return lek && id ? { lektion: lek, id: id } : null;
    },
    waehle: function (stand, loesung) {
      if (stand && typeof stand.code === 'string' && stand.code.trim()) return { code: stand.code, quelle: 'eigen' };
      if (typeof loesung === 'string' && loesung.trim()) return { code: loesung, quelle: 'muster' };
      return null;
    }
  };
  function setValue(ta, v) {
    ta.value = v;
    try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* ältere Browser */ }
  }

  /* ── Lösungsfreigabe (app/loesungen.js; ohne sie ist alles sichtbar) ── */
  /* ort: die Aufgabe. Liegt sie in „Zu Hause“ (data-part="B"), gilt das spätere Datum */
  function loesungFrei(ort) { var L = window.KursLoesung; return !L || L.frei(ort); }
  function abText(ort) { var L = window.KursLoesung; return L ? L.abText(ort) : ''; }
  function beiFreigabe(fn) { var L = window.KursLoesung; if (L) L.an(fn); }
  /* Knopf, der etwas auflöst: gesperrt bleibt er an seinem Platz und nennt den Tag */
  function sperrKnopf(b, ort) {
    var frei = loesungFrei(ort);
    b.setAttribute('aria-disabled', frei ? 'false' : 'true');
    b.title = frei ? '' : abText(ort);
  }
  function schemaHinweis(ort) {
    return (loesungFrei(ort) ? 'Lies deinen Code und die Musterlösung.' : 'Lies deinen Code.') + ' Setze ein Häkchen nur dort, wo dein Code die Anforderung wirklich erfüllt.';
  }

  /* ── gemeinsame Bedienelemente der Code-Aufgaben ─────────── */
  function buildCommon(root, opts) {
    var ui = {};
    ui.bar = el('div', { class: 'a-bar' });
    ui.status = el('span', { class: 'a-status', role: 'status', 'aria-live': 'polite' });
    ui.out = null;
    ui.results = el('div', { class: 'a-results', 'aria-live': 'polite' });
    ui.sum = el('span', { class: 'a-sum' });   // Kurzergebnis in der Knopfleiste (angesagt wird die Ergebnisliste .a-results, nicht doppelt)

    // Hinweise (gestuft)
    var hintsList = $('.a-hints', root);
    ui.hintBtn = null;
    if (hintsList) {
      var items = $$('li', hintsList);
      hintsList.hidden = true;
      var shown = 0;
      var hintBox = el('div', { class: 'a-hintbox' });
      ui.hintBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', text: 'Tipp 1 von ' + items.length, 'data-ansicht': '' });
      ui.hintBtn.addEventListener('click', function () {
        if (shown >= items.length) return;
        var box = el('div', { class: 'a-hint' }, [el('strong', { text: 'Tipp ' + (shown + 1) + ': ' })]);
        var span = el('span'); span.innerHTML = items[shown].innerHTML; box.appendChild(span);
        hintBox.appendChild(box);
        shown++;
        protokoll('tipp', root, shown);
        ui.hintBtn.textContent = 'Tipp ' + Math.min(shown + 1, items.length) + ' von ' + items.length;   // Breite bleibt, die Leiste bricht nicht neu um
        if (shown >= items.length) ui.hintBtn.disabled = true;
      });
      ui.hintBox = hintBox;
      ui.hintsEl = hintsList;
    }

    // Musterlösung: sichtbar ab dem Tag nach der Vorlesung, ein eigener Versuch ist dann nicht nötig
    ui.solBtn = null; ui.solBox = null;
    var sol = opts.solution;
    if (sol) {
      ui.solBox = el('div', { class: 'a-solution', hidden: '' }, [el('strong', { text: 'Musterlösung' }), el('pre', { class: 'k-code', text: sol })]);
      ui.solBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Musterlösung ansehen', 'data-ansicht': '' });
      ui.solBtn.addEventListener('click', function () {
        if (!loesungFrei(root)) { ui.status.textContent = abText(root); return; }
        var open = ui.solBox.hidden;
        ui.zeigeLoesung(open);
        if (open) protokoll('loesungGesehen', root);
      });
    }
    ui.zeigeLoesung = function (auf) {
      if (!ui.solBox) return;
      ui.solBox.hidden = !auf;
      ui.solBtn.textContent = auf ? 'Musterlösung verbergen' : 'Musterlösung ansehen';
    };
    if (ui.solBtn) {
      sperrKnopf(ui.solBtn, root);
      beiFreigabe(function () {
        sperrKnopf(ui.solBtn, root);
        if (!loesungFrei(root)) ui.zeigeLoesung(false);
      });
    }
    return ui;
  }

  /* Kurzergebnis in der Knopfleiste: Symbol und ein Satz. Liegt die Ergebnisliste nicht im Bild, ist es ein Knopf,
     der sie ins Bild holt und den Fokus dorthin setzt. */
  function imBild(node) {
    var top = 0, bot = window.innerHeight, r = node.getBoundingClientRect();
    for (var p = node.parentElement; p && p !== document.body; p = p.parentElement) {
      var oy = window.getComputedStyle(p).overflowY;
      if (oy === 'auto' || oy === 'scroll' || oy === 'hidden') { var pr = p.getBoundingClientRect(); top = Math.max(top, pr.top); bot = Math.min(bot, pr.bottom); }
    }
    return r.top >= top - 1 && r.bottom <= bot + 1;
  }
  function zeigeSumme(ui, r, all) {
    var s = ui.sum;
    if (!s) return;
    var text, gut = false;
    if (r.loadError) text = 'Python startet nicht';
    else if (r.timedOut) text = 'Zu lange gelaufen';
    else if (r.jsError) text = 'Prüfung nicht möglich';
    else if (r.fatal) text = 'Dein Code läuft noch nicht';
    else if (!r.results || !r.results.length) text = 'Keine Tests gefunden';
    else {
      var ok = r.results.filter(function (t) { return t.ok; }).length;
      gut = all;
      text = all ? 'Alle Tests bestanden' : ok + ' von ' + r.results.length + ' Tests bestanden';
    }
    s.textContent = '';
    s.className = 'a-sum ' + (gut ? 'is-ok' : 'is-bad');
    var inhalt = [window.KIcon(gut ? 'check' : 'x'), el('span', { text: text })];
    function aufbauen(knopf) {
      s.textContent = '';
      if (!knopf) { inhalt.forEach(function (n) { s.appendChild(n); }); return; }
      var b = el('button', { type: 'button', class: 'a-sum__btn' }, inhalt.concat([el('span', { class: 'k-sr', text: ', zu den Meldungen springen' })]));
      b.addEventListener('click', function () {
        var z = ui.results;
        z.setAttribute('tabindex', '-1');
        var leise = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        z.scrollIntoView({ block: 'start', behavior: leise ? 'auto' : 'smooth' });
        try { z.focus({ preventScroll: true }); } catch (e) { z.focus(); }
      });
      s.appendChild(b);
    }
    aufbauen(false);
    requestAnimationFrame(function () {
      var erstes = ui.results.firstElementChild;
      if (erstes && !imBild(erstes)) aufbauen(true);
    });
  }

  function renderResults(ui, r, root, timeout) {
    ui.results.innerHTML = '';
    if (r.loadError) {
      ui.results.appendChild(el('div', { class: 'a-banner is-bad', text: 'Python konnte nicht gestartet werden. Bist du online? (' + r.loadError + ')' }));
      return false;
    }
    if (r.timedOut) {
      ui.results.appendChild(el('div', { class: 'a-banner is-bad', text: 'Abgebrochen nach ' + (timeout / 1000) + ' s. Läuft irgendwo eine Endlosschleife? Bei Floats trifft ein while-Vergleich mit != oder == den Zielwert oft nie.' }));
      return false;
    }
    if (r.jsError) {
      ui.results.appendChild(el('div', { class: 'a-banner is-bad', text: 'Interner Fehler beim Prüfen: ' + r.jsError.split('\n').slice(-2).join(' ') }));
      return false;
    }
    if (r.fatal) {
      var b = el('div', { class: 'a-banner is-bad' }, [el('strong', { text: 'Dein Code läuft noch nicht: ' }), el('pre', { class: 'a-trace-text', text: r.fatal })]);
      if (r.hint) b.appendChild(el('p', { class: 'a-hinttext', text: 'Hinweis: ' + r.hint }));
      ui.results.appendChild(b);
      return false;
    }
    /* Nur die erste Meldung steht offen da; weitere sind eingeklappt (meist derselbe Fehler, nur andere Eingaben) */
    var ok = 0, list = el('ul', { class: 'a-tests' }), offen = 0;
    /* Nicht bestandene zuerst, damit die Meldung im Bild steht; nur die Anzeige, r.results bleibt in Testreihenfolge */
    r.results.filter(function (t) { return !t.ok; }).concat(r.results.filter(function (t) { return t.ok; })).forEach(function (t) {
      if (t.ok) ok++;
      var li = el('li', { class: t.ok ? 'is-ok' : 'is-bad' }, [
        el('span', { class: 'a-tests__mark', 'aria-hidden': 'true' }, [window.KIcon(t.ok ? 'check' : 'x')]),
        el('span', { class: 'k-sr', text: t.ok ? 'Bestanden: ' : 'Nicht bestanden: ' }),
        el('span', { class: 'a-tests__title', text: t.t })
      ]);
      if (!t.ok && t.m) {
        /* t.d: strukturierte Meldung [[Beschriftung, Text], …] aus pruefe_ausgabe/fehler(), sonst Fließtext t.m */
        var msg = Array.isArray(t.d) && t.d.length
          ? el('dl', { class: 'a-tests__detail' }, t.d.reduce(function (acc, z) {
              var art = z[0] === 'Deine Ausgabe' ? ' is-ausgabe' : (z[0] === 'Tipp' ? ' is-tipp' : '');
              acc.push(el('dt', { text: z[0] }), el('dd', { class: art.trim(), text: z[1] }));
              return acc;
            }, []))
          : el('div', { class: 'a-tests__msg', text: t.m });
        if (offen++ === 0) li.appendChild(msg);
        else li.appendChild(el('details', { class: 'a-tests__more' }, [el('summary', { text: 'Meldung anzeigen' }), msg]));
      }
      list.appendChild(li);
    });
    var total = r.results.length;
    var all = total > 0 && ok === total;
    ui.results.appendChild(el('div', { class: 'a-banner ' + (all ? 'is-ok' : 'is-bad'), text: total === 0 ? 'Keine Tests gefunden.' : (all ? (root && root.getAttribute('data-erfolg') ? root.getAttribute('data-erfolg') : (total === 1 ? 'Test bestanden.' : 'Alle ' + total + ' Tests bestanden.') + ' Aufgabe gelöst.') : ok + ' von ' + total + ' Tests bestanden. Lies die Meldungen bei den nicht bestandenen Einträgen.') }));
    ui.results.appendChild(list);
    return all;
  }

  /* ── Abhaklisten bei code-Aufgaben ────────────────────────
     Pflichtliste (script data-role="pflicht", JSON-Liste von Texten): immer sichtbar, Kästchen werden mit dem Stand gespeichert.
     Schema (script data-role="scheme", JSON [{t, p}]): Selbstbewertung nach bestandenen Tests, wie in der Klausuraufgabe, aber ohne Einfluss auf „gelöst“.
     Rückgabe: {stand(): {pf?, sh?}, stelle(w), leeren(), zeigeSchema(), pruefe(root)} */
  function initAbhaken(root, cursor, speichern) {
    var pflichtEl = $('script[data-role="pflicht"]', root), schemeEl = $('script[data-role="scheme"]', root);
    var pflicht = [], scheme = [];
    try { pflicht = pflichtEl ? JSON.parse(pflichtEl.textContent) : []; } catch (e) { pflicht = []; }
    try { scheme = schemeEl ? JSON.parse(schemeEl.textContent) : []; } catch (e) { scheme = []; }
    if (!Array.isArray(pflicht)) pflicht = [];
    if (!Array.isArray(scheme)) scheme = [];
    if (!pflicht.length && !scheme.length) return null;
    var id = root.getAttribute('data-id') || 'a';
    var pBoxes = [], sBoxes = [], pBox = null, sBox = null, sScore = null;
    var maxPts = scheme.reduce(function (n, x) { return n + (x.p || 0); }, 0);
    var anker = cursor;
    if (pflicht.length) {
      var fs = el('fieldset', { class: 'a-scheme__fs a-pflicht' }, [el('legend', { text: 'Pflichtliste: Hake ab, was dein Spiel schon kann' })]);
      pflicht.forEach(function (t, i) {
        var cid = id + '-p' + i;
        var cb = el('input', { type: 'checkbox', id: cid });
        cb.addEventListener('change', function () { speichern(); });
        pBoxes.push(cb);
        fs.appendChild(el('label', { class: 'a-scheme__item', 'for': cid }, [cb, el('span', { text: String(t) })]));
      });
      pBox = el('div', { class: 'a-scheme a-pflichtbox' }, [fs]);
      anker.insertAdjacentElement('afterend', pBox); anker = pBox;
    }
    if (scheme.length) {
      sBox = el('div', { class: 'a-scheme', hidden: '' });
      var fs2 = el('fieldset', { class: 'a-scheme__fs' }, [el('legend', { text: 'Selbstbewertung (' + maxPts + ' Punkte)' })]);
      var lesen = el('p', { class: 'k-small k-muted', text: schemaHinweis(root) });
      beiFreigabe(function () { lesen.textContent = schemaHinweis(root); });
      fs2.appendChild(lesen);
      scheme.forEach(function (it, i) {
        var cid = id + '-s' + i;
        var cb = el('input', { type: 'checkbox', id: cid });
        cb.addEventListener('change', function () { zeige(); speichern(); });
        sBoxes.push({ cb: cb, p: it.p || 0 });
        fs2.appendChild(el('label', { class: 'a-scheme__item', 'for': cid }, [cb, el('span', { text: it.t }), el('span', { class: 'a-scheme__pts', text: (it.p || 0) + ((it.p || 0) === 1 ? ' Punkt' : ' Punkte') })]));
      });
      sScore = el('p', { class: 'a-scheme__score', role: 'status', 'aria-live': 'polite' });
      sBox.appendChild(fs2); sBox.appendChild(sScore);
      anker.insertAdjacentElement('afterend', sBox); anker = sBox;
    }
    function zeige() {
      var got = sBoxes.reduce(function (n, b) { return n + (b.cb.checked ? b.p : 0); }, 0);
      sScore.textContent = sBoxes.some(function (b) { return b.cb.checked; }) ? 'Du gibst dir ' + got + ' von ' + maxPts + ' Punkten.' : 'Noch nichts angekreuzt.';
    }
    return {
      ende: anker,
      /* nach grünen Tests: Schema zeigen */
      zeigeSchema: function () { if (sBox && sBox.hidden) { sBox.hidden = false; zeige(); } },
      stand: function () {
        var o = {}, any = false;
        if (pBoxes.some(function (c) { return c.checked; })) { o.pf = pBoxes.map(function (c) { return c.checked ? 1 : 0; }); any = true; }
        if (sBox && !sBox.hidden) { o.sh = sBoxes.map(function (b) { return b.cb.checked ? 1 : 0; }); any = true; }
        return any ? o : null;
      },
      stelle: function (w) {
        if (Array.isArray(w.pf) && w.pf.length === pBoxes.length) pBoxes.forEach(function (c, i) { c.checked = !!w.pf[i]; });
        if (sBox && Array.isArray(w.sh) && w.sh.length === sBoxes.length) { sBoxes.forEach(function (b, i) { b.cb.checked = !!w.sh[i]; }); sBox.hidden = false; zeige(); }
      },
      leeren: function () {
        pBoxes.forEach(function (c) { c.checked = false; });
        sBoxes.forEach(function (b) { b.cb.checked = false; });
        if (sBox) sBox.hidden = true;
      }
    };
  }

  /* ── Typ: run / code / klausur ───────────────────────────── */
  function initCode(root) {
    var kind = root.getAttribute('data-a');
    var mode = root.getAttribute('data-mode') || 'programm';
    var timeout = parseInt(root.getAttribute('data-timeout') || '8000', 10);
    var editorBox = $('.a-editor', root);
    var ta = $('textarea', root);
    if (!ta || !editorBox) return;
    var original = ta.value;
    ta.setAttribute('spellcheck', 'false'); ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off');
    if (!ta.getAttribute('aria-label')) ta.setAttribute('aria-label', 'Python-Code, editierbar');
    ta.rows = Math.min(22, Math.max(5, original.split('\n').length + 1));
    var tests = readScript(root, 'tests');
    var solution = readScript(root, 'solution');
    var ui = buildCommon(root, { solution: solution });
    var inputsAttr = root.getAttribute('data-inputs');
    var running = false;
    /* Roboteraufgabe: Das Lager steht in der Aufgabe (labor.js kann es in die linke Spalte schieben, darum auch dort suchen) */
    var lagerEl = $('.k-roboter', root) || (root.closest('.l-task') && $('.k-roboter', root.closest('.l-task')));
    var lager = lagerEl && window.KursRoboter ? window.KursRoboter.ansicht(lagerEl, ta) : null;
    function welten() { return lager ? [lager.welten[lager.welt()]] : null; }

    // Eingaben für Ausführen: im Terminal (Dialog in der Ausgabe, Standard) oder vorab im Feld (data-inputs, Zeilen mit |)
    var KP = window.KursPy || null;
    var inputsTa = null, schalter = null;
    if (kind !== 'klausur') {
      var startInputs = inputsAttr !== null ? inputsAttr.replace(/\|/g, '\n') : '';
      inputsTa = el('textarea', { class: 'a-inputs', rows: String(Math.max(2, startInputs.split('\n').length)), 'aria-label': 'Eingaben für input(), eine Zeile pro Aufruf', spellcheck: 'false', placeholder: 'eine Eingabe pro Zeile' });
      inputsTa.value = startInputs;
      inputsTa.id = 'a-in-' + Math.random().toString(36).slice(2, 8);
      /* Feld „Eingaben“ (Modus vorab) steht über der Ausgabe; den Umschalter trägt die Knopfleiste */
      var ib = el('div', { class: 'k-runner__stdinbox a-inputbox', hidden: '' }, [
        el('label', { class: 'k-runner__stdinlabel', 'for': inputsTa.id, text: 'Eingaben für input(), eine pro Zeile' }), inputsTa
      ]);
      ui.inputBox = ib;
    }
    function hatInput() { return /\binput\s*\(/.test(ta.value); }
    function termMode() { return !!(KP && KP.terminal && KP.modus() === 'terminal' && hatInput()); }
    function syncInputs() {
      if (!ui.inputBox) return;
      var vorab = !KP || !KP.modus || KP.modus() === 'vorab';
      // vorab: Feld wie bisher (bei data-inputs immer, sonst sobald der Code input() enthält)
      ui.inputBox.hidden = !(vorab ? (inputsAttr !== null || hatInput()) : (!KP.terminal && inputsAttr !== null));
      /* Die Zeile steht von Anfang an da, wenn die Aufgabe input() braucht: kein Sprung beim Tippen */
      if (schalter) schalter.el.hidden = !(hatInput() || /\binput\s*\(/.test(original + '\n' + solution));
      if (ui.out && KP && KP.leerText) KP.leerText(ui.out, termMode());
    }

    var runBtn = null, checkBtn = null, resetBtn, submitBtn = null, abortBtn = null, ladeBtn = null;
    if (kind !== 'klausur') runBtn = el('button', { type: 'button', class: 'k-btn k-btn--small' + (kind === 'code' ? ' k-btn--ghost' : ''), text: 'Ausführen' });
    var stepBtn = null;
    if (kind !== 'klausur') {
      stepBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', text: 'Schritt für Schritt' });
      stepBtn.addEventListener('click', function () {
        if (!window.KursViz) return;
        /* Terminal-Modus: Eingaben des letzten vollständigen Laufs desselben Codes; sonst erst der Dialog, dann der Visualisierer */
        if (termMode()) {
          if (term && term.complete() && termCode === ta.value) { openViz({ inputs: term.inputs() }); return; }
          if (term && term.waiting() && termCode === ta.value) { vizNachLauf = true; ui.status.textContent = 'Tippe erst die Eingaben.'; return; }
          if (running) return;
          doRun({ viz: true });
          return;
        }
        openViz({ stdin: currentInputs().join(String.fromCharCode(10)) });
      });
    }
    if (kind !== 'klausur') {
      abortBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost k-term__abbruch', text: 'Abbrechen', hidden: '' });
      abortBtn.addEventListener('click', function () { if (term) term.abort('abgebrochen'); if (runBtn) runBtn.focus(); });
    }
    function openViz(o) {
      o.opener = stepBtn;
      o.files = dataFiles;
      o.upload = uploader ? uploader.get() : null;
      if (lager) o.welt = lager.welten[lager.welt()];   // das Lager, das gerade zu sehen ist
      window.KursViz.open(ta.value, o).catch(function () { /* Fehler zeigt der Visualisierer */ });
    }
    if (kind === 'code') checkBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Prüfen' });
    if (kind === 'klausur') submitBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Abgeben und prüfen' });
    resetBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: kind === 'klausur' ? 'Neu schreiben' : 'Zurücksetzen' });
    if (kind !== 'klausur') resetBtn.hidden = true;   // erscheint erst, wenn sich der Code vom Ausgangsstand unterscheidet
    var startSpec = kind !== 'klausur' ? Startcode.parse(root.getAttribute('data-start-aus'), lessonId()) : null;
    if (startSpec) ladeBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost', text: 'Meinen Code laden' });
    [runBtn, stepBtn, abortBtn, checkBtn, submitBtn, ladeBtn, resetBtn, ui.hintBtn, ui.solBtn].forEach(function (b) { if (b) ui.bar.appendChild(b); });
    ui.bar.appendChild(ui.sum);
    ui.bar.appendChild(ui.status);
    if (kind !== 'klausur' && KP && KP.modusSchalter) {
      schalter = KP.modusSchalter(function () { syncInputs(); });
      ui.bar.appendChild(schalter.el);   /* rechts in der Leiste, wie bei den Runnern der Lerneinheit */
    }
    ta.addEventListener('input', syncInputs);
    /* „Zurücksetzen“ nur zeigen, wenn es etwas zurückzusetzen gibt; „Prüfen“ ist der rote Hauptknopf, bis die Aufgabe gelöst ist */
    function syncReset() {
      if (kind === 'klausur') return;
      var geaendert = codeText() !== original || (inputsTa ? inputsTa.value !== startInputs : false);
      resetBtn.hidden = !geaendert;
    }
    function syncPruefen() { if (checkBtn) checkBtn.classList.toggle('k-btn--ghost', root.classList.contains('is-solved')); }
    ta.addEventListener('input', syncReset);
    if (inputsTa) inputsTa.addEventListener('input', syncReset);
    /* Code geändert: das Kurzergebnis gilt nicht mehr */
    function summeWeg() { if (ui.sum && ui.sum.firstChild) { ui.sum.textContent = ''; ui.sum.className = 'a-sum'; } }
    ta.addEventListener('input', summeWeg);
    if (inputsTa) inputsTa.addEventListener('input', summeWeg);
    document.addEventListener('kurs:progress', syncPruefen);
    syncPruefen();

    /* Knopfleiste über dem Editor; darunter Code und Ausgabe nebeneinander (schmal: untereinander), siehe KursPy.lauf.
       Die Klausuraufgabe hat keine Ausgabe: dort nur die Leiste über dem Editor. */
    var lauf = kind !== 'klausur' && KP && KP.lauf ? KP.lauf(editorBox) : null;
    var cursor = lauf ? lauf.el : editorBox;
    cursor.parentNode.insertBefore(ui.bar, cursor);
    var dataFiles = window.KursPy && window.KursPy.parseFiles ? window.KursPy.parseFiles(root.getAttribute('data-files')) : [];
    var uploader = root.hasAttribute('data-upload') && window.KursPy && window.KursPy.uploadUI ? window.KursPy.uploadUI('a-' + Math.random().toString(36).slice(2, 7)) : null;
    if (uploader) { cursor.insertAdjacentElement('afterend', uploader.el); cursor = uploader.el; }
    if (kind !== 'klausur') {
      ui.out = el('pre', { class: 'k-runner__out a-out', 'aria-live': 'polite', 'aria-label': 'Ausgabe' });
      if (lauf) { if (ui.inputBox) lauf.aus.appendChild(ui.inputBox); lauf.aus.appendChild(ui.out); }
      else {   /* ohne kurs.js (KursPy): Feld und Ausgabe unter der Leiste */
        if (ui.inputBox) { cursor.insertAdjacentElement('afterend', ui.inputBox); cursor = ui.inputBox; }
        cursor.insertAdjacentElement('afterend', ui.out); cursor = ui.out;
      }
    }
    syncInputs();
    cursor.insertAdjacentElement('afterend', ui.results); cursor = ui.results;
    var abhaken = kind === 'code' ? initAbhaken(root, cursor, function () { speichern(); }) : null;
    if (abhaken) cursor = abhaken.ende;
    if (ui.hintBox) { cursor.insertAdjacentElement('afterend', ui.hintBox); cursor = ui.hintBox; }
    if (ui.solBox) { cursor.insertAdjacentElement('afterend', ui.solBox); cursor = ui.solBox; }

    var hatteFokus = null;
    function busy(on, text) {
      if (on && !running) hatteFokus = [runBtn, checkBtn, submitBtn].indexOf(document.activeElement) >= 0 ? document.activeElement : null;
      running = on;
      /* Auch „Zurücksetzen“ und „Meinen Code laden“: sonst stünde das Ergebnis des alten Laufs unter dem neuen Code */
      [runBtn, checkBtn, submitBtn, resetBtn, ladeBtn].forEach(function (b) { if (b) b.disabled = on; });
      /* Ein gesperrter Knopf verliert den Tastaturfokus: nach dem Lauf zurückgeben, wenn er nirgends sonst steht */
      if (!on && hatteFokus) { if (document.activeElement === document.body) hatteFokus.focus({ preventScroll: true }); hatteFokus = null; }
      ui.status.innerHTML = '';
      if (on) { ui.status.appendChild(el('span', { class: 'k-spinner', 'aria-hidden': 'true' })); ui.status.appendChild(document.createTextNode(text)); }
    }
    function loadingText() { return window.KursPy && !window.KursPy.worker ? 'Python lädt (einmalig 10 MB) …' : 'läuft …'; }
    function currentInputs() { return inputsTa ? inputsTa.value.replace(/\r/g, '').split('\n').filter(function (l, i, a) { return !(i === a.length - 1 && l === ''); }) : []; }

    /* Reiche Ausgabe (3D, Bild, Tabelle): liegt in out selbst oder im Bereich k-rich, den KursPy.ui direkt hinter out anlegt */
    function reicheAusgabe(out) {
      if (!out) return false;
      var sel = 'canvas, img, svg, table, .k-rich__3d, .k-rich__fig';
      if (out.querySelector && out.querySelector(sel)) return true;
      var h = out._kRich;
      return !!(h && h.querySelector && h.querySelector(sel));
    }

    function app(t, cls) { var s = el('span', cls ? { class: cls } : null); s.textContent = t; ui.out.appendChild(s); if (KP && KP.ansEnde) KP.ansEnde(ui.out); else ui.out.scrollTop = ui.out.scrollHeight; }

    /* Terminal-Dialog (Wiederholungslauf über KursPy.terminal) */
    var term = null, termCode = '', vizNachLauf = false;
    function getTerm() {
      if (term) return term;
      term = KP.terminal(ui.out, {
        exec: function (inputs, seed, sink) {
          var rich = KP.ui ? KP.ui(ui.out, { files: dataFiles, upload: uploader ? uploader.get : null, scan: termCode, roboter: lager }) : null;
          var cap = KP.kappe ? KP.kappe(sink) : sink;
          return runPython('run', termCode, inputs, '', mode, timeout, { py: rich, files: dataFiles, welten: welten(), term: seed, onLine: function (t) { cap(t); }, onErr: function (t) { cap(t, 'err'); } });
        },
        veraltet: function () { return ta.value !== termCode ? 'Code geändert. Starte das Programm neu mit „Ausführen“.' : null; },
        onWait: function () {
          busy(false); abortBtn.hidden = false;
          ui.status.textContent = vizNachLauf ? 'Tippe erst die Eingaben.' : 'wartet auf deine Eingabe';
        },
        onResume: function () { abortBtn.hidden = true; busy(true, 'läuft …'); },
        onEnd: function (r) {
          abortBtn.hidden = true;
          if (r.fail) r = { loadError: r.fail.message || String(r.fail) };
          if (r.loadError) app('Python konnte nicht gestartet werden. Bist du online? (' + r.loadError + ')\n', 'err');
          else if (r.timedOut) app('\nAbgebrochen nach ' + (timeout / 1000) + ' s. Läuft da eine Endlosschleife?\n', 'err');
          else if (r.jsError) app(r.jsError + '\n', 'err');
          else if (!term.hasOutput() && !lager && !reicheAusgabe(ui.out)) app('(keine Ausgabe. Hast du print() benutzt?)', 'sys');
          busy(false);
          ui.status.textContent = r.timedOut ? 'abgebrochen' : (r.loadError ? 'Ladefehler, bitte erneut versuchen' : 'fertig');
          var viz = vizNachLauf; vizNachLauf = false;
          if (viz && !r.loadError && !r.timedOut && !r.jsError) openViz({ inputs: term.inputs() });
        },
        onAbort: function (text) {
          abortBtn.hidden = true; vizNachLauf = false;
          busy(false);
          if (text) { app('(' + text + ')\n', 'sys'); ui.status.textContent = text; }
        }
      });
      return term;
    }
    // Code geändert, während das Programm auf eine Eingabe wartet: Dialog sauber beenden
    ta.addEventListener('input', function () { if (term && term.waiting() && ta.value !== termCode) term.abort('Code geändert. Starte das Programm neu mit „Ausführen“.'); });

    function doRun(opt) {
      if (running) return;
      if (ui.results.firstChild && !ui.sum.firstChild) ui.results.innerHTML = '';   // Ergebnis gehört zu älterem Code
      if (term) term.stop();
      vizNachLauf = !!(opt && opt.viz);
      if (lager) lager.zurueck();   // bricht der Lauf ohne Fahrt ab, steht keine alte mehr da
      if (abortBtn) abortBtn.hidden = true;
      if (termMode()) {
        busy(true, loadingText());
        ui.out.textContent = '';
        termCode = ta.value;
        getTerm().start();
        return;
      }
      busy(true, loadingText());
      ui.out.textContent = '';
      var got = false;
      var cap = window.KursPy && window.KursPy.kappe ? window.KursPy.kappe(app) : app;
      var rich = window.KursPy && window.KursPy.ui ? window.KursPy.ui(ui.out, { files: dataFiles, upload: uploader ? uploader.get : null, scan: ta.value, roboter: lager }) : null;
      runPython('run', ta.value, currentInputs(), '', mode, timeout, { py: rich, files: dataFiles, welten: welten(), onLine: function (t) { got = true; cap(t); }, onErr: function (t) { got = true; cap(t, 'err'); } }).then(function (r) {
        if (r.loadError) app('Python konnte nicht gestartet werden. Bist du online? (' + r.loadError + ')\n', 'err');
        else if (r.timedOut) app('\nAbgebrochen nach ' + (timeout / 1000) + ' s. Läuft da eine Endlosschleife?\n', 'err');
        else if (r.jsError) app(r.jsError + '\n', 'err');
        else if (!got && !lager && !reicheAusgabe(ui.out)) app('(keine Ausgabe. Hast du print() benutzt?)', 'sys');
        busy(false);
        ui.status.textContent = r.timedOut ? 'abgebrochen' : (r.loadError ? 'Ladefehler, bitte erneut versuchen' : 'fertig');
      });
    }

    function doCheck(afterwards) {
      if (running) return;
      if (!tests) return;
      if (term && term.waiting()) term.abort(null);
      busy(true, loadingText());
      if (lager) lager.zurueck();
      var geprueft = codeText();
      runPython('test', ta.value, [], tests, mode, timeout, { files: dataFiles, welten: lager ? lager.welten : null }).then(function (r) {
        busy(false);
        var all = renderResults(ui, r, root, timeout);
        if (lager && r.roboter) lager.zeigeTest(r.roboter, all);
        protokollLauf(root, r, all, geprueft);
        ui.status.textContent = '';   // das Ergebnis steht im Kurzergebnis der Knopfleiste
        zeigeSumme(ui, r, all);
        if (all) { markSolved(root); addBadge(root); syncPruefen(); if (abhaken) { abhaken.zeigeSchema(); speichern(); } }
        if (afterwards) afterwards(all, r);
      });
    }

    if (runBtn) runBtn.addEventListener('click', function () { doRun(); });
    if (checkBtn) checkBtn.addEventListener('click', function () { doCheck(); });
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && kind !== 'klausur') { e.preventDefault(); doRun(); }
    });

    if (ladeBtn) {
      var ladeNachfrage = false;
      var ladeText = ladeBtn.textContent;
      var ladeZurueck = function () { ladeNachfrage = false; ladeBtn.textContent = ladeText; };
      ta.addEventListener('input', ladeZurueck);
      ladeBtn.addEventListener('click', function () {
        var stand = KS && KS.sofort ? KS.sofort.lesen(KS.pfad(startSpec.lektion, 'code:' + startSpec.id)) : undefined;
        var lsg = null;
        var vor = $$('[data-a][data-id]').filter(function (n) { return n.getAttribute('data-id') === startSpec.id; })[0];
        if (vor && startSpec.lektion === lessonId()) lsg = readScript(vor, 'solution');
        var w = Startcode.waehle(stand, lsg);
        if (!w) {
          ui.status.textContent = startSpec.lektion !== lessonId()
            ? 'In diesem Browser ist kein Code aus Termin ' + String(startSpec.lektion).replace(/^V0*/, '') + ' gespeichert. Die Vorlage im Editor ist das fertige Spiel. Mach damit weiter.'
            : 'Zu dieser Aufgabe gibt es noch keinen Code.';
          return;
        }
        if (!ladeNachfrage && codeText() !== original && codeText() !== w.code) {
          ladeNachfrage = true; ladeBtn.textContent = 'Wirklich ersetzen?';
          ui.status.textContent = 'Dein Code hier wird ersetzt.';
          return;
        }
        if (term) { term.abort(null); vizNachLauf = false; }
        setValue(ta, w.code);
        ladeZurueck();
        ui.results.textContent = ''; ui.sum.textContent = '';
        ui.status.textContent = w.quelle === 'eigen' ? 'Dein Code aus der letzten Aufgabe ist geladen.' : 'Du hast die letzte Aufgabe nicht bearbeitet. Geladen ist die Musterlösung.';
      });
    }

    resetBtn.addEventListener('click', function () {
      if (kind === 'klausur') return;
      if (term) { term.abort(null); vizNachLauf = false; }
      setValue(ta, original);
      if (abhaken) abhaken.leeren();
      if (inputsTa) inputsTa.value = startInputs;
      if (lager) lager.zurueck();
      if (ui.out) ui.out.textContent = '';
      ui.results.innerHTML = ''; ui.sum.textContent = '';
      ui.status.textContent = 'zurückgesetzt';
      syncReset();
      st.loeschen();
      if (runBtn) runBtn.focus();   // der Knopf selbst verschwindet gerade
    });

    /* Bearbeitungsstand: code:<kennung> = {v, code, eingaben?, ab?, haken?} (ab/haken nur bei der Klausuraufgabe) */
    var stId = root.getAttribute('data-id');
    var st = stId ? stand('code:' + stId) : KEIN_STAND, stelleWieder = false, kl = null;
    function codeText() { return window.KursEditor && window.KursEditor.getValue ? window.KursEditor.getValue(ta) : ta.value; }
    function codeStand() {
      var c = codeText(), o = { v: 1, code: c };
      if (inputsTa && inputsTa.value !== startInputs) o.eingaben = inputsTa.value;
      var h = kl ? kl.stand() : null;
      if (h) { o.ab = 1; o.haken = h; }
      var ah = abhaken ? abhaken.stand() : null;
      if (ah) { o.pf = ah.pf; o.sh = ah.sh; }
      return (c === original && o.eingaben === undefined && !o.ab && !ah) ? null : o;
    }
    function speichern() { if (!stelleWieder) st.aendern(codeStand); }
    ta.addEventListener('input', speichern);
    if (inputsTa) inputsTa.addEventListener('input', speichern);

    if (kind === 'klausur') kl = initKlausur(root, ta, ui, { submitBtn: submitBtn, resetBtn: resetBtn, doCheck: doCheck, original: original, solution: solution, cursor: cursor, speichern: speichern, loeschen: function () { st.loeschen(); } });
    st.wiederherstellen(function (w) {
      if (!w || typeof w.code !== 'string') return false;
      stelleWieder = true;
      try {
        ta.value = w.code;
        if (inputsTa && typeof w.eingaben === 'string') { inputsTa.value = w.eingaben; inputsTa.rows = Math.max(1, w.eingaben.split(String.fromCharCode(10)).length); }
        syncInputs();
        if (kl && w.ab) kl.stelle(w);
        if (abhaken) abhaken.stelle(w);
        syncReset();
      } finally { stelleWieder = false; }
    });
  }

  /* ── Klausur-Modus ───────────────────────────────────────── */
  function initKlausur(root, ta, ui, o) {
    var schemeEl = $('script[data-role="scheme"]', root);
    var scheme = [];
    try { scheme = schemeEl ? JSON.parse(schemeEl.textContent) : []; } catch (e) { scheme = []; }
    var maxPts = scheme.reduce(function (s, x) { return s + (x.p || 0); }, 0);
    var boxes = [];
    var submitted = false;   /* ohne Uhr: Studierende sehen keine Zeiten */

    var schemeBox = el('div', { class: 'a-scheme', hidden: '' });
    o.cursor.insertAdjacentElement('afterend', schemeBox);
    var scoreEl = el('p', { class: 'a-scheme__score', role: 'status', 'aria-live': 'polite' });
    var lesen = null;
    function hinweise() { if (lesen) lesen.textContent = schemaHinweis(root) + ' Als gelöst zählt die Aufgabe, wenn die Tests oben bestehen; in der Klausur zählt der Code auf Papier.'; }
    beiFreigabe(function () { hinweise(); if (buildScheme.zeige && boxes.some(function (b) { return b.cb.checked; })) buildScheme.zeige(); });
    function buildScheme(testsPassed) {
      schemeBox.innerHTML = '';
      var fs = el('fieldset', { class: 'a-scheme__fs' }, [el('legend', { text: 'Selbstbewertung nach Punkteschema (' + maxPts + ' Punkte)' })]);
      lesen = el('p', { class: 'k-small k-muted' });
      hinweise();
      fs.appendChild(lesen);
      boxes = [];
      scheme.forEach(function (it, i) {
        var id = (root.getAttribute('data-id') || 'k') + '-s' + i;
        var cb = el('input', { type: 'checkbox', id: id });
        var lab = el('label', { class: 'a-scheme__item', 'for': id }, [cb, el('span', { text: it.t }), el('span', { class: 'a-scheme__pts', text: it.p + (it.p === 1 ? ' Punkt' : ' Punkte') })]);
        cb.addEventListener('change', function () { update(); o.speichern(); });
        boxes.push({ cb: cb, p: it.p });
        fs.appendChild(lab);
      });
      function zeige() {
        var got = boxes.reduce(function (s, b) { return s + (b.cb.checked ? b.p : 0); }, 0);
        var pct = maxPts ? Math.round(100 * got / maxPts) : 0;
        scoreEl.textContent = 'Du gibst dir ' + got + ' von ' + maxPts + ' Punkten (' + pct + ' %). ' + (pct >= 50 ? 'Das wäre bestanden.' : loesungFrei(root) ? 'Unter 50 %: Schau dir die Musterlösung an und schreib den Code morgen nochmal.' : 'Unter 50 %: Schreib den Code morgen nochmal.');
        return got;
      }
      function update() { zeige(); }   /* nur eine Einschätzung: gelöst ist die Aufgabe erst, wenn die Tests bestehen */
      buildScheme.zeige = zeige;
      schemeBox.appendChild(fs); schemeBox.appendChild(scoreEl);
      scoreEl.textContent = 'Noch nichts angekreuzt.';
      schemeBox.hidden = false;
    }

    /* Nach dem Abgeben wird aus „Abgeben und prüfen“ „Verbessern“: Der Code bleibt stehen, „Neu schreiben“ leert */
    function gesperrt(an) {
      submitted = an; ta.readOnly = an;
      if (an) ta.setAttribute('aria-readonly', 'true'); else ta.removeAttribute('aria-readonly');
      root.classList.toggle('is-submitted', an);
      if (!o.submitBtn.style.minWidth && o.submitBtn.offsetWidth) o.submitBtn.style.minWidth = o.submitBtn.offsetWidth + 'px';
      o.submitBtn.textContent = an ? 'Verbessern' : 'Abgeben und prüfen';
      o.resetBtn.hidden = !an;
    }
    function verbessern() {
      gesperrt(false);
      ui.results.innerHTML = ''; ui.sum.textContent = ''; ui.sum.className = 'a-sum';
      schemeBox.hidden = true; schemeBox.innerHTML = '';
      ui.zeigeLoesung(false);
      ui.status.textContent = 'Verbessere deinen Code und gib noch einmal ab.';
      o.speichern(); ta.focus();
    }

    o.submitBtn.addEventListener('click', function () {
      if (submitted) { verbessern(); return; }
      if (!ta.value.trim()) { ui.status.textContent = 'Schreib erst etwas, dann abgeben.'; return; }
      gesperrt(true);
      o.speichern();
      o.doCheck(function (all) {
        if (ui.solBox) {
          if (loesungFrei(root)) { ui.zeigeLoesung(true); protokoll('loesungGesehen', root); }
          else ui.status.textContent = 'Musterlösung: ' + abText(root);
        }
        buildScheme(all);
        if (all) { markSolved(root); addBadge(root); }
      });
    });
    o.resetBtn.hidden = true;
    o.resetBtn.addEventListener('click', function () {
      gesperrt(false);
      setValue(ta, '');
      ui.results.innerHTML = ''; schemeBox.hidden = true; schemeBox.innerHTML = '';
      ui.zeigeLoesung(false);
      ui.status.textContent = 'Neu starten: schreibe deinen Code ohne Ausführen.';
      o.loeschen();
      ta.focus();
    });

    /* Gespeicherter Stand: Abgabe und Selbstbewertung (die Zeit wird nicht gespeichert, die Tests laufen nicht erneut) */
    return {
      stand: function () { return submitted ? boxes.map(function (b) { return b.cb.checked ? 1 : 0; }) : null; },
      stelle: function (w) {
        if (submitted || !ta.value.trim()) return;
        gesperrt(true);
        if (loesungFrei(root)) ui.zeigeLoesung(true);
        buildScheme(false);
        if (Array.isArray(w.haken) && w.haken.length === boxes.length) {
          boxes.forEach(function (b, i) { b.cb.checked = !!w.haken[i]; });
          if (boxes.some(function (b) { return b.cb.checked; })) buildScheme.zeige();
        }
        ui.status.textContent = 'Abgegeben. Dein Stand wurde wiederhergestellt; die Tests laufen erst bei einer neuen Abgabe.';
      }
    };
  }

  /* ── Typ: gap (Lückencode) ───────────────────────────────── */
  function initGap(root) {
    var src = $('.a-gap__src', root);
    if (!src) return;
    var mode = root.getAttribute('data-mode') || 'programm';
    var timeout = parseInt(root.getAttribute('data-timeout') || '8000', 10);
    var tests = readScript(root, 'tests');
    var raw = src.textContent.replace(/^\n/, '').replace(/\s+$/, '');
    var parts = raw.split('@@');   // gerade Indizes: Text, ungerade: Lücke
    var pre = el('pre', { class: 'a-gap__code' });
    var gaps = [], filled = '';
    parts.forEach(function (p, i) {
      if (i % 2 === 0) { pre.appendChild(document.createTextNode(p)); filled += p; return; }
      var answers = p.split('|');
      var inp = el('input', { type: 'text', class: 'a-gap__in', size: String(Math.max(3, answers[0].length + 1)), 'aria-label': 'Lücke ' + ((i + 1) / 2), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      inp.style.width = Math.max(3.2, answers[0].length * 0.62 + 1.6) + 'em';
      gaps.push({ inp: inp, answers: answers });
      pre.appendChild(inp);
      filled += answers[0];
    });
    var solution = filled;
    src.replaceWith(pre);
    var ui = buildCommon(root, { solution: solution });
    var checkBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Prüfen' });
    var resetBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Zurücksetzen' });
    [checkBtn, resetBtn, ui.hintBtn, ui.solBtn].forEach(function (b) { if (b) ui.bar.appendChild(b); });
    ui.bar.appendChild(ui.status);
    pre.insertAdjacentElement('afterend', ui.bar);
    var cursor = ui.bar;
    cursor.insertAdjacentElement('afterend', ui.results); cursor = ui.results;
    if (ui.hintBox) { cursor.insertAdjacentElement('afterend', ui.hintBox); cursor = ui.hintBox; }
    if (ui.solBox) { cursor.insertAdjacentElement('afterend', ui.solBox); }
    var karte = root.closest('.k-karte');
    if (karte) karte.appendChild(el('footer', { class: 'k-karte__fuss' }, [ui.bar]));   // Knöpfe und Kurzergebnis im Fuß der Karte

    function assemble() {
      var k = 0, out = '';
      parts.forEach(function (p, i) { if (i % 2 === 0) out += p; else out += gaps[k++].inp.value.trim(); });
      return out;
    }
    gaps.forEach(function (g) { g.inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkBtn.click(); } }); });
    var running = false;
    checkBtn.addEventListener('click', function () {
      if (running) return;
      if (gaps.some(function (g) { return !g.inp.value.trim(); })) { ui.status.textContent = 'Fülle erst alle Lücken.'; return; }
      var hatteFokus = document.activeElement === checkBtn;
      running = true; checkBtn.disabled = resetBtn.disabled = true; ui.status.innerHTML = '';
      ui.status.appendChild(el('span', { class: 'k-spinner', 'aria-hidden': 'true' }));
      ui.status.appendChild(document.createTextNode(window.KursPy && !window.KursPy.worker ? 'Python lädt (einmalig 10 MB) …' : 'läuft …'));
      gaps.forEach(function (g) { g.inp.classList.remove('is-ok', 'is-bad'); });
      var geprueft = assemble();
      runPython('test', geprueft, [], tests, mode, timeout, { files: window.KursPy && window.KursPy.parseFiles ? window.KursPy.parseFiles(root.getAttribute('data-files')) : [] }).then(function (r) {
        running = false; checkBtn.disabled = resetBtn.disabled = false; ui.status.textContent = '';
        if (hatteFokus && document.activeElement === document.body) checkBtn.focus({ preventScroll: true });   // gesperrte Knöpfe verlieren den Fokus
        var all = renderResults(ui, r, root, timeout);
        protokollLauf(root, r, all, geprueft);
        gaps.forEach(function (g) {
          var match = g.answers.indexOf(g.inp.value.trim()) >= 0;
          if (all) g.inp.classList.add('is-ok'); else if (!match) g.inp.classList.add('is-bad');
        });
        if (!all && !r.loadError && !r.timedOut && !r.fatal) ui.results.appendChild(el('p', { class: 'k-small k-muted', text: 'Rot umrandete Lücken weichen von der erwarteten Lösung ab. Fang dort an.' }));
        if (all) { markSolved(root); addBadge(root); }
      });
    });
    resetBtn.addEventListener('click', function () {
      gaps.forEach(function (g) { g.inp.value = ''; g.inp.classList.remove('is-ok', 'is-bad'); });
      ui.results.innerHTML = ''; ui.status.textContent = 'zurückgesetzt';
      st.loeschen();
      if (gaps[0]) gaps[0].inp.focus();
    });

    /* Bearbeitungsstand: luecken:<kennung> = {v, f (Kennung der Vorlage), w (Inhalt je Lücke)} */
    var gapId = root.getAttribute('data-id');
    var st = gapId ? stand('luecken:' + gapId) : KEIN_STAND, gapF = kurzHash(raw);
    gaps.forEach(function (g) {
      g.inp.addEventListener('input', function () {
        st.aendern(function () { var w = gaps.map(function (x) { return x.inp.value; }); return w.some(function (v) { return v !== ''; }) ? { v: 1, f: gapF, w: w } : null; });
      });
    });
    st.wiederherstellen(function (w) {
      if (!w || w.f !== gapF || !Array.isArray(w.w) || w.w.length !== gaps.length || !w.w.every(function (v) { return typeof v === 'string'; })) return false;
      gaps.forEach(function (g, i) { g.inp.value = w.w[i]; g.inp.classList.remove('is-ok', 'is-bad'); });
      ui.results.innerHTML = '';
    });
  }

  /* ── Typ: trace (Ablaufverfolgung) ───────────────────────── */
  function normVal(s) { return String(s).trim().replace(/"/g, "'").replace(/\s+/g, ' '); }
  function normOut(s) { return String(s).replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n'); }

  function initTrace(root) {
    var cfgEl = $('script[type="application/json"]', root);
    if (!cfgEl) return;
    var cfg = JSON.parse(cfgEl.textContent);
    var code = cfg.code, vars = cfg.vars, steps = cfg.steps;
    /* Schalter der Aufgabe: ausgabe: false blendet die Ausgabe-Spalte aus; frage an einem Schritt ersetzt dessen Fragetext. */
    var mitAusgabe = cfg.ausgabe !== false;
    /* leerzeichen: false entfernt vor dem Vergleich allen Leerraum (0010 1101 und 00101101 sind gleich).
       Der Schalter gilt für die ganze Aufgabe. Anführungszeichen und Zeilenenden werden weiter normalisiert (normVal, normOut). */
    var ohneLeer = cfg.leerzeichen === false;
    function gleichOhneLeer(a, b) { return String(a).replace(/\s+/g, '') === String(b).replace(/\s+/g, ''); }
    /* gross: false: Groß- und Kleinschreibung zählt beim Vergleich nicht (E2 und e2 sind gleich, z. B. bei Hexzahlen). Gilt für Werte und Ausgabe. */
    var ohneGross = cfg.gross === false;
    function fall(s) { return ohneGross ? String(s).toUpperCase() : String(s); }
    function gleichWert(a, b) { a = fall(normVal(a)); b = fall(normVal(b)); return ohneLeer ? gleichOhneLeer(a, b) : a === b; }
    function gleichAus(a, b) { a = fall(normOut(a)); b = fall(normOut(b)); return ohneLeer ? gleichOhneLeer(a, b) : a === b; }
    /* sprache: "tabelle": Die Zeilen sind voneinander unabhängig und stehen links in der Tabelle selbst. "plan" und "befehle": ein Plan oder ein
       Programm des Spielzeug-Rechners, kein Python; der Block heißt dann „Plan“ bzw. „Programm“ und hat keinen Kopieren-Knopf.
       typhinweis: false lässt den Satz „Typen beachten: …“ weg (nur bei Python überhaupt da). */
    var istTabelle = cfg.sprache === 'tabelle', istPlan = istTabelle || cfg.sprache === 'plan' || cfg.sprache === 'befehle';
    var mitTyphinweis = cfg.typhinweis !== false && !istPlan;
    /* Zeilen, nach denen es an verschiedenen Stellen weitergehen kann. Wohin, ist selbst eine der Fragen:
       Die Zeilennummern danach stehen erst da, wenn der Schritt richtig ist. */
    var STEUERT = /^\s*(if|elif|while|for)\b|^\s*Raute\b|^\s*SPRING/;

    var wrap = el('div', { class: 'a-trace' + (istTabelle ? ' a-trace--tabelle' : '') });
    var codeOl = null;
    if (!istTabelle) {
      codeOl = el('ol', { class: 'a-trace__code', 'aria-label': cfg.sprache === 'befehle' ? 'Zeilen des Programms' : istPlan ? 'Zeilen des Plans' : 'Programmzeilen' });
      if (istPlan) codeOl.setAttribute('data-sprache', cfg.sprache);
      code.forEach(function (l, i) {
        var li = el('li', { 'data-line': String(i + 1) }); li.appendChild(el('code', { text: l.length ? l : ' ' }));
        codeOl.appendChild(li);
      });
    }

    /* Tabelle: „A = 0, B = 1“ wird zu den Spalten A und B. Haben die Zeilen keine gemeinsamen Angaben, steht die Zeile ganz unter „Gegeben“. */
    var gegeben = null;
    if (istTabelle) {
      var gelesen = code.map(function (l) {
        return l.split(/,\s*(?=[^\s=,]+\s*=\s)/).map(function (t) { var m = /^([^\s=,]+)\s*=\s*(.+)$/.exec(t); return m ? [m[1], m[2].trim()] : null; });
      });
      var gleichartig = gelesen.every(function (g) { return g.length === gelesen[0].length && g.every(function (c, i) { return c && gelesen[0][i] && c[0] === gelesen[0][i][0]; }); });
      gegeben = gleichartig
        ? { namen: gelesen[0].map(function (c) { return c[0]; }), werte: gelesen.map(function (g) { return g.map(function (c) { return c[1]; }); }) }
        : { namen: ['Gegeben'], werte: code.map(function (l) { return [l]; }) };
    }

    var table = el('table', { class: 'a-trace__table' }), htr = el('tr');
    (gegeben ? gegeben.namen : ['Schritt', 'Zeile']).forEach(function (n) { htr.appendChild(el('th', { scope: 'col', text: n })); });
    vars.forEach(function (v) { htr.appendChild(el('th', { scope: 'col', text: v })); });
    if (mitAusgabe) htr.appendChild(el('th', { scope: 'col', text: 'Ausgabe' }));
    table.appendChild(el('thead', null, [htr]));
    var tbody = el('tbody'); table.appendChild(tbody);
    if (htr.childNodes.length > 7) wrap.classList.add('a-trace--breit');   // viele Spalten: schmale Felder, sonst seitliches Scrollen

    var msg = el('div', { class: 'a-trace__msg', role: 'status', 'aria-live': 'polite' });
    var ctrl = el('div', { class: 'a-bar' });
    var tippBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--ghost a-trace__tipp', text: 'Tipp' });   // wird nach zwei Fehlversuchen zu „Lösung“, sobald die Lösungen freigegeben sind
    var checkBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Prüfen' });
    var resetBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link a-trace__vorn', text: 'Von vorn' });
    [resetBtn, tippBtn, checkBtn].forEach(function (b) { ctrl.appendChild(b); });
    if (codeOl) wrap.appendChild(el('div', { class: 'a-trace__left' }, [codeOl]));
    var rechts = el('div', { class: 'a-trace__right' }, [el('div', { class: 'k-tablewrap a-trace__tw' }, [table])]);
    wrap.appendChild(rechts);
    root.appendChild(wrap);
    /* In einer Karte ist der Fuß der Platz für Rückmeldung und Knöpfe. Auf der Arbeitsfläche ordnet labor.js beides ein. */
    var karte = root.closest('.k-karte');
    if (karte) karte.appendChild(el('footer', { class: 'k-karte__fuss a-trace__fuss' }, [msg, ctrl]));
    else { rechts.appendChild(ctrl); rechts.appendChild(msg); }

    /* ── Felder: alle sofort da, in beliebiger Reihenfolge ──
       f = {i (Schritt), v (Größe oder '#out'), soll, inp, ok (richtig oder gezeigt), gezeigt, verdeckt (gezeigt, zurzeit wieder gesperrt), fehl, zuletzt} */
    var felder = [], reihen = [], akt = null;
    var hat = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };
    var breite = {};
    steps.forEach(function (s) { vars.forEach(function (v) { if (hat(s.set, v)) breite[v] = Math.max(breite[v] || 0, String(s.set[v]).length); }); });
    function neuesFeld(i, v, soll) {
      var aus = v === '#out';
      var inp = el('input', { type: 'text', class: 'a-trace__in' + (aus ? ' a-trace__in--out' : ''), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      inp.setAttribute('data-schritt', String(i));
      inp.setAttribute('data-var', v);
      if (!aus) inp.style.setProperty('--a-zeichen', String(Math.max(3, breite[v])));
      var f = { i: i, v: v, soll: String(soll), inp: inp, ok: false, gezeigt: false, verdeckt: false, fehl: 0, zuletzt: null };
      inp.addEventListener('focus', function () { akt = f; zeigeZeile(f); if (!fertig()) frage(f); hilfe(); });
      inp.addEventListener('input', function () { f.verdeckt = false; inp.classList.remove('is-bad'); inp.removeAttribute('aria-invalid'); hilfe(); speichern(); });
      inp.addEventListener('blur', function () { setTimeout(hilfe, 0); });   // die Marke zieht weiter
      inp.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (!pruefen() && !f.ok) return;   // stimmt dieses Feld, geht es weiter, auch wenn anderswo noch etwas rot ist
        var n = naechstes(f, true);
        if (n) { n.inp.focus(); sag('', standText(), frageText(n)); }   // der Fokus zeigt die nächste Frage, das Ergebnis bleibt davor stehen
      });
      felder.push(f);
      return f;
    }
    steps.forEach(function (s, i) {
      var tr = el('tr'), r = { tr: tr, zeile: null, felder: [], laufend: [] };
      if (gegeben) gegeben.werte[s.line - 1].forEach(function (w, k) {
        var z = tr.appendChild(el(k ? 'td' : 'th', { class: 'a-trace__line' + (w.length > 24 ? ' a-trace__line--text' : ''), text: w }));
        if (!k) z.setAttribute('scope', 'row');
      });
      else {
        tr.appendChild(el('th', { scope: 'row', text: String(i + 1) }));
        r.zeile = tr.appendChild(el('td', { class: 'a-trace__line' }));
      }
      vars.forEach(function (v) {
        var td = tr.appendChild(el('td'));
        if (hat(s.set, v)) { var f = neuesFeld(i, v, s.set[v]); r.felder.push(f); td.appendChild(f.inp); return; }
        if (istTabelle) { td.appendChild(el('span', { class: 'a-trace__undef', text: '–' })); return; }
        r.laufend.push({ v: v, span: td.appendChild(el('span')) });
      });
      if (mitAusgabe) {
        var tdo = tr.appendChild(el('td'));
        if (s.out !== undefined) { var fo = neuesFeld(i, '#out', s.out); r.felder.push(fo); tdo.appendChild(fo.inp); }
      }
      reihen.push(r); tbody.appendChild(tr);
    });

    function schrittFertig(i) { return reihen[i].felder.every(function (f) { return f.ok; }); }
    function schritteFertig() { return steps.filter(function (s, i) { return schrittFertig(i); }).length; }
    function richtige() { return felder.filter(function (f) { return f.ok; }).length; }
    function fertig() { return felder.every(function (f) { return f.ok; }); }
    /* Der frühere Schritt, der erst entscheidet, welche Zeile in Schritt i läuft; -1: steht fest */
    function wartetAuf(i) {
      if (istTabelle || (reihen[i].felder.length && schrittFertig(i))) return -1;
      for (var k = 0; k < i; k++) if (STEUERT.test(code[steps[k].line - 1]) && !schrittFertig(k)) return k;
      return -1;
    }
    function standText() { return richtige() + ' von ' + felder.length + ' richtig.'; }
    /* Namen der Felder für Vorleseprogramme: Sie nennen die Zeile erst, wenn sie auch zu sehen ist, und ob das Feld gelöst ist */
    function beschrifte(f) {
      var s = steps[f.i], aus = f.v === '#out', nr = 'Schritt ' + (f.i + 1), t;
      if (istTabelle) t = (aus ? 'Ausgabe' : 'Wert von ' + f.v) + ' in Zeile ' + s.line;
      else if (wartetAuf(f.i) >= 0) t = (aus ? 'Ausgabe' : 'Wert von ' + f.v) + ' in ' + nr + ', Zeile noch offen';
      else t = aus ? 'Ausgabe von print() in Zeile ' + s.line + ' (' + nr + ')' : 'Wert von ' + f.v + ' nach Zeile ' + s.line + ' (' + nr + ')';
      f.inp.setAttribute('aria-label', t + (f.gezeigt ? ', Lösung gezeigt' : f.ok ? ', richtig' : ''));
    }
    /* Zeilennummern und mitlaufende Werte zeigen nur, was schon feststeht */
    function zeigeStand() {
      felder.forEach(beschrifte);
      if (istTabelle) return;
      steps.forEach(function (s, i) {
        var offen = wartetAuf(i) >= 0, z = reihen[i].zeile;
        z.textContent = offen ? '?' : String(s.line);
        z.classList.toggle('is-offen', offen);
        reihen[i].laufend.forEach(function (l) {
          var q = null;
          for (var k = i - 1; k >= 0 && !q; k--) q = reihen[k].felder.filter(function (f) { return f.v === l.v; })[0] || null;
          l.span.className = q ? 'a-trace__val' : 'a-trace__undef';
          l.span.textContent = !q ? '–' : q.ok ? q.soll : '';
        });
      });
    }
    function zeigeZeile(f) {
      reihen.forEach(function (r, i) { r.tr.classList.toggle('is-active', !!f && i === f.i); });
      if (!codeOl) return;
      var n = f && wartetAuf(f.i) < 0 ? steps[f.i].line : 0;
      $$('li', codeOl).forEach(function (li, i) {
        li.classList.toggle('is-cur', i + 1 === n);
        if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    }

    /* ── Rückmeldung ── */
    function sag(art, fett, text) {
      msg.className = 'a-trace__msg' + (art ? ' is-' + art : '');
      msg.textContent = '';
      var p = el('span', { class: 'a-trace__sag' });
      if (fett) { p.appendChild(el('strong', { text: fett })); if (text) p.appendChild(document.createTextNode(' ')); }
      if (text) p.appendChild(document.createTextNode(text));
      msg.appendChild(p);
    }
    function frageText(f) {
      var s = steps[f.i], w = wartetAuf(f.i);
      if (w >= 0) return 'Welche Zeile in Schritt ' + (f.i + 1) + ' läuft, entscheidet Schritt ' + (w + 1) + '.';
      if (typeof s.frage === 'string' && s.frage) return s.frage;
      return (f.v === '#out' ? 'Was gibt Zeile ' + s.line + ' aus?' : 'Zeile ' + s.line + ' wird ausgeführt. Was steht danach in ' + f.v + '?') + (mitTyphinweis ? ' Typen beachten: Text steht in Anführungszeichen.' : '');
    }
    function tippText(f) {
      var s = steps[f.i], w = wartetAuf(f.i);
      if (w >= 0) return 'Löse zuerst Schritt ' + (w + 1) + '. Dann steht hier die Zeile.';
      return s.hint || (s.frage || !mitTyphinweis ? 'Geh die Zeile nochmal durch.' : 'Geh die Zeile nochmal durch: Welcher Typ kommt heraus (Text mit Anführungszeichen, int ohne Punkt, float mit Punkt)?');
    }
    function frage(f) {
      if (f.inp.classList.contains('is-bad')) sag('bad', 'Noch nicht richtig.', frageText(f));
      else sag('', '', frageText(f));
    }
    function start() {
      var begonnen = felder.some(function (f) { return f.ok || f.inp.value.trim(); });
      sag('', '', begonnen ? 'Mach beim markierten Feld weiter.' : 'Fang oben an, Zeile für Zeile.');
    }
    function zeigeFertig() {
      var g = felder.filter(function (f) { return f.gezeigt; }).length;
      zeigeZeile(null);
      sag('ok', g ? 'Fertig.' : 'Alle ' + felder.length + ' richtig.', g ? g + ' von ' + felder.length + ' Feldern hast du dir zeigen lassen. Versuch es von vorn ohne Hilfe.' : 'Die Übung ist gelöst.');
    }
    /* Die längste mögliche Meldung hält unsichtbar den Platz frei (aufgaben.css): Der Fuß ändert seine Höhe nie */
    var laengste = '';
    felder.forEach(function (f) {
      ['99 von 99 richtig. ' + (steps[f.i].frage || 'Zeile 99 wird ausgeführt. Was steht danach in ' + f.v + '?' + (mitTyphinweis ? ' Typen beachten: Text steht in Anführungszeichen.' : '')) + ' Noch nicht richtig.', 'Lösung: ' + f.soll + '. ' + (steps[f.i].hint || '')].forEach(function (t) { if (t.length > laengste.length) laengste = t; });
    });
    msg.setAttribute('data-platz', laengste + ' mmmmmm');   // etwas mehr: der Umbruch hängt nicht nur an der Zeichenzahl

    function naechstes(nach, leer) {
      var offen = felder.filter(function (f) { return !f.ok && (!leer || !f.inp.value.trim()); });
      return offen.filter(function (f) { return nach && felder.indexOf(f) > felder.indexOf(nach); })[0] || offen[0] || null;
    }
    function gefragt() { return akt && !akt.ok ? akt : naechstes(akt); }
    /* „Tipp“ wird nach zwei Fehlversuchen im selben Feld zu „Lösung“. Sind die Lösungen gesperrt, bleibt es beim Tipp. */
    function zeigeKnopf(b, an) { b.style.visibility = an ? '' : 'hidden'; }
    function loesungDran(f) { return f.fehl >= 2 && loesungFrei(root); }
    function hilfe() {
      var f = gefragt(), alle = fertig();
      /* Unsichtbare Knöpfe behalten ihren Platz: Der Text daneben bricht immer gleich um */
      zeigeKnopf(tippBtn, !alle); zeigeKnopf(checkBtn, !alle);
      zeigeKnopf(resetBtn, felder.some(function (x) { return x.ok || x.fehl || x.inp.value.trim(); }));
      checkBtn.setAttribute('aria-disabled', felder.some(function (x) { return !x.ok && x.inp.value.trim(); }) ? 'false' : 'true');
      tippBtn.textContent = f && loesungDran(f) ? 'Lösung' : 'Tipp';
      markiereWeiter();
    }
    /* „Weiter hier“: das erste offene Feld in Lesereihenfolge (leer, falsch oder gerade in Arbeit). Springen darf man trotzdem. */
    function markiereWeiter() {
      var n = felder.filter(function (f) { return !f.ok && (!f.inp.value.trim() || f.inp.classList.contains('is-bad') || f.inp === document.activeElement); })[0] || null;
      felder.forEach(function (f) {
        var an = f === n;
        f.inp.classList.toggle('is-weiter', an);
        if (an) f.inp.setAttribute('aria-description', 'Weiter hier'); else f.inp.removeAttribute('aria-description');
      });
    }
    function setze(f, gezeigt) {
      f.ok = true; f.gezeigt = !!gezeigt; f.verdeckt = false;
      if (gezeigt || !f.inp.value.trim()) f.inp.value = f.soll;
      f.inp.readOnly = true;
      f.inp.classList.remove('is-bad'); f.inp.classList.add(gezeigt ? 'is-revealed' : 'is-good');
      f.inp.removeAttribute('aria-invalid');
    }
    function leere(f) {
      f.ok = f.gezeigt = f.verdeckt = false; f.fehl = 0; f.zuletzt = null;
      f.inp.value = ''; f.inp.readOnly = false;
      f.inp.classList.remove('is-bad', 'is-good', 'is-revealed'); f.inp.removeAttribute('aria-invalid');
    }
    function nachher() {
      zeigeStand(); hilfe(); speichern();
      if (!fertig()) return;
      zeigeFertig();
      if (felder.some(function (f) { return f.gezeigt; })) return;
      protokoll('versuch', root, { ok: true, bestanden: steps.length, gesamt: steps.length }); markSolved(root); addBadge(root);
    }
    /* true: alles, was eingetragen ist, stimmt */
    function pruefen() {
      if (fertig()) return true;
      var dran = felder.filter(function (f) { return !f.ok && f.inp.value.trim(); }), falsch = null, neu = false;
      if (!dran.length) {
        var g = gefragt();
        sag('', richtige() ? 'Trag erst etwas ein.' : 'Noch ist kein Feld ausgefüllt.', g ? frageText(g) : '');
        return false;
      }
      dran.forEach(function (f) {
        if (f.v === '#out' ? gleichAus(f.inp.value, f.soll) : gleichWert(f.inp.value, f.soll)) { setze(f, false); return; }
        f.inp.classList.add('is-bad'); f.inp.setAttribute('aria-invalid', 'true');
        if (f.zuletzt !== f.inp.value) { f.fehl++; neu = true; }
        f.zuletzt = f.inp.value;
        if (!falsch || f === akt) falsch = f;
      });
      if (falsch) {
        akt = falsch;
        if (neu) protokoll('versuch', root, { ok: false, bestanden: schritteFertig(), gesamt: steps.length, fehler: 'Ergebnis' });
      }
      nachher();
      if (fertig()) return true;
      zeigeZeile(falsch || akt);
      if (falsch) sag('bad', standText(), frageText(falsch) + ' Noch nicht richtig.');
      else sag('', standText(), 'Weiter mit dem nächsten Feld.');
      return !falsch;
    }
    function fokusAmEnde() { if (fertig()) resetBtn.focus({ preventScroll: true }); }   // „Prüfen“ und „Lösung“ sind dann weg
    checkBtn.addEventListener('click', function () { pruefen(); fokusAmEnde(); });
    tippBtn.addEventListener('click', function () {
      var f = gefragt();
      if (!f) return;
      if (!loesungDran(f)) { akt = f; zeigeZeile(f); sag('', 'Tipp:', tippText(f)); return; }
      protokoll('loesungGesehen', root);
      setze(f, true); nachher(); fokusAmEnde();
      if (!fertig()) sag('', 'Lösung: ' + f.soll + '.', steps[f.i].hint || '');
    });
    resetBtn.addEventListener('click', function () {
      felder.forEach(leere); akt = null;
      zeigeStand(); st.loeschen(); hilfe(); start();
      if (felder[0]) felder[0].inp.focus();
    });

    /* Bearbeitungsstand: ablauf:<kennung> = {v: 2, f, w (Eintrag je Feld „Schritt/Größe“), g (richtige Felder), z (gezeigte Felder)}.
       n und r beschreiben denselben Stand in der alten, zeilenweisen Form {v: 1, f, n, r, e}: Ein Gerät, das noch die alte Seite
       im Speicher hat, liest damit weiter. */
    var traceId = root.getAttribute('data-id');
    var st = traceId ? stand('ablauf:' + traceId) : KEIN_STAND, stelleWieder = false;
    var traceF = kurzHash(JSON.stringify((mitAusgabe ? [code, vars, steps] : [code, vars, steps, 'ohne-ausgabe']).concat(ohneLeer ? ['ohne-leerzeichen'] : [], ohneGross ? ['ohne-gross'] : [])));
    function schluessel(f) { return f.i + '/' + f.v; }
    function traceStand() {
      var o = { v: 2, f: traceF, n: 0, r: [], w: {}, g: [], z: [] }, etwas = false;
      felder.forEach(function (f) {
        var k = schluessel(f);
        if (f.gezeigt || f.verdeckt) { o.z.push(k); etwas = true; return; }
        if (f.ok) o.g.push(k);
        if (f.inp.value) { o.w[k] = f.inp.value; etwas = true; }
      });
      if (!etwas) return null;
      while (o.n < steps.length && reihen[o.n].felder.every(function (f) { return f.ok || f.verdeckt; })) {
        if (reihen[o.n].felder.some(function (f) { return f.gezeigt || f.verdeckt; })) o.r.push(o.n);
        o.n++;
      }
      return o;
    }
    function speichern() { if (!stelleWieder) st.aendern(traceStand); }
    /* Gezeigte Lösungen stehen nur da, solange sie freigegeben sind; der Eintrag bleibt liegen und erscheint wieder */
    function zeigeGezeigtes() {
      var frei = loesungFrei(root);
      felder.forEach(function (f) {
        if (frei && f.verdeckt && !f.inp.value.trim()) setze(f, true);
        else if (!frei && f.gezeigt) { leere(f); f.verdeckt = true; }
      });
    }
    zeigeStand(); hilfe(); start();
    st.wiederherstellen(function (w) {
      if (!w || w.f !== traceF) return false;
      var neu = w.v === 2, ganz = function (n) { return typeof n === 'number' && n >= 0 && n <= steps.length && n === Math.floor(n); };
      if (neu ? !(w.w && typeof w.w === 'object' && Array.isArray(w.g) && Array.isArray(w.z)) : !(ganz(w.n) && Array.isArray(w.r) && w.r.every(function (i) { return ganz(i) && i < w.n; }))) return false;
      stelleWieder = true;
      try {
        felder.forEach(function (f) {
          var k = schluessel(f), e;
          leere(f);
          if (neu ? w.z.indexOf(k) >= 0 : w.r.indexOf(f.i) >= 0) { f.verdeckt = true; return; }
          if (!neu && f.i < w.n) { setze(f, false); return; }
          e = neu ? w.w[k] : f.i === w.n && w.e ? w.e[f.v] : '';
          if (typeof e !== 'string' || !e) return;
          f.inp.value = e;
          if (neu && w.g.indexOf(k) >= 0 && (f.v === '#out' ? gleichAus(e, f.soll) : gleichWert(e, f.soll))) setze(f, false);
        });
        zeigeGezeigtes(); zeigeStand(); hilfe();
        if (fertig()) zeigeFertig(); else start();
      } finally { stelleWieder = false; }
    });
    beiFreigabe(function () {
      zeigeGezeigtes(); zeigeStand(); hilfe();
      if (fertig()) zeigeFertig(); else if (msg.classList.contains('is-ok')) start();
    });
  }

  /* ── Typ: parsons ────────────────────────────────────────── */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function initParsons(root) {
    var cfgEl = $('script[type="application/json"]', root);
    if (!cfgEl) return;
    var cfg = JSON.parse(cfgEl.textContent);
    var INDENT = 4, MAXLVL = 4;
    var sol = cfg.solution, alts = [sol].concat(cfg.alts || []);
    var items = [];
    sol.forEach(function (l, i) { items.push({ id: 'z' + i, text: l.trim(), level: 0, bad: false, inAns: false }); });
    (cfg.distractors || []).forEach(function (l, i) { items.push({ id: 'd' + i, text: l.trim(), level: 0, bad: true, inAns: false }); });
    var poolArr, ansArr;
    (function init() {
      var tries = 0, order;
      do { order = shuffle(items.slice()); tries++; }
      while (tries < 20 && order.filter(function (x) { return !x.bad; }).every(function (x, i) { return x.id === 'z' + i; }) && sol.length > 1);
      poolArr = order; ansArr = [];
    })();

    var help = el('p', { class: 'a-help k-small k-muted' });
    help.innerHTML = '<strong>So geht\'s:</strong> Klick oder Enter auf eine Zeile im Vorrat legt sie in dein Programm. Dort ziehst du Zeilen mit der Maus. Mit der Tastatur: Enter greift eine Zeile, dann ↑ ↓ verschieben, → ← einrücken, Entf zurück in den Vorrat, Enter lässt los.';
    var poolUl = el('ul', { class: 'a-p-list a-p-pool', 'aria-label': 'Vorrat an Codezeilen' });
    var ansUl = el('ul', { class: 'a-p-list a-p-ans', 'aria-label': 'Dein Programm' });
    var poolBox = el('div', { class: 'a-p-col' }, [el('div', { class: 'a-p-title', text: 'Vorrat (gemischt)' }), poolUl]);
    var ansBox = el('div', { class: 'a-p-col' }, [el('div', { class: 'a-p-title', text: 'Dein Programm' }), ansUl]);
    var cols = el('div', { class: 'a-p-cols' }, [poolBox, ansBox]);
    var live = el('div', { class: 'k-sr', role: 'status', 'aria-live': 'polite' });
    var bar = el('div', { class: 'a-bar' });
    var checkBtn = el('button', { type: 'button', class: 'k-btn k-btn--small', text: 'Prüfen' });
    var resetBtn = el('button', { type: 'button', class: 'k-btn k-btn--small k-btn--link', text: 'Neu mischen' });
    var fb = el('div', { class: 'a-p-fb', role: 'status', 'aria-live': 'polite' });
    bar.appendChild(checkBtn); bar.appendChild(resetBtn);
    root.appendChild(help); root.appendChild(cols); root.appendChild(bar); root.appendChild(fb); root.appendChild(live);

    var grabbed = null, focusId = null, dragId = null;
    /* Bearbeitungsstand: zeilen:<kennung> = {v, f, p (Vorrat: Zeilenkennungen in Reihenfolge), a (Programm: [Zeilenkennung, Einrückung])} */
    var parsId = root.getAttribute('data-id');
    var st = parsId ? stand('zeilen:' + parsId) : KEIN_STAND, parsF = kurzHash(JSON.stringify([sol, cfg.distractors || [], cfg.alts || []])), ruhig = true;
    function parsStand() {
      return { v: 1, f: parsF, p: poolArr.map(function (x) { return x.id; }), a: ansArr.map(function (x) { return [x.id, x.level]; }) };
    }
    function find(id) { return items.filter(function (x) { return x.id === id; })[0]; }
    function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 20); }
    function clearMarks() { $$('.is-right,.is-wrong', ansUl).forEach(function (n) { n.classList.remove('is-right', 'is-wrong'); }); fb.className = 'a-p-fb'; fb.textContent = ''; }

    function toolBtn(icon, aria, fn) {
      var b = el('button', { type: 'button', class: 'a-p-tool', 'aria-label': aria, title: aria, tabindex: '-1' }, [window.KIcon(icon)]);
      b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
      return b;
    }
    function mk(it, inAns, idx) {
      var li = el('li', { class: 'a-p-item' + (inAns ? ' in-ans' : ''), tabindex: '0', draggable: 'true', 'data-id': it.id });
      var codeEl = el('span', { class: 'a-p-code' }); codeEl.appendChild(el('code', { text: it.text }));
      if (inAns) codeEl.style.marginLeft = (it.level * 2.4) + 'ch';
      li.appendChild(codeEl);
      li.setAttribute('aria-label', (inAns ? 'Zeile ' + (idx + 1) + (it.level ? ', Einrückung ' + it.level : '') + ': ' : 'Vorrat: ') + it.text);
      if (grabbed === it.id) { li.classList.add('is-grabbed'); li.setAttribute('aria-grabbed', 'true'); }
      if (inAns) {
        var tools = el('span', { class: 'a-p-tools' });
        tools.appendChild(toolBtn('chevron-up', 'Nach oben', function () { move(it, -1); }));
        tools.appendChild(toolBtn('chevron-down', 'Nach unten', function () { move(it, 1); }));
        tools.appendChild(toolBtn('indent-less', 'Weniger einrücken', function () { indent(it, -1); }));
        tools.appendChild(toolBtn('indent-more', 'Weiter einrücken', function () { indent(it, 1); }));
        tools.appendChild(toolBtn('×', 'Zurück in den Vorrat', function () { toPool(it); }));
        li.appendChild(tools);
        li.addEventListener('click', function () { li.classList.toggle('is-sel'); });
      } else {
        li.addEventListener('click', function () { toAns(it); });
      }
      li.addEventListener('keydown', function (e) { onKey(e, it, inAns); });
      li.addEventListener('dragstart', function (e) { dragId = it.id; li.classList.add('is-drag'); try { e.dataTransfer.setData('text/plain', it.id); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* IE */ } });
      li.addEventListener('dragend', function () { dragId = null; li.classList.remove('is-drag'); $$('.is-over', root).forEach(function (n) { n.classList.remove('is-over'); }); $$('.a-p-drop', root).forEach(function (n) { n.remove(); }); });
      return li;
    }
    function render() {
      poolUl.innerHTML = ''; ansUl.innerHTML = '';
      poolArr.forEach(function (it, i) { poolUl.appendChild(mk(it, false, i)); });
      ansArr.forEach(function (it, i) { ansUl.appendChild(mk(it, true, i)); });
      if (!poolArr.length) poolUl.appendChild(el('li', { class: 'a-p-empty', text: 'Vorrat leer.' }));
      if (!ansArr.length) ansUl.appendChild(el('li', { class: 'a-p-empty', text: 'Noch leer. Zeilen aus dem Vorrat hierher legen oder ziehen.' }));
      if (focusId) { var n = $('[data-id="' + focusId + '"]', root); if (n) n.focus(); focusId = null; }
      if (!ruhig) st.aendern(parsStand);
    }
    function remove(it) { var i = poolArr.indexOf(it); if (i >= 0) poolArr.splice(i, 1); i = ansArr.indexOf(it); if (i >= 0) ansArr.splice(i, 1); }
    function toAns(it, at) {
      var pi = poolArr.indexOf(it);
      remove(it); it.level = 0;
      var nextPool = pi >= 0 ? (poolArr[Math.min(pi, poolArr.length - 1)]) : null;
      if (at === undefined || at > ansArr.length) at = ansArr.length;
      ansArr.splice(at, 0, it); clearMarks();
      focusId = nextPool ? nextPool.id : it.id;
      render(); say('Zeile in dein Programm gelegt, Position ' + (ansArr.indexOf(it) + 1) + ' von ' + ansArr.length);
    }
    function toPool(it, at) {
      var i = ansArr.indexOf(it); var neighbour = ansArr[i + 1] || ansArr[i - 1];
      remove(it); it.level = 0;
      if (at === undefined || at > poolArr.length) at = poolArr.length;
      poolArr.splice(at, 0, it); grabbed = null; clearMarks();
      focusId = neighbour ? neighbour.id : it.id;
      render(); say('Zeile zurück in den Vorrat');
    }
    function move(it, d) {
      var i = ansArr.indexOf(it), j = i + d;
      if (j < 0 || j >= ansArr.length) return;
      ansArr.splice(i, 1); ansArr.splice(j, 0, it); clearMarks(); focusId = it.id; render();
      say('Position ' + (j + 1) + ' von ' + ansArr.length);
    }
    function indent(it, d) {
      var l = Math.max(0, Math.min(MAXLVL, it.level + d));
      if (l === it.level) return;
      it.level = l; clearMarks(); focusId = it.id; render(); say('Einrückung ' + l);
    }
    function onKey(e, it, inAns) {
      var k = e.key;
      if (e.target !== e.currentTarget) return;
      if (!inAns) {
        if (k === 'Enter' || k === ' ') { e.preventDefault(); toAns(it); }
        else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); var li = e.currentTarget[k === 'ArrowDown' ? 'nextElementSibling' : 'previousElementSibling']; if (li && li.focus) li.focus(); }
        return;
      }
      if (k === 'Enter' || k === ' ') { e.preventDefault(); grabbed = grabbed === it.id ? null : it.id; focusId = it.id; render(); say(grabbed ? 'Zeile gegriffen. Pfeiltasten zum Verschieben und Einrücken.' : 'Zeile losgelassen.'); return; }
      if (k === 'Escape' && grabbed) { grabbed = null; focusId = it.id; render(); return; }
      if (k === 'ArrowUp') { e.preventDefault(); if (grabbed === it.id) move(it, -1); else { var p = e.currentTarget.previousElementSibling; if (p && p.focus) p.focus(); } }
      else if (k === 'ArrowDown') { e.preventDefault(); if (grabbed === it.id) move(it, 1); else { var n = e.currentTarget.nextElementSibling; if (n && n.focus) n.focus(); } }
      else if (k === 'ArrowRight') { e.preventDefault(); indent(it, 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); indent(it, -1); }
      else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); toPool(it); }
    }

    // Drag & Drop (Maus; Touch-Geräte nutzen Klick und die Pfeil-Knöpfe)
    function dropIndex(ul, y) {
      var kids = $$('.a-p-item', ul).filter(function (n) { return n.getAttribute('data-id') !== dragId; });
      for (var i = 0; i < kids.length; i++) { var r = kids[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; }
      return kids.length;
    }
    [poolUl, ansUl].forEach(function (ul) {
      ul.addEventListener('dragover', function (e) {
        if (!dragId) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'move'; } catch (x) { /* ignorieren */ }
        ul.classList.add('is-over');
        $$('.a-p-drop', ul).forEach(function (n) { n.remove(); });
        var idx = dropIndex(ul, e.clientY), kids = $$('.a-p-item', ul).filter(function (n) { return n.getAttribute('data-id') !== dragId; });
        var mark = el('li', { class: 'a-p-drop', 'aria-hidden': 'true' });
        if (kids[idx]) ul.insertBefore(mark, kids[idx]); else ul.appendChild(mark);
      });
      ul.addEventListener('dragleave', function (e) { if (!ul.contains(e.relatedTarget)) { ul.classList.remove('is-over'); $$('.a-p-drop', ul).forEach(function (n) { n.remove(); }); } });
      ul.addEventListener('drop', function (e) {
        if (!dragId) return; e.preventDefault();
        var it = find(dragId), idx = dropIndex(ul, e.clientY);
        dragId = null; ul.classList.remove('is-over');
        var before = ansArr.slice(), lvl = it.level;
        if (ul === ansUl) {
          remove(it); if (before.indexOf(it) < 0) it.level = 0; else it.level = lvl;
          ansArr.splice(Math.min(idx, ansArr.length), 0, it);
        } else { remove(it); it.level = 0; poolArr.splice(Math.min(idx, poolArr.length), 0, it); }
        clearMarks(); focusId = it.id; render();
      });
    });

    checkBtn.addEventListener('click', function () {
      var user = ansArr.map(function (it) { return new Array(it.level * INDENT + 1).join(' ') + it.text; });
      var best = alts[0], bestM = -1, exact = false;
      alts.forEach(function (a) {
        if (a.length === user.length && a.every(function (l, i) { return l === user[i]; })) exact = true;
        var m = 0; user.forEach(function (l, i) { if (a[i] === l) m++; });
        if (m > bestM) { bestM = m; best = a; }
      });
      var lis = $$('.a-p-item', ansUl);
      lis.forEach(function (li, i) { li.classList.remove('is-right', 'is-wrong'); li.classList.add(best[i] === user[i] ? 'is-right' : 'is-wrong'); });
      if (ansArr.length) protokoll('versuch', root, { ok: exact, bestanden: exact ? user.length : bestM, gesamt: exact ? user.length : best.length, fehler: exact ? null : 'Ergebnis', code: user.join('\n') });
      if (exact) {
        fb.className = 'a-p-fb is-ok';
        fb.textContent = 'Richtig. Reihenfolge und Einrückung stimmen.' + (cfg.ok ? ' ' + cfg.ok : '');
        markSolved(root); addBadge(root); return;
      }
      var msgs = [];
      var nBad = ansArr.filter(function (x) { return x.bad; }).length;
      if (!ansArr.length) msgs.push('Du hast noch keine Zeile gelegt.');
      if (ansArr.length < sol.length) msgs.push('Es fehlen noch Zeilen (' + (sol.length - ansArr.filter(function (x) { return !x.bad; }).length) + ').');
      if (nBad) msgs.push(plural(nBad, 'Zeile gehört', 'Zeilen gehören') + ' gar nicht ins Programm (Ablenker): Sie sind rot markiert. Wo kracht es, wenn du sie ausführst?');
      var textOrder = user.map(function (l) { return l.trim(); }), solOrder = best.map(function (l) { return l.trim(); });
      if (!nBad && textOrder.length === solOrder.length && textOrder.every(function (l, i) { return l === solOrder[i]; })) msgs.push('Die Reihenfolge stimmt, aber die Einrückung nicht überall. Was gehört in den Block unter dem Doppelpunkt?');
      else msgs.push(bestM + ' von ' + best.length + ' Zeilen stehen schon an der richtigen Stelle (grün). Rot markierte Zeilen sind falsch platziert oder falsch eingerückt.');
      fb.className = 'a-p-fb is-bad'; fb.textContent = msgs.join(' ');
    });
    resetBtn.addEventListener('click', function () {
      items.forEach(function (x) { x.level = 0; });
      poolArr = shuffle(items.slice()); ansArr = []; grabbed = null; clearMarks(); render();
      st.loeschen();
      say('Zeilen neu gemischt');
    });
    render();
    ruhig = false;
    st.wiederherstellen(function (w) {
      if (!w || w.f !== parsF || !Array.isArray(w.p) || !Array.isArray(w.a) || w.p.length + w.a.length !== items.length) return false;
      var vorrat = [], programm = [], gesehen = {};
      var ok = w.p.every(function (id) { var it = find(id); if (!it || gesehen[id]) return false; gesehen[id] = 1; vorrat.push(it); return true; }) &&
        w.a.every(function (e) {
          var it = Array.isArray(e) ? find(e[0]) : null;
          if (!it || gesehen[e[0]] || !(e[1] >= 0 && e[1] <= MAXLVL) || e[1] !== Math.floor(e[1])) return false;
          gesehen[e[0]] = 1; programm.push([it, e[1]]); return true;
        });
      if (!ok) return false;
      items.forEach(function (x) { x.level = 0; });
      programm.forEach(function (e) { e[0].level = e[1]; });
      poolArr = vorrat; ansArr = programm.map(function (e) { return e[0]; });
      grabbed = null; focusId = null; clearMarks();
      ruhig = true; render(); ruhig = false;
    });
  }

  /* ── Start ───────────────────────────────────────────────── */
  function init() {
    $$('[data-a="parsons"]').forEach(initParsons);
    $$('[data-a="trace"]').forEach(initTrace);
    $$('[data-a="gap"]').forEach(initGap);
    $$('[data-a="code"],[data-a="run"],[data-a="klausur"]').forEach(initCode);
    var sv = Store.solved(lessonId());
    badgeNodes().forEach(function (t) { if (sv[t.getAttribute('data-id')]) addBadge(t); });
    updateProgress();
    // „begonnen“: erst wenn etwas geändert, ausgeführt oder geprüft wird (nicht beim Antippen, Tipp oder Musterlösung)
    function startedFrom(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-a][data-id]') : null;
      if (t) { markStarted(t); protokoll('eingabe', t); }
    }
    document.addEventListener('input', startedFrom);
    document.addEventListener('drop', startedFrom);
    document.addEventListener('click', function (e) {
      var k = e.target && e.target.closest ? e.target.closest('.a-p-item, .a-bar button, .a-trace button') : null;
      if (k && !k.hasAttribute('data-ansicht')) startedFrom(e);
    });
    // Startseite: Trainingsfortschritt
    $$('[data-a-index]').forEach(function (n) {
      var lesson = n.getAttribute('data-a-index'), prefix = n.getAttribute('data-prefix') || 'tr-';
      var total = parseInt(n.getAttribute('data-total') || '0', 10), s = Store.solved(lesson);
      var c = Object.keys(s).filter(function (k) { return k.indexOf(prefix) === 0; }).length;
      if (c > 0) { n.textContent = 'Zu Hause: ' + c + ' von ' + total + ' Aufgaben gelöst'; n.hidden = false; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.KursAufgaben = { startcode: Startcode, pyProgram: pyProgram, runPython: runPython, prelude: PY_PRELUDE, store: Store, update: updateProgress };
})();
