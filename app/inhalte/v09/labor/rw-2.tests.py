# Jedes Lager wird mit mehreren festen Startwerten bemalt. Geprüft werden die Farben am Ende, nicht der Weg.
import random
import roboter

SAATEN = (1, 2, 3, 4, 5)
FARBEN = ("rot", "blau", "gelb", "gruen")
_proben = {}

def _laeufe():
    random.seed(1)
    ergebnis = []
    for lauf in fahrten():
        if lauf.nr not in _proben:
            _proben[lauf.nr] = []
            for saat in SAATEN:
                random.seed(saat)
                abbruch = roboter._pruefung.fahre(lauf.nr)
                _proben[lauf.nr].append(roboter._Lauf(roboter._pruefung, lauf.nr, abbruch))
        ergebnis.append((lauf, _proben[lauf.nr]))
    return ergebnis

def _scheitert(lauf, probe, text, tipp=None):
    lauf.daten = probe.daten
    lauf.fehler(text, tipp=tipp)

def _reihen(probe):
    # die Farben jeder Reihe von links nach rechts, so weit sie zur Fläche gehört
    w = probe.start
    reihen = []
    for z in range(1, w.zeilen + 1):
        felder = [(s, z) for s in range(1, w.spalten + 1) if (s, z) not in w.regale]
        reihen.append([(p, probe.farben.get(p, "")) for p in felder])
    return reihen

def test_ohne_abbruch():
    """Der Roboter stößt nirgends an"""
    for lauf, proben in _laeufe():
        for p in proben:
            if p.abbruch:
                _scheitert(lauf, p, p.abbruch[0].replace("RoboterFehler: ", ""), p.abbruch[1])

def test_alles_bunt():
    """Jedes freie Feld hat eine der vier Farben"""
    for lauf, proben in _laeufe():
        for p in proben:
            for reihe in _reihen(p):
                for (s, z), f in reihe:
                    if f not in FARBEN:
                        _scheitert(lauf, p, "Das Feld in Spalte %d, Reihe %d %s." % (s, z, "ist noch nicht gefärbt" if not f else "hat keine der vier Farben"))

def test_nachbarn():
    """Nebeneinander steht nie zweimal dieselbe Farbe"""
    for lauf, proben in _laeufe():
        for p in proben:
            for reihe in _reihen(p):
                for ((s, z), a), (rechts_davon, b) in zip(reihe, reihe[1:]):
                    if a and a == b:
                        _scheitert(lauf, p, "In Reihe %d sind die Spalten %d und %d beide %s." % (z, s, s + 1, a),
                                   "Kann die neue Zahl noch einmal die alte Farbe treffen?")

def test_zufall():
    """Das Muster ist wirklich zufällig: jede Farbe kann auf jede andere folgen"""
    paare, rueck, neu = set(), 0, 0
    for lauf, proben in _laeufe():
        if len(set(tuple(sorted(p.farben.items())) for p in proben)) < len(SAATEN):
            lauf.fehler("Zwei Fahrten ergeben genau dasselbe Muster.", tipp="Die Farben sollen mit random.randint gewürfelt werden.")
        for p in proben:
            for reihe in _reihen(p):
                f = [farbe for feld, farbe in reihe]
                paare.update((a, b) for a, b in zip(f, f[1:]) if a != b and a and b)
                for a, b, c in zip(f, f[1:], f[2:]):
                    if a == c:
                        rueck = rueck + 1
                    else:
                        neu = neu + 1
    if len(paare) < 10 or not rueck or not neu:
        fehler("Das Muster folgt einer festen Ordnung.",
               tipp="Würfle jedes Feld neu. Nur die Farbe links daneben ist verboten, alle anderen sind erlaubt.")
