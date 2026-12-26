"""lichtspur.py – Spielmotor der Challenge „Lichtspur“ (werkzeuge/lichtspur.html).

Zwei Fahrzeuge starten gleichzeitig in einer Halle mit Kisten. Jedes zieht eine Mauer hinter sich her, wer zuerst
anstößt, verliert. Vor jedem Schritt fragt der Motor das Programm: zug(vorn, links, rechts) gibt "vor", "links" oder
"rechts" zurück. Alles rechnet hier, die Seite zeichnet nur. Aufruf aus lichtspur.js: auftrag(json) -> json.

Die Halle ist punktsymmetrisch und beide ziehen zugleich, Startplätze zu tauschen ändert also nichts am Ergebnis.
"""
import ast
import builtins
import json
import random
import re
import traceback

BREITE, HOEHE = 20, 14
_W, _V = BREITE + 2, HOEHE + 2        # Raster mit einer Wand rundherum, so braucht kein Zugriff eine Randprüfung
_DX, _DY = (0, 1, 0, -1), (-1, 0, 1, 0)   # hoch, rechts, runter, links
_DREH = {"vor": 0, "rechts": 1, "links": 3}
_DATEI = "<dein Code>"
TERMIN = 8                            # im Turnier ist erlaubt, was der Kurs bis zu diesem Termin kennt
MAX_TAKT = 5000                       # Schleifendurchläufe und Funktionsaufrufe je Zug
MAX_ZEILEN = 20                       # print-Zeilen je Zug

STARTPROGRAMM = '''def zug(vorn, links, rechts):
    if vorn > 0:
        return "vor"
    else:
        return "rechts"
'''


# ── Hausprogramme, vom leichtesten zum stärksten. Die Seite zeigt nur Name und Stil. ─────────────────────────────────
HAUS = [
    ("Geradeaus", "fährt bis zur Wand, dann nach rechts", STARTPROGRAMM),
    ("Nachseher", "schaut nach, ob rechts überhaupt frei ist", '''def zug(vorn, links, rechts):
    if vorn > 0:
        return "vor"
    elif rechts > 0:
        return "rechts"
    else:
        return "links"
'''),
    ("Kreisel", "bleibt dicht an der eigenen Spur und spart Platz", '''def zug(vorn, links, rechts):
    if links > 0:
        return "links"
    elif vorn > 0:
        return "vor"
    else:
        return "rechts"
'''),
    ("Abschneider", "fährt auf den Gegner zu und nimmt ihm den Weg", '''def zug(vorn, links, rechts):
    if gegner_vorn() > 2 and vorn > 3:
        return "vor"
    if gegner_rechts() > 1 and rechts > 3:
        return "rechts"
    if gegner_rechts() < -1 and links > 3:
        return "links"
    if vorn >= links and vorn >= rechts:
        return "vor"
    elif rechts > links:
        return "rechts"
    else:
        return "links"
'''),
    ("Wandwender", "biegt an der Wand dorthin ab, wo mehr Platz ist", '''def zug(vorn, links, rechts):
    if vorn > 0:
        return "vor"
    elif rechts > links:
        return "rechts"
    else:
        return "links"
'''),
    ("Weitblick", "fährt bei jedem Schritt in die längste freie Richtung", '''def zug(vorn, links, rechts):
    if vorn >= links and vorn >= rechts:
        return "vor"
    elif rechts > links:
        return "rechts"
    else:
        return "links"
'''),
    ("Zweitblick", "schaut auch hinter die nächste Ecke", '''def wert(richtung, felder):
    if felder == 0:
        return -1
    return felder + weit(richtung, 1, "links") + weit(richtung, 1, "rechts")

def zug(vorn, links, rechts):
    v = wert("vor", vorn)
    l = wert("links", links)
    r = wert("rechts", rechts)
    if v >= l and v >= r:
        return "vor"
    elif r > l:
        return "rechts"
    else:
        return "links"
'''),
]


class SpielFehler(Exception):
    """Falsch benutzter Kursbefehl oder zu lange gerechnet; der Text ist schon verständlich."""

    def __init__(self, text, zeile=None):
        super().__init__(text)
        self.zeile = zeile


