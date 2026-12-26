# Geprüft werden erst die Welle in 3D, dann die Funktion masse und die Ausgabe (Zahlen, nicht Wortlaut).
import re
from bauteil3d import _pruefe_szene, zylinder

_D = [30, 45, 60, 40, 25]
_L = [40, 25, 60, 50, 30]

def _soll_szene(d, l):
    teile, z = [], 0
    for i in range(len(d)):
        teile.append((zylinder(d[i], l[i]), 0, 0, z))
        z = z + l[i]
    return teile

def _bau(d, l, name=None, werte=None):
    try:
        if name:
            mit_liste(name, werte)
        else:
            run_program()
    except AssertionError as e:
        if "IndexError" in str(e):
            raise AssertionError("Wie viele Stufen es gibt, sagt die Länge von durchmesser, auch in der Funktion." + str(e))
        raise
    _pruefe_szene(_soll_szene(d, l), fehler,
                  bei="%s = %s" % (name, werte) if name else "Mit den Listen aus der Vorlage",
                  tipp="Schreib dir für jede Stufe auf, wie hoch ihre Unterseite liegt.")

def _kg(d, l):
    return sum(3.14159265 * d[i] ** 2 / 4 * l[i] for i in range(len(d))) / 1000 * 7.85 / 1000

def _rufe(d, l):
    if isinstance(globals().get("masse"), (int, float)):
        fehler("masse ist am Ende eine Zahl, keine Funktion mehr", tipp="Speichere das Ergebnis unter einem anderen Namen als die Funktion.")
    if "masse" not in globals() or not callable(masse):
        fehler("Funktion masse(durchmesser, laengen) fehlt", tipp="Steht def masse(durchmesser, laengen): im Programm?")
    a, b = list(d), list(l)
    ist = masse(a, b)
    aufruf = "masse(%s, %s)" % (d, l)
    if ist is None:
        fehler(aufruf + " gibt None", tipp="Fehlt ein return? print zeigt nur an.")
    if not isinstance(ist, (int, float)):
        fehler("%s gibt %r statt einer Zahl" % (aufruf, ist))
    if a != d or b != l:
        fehler("masse verändert die Listen", tipp="Die Funktion liest die Listen nur.")
    soll = _kg(d, l)
    if abs(ist - soll) > max(0.006, 0.005 * soll):
        tipp = None
        if abs(ist - 1000 * soll) <= 5 * soll:
            tipp = "Das sind Gramm. Gefragt sind Kilogramm."
        elif abs(ist - 4 * soll) <= 0.02 * soll:
            tipp = "Das ist viermal so viel. Vergleich mit der Formel in der Aufgabe: Teilst du durch 4?"
        elif len(d) > 1 and abs(ist - _kg(d[-1:], l[-1:])) <= 0.006:
            tipp = "Das ist nur die letzte Stufe."
        fehler("%s gibt %.4g statt %.4g" % (aufruf, ist, soll), tipp=tipp)

def test_bau():
    """Fünf Stufen stehen lückenlos übereinander"""
    _bau(_D, _L)

def test_bau_andere_durchmesser():
    """Andere Durchmesser, gleiche Längen"""
    _bau([20, 50, 20, 50, 20], _L, "durchmesser", [20, 50, 20, 50, 20])

def test_bau_andere_laengen():
    """Andere Längen"""
    _bau(_D, [10, 80, 15, 20, 45], "laengen", [10, 80, 15, 20, 45])

def test_bau_drei_stufen():
    """durchmesser mit drei Zahlen: drei Stufen mit den ersten drei Längen"""
    _bau([50, 20, 35], _L[:3], "durchmesser", [50, 20, 35])

def test_masse():
    """masse der Welle aus der Vorlage: rund 2.47 kg"""
    _rufe(_D, _L)

def test_masse_andere():
    """masse einer Stufe und einer Welle mit sieben Stufen"""
    _rufe([80], [120])
    _rufe([20, 30, 40, 50, 40, 30, 20], [100, 90, 80, 70, 60, 50, 40])

def test_ausgabe():
    """Das Programm gibt die Masse in kg aus, auch für andere Durchmesser"""
    for d in (_D, [60, 60, 60, 60, 60]):
        soll = _kg(d, _L)
        bei = "durchmesser = %s: " % d
        aus = [z for z in zeilen(mit_liste("durchmesser", d)[0]) if not z.startswith("3D-Vorschau")]
        treffer = [z for z in aus if any(abs(w - soll) <= max(0.006, 0.005 * soll) for w in zahlen(z.replace(",", ".")))]
        if not treffer:
            fehler(bei + "%.2f kg fehlt" % soll, ausgabe=aus[-1] if aus else "",
                   tipp="Gib das Ergebnis von masse aus, in kg mit zwei Nachkommastellen.")
        if not any(re.search(r"kg|kilo", z.lower()) for z in treffer) and any(re.search(r"\d\s*(g|gramm|t|tonnen)\b", z.lower()) for z in treffer):
            fehler(bei + "Die Einheit stimmt nicht", ausgabe=treffer[-1], tipp="masse gibt Kilogramm zurück.")
        muster = re.sub(r"[\d.]+", "", treffer[-1])
        gleiche = [z for z in aus if re.sub(r"[\d.]+", "", z) == muster]
        if len(gleiche) >= len(d):
            fehler(bei + "%d Ausgaben statt einer" % len(gleiche), ausgabe=gleiche[0], tipp="Ausgegeben wird erst nach der Schleife.")
