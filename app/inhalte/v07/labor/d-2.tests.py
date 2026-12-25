# Geprüft werden erst die Hantel in 3D, dann die Masse, nicht der genaue Satz.
import builtins, contextlib, io, sys
import bauteil3d
from bauteil3d import _pruefe_szene, zylinder

def _bau(d):
    run_program([str(d)])
    _pruefe_szene([(zylinder(d, 20), 0, 0, 0), (zylinder(28, 120), 0, 0, 20), (zylinder(d, 20), 0, 0, 140)], fehler,
                  bei="Bei %d mm" % d,
                  tipp="Die Teile stehen übereinander. Schreib dir für jedes auf, wie hoch seine Unterseite liegt.")

def _masse(d, l):
    return 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000

def _wiegt(d):
    kg = 2 * _masse(d, 20) + _masse(28, 120)
    pruefe_ausgabe([d], zahlen=[kg], toleranz=0.05, bei="Bei %d mm" % d,
                   beispiel="Die Hantel wiegt %.2f kg" % kg,
                   tipps={_masse(d, 20) + _masse(28, 120): "Zähl die Scheiben.",
                          2 * _masse(d, 20): "Der Griff wiegt auch etwas.",
                          kg * 1000: "Das sind Gramm. masse gibt schon Kilogramm zurück."})

def test_bau():
    """Scheiben mit 60 mm: Die Hantel steht richtig"""
    _bau(60)

def test_bau_gross():
    """Scheiben mit 100 mm: Nur die Scheiben werden größer"""
    _bau(100)

def _andere_masse(hantel):
    """Ruft hantel noch einmal mit anderen Werten auf: Beide Parameter müssen benutzt werden."""
    def keine_eingabe(text=""):
        fehler("hantel liest selbst etwas ein", tipp="Die Eingabe gehört ins Hauptprogramm. Die Funktion bekommt ihre Werte beim Aufruf.")
    bauteil3d._neu()
    echt, builtins.input = builtins.input, keine_eingabe
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            teil = hantel(80, 200)
    finally:
        builtins.input = echt
    if bauteil3d._welt:
        bauteil3d._gezeigt.append(bauteil3d.vereinige(bauteil3d._welt))
    elif isinstance(teil, dict):
        bauteil3d._gezeigt.append(teil)
    _pruefe_szene([(zylinder(80, 20), 0, 0, 0), (zylinder(28, 200), 0, 0, 20), (zylinder(80, 20), 0, 0, 220)], fehler,
                  bei="Beim Aufruf hantel(80, 200)", tipp="Steht in hantel eine feste Zahl, wo ein Parameter hingehört?")

def test_funktion():
    """Du baust die Hantel mit deiner Funktion hantel(d_scheibe, l_griff)"""
    werte, funktion = [], []
    def spur(frame, ereignis, wert):
        code = frame.f_code
        if ereignis == "call" and code.co_name == "hantel":
            werte.append([frame.f_locals[n] for n in code.co_varnames[:code.co_argcount]])
            funktion.append(frame.f_globals.get("hantel"))
    alt = sys.getprofile()
    sys.setprofile(spur)
    try:
        run_program(["60"])
    finally:
        sys.setprofile(alt)
    if not werte:
        fehler("hantel(d_scheibe, l_griff) wird nie aufgerufen", tipp="Leg die Funktion mit def an und ruf sie mit Klammern auf.")
    if werte[0] != [60, 120]:
        fehler("hantel bekommt nicht den Durchmesser der Scheibe und dann die Länge des Griffs",
               tipp="Zwei Werte beim Aufruf, in dieser Reihenfolge: erst die Scheibe, dann der Griff.")
    _andere_masse(funktion[0])

def test_masse():
    """Mit 60 mm wiegt die Hantel 1.47 kg"""
    _wiegt(60)

def test_masse_andere():
    """Mit 90 mm wiegt sie 2.58 kg"""
    _wiegt(90)
