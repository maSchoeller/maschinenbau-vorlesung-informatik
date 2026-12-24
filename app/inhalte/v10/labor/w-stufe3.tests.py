# Geprüft werden je Tipp der Hinweis (zu klein, zu groß, richtig) und am Ende die Zahl der Versuche, nicht der Wortlaut.
# Begrüßung und Eingabeaufforderungen zählen nicht.

K, G, R = "zu klein", "zu groß", "richtig"
ARTEN = (
    (K, ("zu klein", "zu niedrig", "zu tief")),
    (G, ("zu groß", "zu hoch")),
    (R, ("richtig", "treffer", "gewonnen", "stimmt", "geschafft")),
)
_NEIN = ("nicht", "kein", "keine", "keinen", "ohne")

def _arten(zeile):
    # zu klein / zu groß gehen vor; „richtig“ zählt nur, wenn es nicht verneint ist („nicht richtig“, „kein Treffer“)
    enge = [art for art, woerter in ARTEN[:2] if any(enthaelt(zeile, w) for w in woerter)]
    if enge:
        return enge
    t = normal(zeile).split()
    if any(x.startswith(w) and (i == 0 or t[i - 1] not in _NEIN) for i, x in enumerate(t) for w in ARTEN[2][1]):
        return [R]
    return []

class _Lauf:
    """Ein Programmlauf mit festen Zufallszahlen. nach[i] sind die Zeilen nach der i-ten Eingabe, ohne die nächste Eingabeaufforderung."""
    def __init__(self, werte, eingaben):
        import random, sys
        self.aufrufe, stellen, werte = [], [], list(werte)
        class Eingabe:
            def __init__(self, wert):
                self.wert = wert
            def __str__(self):
                # input() ruft das auf, wenn die Eingabeaufforderung schon in der Ausgabe steht
                ende = len(sys.stdout.getvalue())
                frage = str(sys._getframe(1).f_locals.get("prompt", ""))
                stellen.append((ende - len(frage), ende))
                return str(self.wert)
        def fest(a, b):
            self.aufrufe.append((a, b))
            return werte[min(len(self.aufrufe), len(werte)) - 1]
        self.abbruch = None
        echt, random.randint = random.randint, fest
        try:
            text = run_program([Eingabe(e) for e in eingaben])
        except AssertionError as e:
            self.abbruch, text = e, ""
        finally:
            random.randint = echt
        self.nach = [zeilen(text[ende:(stellen + [(len(text), 0)])[i + 1][0]]) for i, (_, ende) in enumerate(stellen)]

MEHRFACH = "Zieh die Zahl genau einmal, vor der Schleife."

def _abbruch(lauf):
    t = str(lauf.abbruch)
    if "name 'geheim' is not defined" in t:
        raise AssertionError("geheim braucht vor der Schleife einen Wert: Zieh die Zahl vor while." + t)
    if "name 'geraten' is not defined" in t:
        raise AssertionError("geraten braucht vor der Schleife einen Startwert: Setz es vor while auf 0." + t)
    if "name 'versuche' is not defined" in t:
        raise AssertionError("versuche braucht vor der Schleife den Startwert 0." + t)
    if len(lauf.aufrufe) > 1:
        fehler("Zufallszahl %d-mal gezogen statt 1-mal" % len(lauf.aufrufe), tipp=MEHRFACH)
    if "EOFError" in t or "'nein'" in t:
        fehler("Nach dem Treffer fragt dein Programm nach noch einem Tipp", tipp="Prüf die Bedingung der Schleife.")
    raise lauf.abbruch

def _tipps(lauf, geheim, tipps):
    if lauf.abbruch:
        _abbruch(lauf)
    if lauf.aufrufe != [(1, 100)]:
        fehler("Zufallszahl %d-mal gezogen statt 1-mal" % len(lauf.aufrufe) if len(lauf.aufrufe) != 1 else "randint%s statt randint(1, 100)" % (lauf.aufrufe[0],),
               tipp=MEHRFACH if len(lauf.aufrufe) > 1 else "Zieh die Zahl mit random.randint(1, 100), vor der Schleife.")
    if len(lauf.nach) < len(tipps):
        fehler("Schluss nach %s, obwohl die Zahl noch nicht erraten ist" % ("%d Tipps" % len(lauf.nach) if len(lauf.nach) != 1 else "1 Tipp"),
               tipp="Eine Schleife mit while fragt weiter, solange der Tipp nicht stimmt.")
    for i, tipp in enumerate(tipps):
        soll = R if tipp == geheim else (K if tipp < geheim else G)
        ist = [a for z in lauf.nach[i] for a in _arten(z)]
        wo = "bei der Zahl %d und dem Tipp %d" % (geheim, tipp)
        zeige = " | ".join(lauf.nach[i])
        falsch = [a for a in ist if a != soll]
        if falsch:
            fehler("„%s“ statt „%s“ %s" % (falsch[0], soll, wo), ausgabe=zeige,
                   tipp="Prüf die Richtung des Vergleichs." if {falsch[0], soll} == {K, G} else None)
        if soll not in ist:
            fehler("Hinweis „%s“ fehlt %s" % (soll, wo), ausgabe=zeige, tipp="Nach jedem Tipp zeigst du einen Hinweis, also im Rumpf der Schleife.")

def _versuche(lauf, region, n):
    # region: Zeilen, in denen die Zahl der Versuche stehen muss
    region = [z for z in region if not {K, G} & set(_arten(z))]
    passend = [z for z in region if n in zahlen(z)]
    if not passend:
        mit_zahl = [z for z in region if zahlen(z)]
        if mit_zahl:
            fehler("%d statt %d Versuche" % (zahlen(mit_zahl[-1])[0], n), ausgabe=mit_zahl[-1], tipp="Jeder Tipp zählt genau einmal, auch der Treffer.")
        fehler("Die Zahl der Versuche fehlt am Ende", ausgabe=" | ".join(region), tipp=FEHLT)
    # Dieselbe Zeile schon nach dem ersten Tipp, nur mit einer 1: Sie steht in der Schleife.
    if n > 1 and any(z.replace(str(n), "1") in lauf.nach[0] for z in passend):
        fehler("Die Versuche erscheinen nach jedem Tipp", ausgabe=lauf.nach[0][-1], tipp="Sie sollen einmal dastehen, nach der Schleife. Prüf die Einrückung.")

FEHLT = "Zeig nach der Schleife, wie viele Tipps es waren."

def _pruefe(geheim, tipps):
    lauf = _Lauf([geheim, 99, 5], tipps)
    _tipps(lauf, geheim, tipps)
    _versuche(lauf, lauf.nach[-1], len(tipps))

def test_drei_tipps():
    """Zahl 30, Tipps 50, 20, 30: zu groß, zu klein, richtig, drei Versuche"""
    _pruefe(30, [50, 20, 30])

def test_grenzfall_ein_versuch():
    """Grenzfall Zahl 30, Tipp 30: richtig, ein Versuch"""
    _pruefe(30, [30])

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 1: zu groß, richtig, zwei Versuche"""
    _pruefe(1, [100, 1])

def test_vier_tipps():
    """Zahl 50, Tipps 100, 100, 1, 50: vier Hinweise, vier Versuche"""
    _pruefe(50, [100, 100, 1, 50])

def test_sieben_tipps():
    """Zahl 7, sieben Tipps: der letzte Wert entscheidet, sieben Versuche"""
    _pruefe(7, [50, 25, 12, 6, 9, 8, 7])
