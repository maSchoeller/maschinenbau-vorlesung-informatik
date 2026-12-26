def spirale(lager):
    """Die Felder der Spirale bis zum ersten Schritt, der in die Wand führen würde."""
    richtungen = [(0, -1), (1, 0), (0, 1), (-1, 0)]
    spalte, zeile, blick = lager.start
    felder = [(spalte, zeile)]
    nummer = 1
    while True:
        for schritt in range((nummer + 1) // 2):
            spalte = spalte + richtungen[blick][0]
            zeile = zeile + richtungen[blick][1]
            if not (1 <= spalte <= lager.spalten and 1 <= zeile <= lager.zeilen):
                return felder
            felder.append((spalte, zeile))
        blick = (blick + 1) % 4
        nummer += 1

def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_spirale():
    """Genau die Felder der Spirale sind blau"""
    pruefe_farben(lambda lager: {feld: "blau" for feld in spirale(lager)})

def test_anzahl():
    """Am Ende sagt er, wie viele Felder bemalt sind"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        soll = len(spirale(lauf.start))
        if not lauf.gesagt:
            lauf.fehler("Der Roboter hat nichts gesagt.", tipp="Zum Sprechen gibt es sage(...).")
            continue
        gesagt = zahlen(lauf.gesagt[-1])
        if gesagt != [soll]:
            lauf.fehler("Der Roboter sagt „%s“. Die Zahl stimmt hier nicht." % lauf.gesagt[-1][:60],
                        tipp="Zählt das Startfeld mit?" if gesagt == [soll - 1] else None)

def test_eigener_befehl():
    """Du hast seite(laenge) mit def geschrieben und rufst sie auf"""
    import ast, roboter
    baum = list(ast.walk(ast.parse(roboter._pruefung.quelle)))
    if not any(isinstance(k, ast.FunctionDef) and k.name == "seite" for k in baum):
        fehler("Die Funktion seite(laenge) fehlt.", tipp="Eine Funktion malt eine Seite, die Länge steht in der Klammer.")
    if not any(isinstance(k, ast.Call) and getattr(k.func, "id", "") == "seite" for k in baum):
        fehler("seite(laenge) wird nicht aufgerufen.", tipp="Zum Aufrufen gehören die Klammern mit der Länge.")
