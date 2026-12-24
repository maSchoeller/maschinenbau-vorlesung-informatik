def diagramm(lager):
    wand = min(feld[0] for feld in lager.regale if feld[1] == 1)
    anzahl = wand - 1
    hoehen = sorted(sum(1 for p in lager.pakete if p[0] == spalte) for spalte in range(1, anzahl + 1))
    return {(wand + 1 + i, lager.zeilen - stufe): "blau"
            for i, hoehe in enumerate(hoehen) for stufe in range(1, hoehe + 1)}

def test_balken():
    """Rechts der Regale stehen die Balken, nach Größe geordnet, der kleinste links"""
    pruefe_farben(diagramm)