# ── Kursbefehle: Sie sehen immer das Fahrzeug, das gerade am Zug ist ─────────────────────────────────────────────────
class _Blick:
    g = t = ausgabe = frei = None
    x = y = richtung = gx = gy = takt = 0


_b = _Blick()


def _strahl(g, t, x, y, d):
    """Freie Felder von (x, y) aus in Richtung d. g liegt zeilenweise, t spaltenweise: So sucht find() statt einer Schleife."""
    if d == 1:
        i = y * _W + x
        return g.find(1, i + 1) - i - 1
    if d == 3:
        i = y * _W + x
        return i - g.rfind(1, 0, i) - 1
    i = x * _V + y
    if d == 2:
        return t.find(1, i + 1) - i - 1
    return i - t.rfind(1, 0, i) - 1


def _takt():
    _b.takt += 1
    if _b.takt > MAX_TAKT:
        raise SpielFehler("Dein Programm rechnet in einem Zug zu lange. Hört jede Schleife irgendwann auf?")


def weit(*werte):
    b = _b
    b.takt += 1
    if b.takt > MAX_TAKT:
        _takt()
    try:
        wohin, schritte, blick = werte
        d = (b.richtung + _DREH[wohin]) % 4
        e = (d + _DREH[blick]) % 4
        frei = b.frei[wohin]
    except ValueError:
        raise SpielFehler('weit braucht drei Werte, zum Beispiel weit("vor", 2, "links").') from None
    except (KeyError, TypeError):
        raise SpielFehler('In weit gibt es nur die Richtungen "vor", "links" und "rechts", und dazwischen steht eine Zahl.') from None
    if type(schritte) is not int or schritte < 0:
        raise SpielFehler("Die Zahl der Schritte in weit muss ganz und mindestens 0 sein.")
    if schritte > frei:
        return 0
    return _strahl(b.g, b.t, b.x + schritte * _DX[d], b.y + schritte * _DY[d], e)


def _abstand(d):
    return (_b.gx - _b.x) * _DX[d % 4] + (_b.gy - _b.y) * _DY[d % 4]


def gegner_vorn():
    return _abstand(_b.richtung)


def gegner_rechts():
    return _abstand(_b.richtung + 1)


def _print(*werte, sep=" ", end="\n", **_):
    """Höchstens MAX_ZEILEN je Zug: So fehlt am Ende einer langen Fahrt nichts, und eine Schleife flutet das Feld nicht."""
    if _b.ausgabe is not None and len(_b.ausgabe) <= MAX_ZEILEN:
        _b.ausgabe.append((" " if sep is None else sep).join(str(w)[:200] for w in werte)[:500] if len(_b.ausgabe) < MAX_ZEILEN else "… weitere Zeilen gekürzt")


KEIN_INPUT = "input() geht hier nicht, das Fahrzeug fährt allein."


def _input(*_):
    raise SpielFehler(KEIN_INPUT)


BEFEHLE = {"weit": weit, "gegner_vorn": gegner_vorn, "gegner_rechts": gegner_rechts}


# ── Kursstoff: Was darf ein Programm im Turnier benutzen? Alles andere wird mit Zeile gemeldet. ──────────────────────
_ERLAUBT = (ast.Module, ast.Expr, ast.Assign, ast.AugAssign, ast.If, ast.While, ast.For, ast.FunctionDef, ast.Return, ast.Pass,
            ast.Break, ast.Continue, ast.Name, ast.Constant, ast.BinOp, ast.UnaryOp, ast.BoolOp, ast.Compare, ast.Call, ast.JoinedStr,
            ast.FormattedValue, ast.arguments, ast.arg, ast.operator, ast.cmpop, ast.boolop, ast.unaryop, ast.expr_context,
            ast.alias)
