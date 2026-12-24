# Geprüft werden je Spiel die Hinweise, der Ausgang und die Zahl dazu, nicht der Wortlaut. Begrüßung und Eingabeaufforderungen zählen nicht.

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

VERLOREN = ("verloren", "leider", "nicht geschafft", "verlierst")
GEWONNEN = ("gewonnen", "geschafft", "gewinn", "sieg")

def _ausgang(zeile):
    # „Verloren“ geht vor „Gewonnen“ (wegen „nicht geschafft“)
    if any(enthaelt(zeile, w) for w in VERLOREN):
        return "verloren"
    return "gewonnen" if any(enthaelt(zeile, w) for w in GEWONNEN) else None

def _pruefe(*spiele):
    # spiele: (geheime Zahl, Tipps); nach jedem außer dem letzten folgt „ja“
    eingaben = []
    for geheim, tipps in spiele:
        eingaben += tipps + ["ja"]
    eingaben[-1] = "nein"
    lauf = _Lauf([g for g, t in spiele] + [99], eingaben)
    soll = len(spiele)
    if lauf.abbruch:
        t = str(lauf.abbruch)
        if len(lauf.aufrufe) in range(1, soll) and "'nein'" in t:
            fehler("Das zweite Spiel hat keine neue Zahl", tipp="Zieh die Zahl in spiel(), dann bekommt jedes Spiel seine eigene.")
        if "EOFError" in t or "'ja'" in t or "'nein'" in t:
            fehler("Mehr Eingaben verlangt als vorgesehen", tipp="Endet jedes Spiel nach dem Treffer, fragt es danach einmal „Noch einmal?“ und hört es bei nein auf?")
        raise lauf.abbruch
    if lauf.aufrufe != [(1, 100)] * soll:
        fehler("Zufallszahl %d-mal gezogen bei %d %s" % (len(lauf.aufrufe), soll, "Spielen" if soll > 1 else "Spiel"), tipp="Jedes Spiel zieht seine eigene Zahl mit random.randint(1, 100).")
    if len(lauf.nach) < len(eingaben):
        fehler("Dein Programm ist zu früh zu Ende", tipp="Nach jedem Spiel kommt die Frage „Noch einmal?“, bei ja ein neues Spiel.")
    i = 0
    for geheim, tipps in spiele:
        for k, tipp in enumerate(tipps):
            art = R if tipp == geheim else (K if tipp < geheim else G)
            wo = "bei der Zahl %d und dem Tipp %d" % (geheim, tipp)
            ohne_ausgang = [z for z in lauf.nach[i] if not _ausgang(z)]
            ist = [a for z in ohne_ausgang for a in _arten(z)]
            if [a for a in ist if a != art]:
                fehler("„%s“ statt „%s“ %s" % ([a for a in ist if a != art][0], art, wo), ausgabe=" | ".join(lauf.nach[i]))
            if art not in ist and art != R:
                fehler("Hinweis „%s“ fehlt %s" % (art, wo), ausgabe=" | ".join(lauf.nach[i]))
            if k < len(tipps) - 1 and len(ohne_ausgang) < len(lauf.nach[i]):
                fehler("Gewonnen oder verloren steht schon da, bevor das Spiel aus ist", ausgabe=" | ".join(lauf.nach[i]))
            i += 1
        ende = [z for z in lauf.nach[i - 1] if _ausgang(z)]
        ausgang, zahl = ("gewonnen", len(tipps)) if tipps[-1] == geheim else ("verloren", geheim)
        if not ende or _ausgang(ende[-1]) != ausgang:
            fehler("„%s“ fehlt am Ende des Spiels mit der Zahl %d" % (ausgang, geheim), ausgabe=" | ".join(lauf.nach[i - 1]))
        if not any(zahl in zahlen(z) for z in lauf.nach[i - 1]):
            fehler("%s %d fehlt" % ("Versuche:" if ausgang == "gewonnen" else "Die gesuchte Zahl", zahl), ausgabe=ende[-1])
        i += 1

def test_zwei_spiele():
    """Zwei Spiele mit den Zahlen 30 und 77, dann nein"""
    _pruefe((30, [50, 30]), (77, [80, 77]))

def test_grenzfall_ein_spiel():
    """Grenzfall Zahl 57 im siebten Versuch, dann nein: nur ein Spiel"""
    _pruefe((57, [1, 2, 3, 4, 5, 6, 57]))

def test_verloren_dann_gewonnen():
    """Erst nach sieben Versuchen verloren (Zahl 57), dann ein neues Spiel gewonnen"""
    _pruefe((57, [1, 2, 3, 4, 5, 6, 7]), (30, [30]))
