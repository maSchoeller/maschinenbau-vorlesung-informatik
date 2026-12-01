# Geprüft werden Hinweise, Ausgang jedes Spiels (gewonnen mit Versuchen, verloren mit gesuchter Zahl) und Bestwert in der richtigen Reihenfolge, nicht der Wortlaut.

K, G, R, W, V, B = "zu klein", "zu groß", "richtig", "gewonnen", "verloren", "Bestwert"
ARTEN = (
    (K, ("zu klein", "zu niedrig", "zu tief")),
    (G, ("zu groß", "zu hoch")),
    (R, ("richtig", "treffer", "stimmt")),
)
BESTWERT = ("bestwert", "bestleistung", "beste", "rekord")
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
    # Bestwert und Ausgang des Spiels gehen vor den Hinweisen; „Verloren“ vor „Gewonnen“ (wegen „nicht geschafft“).
    if any(enthaelt(zeile, w) for w in BESTWERT):
        return B
    if any(enthaelt(zeile, w) for w in VERLOREN):
        return V
    if any(enthaelt(zeile, w) for w in GEWONNEN):
        return W
    gefunden = _hinweis(zeile)
    return gefunden[0] if len(gefunden) == 1 else None

def _hat(zeile, x):
    return any(abs(v - x) < 0.01 for v in zahlen(zeile))

BEISPIEL = {W: "Gewonnen! Versuche: %d", V: "Verloren, die Zahl war %d", B: "Bestwert: %d"}
WAS = {W: "die Zeile mit dem Sieg die Zahl der Versuche", V: "die Zeile mit der Niederlage die gesuchte Zahl", B: "die Bestwert-Zeile den Bestwert"}

def _lauf(werte, eingaben):
    try:
        return mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "name 'weiter' is not defined" in t:
            raise AssertionError("weiter braucht vor der Schleife einen Wert.\n" + t)
        if "name 'bestwert' is not defined" in t:
            raise AssertionError("bestwert braucht vor der Schleife einen Startwert.\n" + t)
        if "invalid literal for int()" in t and ("'ja'" in t or "'nein'" in t):
            if re.search(r"weiter\s*=\s*int\s*\(", t):
                raise AssertionError("weiter ist ein Text. Lies es ohne int() ein.\n" + t)
            raise AssertionError("Ein Tipp hat ja oder nein bekommen. Endet spiel() spätestens nach 7 Versuchen, und wird die Zahl nur einmal pro Spiel gezogen?\n" + t)
        if "NoneType" in t:
            raise AssertionError("Gibt spiel() mit return versuche die Zahl der Versuche zurück?\n" + t)
        if "EOFError" in t:
            raise AssertionError("Dein Programm hat mehr Eingaben verlangt als vorgesehen: Fragt es nach jedem Spiel nur einmal 'Noch einmal? (ja/nein)' und endet es bei nein?\n" + t)
        raise

def _pruefe(werte, eingaben, soll):
    # soll: Liste von (Art, Zahl oder None); bei Sieg die Versuche, bei Niederlage die gesuchte Zahl, bei Bestwert der Bestwert
    z, aufrufe = _lauf(werte, eingaben)
    assert aufrufe == [(1, 100)] * len(werte), "Es sollen %s Spiele laufen, jedes mit einer eigenen Zufallszahl von random.randint(1, 100). Dein Programm hat randint %s Mal aufgerufen." % (len(werte), len(aufrufe))
    ist = [(a, l) for a, l in ((_art(l), l) for l in z) if a]
    wo = "Bei den Eingaben %s" % ", ".join(str(e) for e in eingaben)
    for a, l in ist:
        if a == B and _hat(l, 0) and (B, 0) not in soll:
            raise AssertionError("Der Bestwert steht auf 0. Ist 0 ein guter Startwert für den kleinsten Wert?\nDein Programm zeigt: „%s“" % l)
    assert [a for a, l in ist] == [a for a, n in soll], "%s sollen nacheinander diese Zeilen erscheinen: %s\nDein Programm zeigt: %s" % (wo, ", ".join(a for a, n in soll), ", ".join(a for a, l in ist) or "keine Zeilen")
    for (a, l), (b, n) in zip(ist, soll):
        if n is not None:
            assert _hat(l, n), "%s soll %s nennen, zum Beispiel „%s“.\nDein Programm: „%s“" % (wo, WAS[a], BEISPIEL[a] % n, l)

def test_drei_spiele():
    """Drei Spiele mit den Zahlen 30, 77 und 12: der letzte Wert verbessert den Bestwert"""
    _pruefe([30, 77, 12], [50, 30, "ja", 80, 70, 77, "ja", 12, "nein"],
            [(G, None), (R, None), (W, 2), (B, 2),
             (G, None), (K, None), (R, None), (W, 3), (B, 2),
             (R, None), (W, 1), (B, 1)])

def test_grenzfall_ein_spiel():
    """Grenzfall Zahl 57, ein Spiel, dann nein: Bestwert 2"""
    _pruefe([57], [50, 57, "nein"], [(K, None), (R, None), (W, 2), (B, 2)])

def test_grenzfall_sieben_versuche():
    """Grenzfall Zahl 83, der siebte Tipp trifft: Bestwert 7"""
    _pruefe([83], [50, 75, 90, 80, 85, 82, 83, "nein"],
            [(K, None), (K, None), (G, None), (K, None), (G, None), (K, None), (R, None), (W, 7), (B, 7)])

def test_bestwert_wird_kleiner():
    """Zahlen 30 und 77: Bestwert 3, dann 2"""
    _pruefe([30, 77], [50, 40, 30, "ja", 90, 77, "nein"],
            [(G, None), (G, None), (R, None), (W, 3), (B, 3),
             (G, None), (R, None), (W, 2), (B, 2)])

def test_verlorene_runde():
    """Zahlen 83 und 40: erst verloren (7 Versuche), dann gewonnen: Bestwert 7, dann 1"""
    _pruefe([83, 40], [50, 75, 90, 80, 85, 82, 1, "ja", 40, "nein"],
            [(K, None), (K, None), (G, None), (K, None), (G, None), (K, None), (K, None),
             (V, 83), (B, 7),
             (R, None), (W, 1), (B, 1)])

def test_gliederung():
    """Gliederung: Die Zufallszahl wird in der Funktion spiel() gezogen"""
    import random, sys
    orte = []
    echt = random.randint
    def fest(a, b):
        orte.append(sys._getframe(1).f_code.co_name)
        return 30
    random.randint = fest
    try:
        run_program(["50", "20", "30", "nein"])
    finally:
        random.randint = echt
    assert orte == ["spiel"], "Gliedere dein Spiel: Zieh die Zahl in der Funktion spiel(), vor der Schleife. Dein Programm zieht sie hier: %s." % (", ".join(o if o != "<module>" else "im Hauptprogramm" for o in orte) or "gar nicht")
