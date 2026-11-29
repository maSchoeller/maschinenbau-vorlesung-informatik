def _pruefe(werte, kleinste, groesste):
    eingaben = [len(werte)] + list(werte)
    z = zeilen(run_program(eingaben))
    soll = ["Kleinste: %d" % kleinste, "Größte: %d" % groesste]
    ist = z[-2:]
    hilfe = ""
    if ist and ist[0].lower().startswith("kleinste") and ist[0].split(":")[-1].strip() == "0" and 0 not in werte:
        hilfe = "\nDer Merker beginnt mit dem ersten Element, nicht mit 0."
    if len(ist) == 2 and ist[1].lower().startswith("größte") and ist[1].split(":")[-1].strip() == "0" and 0 not in werte:
        hilfe = "\nDer Merker beginnt mit dem ersten Element, nicht mit 0."
    assert [l.lower() for l in ist] == [s.lower() for s in soll], "Bei %s Tagen (das sind die Temperaturen %s) sollen die letzten zwei Zeilen so lauten:\n%s\nDein Programm gibt zuletzt aus:\n%s%s" % (len(werte), ", ".join(str(w) for w in werte), ausgabe_text(soll), ausgabe_text(ist), hilfe)

def test_fuenf_tage():
    """5 Tage mit 4, -3, 8, 0, 2: Kleinste: -3, Größte: 8"""
    _pruefe([4, -3, 8, 0, 2], -3, 8)

def test_grenzfall_ein_tag():
    """Grenzfall 1 Tag mit 6: Kleinste: 6, Größte: 6"""
    _pruefe([6], 6, 6)

def test_nur_minuswerte():
    """3 Tage mit -5, -2, -8: Kleinste: -8, Größte: -2"""
    _pruefe([-5, -2, -8], -8, -2)

def test_grenzfall_maximum_zuletzt():
    """Grenzfall 4 Tage mit 3, 5, 5, 9: Kleinste: 3, Größte: 9"""
    _pruefe([3, 5, 5, 9], 3, 9)
