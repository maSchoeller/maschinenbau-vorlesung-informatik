# Jedes Lager wird mit mehreren festen Startwerten gefahren. Ausgewertet wird, in welche Richtung jedes Feld gefahren wurde.
import random
import roboter

SAATEN = (1, 2, 3, 4, 5)
_NACH = ((0, -1), (1, 0), (0, 1), (-1, 0))
_proben = {}

def _laeufe():
    # [(angezeigter Lauf, [Läufe je Startwert])]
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

def _felder(probe):
    # je gefahrenem Feld: (Drehung gegenüber dem Feld davor: 0 geradeaus, 1 rechts, 3 links, 2 zurück; ging es auch geradeaus?)
    w = probe.start
    spalte, zeile, blick = w.start
    felder = []
    for s in probe.spur:
        if s["a"] == "vor":
            vorn = (spalte + _NACH[blick][0], zeile + _NACH[blick][1])
            offen = 1 <= vorn[0] <= w.spalten and 1 <= vorn[1] <= w.zeilen and vorn not in w.regale
            felder.append(((s["r"] - blick) % 4, offen))
            spalte, zeile, blick = s["s"], s["y"], s["r"]
    return felder

def test_ohne_abbruch():
    """Der Roboter stößt nirgends an, egal wie der Zufall fällt"""
    for lauf, proben in _laeufe():
        for p in proben:
            if p.abbruch:
                _scheitert(lauf, p, p.abbruch[0].replace("RoboterFehler: ", ""), p.abbruch[1] or "Prüf vor dem Fahren, ob das Feld in der gewählten Richtung frei ist.")

def test_zwanzig():
    """Er fährt genau 20 Felder weit"""
    for lauf, proben in _laeufe():
        for p in proben:
            n = len(_felder(p))
            if n != 20:
                _scheitert(lauf, p, "Erwartet waren 20 Felder, gefahren ist er %d." % n,
                           "Zählt deine Schleife auch Runden, in denen er nicht fährt?" if n else None)

def test_nie_zurueck():
    """Er fährt nie dahin zurück, wo er gerade herkam"""
    for lauf, proben in _laeufe():
        for p in proben:
            for nr, (dreh, offen) in enumerate(_felder(p), 1):
                if dreh == 2:
                    _scheitert(lauf, p, "Beim %d. Feld fährt er rückwärts zur vorigen Richtung." % nr,
                               "War die gewürfelte Richtung zu, dreh erst zurück, bevor du neu würfelst.")

def test_zufall():
    """Er würfelt vor jedem Feld: Auch bei freier Bahn biegt er manchmal ab, und die Fahrten sind verschieden"""
    alle = []
    for lauf, proben in _laeufe():
        if len(set(tuple((s["s"], s["y"]) for s in p.spur if s["a"] == "vor") for p in proben)) < 2:
            lauf.fehler("Die Fahrten sind jedes Mal gleich.", tipp="Würfle die Richtung mit random.randint, vor jedem Feld neu.")
        for p in proben:
            alle = alle + _felder(p)
    frei_vorn = set(dreh for dreh, offen in alle if offen)
    ueberhaupt = set(dreh for dreh, offen in alle)
    if not (0 in frei_vorn and (1 in frei_vorn or 3 in frei_vorn) and 1 in ueberhaupt and 3 in ueberhaupt):
        fehler("Auch wenn es geradeaus weitergeht, soll er manchmal abbiegen und manchmal nicht, nach links wie nach rechts.",
               tipp="Gewürfelt wird vor jedem Feld, nicht erst vor einem Hindernis.")

def test_gesagt():
    """Am Ende sagt er, wie oft er nach links abgebogen ist"""
    for lauf, proben in _laeufe():
        for p in proben:
            soll = sum(1 for dreh, offen in _felder(p) if dreh == 3)
            if not p.gesagt:
                _scheitert(lauf, p, "Der Roboter hat nichts gesagt.", "Zum Sprechen gibt es sage(...).")
            elif p.gesagt[-1].strip() != str(soll):
                _scheitert(lauf, p, "Der Roboter sagt „%s“, nach links abgebogen ist er %d-mal." % (p.gesagt[-1][:40], soll),
                           "Gezählt wird nur, wenn er danach auch in die neue Richtung fährt.")
