# Jedes Lager wird für sich gefahren. Gerade Zahlen gehören eine Reihe höher, ungerade bleiben liegen.

def _soll(lager):
    ziel = set()
    for spalte, zeile in lager.pakete:
        if int(lager.schilder[(spalte, zeile)]) % 2 == 0:
            ziel.add((spalte, zeile - 1))
        else:
            ziel.add((spalte, zeile))
    return ziel

def test_ohne_abbruch():
    """Das Programm läuft bis zum Ende"""
    for lauf in fahrten():
        if lauf.abbruch and "base 10: ''" in lauf.abbruch[0]:
            lauf.fehler("Auf diesem Feld gibt es kein Schild, lies() liefert leeren Text.", tipp="Frag zuerst mit if paket_da():, ob hier ein Paket liegt.")
        if lauf.abbruch and "string formatting" in lauf.abbruch[0]:
            lauf.fehler("Das Programm rechnet mit Text statt mit einer Zahl.", tipp="lies() liefert Text. Mach mit int(...) eine Zahl daraus.")
    pruefe_ohne_abbruch()

def _funktion():
    # Nur die Funktion aus dem Programm nehmen, ohne die Fahrt.
    import ast
    import roboter
    teile = [k for k in ast.parse(roboter._pruefung.quelle).body
             if isinstance(k, ast.FunctionDef) and k.name == "ist_gerade"]
    if not teile:
        fehler("Funktion ist_gerade fehlt", tipp="Steht def ist_gerade(zahl): im Programm?")
    raum = {}
    exec(compile(ast.Module(body=teile, type_ignores=[]), "<funktion>", "exec"), raum)
    return raum["ist_gerade"]

def test_ist_gerade():
    """ist_gerade(zahl) antwortet mit True oder False"""
    ist_gerade = _funktion()
    for zahl, soll in ((8, True), (7, False), (0, True), (44, True), (13, False)):
        antwort = ist_gerade(zahl)
        if antwort is None:
            fehler("ist_gerade(%d) gibt nichts zurück" % zahl, tipp="print zeigt nur an. Die Funktion braucht return.")
        if antwort is not soll:
            fehler("ist_gerade(%d) gibt %r statt %s" % (zahl, antwort, soll))

def test_sortiert():
    """Pakete mit gerader Zahl liegen oben, die anderen noch im Gang"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        soll = _soll(lauf.start)
        ist = set(lauf.pakete)
        falsch = sorted(soll - ist)
        if falsch or lauf.traegt:
            if lauf.traegt:
                lauf.fehler("Der Roboter trägt am Ende noch ein Paket.")
            spalte, zeile = falsch[0]
            wo = "oben" if zeile == 1 else "im Gang"
            lauf.fehler("Das Paket aus Spalte %d sollte %s liegen." % (spalte, wo))
