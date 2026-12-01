import re

def _pruefe(eingaben):
    werte = eingaben[1:]
    z = zeilen(run_program([str(e) for e in eingaben]))
    # Eine Blatt-Zeile: das Wort „Blatt“ und genau zwei ganze Zahlen (Nummer, Punkte), egal wie formatiert
    # („Blatt 1: 8 Punkte“, „Blatt 1 - 8 P.“). Eingabeaufforderungen wie „Punkte für Blatt 1:“ haben nur eine Zahl.
    ist, zeilen_ = [], []
    for l in z:
        w = [int(x) for x in re.findall(r"-?\d+", l)]
        if enthaelt(l, "blatt") and len(w) == 2:
            ist.append(tuple(w))
            zeilen_.append(l)
    soll = [(i + 1, w) for i, w in enumerate(werte)]
    if len(ist) != len(soll):
        zeige = zeilen_[len(soll)] if len(ist) > len(soll) else (z[-1] if z else "")
        fehler("%d Blatt-Zeilen statt %d" % (len(ist), len(soll)), ausgabe=zeige)
    for i in range(len(soll)):
        if ist[i] != soll[i]:
            if ist[i][0] == soll[i][0]:
                fehler("Blatt %d: %d statt %d Punkte" % (soll[i][0], ist[i][1], soll[i][1]), ausgabe=zeilen_[i])
            fehler("Zeile %d: Blatt %d statt Blatt %d" % (i + 1, ist[i][0], soll[i][0]), ausgabe=zeilen_[i])

def test_drei_blaetter():
    """3 Blätter mit 8, 10, 4 Punkten: je Blatt eine Zeile „Blatt 1: 8 Punkte“ bis „Blatt 3: 4 Punkte“"""
    _pruefe([3, 8, 10, 4])

def test_grenzfall_ein_blatt():
    """Grenzfall 1 Blatt mit 7 Punkten: „Blatt 1: 7 Punkte“"""
    _pruefe([1, 7])

def test_grenzfall_kein_blatt():
    """Grenzfall 0 Blätter: keine Zeile, die Schleife läuft nie"""
    _pruefe([0])

def test_null_punkte():
    """2 Blätter mit 0 und 9 Punkten: auch 0 Punkte bekommen eine Zeile"""
    _pruefe([2, 0, 9])
