# Geprüft werden die Hinweise nach jedem Tipp (zu klein, zu groß, richtig) in der richtigen Reihenfolge und die Zahl der Versuche, nicht der Wortlaut.

K, G, R = "zu klein", "zu groß", "richtig"
ARTEN = (
    (K, ("zu klein", "zu niedrig", "zu tief")),
    (G, ("zu groß", "zu hoch")),
    (R, ("richtig", "treffer", "gewonnen", "stimmt", "geschafft")),
)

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
    gefunden = _hinweis(zeile)
    return gefunden[0] if len(gefunden) == 1 else None

def _pruefe(werte, eingaben, folge, versuche):
    try:
        z, aufrufe = mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Wird nach dem Treffer noch einmal gelesen?\n" + t)
        raise
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    tipps = ", ".join(str(e) for e in eingaben)
    gesehen = [a for a in (_art(l) for l in z) if a]
    assert gesehen == folge, "Bei den Eingaben %s sollen nacheinander diese Hinweise erscheinen: %s\nDein Programm zeigt: %s" % (tipps, ", ".join(folge), ", ".join(gesehen) or "keine Hinweise")
    pruefe_ausgabe(eingaben, zufall=werte, zeile_mit="versuch", zahlen=[versuche],
                   bei="Bei den Eingaben %s" % tipps, beispiel="Versuche: %d" % versuche)

def test_drei_tipps():
    """Zahl 42, Tipps 60, 10, 42: zu groß, zu klein, richtig, drei Versuche"""
    _pruefe([42], [60, 10, 42], [G, K, R], 3)

def test_grenzfall_ein_versuch():
    """Grenzfall Zahl 30, Tipp 30: richtig, ein Versuch"""
    _pruefe([30], [30], [R], 1)

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 50, 1: zu groß, zu groß, richtig, drei Versuche"""
    _pruefe([1], [100, 50, 1], [G, G, R], 3)

def test_grenzfall_oben():
    """Grenzfall Zahl 100, Tipps 1, 99, 100: zu klein, zu klein, richtig, drei Versuche"""
    _pruefe([100], [1, 99, 100], [K, K, R], 3)
