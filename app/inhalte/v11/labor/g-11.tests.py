# wortlaut: der Geheimtext selbst ist das Ergebnis, verglichen wird er Zeichen für Zeichen
# HEY ZU mit 1 prüft beide Kanten: Y wird Z, Z wird A.
import sys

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

def test_kante():
    """HEY ZU mit Schlüssel 1 wird IFZ AV"""
    _pruefe("HEY ZU", 1, "IFZ AV")

def test_zurueck():
    """Mit -7 wird NBA NLTHJOA wieder GUT GEMACHT"""
    _pruefe("NBA NLTHJOA", -7, "GUT GEMACHT")

def test_zurueck_umlauf():
    """Mit -3 wird CXJ DE wieder ZUG AB"""
    _pruefe("CXJ DE", -3, "ZUG AB")

def test_funktion():
    """verschiebe gibt den verschobenen Buchstaben zurück"""
    rufe = []
    def spur(frame, ereignis, wert):
        code = frame.f_code
        if code.co_name == "verschiebe" and ereignis in ("call", "return"):
            if ereignis == "call":
                rufe.append([[frame.f_locals[n] for n in code.co_varnames[:code.co_argcount]], None])
            elif rufe:
                rufe[-1][1] = wert
    alt = sys.getprofile()
    sys.setprofile(spur)
    try:
        run_program(["HEY ZU", "1"])
    finally:
        sys.setprofile(alt)
    if not rufe:
        fehler("verschiebe wird nie aufgerufen", tipp="Ruf verschiebe in der Schleife für jeden Buchstaben auf.")
    for eingang, ist in rufe:
        if len(eingang) != 2:
            fehler("verschiebe braucht zwei Parameter: zeichen und schluessel")
        z, k = eingang
        if not (isinstance(z, str) and len(z) == 1 and "A" <= z <= "Z" and isinstance(k, int)):
            continue
        if ist is None:
            fehler("verschiebe gibt nichts zurück", tipp="print zeigt nur an. Zum Anhängen braucht die Funktion return.")
        soll = chr((ord(z) - 65 + k) % 26 + 65)
        if ist != soll:
            fehler("verschiebe(\"%s\", %d) gibt %s zurück statt %s" % (z, k, ist, soll), tipp="Das Verschieben gehört in die Funktion, nicht in die Schleife.")