_FUNKTIONEN = {"print", "int", "float", "str", "bool", "range", "round", "type"}
_NAMEN = {ast.List: "eine Liste mit [ ]", ast.Subscript: "ein Zugriff mit [ ]", ast.ListComp: "eine Liste mit [ ]", ast.GeneratorExp: "for in einer Klammer", ast.Import: "import",
          ast.ImportFrom: "import", ast.Attribute: "ein Befehl mit Punkt", ast.Global: "global", ast.Try: "try", ast.ClassDef: "class",
          ast.Lambda: "lambda", ast.Dict: "ein Dictionary", ast.Tuple: "mehrere Werte mit Komma", ast.IfExp: "if und else in einer Zeile",
          ast.keyword: "ein Wert mit = in der Klammer"}


def stoff(baum):
    funde = []
    eigene = {k.name for k in ast.walk(baum) if isinstance(k, ast.FunctionDef)} | {k.arg for k in ast.walk(baum) if isinstance(k, ast.arg)}
    eigene |= {k.id for k in ast.walk(baum) if isinstance(k, ast.Name) and isinstance(k.ctx, ast.Store)}
    for k in ast.walk(baum):
        zeile = getattr(k, "lineno", None)
        if not isinstance(k, _ERLAUBT):
            if zeile is None:
                continue                  # Teil eines größeren Bausteins, der selbst gemeldet wird
            funde.append((zeile, _NAMEN.get(type(k), "etwas, das noch nicht dran war")))
        elif isinstance(k, ast.Name) and k.id.startswith("_"):
            funde.append((zeile, "der Name " + k.id))
        elif isinstance(k, ast.Name) and k.id not in _FUNKTIONEN and k.id not in eigene and hasattr(builtins, k.id):
            funde.append((zeile, k.id + "()"))
        elif isinstance(k, (ast.FunctionDef, ast.arg)) and (getattr(k, "name", None) or k.arg).startswith("_"):
            funde.append((zeile, "ein Name mit _ am Anfang"))
    return sorted(dict.fromkeys(funde), key=lambda f: f[0])


# ── Programme laden ──────────────────────────────────────────────────────────────────────────────────────────────────
class _MitTakt(ast.NodeTransformer):
    """Zählt jeden Schleifendurchlauf und jeden Funktionsaufruf mit, damit keine Endlosschleife hängen bleibt."""

    def _vorn(self, k):
        self.generic_visit(k)
        ruf = ast.Expr(ast.Call(ast.Name("_takt", ast.Load()), [], []))
        for n in ast.walk(ruf):
            n.lineno = n.end_lineno = k.lineno
            n.col_offset = n.end_col_offset = 0
        k.body.insert(0, ruf)
        return k

    visit_While = visit_For = visit_FunctionDef = _vorn


class Programm:
    """Übersetzter Text; neu() liefert für jede Fahrt frische Variablen."""

    def __init__(self, text, streng=False):
        baum = ast.parse(text, _DATEI)
        self.streng = streng
        self.fremd = stoff(baum)
        for zeile, was in self.fremd:
            if was == "input()":
                raise SpielFehler(KEIN_INPUT, zeile)
        if streng and self.fremd:
            zeile, was = self.fremd[0]
            raise SpielFehler("Hier steht %s. Im Turnier ist nur Stoff bis Termin %02d erlaubt." % (was, TERMIN), zeile)
        zuege = [k for k in baum.body if isinstance(k, ast.FunctionDef) and k.name == "zug"]
        if not zuege:
            raise SpielFehler("Die Funktion zug fehlt. Die erste Zeile heißt: def zug(vorn, links, rechts):")
        if streng and len(zuege) > 1:     # sonst führe still das zweite Programm unter dem Namen des ersten
            raise SpielFehler("Die Funktion zug steht zweimal da. Sind das zwei Programme, fehlt dazwischen die Zeile „# Gruppe: …“.", zuege[1].lineno)
        a = zuege[-1].args
        if len(a.args) != 3 or a.vararg or a.kwonlyargs:
            raise SpielFehler("zug braucht genau drei Werte in der Klammer: vorn, links, rechts.", zuege[-1].lineno)
        self.code = compile(_MitTakt().visit(baum), _DATEI, "exec")

    def neu(self, fahrt, i):
        """Startet das Programm für Fahrzeug i. Der Blick steht schon vorher: So rechnet auch ein Probeaufruf unter der Funktion richtig."""
        erlaubt = {n: getattr(builtins, n) for n in _FUNKTIONEN} if self.streng else dict(vars(builtins))
        erlaubt.update(print=_print, input=_input)
        raum = {"__builtins__": erlaubt, "__name__": "__main__", "_takt": _takt, **BEFEHLE}
        fahrt.blick(i)
        exec(self.code, raum)
        return raum["zug"]


