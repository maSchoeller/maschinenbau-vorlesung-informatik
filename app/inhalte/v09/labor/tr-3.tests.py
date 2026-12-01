# Geprüft wird, welcher Hinweis (zu klein, zu groß, richtig) erscheint und dass sonst nichts (kein None) dazukommt, nicht der Wortlaut.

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

def _arten(zeile):
    return _hinweis(zeile)

def _pruefe(geheim, tipp, soll, beispiel):
    z, aufrufe = mit_zufall([geheim], [tipp])
    assert aufrufe == [(1, 100)], "Zieh die Zahl genau einmal mit random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % len(aufrufe)
    # Es zählen die Zeilen mit einem Hinweis und ein eventuelles None.
    ist = [l for l in z if _arten(l) or normal(l) == "none"]
    gesehen = [_arten(l)[0] if len(_arten(l)) == 1 else "uneindeutig" for l in ist if normal(l) != "none"]
    mit_none = any(normal(l) == "none" for l in ist)
    hilfe = "\nNeben dem Hinweis erscheint None. Gibt die Funktion ihren Text mit return zurück?" if mit_none else ""
    assert gesehen == [soll] and not mit_none, "Bei der Zahl %s und dem Tipp %s soll genau ein Hinweis erscheinen, zum Beispiel „%s“.\nDein Programm gibt aus: %s%s" % (geheim, tipp, beispiel, " | ".join(ist) or "(keinen Hinweis)", hilfe)

def test_zu_klein():
    """Zahl 42, Tipp 30: zu klein"""
    _pruefe(42, 30, K, "Zu klein")

def test_zu_gross():
    """Zahl 42, Tipp 77: zu groß"""
    _pruefe(42, 77, G, "Zu groß")

def test_richtig():
    """Zahl 42, Tipp 42: richtig"""
    _pruefe(42, 42, R, "Richtig!")

def test_grenzfall_hundert():
    """Grenzfall Zahl 1, Tipp 100: zu groß"""
    _pruefe(1, 100, G, "Zu groß")
