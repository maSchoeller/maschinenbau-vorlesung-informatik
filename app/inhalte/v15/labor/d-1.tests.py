# Geprüft werden die Scheiben in 3D und die Höhe in der Ausgabe. Die Datei schreibt der Test selbst.
from bauteil3d import _pruefe_szene, zylinder

def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

_FIGUR = [30, 30, 28, 24, 18, 14, 12, 11, 10, 10, 10, 10, 11, 12, 16, 12, 14, 17, 19, 20, 20, 19, 17, 14, 10]

def _baue(masse, bei):
    _datei("figur.txt", masse)
    text = run_program()
    _pruefe_szene([(zylinder(d, 2), 0, 0, 2 * i) for i, d in enumerate(masse)], fehler, bei=bei,
                  tipp="Jede Scheibe ist 2 mm hoch. Wie hoch liegt die Unterseite der nächsten?")
    return text

def test_figur():
    """Die Figur aus der Datei: 25 Scheiben lückenlos übereinander"""
    _baue(_FIGUR, "Mit der Datei aus der Aufgabe")

def test_andere_figur():
    """Eine andere Datei mit 6 Scheiben"""
    _baue([20, 15.5, 10, 10, 14, 7.5], "Mit einer anderen Datei")

def test_hoehe():
    """Die Höhe steht in der Ausgabe: 50 mm und 12 mm"""
    for masse in (_FIGUR, [20, 15.5, 10, 10, 14, 7.5]):
        aus = [z for z in zeilen(_baue(masse, "")) if not z.startswith("3D-Vorschau")]
        soll = 2 * len(masse)
        if not any(abs(x - soll) < 0.01 for z in aus for x in zahlen(z)):
            fehler("Höhe %d mm fehlt" % soll, ausgabe=aus[-1] if aus else "", tipp="Wie viele Scheiben sind es, und wie hoch ist jede?")