_haus = {}


def _programm(wer, streng=False):
    if "haus" in wer:
        name = wer["haus"]
        if name not in _haus:
            _haus[name] = Programm(next(c for n, _, c in HAUS if n == name))
        return _haus[name]
    return Programm(wer["code"], streng)


# ── Halle und Fahrt ──────────────────────────────────────────────────────────────────────────────────────────────────
class Fahrt:
    def __init__(self, nr):
        z = random.Random(nr)
        self.g, self.t = bytearray(_W * _V), bytearray(_W * _V)
        for x in range(_W):
            for y in range(_V):
                if x in (0, _W - 1) or y in (0, _V - 1):
                    self._belege(x, y)
        x, y = z.randint(2, 6), z.randint(3, HOEHE - 2)
        orte = [(x, y), (_W - 1 - x, _V - 1 - y)]
        self.kisten = []
        for _ in range(7):
            p, q = z.randint(1, BREITE), z.randint(1, HOEHE)
            if all(abs(p - u) + abs(q - v) > 3 for u, v in orte):
                for k in ((p, q), (_W - 1 - p, _V - 1 - q)):
                    if not self.g[k[1] * _W + k[0]]:
                        self.kisten.append(k)
                        self._belege(*k)
        for o in orte:
            self._belege(*o)
        self.orte, self.richtung = orte, [1, 3]
        self.ende, self.schritte = None, 0
        self.wege, self.aus = [[orte[0]], [orte[1]]], [None, None]

    def _belege(self, x, y):
        self.g[y * _W + x] = self.t[x * _V + y] = 1

    def blick(self, i):
        """Die drei Werte für zug; zugleich sehen die Kursbefehle ab jetzt dieses Fahrzeug."""
        b, g, t, d = _b, self.g, self.t, self.richtung[i]
        x, y = self.orte[i]
        b.g, b.t, b.x, b.y, b.richtung, b.takt = g, t, x, y, d, 0
        b.gx, b.gy = self.orte[1 - i]
        werte = _strahl(g, t, x, y, d), _strahl(g, t, x, y, (d + 3) % 4), _strahl(g, t, x, y, (d + 1) % 4)
        b.frei = {"vor": werte[0], "links": werte[1], "rechts": werte[2]}
        return werte

    def ziehe(self, richtungen):
        """Beide fahren zugleich ein Feld; danach steht in ende 1 (a gewinnt), 0, 0.5 oder None."""
        self.richtung = richtungen
        ziel = [(self.orte[i][0] + _DX[richtungen[i]], self.orte[i][1] + _DY[richtungen[i]]) for i in (0, 1)]
        stoss = [self.g[y * _W + x] for x, y in ziel]
        if ziel[0] == ziel[1]:
            stoss = [1, 1]
        for i in (0, 1):
            if stoss[i]:
                self.aus[i] = ziel[i]
            else:
                self.orte[i] = ziel[i]
                self._belege(*ziel[i])
                self.wege[i].append(ziel[i])
        self.schritte += 1
        if stoss[0] or stoss[1]:
            self.ende = 0.5 if stoss[0] and stoss[1] else (0 if stoss[0] else 1)


def _ergebnis(a, b, nr):
    """Eine Fahrt ohne Aufzeichnung. Bricht ein Programm ab, hat es diese Fahrt verloren."""
    f, zuege, kaputt = Fahrt(nr), [None, None], [None, None]
    for i, p in enumerate((a, b)):
        try:
            zuege[i] = p.neu(f, i)
        except Exception as e:
            kaputt[i] = e
    while f.ende is None and not (kaputt[0] or kaputt[1]):
        neu = [0, 0]
        for i in (0, 1):
            werte = f.blick(i)
            try:
                w = zuege[i](*werte)
            except Exception as e:
                kaputt[i] = e
                continue
            neu[i] = (f.richtung[i] + (_DREH.get(w, 0) if isinstance(w, str) else 0)) % 4
        if not (kaputt[0] or kaputt[1]):
            f.ziehe(neu)
    if kaputt[0] or kaputt[1]:
        f.ende = 0.5 if kaputt[0] and kaputt[1] else (0 if kaputt[0] else 1)
    return f.ende, kaputt


