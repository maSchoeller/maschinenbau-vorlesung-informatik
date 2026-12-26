# Geprüft werden erst die Säulen, dann das Dach in 3D, dann die Zahl der Säulen, nicht der genaue Satz.
from bauteil3d import _pruefe_szene, _koerper, _gezeigt, quader, zylinder

def _saeulen(reihen, spalten):
    return [(zylinder(10, 60), 30 * s, 30 * r, 0) for r in range(reihen) for s in range(spalten)]

def _dach(reihen, spalten):
    breite, tiefe = 30 * (spalten - 1), 30 * (reihen - 1)
    return (quader(breite + 20, tiefe + 20, 8), breite / 2, tiefe / 2, 60)

def _bei(reihen, spalten):
    return "Bei %d %s zu je %d" % (reihen, "Reihe" if reihen == 1 else "Reihen", spalten)

_gebaut = {}

def _baue(reihen, spalten):
    # jede Halle nur einmal bauen lassen, sonst dauert die Prüfung auf langsamen Geräten zu lange
    if (reihen, spalten) not in _gebaut:
        run_program([str(reihen), str(spalten)])
        _gebaut[(reihen, spalten)] = list(_gezeigt)
    _gezeigt[:] = _gebaut[(reihen, spalten)]

def _szene(faelle):
    for reihen, spalten in faelle:
        _baue(reihen, spalten)
        bei = _bei(reihen, spalten)
        if not _gezeigt:
            fehler(bei + ": Es ist nichts in 3D zu sehen", tipp="Am Ende des Programms zeigt zeige() alles, was du hingestellt hast.")
        # erst die Säulen allein: alles, was 60 mm hoch ist
        ist = sorted((round(k[0], 1), round(k[1], 1)) for k in _koerper(_gezeigt[-1]) if abs(k[5] - 60) < 0.1)
        soll = sorted((float(30 * s), float(30 * r)) for r in range(reihen) for s in range(spalten))
        if ist != soll:
            if len(ist) > len(set(ist)):
                fehler(bei + ": %d Säulen statt %d" % (len(ist), len(soll)), tipp="Mindestens eine Säule steht doppelt. Baut deine Schleife auch die erste, die schon in der Vorlage steht?")
            if len(ist) != len(soll):
                fehler(bei + ": %d Säulen statt %d" % (len(ist), len(soll)), tipp="Jede Reihe bekommt alle ihre Säulen. Welche Schleife läuft in welcher?")
            fehler(bei + ": Die Säulen stehen nicht an ihren Plätzen", tipp="In einer Reihe stehen die Säulen nebeneinander in x. Die Reihen liegen hintereinander in y. Der Abstand ist 30 mm.")

def _alles(faelle):
    for reihen, spalten in faelle:
        _baue(reihen, spalten)
        _pruefe_szene(_saeulen(reihen, spalten) + [_dach(reihen, spalten)], fehler, bei=_bei(reihen, spalten),
                      tipp="Das Dach ist 8 mm dick, liegt oben auf den Säulen und ragt an jeder Seite 10 mm über die Mitten der äußersten Säulen.")

def test_saeulen():
    """3 Reihen zu je 4 Säulen stehen an ihren Plätzen"""
    _szene([(3, 4)])

def test_saeulen_andere():
    """Auch 1 Reihe, 1 Säule je Reihe und 4 Reihen zu je 2 stimmen"""
    _szene([(1, 3), (3, 1), (1, 1), (4, 2)])

def test_dach():
    """3 Reihen zu je 4 Säulen: Das Dach ist 110 mm breit, 80 mm tief und liegt mittig darauf"""
    _alles([(3, 4)])

def test_dach_andere():
    """Das Dach passt auch bei 1 Reihe, 1 Säule und 4 Reihen zu je 2"""
    _alles([(1, 3), (3, 1), (1, 1), (4, 2)])

def test_anzahl():
    """Die Zahl der Säulen wird einmal ausgegeben"""
    for reihen, spalten in [(3, 4), (1, 5)]:
        bei = _bei(reihen, spalten)
        anzahl = reihen * spalten
        pruefe_ausgabe([reihen, spalten], zahlen=[anzahl], bei=bei, beispiel="Säulen: %d" % anzahl,
                       tipps={reihen + spalten: "Gefragt ist die Zahl aller Säulen. Zähl sie für 3 Reihen zu je 4 auf Papier."} if reihen + spalten != anzahl else {})
        text = run_program([str(reihen), str(spalten)])
        # erst nach der letzten Eingabe: In der Frage darf eine Zahl stehen, etwa „Reihen (mindestens 1): “
        text = text[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:]
        mit_zahl = [z for z in zeilen(text) if zahlen(z) and not z.startswith("3D-Vorschau")]
        if len(mit_zahl) > 1:
            fehler(bei + ": %d Zeilen mit Zahlen statt einer" % len(mit_zahl), tipp="Ausgegeben wird erst, wenn alle Säulen stehen.")
