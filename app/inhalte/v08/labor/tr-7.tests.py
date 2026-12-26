# Geprüft wird die Weckzeit in der letzten Zeile, in der Form HH:MM.

def _pruefe(stunde, minute, dauer, zeit):
    z = zeilen(run_program([str(stunde), str(minute), str(dauer)]))
    letzte = z[-1] if z else ""
    if zeit not in letzte.replace(",", " ").split():
        fehler("%s fehlt in der letzten Zeile" % zeit, ausgabe=letzte,
               tipp="Stunde und Minute müssen zweistellig sein, z. B. 07:05. Nach 23:59 kommt 00:00.")

def test_einstellig():
    """6:30 plus 35 Minuten: 07:05"""
    _pruefe(6, 30, 35, "07:05")

def test_ueber_mitternacht():
    """23:50 plus 20 Minuten: 00:10"""
    _pruefe(23, 50, 20, "00:10")

def test_grenzfall_null():
    """Grenzfall 7:00 plus 0 Minuten: 07:00"""
    _pruefe(7, 0, 0, "07:00")

def test_grenzfall_mitternacht_genau():
    """Grenzfall 22:15 plus 105 Minuten: 00:00"""
    _pruefe(22, 15, 105, "00:00")

def test_mehr_als_ein_tag():
    """12:00 plus 1500 Minuten: 13:00"""
    _pruefe(12, 0, 1500, "13:00")

def test_funktion():
    """zweistellig(zahl) gibt die Zahl als Text mit zwei Stellen zurück"""
    import sys
    werte = []
    def merke(rahmen, ereignis, wert):
        if ereignis == "return" and rahmen.f_code.co_name == "zweistellig":
            werte.append(wert)
    sys.setprofile(merke)
    try:
        run_program(["6", "30", "35"])
    finally:
        sys.setprofile(None)
    if not werte:
        fehler("Die Funktion zweistellig(zahl) wird nicht aufgerufen.", tipp="Leg die Funktion mit def an und ruf sie für Stunde und Minute auf.")
    if "07" not in werte or "05" not in werte:
        fehler("Erwartet waren die Texte 07 und 05, zweistellig gibt %s zurück." % " und ".join(str(w) for w in werte), tipp="print zeigt nur an. Die Funktion braucht return." if None in werte else None)