# ── Fehler verständlich melden ───────────────────────────────────────────────────────────────────────────────────────
def _tipp(e):
    m = str(e)
    if isinstance(e, IndentationError):
        return "Die Einrückung passt nicht. Nach einem Doppelpunkt rückst du vier Leerzeichen ein."
    if isinstance(e, SyntaxError):
        if "expected ':'" in m and re.match(r"else\s+[^:#\s]", (e.text or "").strip()):
            return "Direkt nach else kommt der Doppelpunkt. Für eine weitere Bedingung nimm elif."
        if "expected ':'" in m:
            return "Am Ende der Zeile fehlt ein Doppelpunkt."
        if "Maybe you meant '=='" in m:
            return "Zum Vergleichen brauchst du ==, ein einfaches = speichert."
        if "outside function" in m:
            return "return ist nicht eingerückt und steht deshalb außerhalb der Funktion."
        return "Hier versteht Python etwas nicht. Prüfe Klammern, Anführungszeichen und Doppelpunkte, auch in der Zeile davor."
    if isinstance(e, UnboundLocalError):
        return "Eine Variable wird benutzt, bevor sie in der Funktion einen Wert hat."
    if isinstance(e, NameError):
        return "Den Namen %s kennt das Programm nicht. Ist es ein Text, gehört er in Anführungszeichen." % (e.name or "")
    if isinstance(e, ZeroDivisionError):
        return "Hier wird durch 0 geteilt."
    if isinstance(e, RecursionError):
        return "Eine Funktion ruft sich endlos selbst auf."
    if isinstance(e, TypeError) and "'function'" in m:
        return "Nach dem Namen einer Funktion fehlen die Klammern ()."
    if isinstance(e, TypeError) and "NoneType" in m:
        return "Ein Wert ist None, also nichts. Fehlt in einer Funktion ein return?"
    if isinstance(e, TypeError) and "not callable" in m:
        return "Vor der Klammer steht keine Funktion. Fehlt ein Rechenzeichen?"
    if isinstance(e, TypeError) and "argument" in m:
        return "Beim Aufruf stehen zu viele oder zu wenige Werte in der Klammer."
    if isinstance(e, TypeError):
        return "Die Werte passen nicht zusammen, zum Beispiel Text und Zahl."
    return ""


def _melde(e):
    zeile = e.lineno if isinstance(e, SyntaxError) else getattr(e, "zeile", None)
    if zeile is None:
        orte = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == _DATEI]
        zeile = orte[-1] if orte else None
    if isinstance(e, SpielFehler):
        return {"zeile": zeile, "text": e.args[0], "python": ""}
    python = "%s: %s" % (type(e).__name__, e.msg if isinstance(e, SyntaxError) else e)
    return {"zeile": zeile, "text": _tipp(e) or "Das Programm ist abgebrochen.", "python": python[:300]}


# ── Aufträge der Seite ───────────────────────────────────────────────────────────────────────────────────────────────
def _xy(orte):
    return [[x - 1, y - 1] for x, y in orte]


def _bild(f):
    return {"kisten": _xy(f.kisten), "wege": [_xy(w) for w in f.wege], "aus": [_xy([a])[0] if a else None for a in f.aus],
            "ende": f.ende, "schritte": f.schritte}


def _pruefe(w):
    """Übersetzen und gegen das Startprogramm fahren lassen, so fallen auch Fehler auf, die erst unterwegs kommen."""
    p = Programm(w["code"], w.get("streng", False))
    for nr in range(20):
        _, kaputt = _ergebnis(p, _programm({"haus": "Geradeaus"}), nr)
        if kaputt[0]:
            raise kaputt[0]
    return {"fremd": p.fremd[:1]}


