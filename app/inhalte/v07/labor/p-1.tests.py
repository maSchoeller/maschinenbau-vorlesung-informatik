# Geprüft werden Masse und Materialkosten (in dieser Reihenfolge) und der Rückgabewert von masse(d, l), nicht der Satz.
import sys

def _soll(d, l):
    return 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000

def _pruefe(stueck, d, l):
    kg = stueck * _soll(d, l)
    euro = kg * 2.4
    bei = "Bei %d Stück, %s mm Durchmesser und %s mm Länge" % (stueck, d, l)
    pruefe_ausgabe([stueck, d, l], zahlen=[kg, euro], toleranz=max(0.011, 0.02 * euro), zusammen=True, bei=bei,
                   beispiel="Stahl: %.2f kg, Material: %.2f Euro" % (kg, euro),
                   tipps={kg * 1000: "Das sind Gramm. Gefragt sind Kilogramm.",
                          kg * 4: "Ist der Durchmesser mit dem Radius verwechselt?",
                          _soll(d, l): "Das ist die Masse eines einzigen Teils. Die Stückzahl fehlt."})

def test_angebot():
    """100 Stück mit 20 mm Durchmesser und 100 mm Länge: 24.66 kg, 59.19 Euro"""
    _pruefe(100, 20, 100)

def test_anderes_teil():
    """40 Stück mit 50 mm Durchmesser und 30 mm Länge"""
    _pruefe(40, 50, 30)

def test_kommazahlen():
    """10 Stück mit 62.5 mm Durchmesser und 40.5 mm Länge"""
    _pruefe(10, 62.5, 40.5)

def test_keine():
    """Grenzfall 0 Stück: 0 kg und 0 Euro"""
    _pruefe(0, 20, 100)

def test_funktion():
    """masse(d, l) gibt die Masse eines Teils in kg zurück"""
    werte = []
    def spur(frame, ereignis, wert):
        code = frame.f_code
        if code.co_name == "masse" and ereignis in ("call", "return"):
            if ereignis == "call":
                werte.append([[frame.f_locals[n] for n in code.co_varnames[:code.co_argcount]], None])
            elif werte:
                werte[-1][1] = wert
    alt = sys.getprofile()
    sys.setprofile(spur)
    try:
        run_program(["7", "20", "100"])
    finally:
        sys.setprofile(alt)
    if not werte:
        fehler("masse(d, l) wird nie aufgerufen", tipp="Leg die Funktion mit def an und ruf sie im Hauptprogramm auf.")
    eingang, ergebnis = werte[0]
    if len(eingang) != 2:
        fehler("masse braucht zwei Parameter: d und l")
    if ergebnis is None:
        fehler("masse gibt nichts zurück", tipp="print zeigt nur an. Zum Weiterrechnen braucht die Funktion return.")
    if abs(ergebnis - _soll(eingang[0], eingang[1])) > 0.02 * _soll(eingang[0], eingang[1]):
        fehler("masse gibt nicht die Masse eines Teils in kg zurück", tipp="Zuerst der Durchmesser, dann die Länge, beides in mm. Das Ergebnis steht in kg.")
