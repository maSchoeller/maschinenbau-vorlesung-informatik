# Geprüft werden die beiden Zahlen (erst je Person, dann übrig), die letzte Zeile und die Funktion geht_auf.

def _pruefe(kekse, personen, je, rest):
    tipps = {}
    if rest:
        tipps[kekse / personen] = "Nur ganze Kekse: int(kekse / personen) schneidet den Rest ab."
    pruefe_ausgabe([kekse, personen], zahlen=[je, rest], zusammen=True, tipps=tipps)
    z = zeilen(run_program([str(kekse), str(personen)]))
    letzte = z[-1].lower()
    stimmt = "geht" in letzte or "auf" in letzte
    if not stimmt or ("nicht" in letzte) != (rest != 0):
        fehler("In der letzten Zeile fehlt „%s“" % ("Es geht auf" if rest == 0 else "Es geht nicht auf"), ausgabe=z[-1])

def _antworten(name, eingaben):
    # Lässt das Programm laufen und merkt sich, was die Funktion bei jedem Aufruf zurückgibt.
    import sys
    gemerkt = []
    def merke(rahmen, ereignis, wert):
        if ereignis == "return" and rahmen.f_code.co_name == name:
            gemerkt.append(wert)
    sys.setprofile(merke)
    try:
        run_program([str(e) for e in eingaben])
    finally:
        sys.setprofile(None)
    if not gemerkt:
        fehler("Die Funktion %s wird nicht aufgerufen" % name, tipp="Steht def %s(...): im Programm und der Aufruf hinter if?" % name)
    return gemerkt

def _pruefe_antwort(name, eingaben, aufruf, soll):
    antwort = _antworten(name, eingaben)[-1]
    if antwort is None:
        fehler("%s gibt nichts zurück" % aufruf, tipp="print zeigt nur an. Die Funktion braucht in jedem Zweig ein return.")
    if antwort is not soll:
        fehler("%s gibt %r statt %s" % (aufruf, antwort, soll))

def test_geht_auf():
    """12 Kekse, 4 Personen: je 3, übrig 0, Es geht auf"""
    _pruefe(12, 4, 3, 0)

def test_rest():
    """14 Kekse, 4 Personen: je 3, übrig 2, Es geht nicht auf"""
    _pruefe(14, 4, 3, 2)

def test_grenzfall_weniger_kekse():
    """Grenzfall 3 Kekse, 5 Personen: je 0, übrig 3"""
    _pruefe(3, 5, 0, 3)

def test_eine_person():
    """20 Kekse, 1 Person: je 20, übrig 0"""
    _pruefe(20, 1, 20, 0)

def test_funktion():
    """geht_auf(kekse, personen) antwortet mit True oder False"""
    _pruefe_antwort("geht_auf", [12, 4], "geht_auf(12, 4)", True)
    _pruefe_antwort("geht_auf", [14, 4], "geht_auf(14, 4)", False)
