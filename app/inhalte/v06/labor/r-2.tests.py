# Die Flagge ist 6 Felder breit und 3 Felder hoch. Farben und Richtung der Streifen sind frei.

def _flagge(lauf):
    """Die Farben als drei Reihen zu je sechs Feldern (None: nicht bemalt)."""
    frei_ = [(s, z) for z in range(1, lauf.start.zeilen + 1) for s in range(1, lauf.start.spalten + 1) if (s, z) not in lauf.start.regale]
    s0 = min(s for s, z in frei_)
    z0 = min(z for s, z in frei_)
    return [[lauf.farben.get((s0 + s, z0 + z)) for s in range(6)] for z in range(3)]

def test_bemalt():
    """Alle 18 Felder sind bemalt"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        leer_ = sum(reihe.count(None) for reihe in _flagge(lauf))
        if leer_:
            lauf.fehler("Noch %d von 18 Feldern ohne Farbe." % leer_)

def test_streifen():
    """Drei gleich breite Streifen, waagrecht oder senkrecht"""
    pruefe_ohne_abbruch()
    for lauf in fahrten():
        f = _flagge(lauf)
        if any(None in reihe for reihe in f):
            lauf.fehler("Die Flagge ist noch nicht ganz bemalt.")
            continue
        waagrecht = all(len(set(reihe)) == 1 for reihe in f)
        senkrecht = all(len({f[z][s] for z in range(3) for s in (2 * i, 2 * i + 1)}) == 1 for i in range(3))
        if waagrecht:
            streifen = [f[0][0], f[1][0], f[2][0]]
        elif senkrecht:
            streifen = [f[0][0], f[0][2], f[0][4]]
        else:
            lauf.fehler("Ich sehe noch keine drei Streifen.", tipp="Waagrecht: jede Reihe einfarbig. Senkrecht: je zwei Spalten in einer Farbe.")
            continue
        if streifen[0] == streifen[1] or streifen[1] == streifen[2]:
            lauf.fehler("Zwei Streifen nebeneinander haben dieselbe Farbe.")

def test_kurz():
    """Höchstens 30 Befehlszeilen"""
    pruefe_zeilen(30)
