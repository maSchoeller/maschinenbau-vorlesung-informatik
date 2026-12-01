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

def _lauf(werte, eingaben):
    try:
        return mit_zufall(werte, eingaben)
    except AssertionError as e:
        t = str(e)
        if "name 'geheim' is not defined" in t:
            raise AssertionError("geheim braucht vor der Schleife einen Wert: Zieh die Zahl vor while." + t)
        if "name 'geraten' is not defined" in t:
            raise AssertionError("geraten braucht vor der Schleife einen Startwert: Setz es vor while auf 0." + t)
        if "name 'versuche' is not defined" in t:
            raise AssertionError("versuche braucht vor der Schleife den Startwert 0." + t)
        if "EOFError" in t:
            raise AssertionError("Mehr Eingaben verlangt als vorgesehen: Wird die Zahl wirklich nur einmal gezogen?" + t)
        raise

def _nach_eingabe(werte, eingaben):
    # Die Zeilen nach der letzten Eingabe: Eingabeaufforderungen („Versuch 2: “) zählen nicht als Ausgabe.
    import random
    n = [0]
    echt = random.randint
    def fest(a, b):
        n[0] += 1
        return werte[min(n[0], len(werte)) - 1]
    random.randint = fest
    try:
        text = run_program([str(e) for e in eingaben])
    finally:
        random.randint = echt
    return zeilen(text[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:])

def _einmal(aufrufe):
    if aufrufe != [(1, 100)]:
        fehler("Zufallszahl %d-mal gezogen statt 1-mal" % len(aufrufe) if len(aufrufe) != 1 else "randint%s statt randint(1, 100)" % (aufrufe[0],),
               tipp="Zieh die Zahl genau einmal mit random.randint(1, 100), vor der Schleife.")

def _beim(i, folge):
    return " beim %d. Tipp" % (i + 1) if len(folge) > 1 else ""

def _hinweise(z, folge):
    gesehen = [a for a in (_art(l) for l in z) if a]
    zeige = ", ".join(gesehen)
    if len(gesehen) == len(folge) - 1:
        for j in range(len(folge)):
            if folge[:j] + folge[j + 1:] == gesehen:
                fehler("Hinweis „%s“ fehlt%s" % (folge[j], _beim(j, folge)), ausgabe=zeige)
    for i, (ist, soll) in enumerate(zip(gesehen, folge)):
        if ist != soll:
            fehler("„%s“ statt „%s“%s" % (ist, soll, _beim(i, folge)), ausgabe=zeige,
                   tipp="Prüf die Richtung des Vergleichs." if {ist, soll} == {K, G} else None)
    if len(gesehen) < len(folge):
        fehler("Hinweis „%s“ fehlt%s" % (folge[len(gesehen)], _beim(len(gesehen), folge)), ausgabe=zeige)
    if len(gesehen) > len(folge):
        fehler("%d Hinweise statt %d" % (len(gesehen), len(folge)), ausgabe=zeige)

def _pruefe(werte, eingaben, folge, versuche):
    z, aufrufe = _lauf(werte, eingaben)
    _einmal(aufrufe)
    _hinweise(z, folge)
    anz = [l for l in _nach_eingabe(werte, eingaben) if enthaelt(l, "versuch") and zahlen(l) and _art(l) not in (K, G)]
    if len(anz) != 1:
        fehler("Versuche-Zeile %d-mal statt 1-mal" % len(anz), ausgabe=" | ".join(anz),
               tipp="Die Zeile mit den Versuchen steht einmal, nach der Schleife.")
    pruefe_ausgabe(eingaben, zufall=werte, zeile_mit="versuch", zahlen=[versuche],
                   tipps={versuche - 1: "Der Versuch mit dem Treffer zählt mit.", versuche + 1: "Jeder Tipp zählt genau einmal."})

def test_drei_tipps():
    """Zahl 30, Tipps 50, 20, 30: zu groß, zu klein, richtig, drei Versuche"""
    _pruefe([30, 99, 5], [50, 20, 30], [G, K, R], 3)

def test_grenzfall_ein_versuch():
    """Grenzfall Zahl 30, Tipp 30: richtig, ein Versuch"""
    _pruefe([30], [30], [R], 1)

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 1: zu groß, richtig, zwei Versuche"""
    _pruefe([1], [100, 1], [G, R], 2)

def test_vier_tipps():
    """Zahl 50, Tipps 100, 100, 1, 50: vier Hinweise, vier Versuche"""
    _pruefe([50], [100, 100, 1, 50], [G, G, K, R], 4)

def test_sieben_tipps():
    """Zahl 7, sieben Tipps: der letzte Wert entscheidet, sieben Versuche"""
    _pruefe([7], [50, 25, 12, 6, 9, 8, 7], [G, G, G, K, G, G, R], 7)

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
        run_program(["50", "20", "30"])
    finally:
        random.randint = echt
    if orte != ["spiel"]:
        wo = ", ".join(o if o != "<module>" else "im Hauptprogramm" for o in orte) or "gar nicht"
        fehler("Zahl gezogen: %s statt in spiel()" % wo, tipp="Gliedere dein Spiel: Zieh die Zahl in der Funktion spiel(), vor der Schleife.")
