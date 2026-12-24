# Der Zufall wird mit mehreren festen Startwerten durchgespielt. Geprüft wird die Fahrt, nicht die Wahl der Augenzahl.
import random
import roboter

SAATEN = (1, 2, 3)
_laeufe = {}

def _fahrten_mit_saat(nr):
    # [(gefärbte Felder, Fehlertext, Tipp dazu, Befehle)] je Startwert
    if nr not in _laeufe:
        _laeufe[nr] = []
        for saat in SAATEN:
            random.seed(saat)
            abbruch = roboter._pruefung.fahre(nr)
            lage = roboter._lage
            fehlertext = lage.fehler or (abbruch[0].strip().split("\n")[-1] if abbruch else None)
            tipp = "Vor dem Fahren nachsehen: elif frei():" if lage.fehler else (abbruch[1] if abbruch else None)
            _laeufe[nr].append((set(lage.farben), fehlertext, tipp, {s["a"] for s in lage.spur}))
    return _laeufe[nr]

def _je_lager():
    random.seed(1)
    for lauf in fahrten():
        yield lauf, _fahrten_mit_saat(lauf.nr)

def test_ohne_abbruch():
    """Der Roboter stößt nirgends an"""
    for lauf, proben in _je_lager():
        for farben, fehlertext, tipp, befehle in proben:
            if fehlertext:
                lauf.fehler(fehlertext, tipp=tipp)

def test_genug_felder():
    """Er färbt mindestens 14 Felder"""
    for lauf, proben in _je_lager():
        meiste = max(len(p[0]) for p in proben)
        if meiste < 14:
            lauf.fehler("Erwartet waren mindestens 14 von 24 Feldern in Farbe, es sind %d." % meiste,
                        tipp=None if meiste else "male gehört in die Schleife.")

def test_mitte():
    """Er kommt auch in die Mitte der Halle"""
    for lauf, proben in _je_lager():
        w, h = lauf.start.spalten, lauf.start.zeilen
        innen = max(sum(1 for s, z in p[0] if 1 < s < w and 1 < z < h) for p in proben)
        if innen < 2:
            lauf.fehler("Erwartet waren auch Felder in der Mitte, dort sind es %d." % innen,
                        tipp="Er soll auch abbiegen, wenn vor ihm noch Platz ist.")

def test_beide_richtungen():
    """Er dreht nach links und nach rechts"""
    for lauf, proben in _je_lager():
        befehle = set().union(*(p[3] for p in proben))
        for name, wort in (("links", "links"), ("rechts", "rechts")):
            if name not in befehle:
                lauf.fehler("Erwartet waren Drehungen in beide Richtungen, nach %s dreht er nie." % wort)

def test_wuerfeln():
    """Er würfelt in jedem der 200 Schritte neu"""
    z, aufrufe = mit_zufall([3])
    if len(aufrufe) < 200:
        fehler("Erwartet waren 200 Würfe, gewürfelt wurde %d-mal." % len(aufrufe),
               tipp="random.randint gehört in die Schleife.")
