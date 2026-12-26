# Geprüft werden erst die Buchse in 3D, dann die Liste, nicht der genaue Satz.
import re
import bauteil3d
from bauteil3d import _pruefe_szene, ring

def _bau(eingabe, masse=(60, 30, 40)):
    soll = (masse[0], eingabe, masse[2])
    if masse == (60, 30, 40):
        run_program([str(eingabe)])
    else:
        mit_liste("buchse", list(masse), [eingabe])
    if not bauteil3d._gezeigt:
        fehler("Bei der Eingabe %d und der Liste %s wird nichts gebaut" % (eingabe, list(masse)),
               tipp="Die Bohrung passt, solange sie größer als 0 und kleiner als außen ist. Außen steht in der Liste.")
    _pruefe_szene([(ring(*soll), 0, 0, 0)], fehler,
                  bei="Bei der Eingabe %d und der Liste %s" % (eingabe, list(masse)),
                  tipp="Alle drei Maße der Buchse kommen aus der Liste. Die neue Bohrung gehört zuerst hinein.")

def _saetze(eingabe):
    # Ausgabezeilen ohne Listen und Zahlen
    aus = re.sub(r"\[[^\]]*\]", " ", run_program([str(eingabe)]))
    return [s for s in (" ".join(re.sub(r"-?\d+", " ", z).split()) for z in aus.split("\n")) if s]

def _geht_nicht(eingabe):
    gut = _saetze(45)
    bauteil3d._neu()
    schlecht = _saetze(eingabe)
    if bauteil3d._gezeigt:
        fehler("Bei der Eingabe %d wird trotzdem etwas gebaut" % eingabe, tipp="Prüf die Bohrung, bevor du baust. Steht noch die Zeile mit zeige aus der Vorlage da?")
    # eine Meldung ist, was nur bei einer unpassenden Bohrung dasteht
    if not [s for s in schlecht if s not in gut]:
        fehler("Bei der Eingabe %d fehlt eine eigene Meldung" % eingabe, tipp="Die Meldung steht nur da, wenn die Bohrung nicht geht.")

def test_bau():
    """Eingabe 45: Buchse mit 60 außen, 45 Bohrung, 40 lang"""
    _bau(45)

def test_bau_grenzen():
    """Grenzfälle 1 und 59: Die Buchse wird noch gebaut"""
    _bau(1)
    _bau(59)

def test_andere_liste():
    """Andere Liste [80, 30, 25]: auch 70 mm Bohrung passen"""
    _bau(45, (80, 30, 25))
    _bau(70, (80, 30, 25))

def test_zu_gross():
    """Grenzfall 60 und 75: nichts bauen, eine Meldung"""
    _geht_nicht(60)
    _geht_nicht(75)

def test_zu_klein():
    """Grenzfall 0 und -5: nichts bauen, eine Meldung"""
    _geht_nicht(0)
    _geht_nicht(-5)

def test_liste():
    """Eingabe 45: Die Liste [60, 45, 40] wird ausgegeben"""
    aus = run_program(["45"])
    listen = re.findall(r"\[[^\]]*\]", aus)
    if not listen:
        fehler("Liste fehlt", tipp="Gib die ganze Liste mit print aus.")
    # wortlaut: die ausgegebene Liste selbst ist das Ergebnis
    if listen[-1].replace(" ", "") != "[60,45,40]":
        fehler("Die Liste stimmt nicht", ausgabe=listen[-1], tipp="Die neue Bohrung steht in der Liste an der Stelle der alten.")
