def _ist_schaltjahr(j):
    return (j % 4 == 0 and j % 100 != 0) or j % 400 == 0

def _pruefe(jahr):
    soll = _ist_schaltjahr(jahr)
    z = zeilen(run_program([str(jahr)]))
    # Die Eingabeaufforderung enthält nicht das Wort Schaltjahr: Es zählt die letzte Zeile, die das Wort enthält.
    kandidaten = [l for l in z if "schaltjahr" in l.lower()]
    letzte = kandidaten[-1] if kandidaten else (z[-1] if z else "")
    t = letzte.lower()
    if not kandidaten:
        ist = None
    else:
        ist = not ("kein" in t or "nicht" in t)
    if ist is not soll:
        if ist is None:
            fehler("Keine Zeile mit dem Wort Schaltjahr", ausgabe=letzte)
        tipp = None
        if ist and jahr % 100 == 0 and jahr % 400 != 0:
            tipp = "Durch 100 teilbare Jahre sind keine Schaltjahre, außer sie sind durch 400 teilbar."
        elif not ist and jahr % 400 == 0:
            tipp = "Durch 400 teilbare Jahre sind doch Schaltjahre."
        fehler("„%s“ statt „%s“" % ("ein Schaltjahr" if ist else "kein Schaltjahr", "ein Schaltjahr" if soll else "kein Schaltjahr"), ausgabe=letzte, tipp=tipp)

def test_zweitausendvierundzwanzig():
    """2024: ist ein Schaltjahr"""
    _pruefe(2024)

def test_zweitausenddreiundzwanzig():
    """2023: ist kein Schaltjahr"""
    _pruefe(2023)

def test_grenzfall_neunzehnhundert():
    """Grenzfall 1900: ist kein Schaltjahr, durch 100 teilbar"""
    _pruefe(1900)

def test_zweitausend():
    """2000: ist ein Schaltjahr, durch 400 teilbar"""
    _pruefe(2000)

def test_zweitausendeinhundert():
    """2100: ist kein Schaltjahr"""
    _pruefe(2100)

def test_zweitausendachtundzwanzig():
    """2028: ist ein Schaltjahr"""
    _pruefe(2028)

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

def test_funktionen():
    """ist_teilbar und ist_schaltjahr antworten mit True oder False"""
    _pruefe_antwort("ist_schaltjahr", [2024], "ist_schaltjahr(2024)", True)
    _pruefe_antwort("ist_schaltjahr", [2023], "ist_schaltjahr(2023)", False)
    if not all(a is True or a is False for a in _antworten("ist_teilbar", [2023])):
        fehler("ist_teilbar gibt nicht True oder False zurück", tipp="Die Funktion braucht in jedem Zweig ein return.")
