# Geprüft werden die Hinweise nach jedem Tipp (zu klein, zu groß, richtig) in der richtigen Reihenfolge, nicht der Wortlaut.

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

def _lauf(werte, eingaben):
    try:
        return mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "name 'geheim' is not defined" in t:
            raise AssertionError("geheim braucht vor der Schleife einen Wert: Zieh die Zahl vor while.\n" + t)
        if "name 'geraten' is not defined" in t:
            raise AssertionError("geraten braucht vor der Schleife einen Startwert: Setz es vor while auf 0.\n" + t)
        if "name 'versuche' is not defined" in t:
            raise AssertionError("versuche braucht vor der Schleife den Startwert 0.\n" + t)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Wird die Zahl wirklich nur einmal gezogen?\n" + t)
        raise

def _einmal(aufrufe):
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100), und zwar vor der Schleife. Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)

def _pruefe(werte, eingaben, folge):
    z, aufrufe = _lauf(werte, eingaben)
    _einmal(aufrufe)
    gesehen = [a for a in (_art(l) for l in z) if a]
    assert gesehen == folge, "Bei den Eingaben %s sollen nacheinander diese Hinweise erscheinen: %s\nDein Programm zeigt: %s" % (", ".join(str(e) for e in eingaben), ", ".join(folge), ", ".join(gesehen) or "keine Hinweise")

def test_drei_tipps():
    """Zahl 30, Tipps 50, 20, 30: zu groß, zu klein, richtig"""
    _pruefe([30, 99, 5], [50, 20, 30], [G, K, R])

def test_grenzfall_gleich_beim_ersten():
    """Grenzfall Zahl 30, Tipp 30: richtig, die Schleife läuft einmal"""
    _pruefe([30], [30], [R])

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 1: zu groß, richtig"""
    _pruefe([1], [100, 1], [G, R])

def test_grenzfall_oben():
    """Grenzfall Zahl 100, Tipps 1, 99, 100: zu klein, zu klein, richtig"""
    _pruefe([100], [1, 99, 100], [K, K, R])
