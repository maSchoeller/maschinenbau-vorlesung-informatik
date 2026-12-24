def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def _bestand(lager):
    return [len([p for p in lager.pakete if p[0] == spalte]) for spalte in (1, 3, 5, 7, 9)]

# wortlaut: verglichen werden nur die Zahlen der ausgegebenen Liste, Text davor stört nicht
def test_liste():
    """Die ausgegebene Liste stimmt in jedem Lager"""
    pruefe_ohne_abbruch()
    welt = run_program.__globals__
    for lauf in fahrten():
        welt["_WELT"][0] = lauf.nr
        try:
            text = run_program([])
        finally:
            welt["_WELT"][0] = 0
        soll = _bestand(lauf.start)
        mit_zahl = [z for z in zeilen(text) if zahlen(z)]
        if not mit_zahl:
            lauf.fehler("Die Liste wird nicht ausgegeben.")
        elif not any(zahlen(z) == soll for z in mit_zahl):
            lauf.fehler("Ausgegeben wurde %s. Die Liste stimmt hier nicht." % mit_zahl[-1],
                        tipp="Die Liste hat fünf Einträge, der erste gehört zu Gang 1 ganz links.")

def test_rot():
    """Unten ist genau unter den Gängen mit den meisten Paketen rot"""
    def soll(lager):
        anzahlen = _bestand(lager)
        return {(2 * gang + 1, 6): "rot" for gang in range(5) if anzahlen[gang] == max(anzahlen)}
    pruefe_farben(soll)
