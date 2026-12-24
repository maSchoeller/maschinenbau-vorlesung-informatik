# wortlaut: der Geheimtext selbst ist das Ergebnis, verglichen wird er Zeichen für Zeichen
def _pruefe(text, k, soll):
    aus = run_program([text, str(k)])
    zl = zeilen(aus[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:])
    if len(zl) > 1 and "".join(zl).replace(" ", "") == soll.replace(" ", ""):
        fehler("Jedes Zeichen steht in einer eigenen Zeile", tipp="Sammle die Zeichen: vor der Schleife geheim = \"\", in der Schleife geheim = geheim + ..., danach print(geheim).")
    if " " in soll and zl and len(zl[-1]) == len(soll) and all(a == b for a, b in zip(zl[-1], soll) if b != " ") and zl[-1] != soll:
        fehler("Das Leerzeichen ist mitverschoben", ausgabe=zl[-1], tipp="Ein Leerzeichen verschiebst du nicht, du hängst es unverändert an.")
    pruefe_ausgabe([text, k], woerter=[soll], bei="Bei %s und Schlüssel %s" % (text, k))
    if len([z for z in zl if z != soll and soll.startswith(z)]) > 1:
        fehler("Der Text erscheint nach jedem Zeichen", tipp="print steht nach der Schleife, ohne Einrückung.")

def test_beispiel():
    """GUT GEMACHT mit Schlüssel 7 wird NBA NLTHJOA"""
    _pruefe("GUT GEMACHT", 7, "NBA NLTHJOA")

def test_umlauf():
    """ZUG AB mit Schlüssel 3 wird CXJ DE"""
    _pruefe("ZUG AB", 3, "CXJ DE")

def test_anderer():
    """HALLO mit Schlüssel 1 wird IBMMP"""
    _pruefe("HALLO", 1, "IBMMP")
