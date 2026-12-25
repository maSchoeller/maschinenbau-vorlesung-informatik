# Geprüft werden erst die Pyramide in 3D, dann die Masse auf 3 g genau, nicht der genaue Satz.
import re
from bauteil3d import _pruefe_szene, quader

def _kanten(stufen):
    return [100 - 15 * i for i in range(stufen)]

def _bau(eingabe, stufen):
    run_program([str(eingabe)])
    _pruefe_szene([(quader(k, k, 10), 0, 0, 10 * i) for i, k in enumerate(_kanten(stufen))], fehler,
                  bei="Bei der Eingabe %d" % eingabe,
                  tipp="Schreib dir für jede Stufe auf, wie lang ihre Kante ist und wie hoch ihre Unterseite liegt.")

def _masse(stufen):
    bei = "Bei der Eingabe %d" % stufen
    volumen = sum(k * k * 10 for k in _kanten(stufen))
    masse = volumen / 1000 * 2.7
    pruefe_ausgabe([stufen], zahlen=[masse], toleranz=3, bei=bei,
                   beispiel="Die Pyramide wiegt %.0f g" % masse,
                   tipps={volumen: "Das ist das Volumen in mm³. Teil durch 1000 und nimm mal 2.7.",
                          volumen / 1000: "Das ist das Volumen in cm³. Es fehlt noch mal 2.7.",
                          volumen * 2.7: "Erst durch 1000 teilen, dann mal 2.7."})
    mit_zahl = [z for z in zeilen(run_program([str(stufen)])) if zahlen(z)]
    if stufen > 1 and len(mit_zahl) >= stufen:
        fehler(bei + ": %d Zeilen mit Zahlen statt einer" % len(mit_zahl), tipp="Ausgegeben wird erst nach der Schleife.")
    if any(re.search(r"\d\d\d(\.\d+)?\s*kg\b", z) for z in mit_zahl):
        fehler(bei + ": Die Einheit stimmt nicht", ausgabe=mit_zahl[-1], tipp="Mit 2.7 g je cm³ kommen Gramm heraus, nicht Kilogramm.")

def test_bau():
    """5 Stufen: Die Pyramide steht richtig"""
    _bau(5, 5)

def test_bau_eine():
    """1 Stufe: Es steht nur die unterste Platte"""
    _bau(1, 1)

def test_bau_zu_viele():
    """Eingabe 7, 8 und 9: Es sind immer 7 Stufen"""
    for eingabe in (7, 8, 9):
        _bau(eingabe, 7)

def test_masse():
    """5 Stufen wiegen 722 g"""
    _masse(5)

def test_masse_andere():
    """1 Stufe wiegt 270 g, 7 Stufen wiegen 742 g"""
    _masse(1)
    _masse(7)
