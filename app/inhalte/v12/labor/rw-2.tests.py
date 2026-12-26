def test_ohne_abbruch():
    """Der Roboter liefert aus, ohne anzustoßen"""
    pruefe_ohne_abbruch()

def _bestellung(lager):
    return [int(lager.schilder[(spalte, 2)]) for spalte in (8, 10, 12)]

def test_gaenge():
    """In jedem Gang stehen so viele Pakete, wie das Schild sagt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        soll = _bestellung(lauf.start)
        ist = [len([p for p in lauf.pakete if p[0] == spalte and p[1] > 2]) for spalte in (8, 10, 12)]
        for gang in range(3):
            if ist[gang] != soll[gang]:
                lauf.fehler("Pakete in Gang %d: %d statt %d." % (gang + 1, ist[gang], soll[gang]),
                            tipp="Die Zahl für den Gang steht auf dem Schild über ihm. Sie ist in jedem Lager anders.")

def test_depot():
    """Die übrigen Pakete liegen noch im Depot, keines anderswo"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        rest = 6 - sum(_bestellung(lauf.start))
        depot = len([p for p in lauf.pakete if p[1] == 2 and p[0] <= 6])
        if lauf.traegt:
            lauf.fehler("Der Roboter trägt am Ende noch ein Paket.")
        if any(p[1] == 2 and p[0] > 6 for p in lauf.pakete):
            lauf.fehler("Vor den Gängen liegt ein Paket im Weg.")
        if depot != rest:
            lauf.fehler("Pakete im Depot: %d statt %d." % (depot, rest))

# wortlaut: verglichen werden nur die Zahlen der ausgegebenen Liste, Text davor stört nicht
def test_liste():
    """Die drei Zahlen stehen in der Liste bestellung und werden am Ende ausgegeben"""
    pruefe_ohne_abbruch()
    import roboter, sys
    welt = run_program.__globals__
    echt, namen = roboter.lies, {}
    def lies_und_merke():
        # merkt sich die Variablen des Programms, um danach in die Liste zu sehen
        namen["g"] = sys._getframe(1).f_globals
        return echt()
    for lauf in fahrten():
        welt["_WELT"][0] = lauf.nr
        roboter.lies = lies_und_merke
        try:
            text = run_program([])
        finally:
            welt["_WELT"][0] = 0
            roboter.lies = echt
        soll = _bestellung(lauf.start)
        liste = namen.get("g", {}).get("bestellung")
        if not isinstance(liste, list):
            lauf.fehler("Die Liste bestellung fehlt.", tipp="Leg die Liste mit drei Einträgen an, bevor du die Schilder liest.")
        if [str(x) for x in liste] != [str(x) for x in soll]:
            lauf.fehler("In der Liste bestellung steht am Ende %s." % (liste,),
                        tipp="Trag jede gelesene Zahl in das passende Element ein. Der erste Platz gehört zu Gang 1.")
        listen = [z for z in zeilen(text) if "[" in z]
        if not listen:
            lauf.fehler("Die Liste wird nicht ausgegeben.", tipp="Gib am Ende die ganze Liste mit print aus.")
        elif zahlen(listen[-1]) != soll:
            lauf.fehler("Ausgegeben wurde %s. Die Liste stimmt hier nicht." % listen[-1],
                        tipp="Die Liste hat drei Einträge, der erste gehört zu Gang 1.")