def _halle(w):
    return _bild(Fahrt(w["halle"]))


def _fahrt(w):
    """Eine Fahrt mit allem, was die Seite zeigt: Wege, was Programm a sah und antwortete, seine print-Zeilen, ein Abbruch."""
    f, zuege, fremd = Fahrt(w["halle"]), [], []
    sicht, ausgabe, hinweis, fehler, i = [], [], None, None, 0
    try:
        for i, wer in enumerate((w["a"], w["b"])):
            p = _programm(wer, w.get("streng", False))
            fremd = p.fremd[:1] if i == 0 else fremd
            _b.ausgabe = [] if i == 0 else None
            try:
                zuege.append(p.neu(f, i))
            finally:
                if i == 0:
                    ausgabe += [[-1, z] for z in _b.ausgabe]      # -1: beim Start, vor dem ersten Schritt
        while f.ende is None:
            neu = [0, 0]
            for i in (0, 1):
                werte = f.blick(i)
                _b.ausgabe = [] if i == 0 else None
                try:
                    antwort = zuege[i](*werte)
                finally:
                    if i == 0:
                        ausgabe += [[f.schritte, z] for z in _b.ausgabe]
                gut = antwort if isinstance(antwort, str) and antwort in _DREH else None
                if i == 0:
                    sicht.append([*werte, gut])
                    if gut is None and hinweis is None:
                        hinweis = [f.schritte, None if antwort is None else repr(antwort)[:40]]
                neu[i] = (f.richtung[i] + _DREH.get(gut, 0)) % 4
            f.ziehe(neu)
    except Exception as e:
        fehler, f.ende = dict(_melde(e), wer=i), 1 if i else 0
    _b.ausgabe = None
    return dict(_bild(f), sicht=sicht, ausgabe=ausgabe, hinweis=hinweis, fehler=fehler, fremd=fremd)


def _serie(w):
    """Viele Fahrten, nur die Summe zählt. abbruch: wie oft a und b abgebrochen sind, fehler: der erste Abbruch von a."""
    streng = w.get("streng", False)
    a, b = _programm(w["a"], streng), _programm(w["b"], streng)
    punkte, abbruch, fehler = 0, [0, 0], None
    for nr in range(w["ab"], w["ab"] + w["anzahl"]):
        ende, kaputt = _ergebnis(a, b, nr)
        punkte += ende
        abbruch = [abbruch[i] + bool(kaputt[i]) for i in (0, 1)]
        fehler = fehler or (kaputt[0] and _melde(kaputt[0]))
    return {"punkte": punkte, "abbruch": abbruch, "abbruchgrund": fehler}


_hand = {}


def _handstart(w):
    f = _hand["fahrt"] = Fahrt(w["halle"])
    _hand["zug"] = _programm(w["b"]).neu(f, 1)
    return _bild(f)


def _handzug(w):
    """Ein Schritt, wenn ein Mensch lenkt. richtung: 0 hoch, 1 rechts, 2 runter, 3 links; umdrehen geht nicht."""
    f = _hand["fahrt"]
    r = w["richtung"]
    if r is None or r == (f.richtung[0] + 2) % 4:
        r = f.richtung[0]
    gut = _hand["zug"](*f.blick(1))
    f.ziehe([r, (f.richtung[1] + _DREH.get(gut, 0)) % 4])
    return {"orte": _xy(f.orte), "aus": [_xy([a])[0] if a else None for a in f.aus], "ende": f.ende, "schritte": f.schritte}


def _liste(_):
    return {"start": STARTPROGRAMM, "haus": [[n, s] for n, s, _c in HAUS]}


_ARTEN = {"liste": _liste, "pruefe": _pruefe, "halle": _halle, "fahrt": _fahrt, "serie": _serie, "handstart": _handstart, "handzug": _handzug}


def auftrag(text):
    w = json.loads(text)
    try:
        return json.dumps(_ARTEN[w["art"]](w))
    except Exception as e:
        return json.dumps({"fehler": _melde(e)})
