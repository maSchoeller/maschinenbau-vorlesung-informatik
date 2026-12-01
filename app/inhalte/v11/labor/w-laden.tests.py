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
            raise AssertionError("geheim braucht vor der Schleife einen Wert: Zieh die Zahl vor while.\n" + t)
        if "name 'geraten' is not defined" in t:
            raise AssertionError("geraten braucht vor der Schleife einen Startwert: Setz es vor while auf 0.\n" + t)
        if "name 'versuche' is not defined" in t:
            raise AssertionError("versuche braucht vor der Schleife den Startwert 0.\n" + t)
        if "EOFError" in t:
            raise AssertionError("Wird die Zahl wirklich nur einmal gezogen?\n" + t)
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
    if len(aufrufe) != 1:
        fehler("randint %d-mal aufgerufen statt 1-mal" % len(aufrufe), tipp="Zieh die Zahl genau einmal mit random.randint(1, 100), vor der Schleife.")
    if aufrufe != [(1, 100)]:
        fehler("randint%s statt randint(1, 100)" % (aufrufe[0],))

def _pruefe(werte, eingaben, folge, versuche):
    z, aufrufe = _lauf(werte, eingaben)
    _einmal(aufrufe)
    gesehen = [a for a in (_art(l) for l in z) if a]
    if gesehen != folge:
        ausgabe = ", ".join(gesehen)
        i = next((k for k in range(min(len(gesehen), len(folge))) if gesehen[k] != folge[k]), None)
        if i is not None:
            fehler("„%s“ statt „%s“ beim %d. Tipp" % (gesehen[i], folge[i], i + 1), ausgabe=ausgabe)
        fehler("%d Hinweise statt %d" % (len(gesehen), len(folge)), ausgabe=ausgabe,
               tipp="Nach jedem Tipp erscheint ein Hinweis." if len(gesehen) < len(folge) else None)
    anz = [l for l in _nach_eingabe(werte, eingaben) if enthaelt(l, "versuch") and zahlen(l) and _art(l) not in (K, G)]
    if len(anz) != 1:
        fehler("%d Zeilen mit den Versuchen statt 1" % len(anz), ausgabe=anz[-1] if anz else "",
               tipp="Die Zahl der Versuche erscheint einmal, nach der Schleife.")
    pruefe_ausgabe(eingaben, zufall=werte, zeile_mit="versuch", zahlen=[versuche])

def test_drei_tipps():
    """Zahl 58, Tipps 70, 40, 58: zu groß, zu klein, richtig, drei Versuche"""
    _pruefe([58, 99, 5], [70, 40, 58], [G, K, R], 3)

def test_grenzfall_ein_versuch():
    """Grenzfall Zahl 30, Tipp 30: richtig, ein Versuch"""
    _pruefe([30], [30], [R], 1)

def test_grenzfall_unten():
    """Grenzfall Zahl 1, Tipps 100, 1: zu groß, richtig, zwei Versuche"""
    _pruefe([1], [100, 1], [G, R], 2)

def test_grenzfall_oben():
    """Grenzfall Zahl 100, Tipps 1, 99, 100: zu klein, zu klein, richtig, drei Versuche"""
    _pruefe([100], [1, 99, 100], [K, K, R], 3)

def test_vier_tipps():
    """Zahl 50, Tipps 100, 100, 1, 50: vier Hinweise, vier Versuche"""
    _pruefe([50], [100, 100, 1, 50], [G, G, K, R], 4)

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
        wo = ", ".join("im Hauptprogramm" if o == "<module>" else "in %s()" % o for o in orte) or "gar nicht"
        fehler("Zahl wird %s gezogen statt in spiel()" % wo, tipp="Zieh die Zahl in der Funktion spiel(), vor der Schleife.")
