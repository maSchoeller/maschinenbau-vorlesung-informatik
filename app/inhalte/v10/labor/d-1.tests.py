# Geprüft werden erst der Stapel in 3D, dann Höhe (mm) und Last (kg, auf 0.25 genau, wer jede Scheibe rundet, besteht auch), nicht der genaue Satz.
import bauteil3d
from bauteil3d import _koerper, _pruefe_szene, zylinder

try:
    import kursausgabe
except ImportError:
    # Außerhalb der Kursseite schreibt zeige() eine Zeile mit Zahlen. Die gehört nicht zur Ausgabe des Programms.
    import sys, types
    sys.modules["kursausgabe"] = types.ModuleType("kursausgabe")
    sys.modules["kursausgabe"].zeige = lambda art, daten: None

def _scheiben(anzahl):
    return [200 * 0.9 ** i for i in range(anzahl)]

def _last(anzahl):
    return sum(3.14159265 * d * d / 4 * 20 / 1000 * 7.85 / 1000 for d in _scheiben(anzahl))

def _bau(grenze, anzahl):
    bei = "Bei %s kg" % grenze
    tipp = "Prüf vor jeder Scheibe beides: Trägt die Palette sie noch, und passt sie noch in die Höhe?"
    run_program([str(grenze)])
    ist = _koerper(bauteil3d._gezeigt[-1]) if bauteil3d._gezeigt else []
    # Zu viele Scheiben, die richtig übereinander liegen: Die Schleife hört zu spät auf
    if len(ist) > anzahl and sorted(round(k[2]) for k in ist) == [20 * i for i in range(len(ist))]:
        fehler(bei + ": %d %s statt %d" % (len(ist), "Scheibe" if len(ist) == 1 else "Scheiben", anzahl), tipp=tipp)
    if ist or anzahl:
        _pruefe_szene([(zylinder(d, 20), 0, 0, 20 * i) for i, d in enumerate(_scheiben(anzahl))], fehler, bei=bei, tipp=tipp)

def _zahlen(grenze, anzahl):
    bei = "Bei %s kg" % grenze
    last, hoehe = round(_last(anzahl), 1), 20 * anzahl
    mit_zahl = [z for z in zeilen(run_program([str(grenze)])) if zahlen(z) and "3D-Welt" not in z]
    if not mit_zahl:
        fehler(bei + ": Höhe und Last fehlen", tipp="Höhe und Last stehen immer da, auch wenn keine Scheibe auf die Palette passt.")
    if anzahl and any(abs(x - _last(anzahl) * 1000) < 250 for z in mit_zahl for x in zahlen(z)):
        fehler(bei + ": Die Last steht in Gramm da", ausgabe=mit_zahl[-1], tipp="Gefragt sind kg.")
    pruefe_ausgabe([str(grenze)], zahlen=[hoehe, last], toleranz=0.25, ungeordnet=True, zusammen=True, bei=bei,
                   beispiel="Höhe %d mm, Last %.1f kg" % (hoehe, last),
                   tipps={_last(anzahl + 1): "Die Last enthält eine Scheibe, die nicht mehr auf dem Stapel liegt."})
    if anzahl > 2 and len(mit_zahl) > 2:
        fehler(bei + ": %d Zeilen mit Zahlen" % len(mit_zahl), tipp="Ausgegeben wird erst nach der Schleife.")

def test_bau():
    """19 kg: 6 Scheiben stehen richtig übereinander"""
    _bau(19, 6)

def test_bau_knapp():
    """Knapp unter und über der Last für 3 Scheiben: 12 kg und 12.3 kg"""
    _bau(12, 2)
    _bau(12.3, 3)

def test_bau_hoehe():
    """100 kg: Bei 300 mm ist Schluss, das sind 15 Scheiben"""
    _bau(100, 15)

def test_bau_leer():
    """4 kg trägt nicht einmal die erste Scheibe: Die Palette bleibt leer"""
    _bau(4, 0)

def test_zahlen():
    """19 kg: Höhe 120 mm, Last 18.6 kg"""
    _zahlen(19, 6)

def test_zahlen_knapp():
    """8.8 kg trägt 1 Scheibe, 9.1 kg trägt 2 Scheiben"""
    _zahlen(8.8, 1)
    _zahlen(9.1, 2)

def test_zahlen_hoehe():
    """26 kg und 100 kg: 300 mm, Last 24.9 kg"""
    _zahlen(26, 15)
    _zahlen(100, 15)

def test_zahlen_leer():
    """4 kg: Höhe 0, Last 0"""
    _zahlen(4, 0)
