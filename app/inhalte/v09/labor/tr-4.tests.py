def _pruefe(betrag, satz, gesamt):
    z = zeilen(run_program([str(betrag)]))
    if len(z) < 2:
        fehler("%d Ausgabezeilen statt 2" % len(z), ausgabe=z[-1] if z else "", tipp="Zuletzt stehen zwei Zeilen: Rabatt und Gesamt.")
    s = zahlen(z[-2])
    g = zahlen(z[-1])
    if not (s and abs(s[-1] - satz) < 0.005):
        fehler("Rabatt %s statt %g" % ("%g" % s[-1] if s else "ohne Zahl", satz), ausgabe=z[-2])
    if not (g and abs(g[-1] - gesamt) < 0.005):
        nach_rabatt = betrag * (1 - satz / 100)
        tipp = None
        if g and abs(g[-1] - nach_rabatt) < 0.005 and gesamt > nach_rabatt:
            tipp = "Das Trinkgeld fehlt in der Gesamtsumme."
        elif g and satz and abs(g[-1] - betrag * 1.1) < 0.005:
            tipp = "Der Rabatt fehlt in der Gesamtsumme."
        fehler("Gesamt %s statt %.2f" % ("%.2f" % g[-1] if g else "ohne Zahl", gesamt), ausgabe=z[-1], tipp=tipp)

def test_hundertzwanzig():
    """120 Euro: Rabatt 10 Prozent, Gesamt 118.80 Euro"""
    _pruefe(120, 10, 118.80)

def test_grenzfall_hundert():
    """Grenzfall 100 Euro: Rabatt 10 Prozent, Gesamt 99.00 Euro"""
    _pruefe(100, 10, 99.00)

def test_achtzig():
    """80 Euro: Rabatt 5 Prozent, Gesamt 83.60 Euro"""
    _pruefe(80, 5, 83.60)

def test_grenzfall_fuenfzig():
    """Grenzfall 50 Euro: Rabatt 5 Prozent, Gesamt 52.25 Euro"""
    _pruefe(50, 5, 52.25)

def test_grenzfall_knapp_unter_fuenfzig():
    """Grenzfall 49.9 Euro: Rabatt 0 Prozent, Gesamt 54.89 Euro"""
    _pruefe(49.9, 0, 54.89)

def test_grenzfall_null():
    """Grenzfall 0 Euro: Rabatt 0 Prozent, Gesamt 0.00 Euro"""
    _pruefe(0, 0, 0.00)

def test_sechzig():
    """60 Euro: Rabatt 5 Prozent, Gesamt 62.70 Euro"""
    _pruefe(60, 5, 62.70)

def _rueckgaben(name, starte):
    # Was die Funktion name zurückgibt, während das Programm läuft
    import sys
    werte = []
    def merke(rahmen, ereignis, wert):
        if ereignis == "return" and rahmen.f_code.co_name == name:
            werte.append(wert)
    sys.setprofile(merke)
    try:
        starte()
    finally:
        sys.setprofile(None)
    return werte

def test_funktion():
    """rabatt_satz(betrag) gibt bei 80 Euro 5 zurück"""
    werte = _rueckgaben("rabatt_satz", lambda: run_program(["80"]))
    if not werte:
        fehler("Die Funktion rabatt_satz wird nicht aufgerufen.")
    if 5 not in werte:
        fehler("rabatt_satz(80) gibt %s zurück, erwartet war 5." % werte[0])
