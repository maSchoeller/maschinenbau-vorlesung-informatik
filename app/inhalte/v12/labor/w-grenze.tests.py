# Geprüft werden Sieg oder Niederlage und die Zahl der Versuche beziehungsweise die gesuchte Zahl, nicht der Wortlaut.

def _gezogen(aufrufe):
    if len(aufrufe) != 1:
        fehler("randint %d-mal aufgerufen statt 1-mal" % len(aufrufe), tipp="Zieh die Zahl genau einmal mit random.randint(1, 100).")
    if aufrufe != [(1, 100)]:
        fehler("randint%s statt randint(1, 100)" % (aufrufe[0],))

def _pruefe(zahl, eingaben, gewonnen, versuche=None):
    try:
        z, aufrufe = mit_zufall([zahl], eingaben)
    except AssertionError as e:
        t = str(e)
        if "EOFError" in t:
            raise AssertionError("Endet die Schleife nach 7 Versuchen?\n" + t)
        raise
    _gezogen(aufrufe)
    if gewonnen:
        zeile = pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("gewonnen", "geschafft", "treffer", "richtig")], zahlen=[versuche], nicht=["verloren"])
    else:
        zeile = pruefe_ausgabe(eingaben, zufall=[zahl], woerter=[("verloren", "leider", "nicht geschafft")], zahlen=[zahl], nicht=["gewonnen"])
    # die alte Zeile „Versuche: …“ des Hauptprogramms ist noch da
    if z[-1] != zeile and zahlen(z[-1]):
        fehler("Nach dem Ergebnis kommt noch eine Zeile", ausgabe=z[-1], tipp="Die Ausgabe unter spiel() im Hauptprogramm entfällt.")

def test_grenzfall_gewonnen_im_siebten():
    """Grenzfall Zahl 83, sieben Tipps, der siebte trifft: gewonnen nach 7 Versuchen"""
    _pruefe(83, [50, 75, 90, 80, 85, 82, 83], True, 7)

def test_verloren_nach_sieben():
    """Zahl 83, sieben Tipps, der siebte trifft nicht: verloren, die Zahl war 83"""
    _pruefe(83, [50, 75, 90, 80, 85, 82, 1], False)

def test_gewonnen_zahl_61():
    """Zahl 61, Tipps 50, 75, 62, 56, 59, 60, 61: gewonnen nach 7 Versuchen"""
    _pruefe(61, [50, 75, 62, 56, 59, 60, 61], True, 7)

def test_grenzfall_gleich_beim_ersten():
    """Grenzfall Zahl 42, Tipp 42: gewonnen nach einem Versuch"""
    _pruefe(42, [42], True, 1)

def _rueckgabe(zahl, tipps):
    # spielt eine Runde und ruft spiel() danach noch einmal direkt auf: Was kommt zurück?
    import builtins, contextlib, io, random, sys
    welt = {}
    echt, eingabe = random.randint, builtins.input
    def fest(a, b):
        welt.setdefault("g", sys._getframe(1).f_globals)
        return zahl
    random.randint = fest
    try:
        run_program([str(t) for t in tipps])
        if not callable(welt.get("g", {}).get("spiel")):
            fehler("Die Funktion spiel() fehlt", tipp="Die Runde bleibt in der Funktion spiel().")
        rest = [str(t) for t in tipps]
        builtins.input = lambda *a: rest.pop(0)
        with contextlib.redirect_stdout(io.StringIO()):
            return welt["g"]["spiel"]()
    finally:
        random.randint, builtins.input = echt, eingabe

def test_rueckgabe():
    """spiel() gibt die Zahl der Versuche zurück: 3 nach einem Sieg, 7 nach einer Niederlage"""
    for tipps, soll, wann in (([50, 20, 30], 3, "einem Sieg"), ([50, 20, 40, 25, 35, 28, 31], 7, "einer Niederlage")):
        ist = _rueckgabe(30, tipps)
        if ist != soll:
            fehler("Nach %s gibt spiel() %s statt %d zurück" % (wann, "nichts" if ist is None else ist, soll),
                   tipp="Das Hauptprogramm braucht später die Zahl der Versuche, egal wie die Runde ausgeht.")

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
