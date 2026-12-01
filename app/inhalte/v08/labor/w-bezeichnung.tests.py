# wortlaut: Der Text selbst ist das Ergebnis. Die Aufgabe lehrt genau diese Bezeichnung, Buchstabe M, Durchmesser, x, Länge. Leerzeichen und Groß/klein sind egal (M10x40 und m10 X 40 gelten).

def _pruefe(d, l, soll):
    z = zeilen(run_program([str(d), str(l)]))
    letzte = z[-1] if z else ""
    if "None" in letzte:
        fehler("None in der Ausgabe", ausgabe=letzte, tipp="print zeigt nur an. Die Funktion braucht return.")
    i = letzte.rfind("M")
    if i >= 0 and any(c.isdigit() for c in letzte[i:]):
        letzte = letzte[i:]
    egal = lambda t: "".join(t.split()).lower()
    if egal(letzte) != egal(soll):
        fehler("„%s“ statt „%s“" % (letzte[:40], soll) if letzte else "Keine Ausgabe", ausgabe=letzte,
               tipp="Die Bezeichnung besteht aus M, Durchmesser, x und Länge." if letzte else None)

def test_zehn_vierzig():
    """10 und 40: M10 x 40"""
    _pruefe(10, 40, "M10 x 40")

def test_sechs_fuenfundzwanzig():
    """6 und 25: M6 x 25"""
    _pruefe(6, 25, "M6 x 25")

def test_acht_dreissig():
    """8 und 30: M8 x 30, der letzte Wert ändert die Bezeichnung"""
    _pruefe(8, 30, "M8 x 30")

def test_grenzfall_einstellig():
    """Grenzfall 4 und 10: M4 x 10, der Durchmesser ist einstellig"""
    _pruefe(4, 10, "M4 x 10")
