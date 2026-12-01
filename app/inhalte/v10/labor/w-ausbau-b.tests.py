# Geprüft werden Hinweise, Ausgang und Versuche jedes Spiels in der richtigen Reihenfolge, nicht der Wortlaut.

K, G, R, W, V = "zu klein", "zu groß", "richtig", "gewonnen", "verloren"
ARTEN = (
    (K, ("zu klein", "zu niedrig", "zu tief")),
    (G, ("zu groß", "zu hoch")),
    (R, ("richtig", "treffer", "stimmt")),
)
VERLOREN = ("verloren", "leider", "nicht geschafft", "verlierst")
GEWONNEN = ("gewonnen", "geschafft", "gewinn", "sieg")

_NEIN = ("nicht", "kein", "keine", "keinen", "ohne")

def _hinweis(zeile):
    # zu klein / zu groß gehen vor; „richtig“ zählt nur, wenn es nicht verneint ist („nicht richtig“, „kein Treffer“)
    klein = any(enthaelt(zeile, w) for w in ARTEN[0][1])
    gross = any(enthaelt(zeile, w) for w in ARTEN[1][1])
    if klein or gross:
        return [x for x, b in ((ARTEN[0][0], klein), (ARTEN[1][0], gross)) if b]
    t = normal(zeile).split()
    if any(x.startswith(w) and (i == 0 or t[i - 1] not in _NEIN) for i, x in enumerate(t) for w in ARTEN[2][1]):
        return [ARTEN[2][0]]
    return []

def _art(zeile):
    # Das Ende des Spiels geht vor den Hinweisen: „Verloren“ vor „Gewonnen“ (wegen „nicht geschafft“).
    if any(enthaelt(zeile, w) for w in VERLOREN):
        return V
    if any(enthaelt(zeile, w) for w in GEWONNEN):
        return W
    gefunden = _hinweis(zeile)
    return gefunden[0] if len(gefunden) == 1 else None

def _hat(zeile, x):
    return any(abs(v - x) < 0.01 for v in zahlen(zeile))

def _zeige(folge):
    return ", ".join("%s %s" % (a, n) if n is not None else a for a, n in folge) or "keine Zeilen"

def _pruefe(werte, eingaben, soll, spiele):
    # soll: Liste von (Art, Zahl oder None); bei „gewonnen“ die Versuche, bei „verloren“ die gesuchte Zahl
    try:
        z, aufrufe = mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Fragt es nach jedem Spiel nur einmal 'Noch einmal? (ja/nein)' und endet es bei nein?\n" + t)
        raise
    assert aufrufe == [(1, 100)] * spiele, "Es sollen %s Spiele laufen, jedes mit einer eigenen Zufallszahl von random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % (spiele, len(aufrufe))
    ist = [(a, l) for a, l in ((_art(l), l) for l in z) if a]
    gesehen = [(a, None) for a, l in ist]
    erwartet = [(a, None) for a, n in soll]
    wo = "Bei den Eingaben %s" % ", ".join(str(e) for e in eingaben)
    assert gesehen == erwartet, "%s sollen nacheinander diese Zeilen erscheinen: %s\nDein Programm zeigt: %s" % (wo, ", ".join(a for a, n in soll), ", ".join(a for a, l in ist) or "keine Zeilen")
    for (a, l), (b, n) in zip(ist, soll):
        if n is not None:
            assert _hat(l, n), "%s soll die Zeile zum Ausgang des Spiels die Zahl %s nennen, zum Beispiel „%s“.\nDein Programm: „%s“" % (wo, n, "Gewonnen! Versuche: %d" % n if a == W else "Verloren, die Zahl war %d" % n, l)

def test_zwei_spiele():
    """Zwei Spiele mit den Zahlen 30 und 77, dann nein"""
    _pruefe([30, 77], [50, 30, "ja", 80, 77, "nein"],
            [(G, None), (R, None), (W, 2), (G, None), (R, None), (W, 2)], 2)

def test_grenzfall_ein_spiel():
    """Grenzfall Zahl 57 im siebten Versuch, dann nein: nur ein Spiel"""
    _pruefe([57], [1, 2, 3, 4, 5, 6, 57, "nein"],
            [(K, None)] * 6 + [(R, None), (W, 7)], 1)
