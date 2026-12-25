# Geprüft werden die Pyramide in 3D und die Masse auf 1 g genau, nicht der genaue Satz.
from bauteil3d import _pruefe_szene, quader

def _pruefe(eingabe, stufen):
    bei = "Bei der Eingabe %d" % eingabe
    kanten = [100 - 15 * i for i in range(stufen)]
    volumen = sum(k * k * 10 for k in kanten)
    masse = volumen / 1000 * 2.7
    zeile = pruefe_ausgabe([eingabe], zahlen=[masse], toleranz=1, bei=bei,
                           beispiel="Die Pyramide wiegt %.0f g" % masse,
                           tipps={volumen: "Das ist das Volumen in mm³. Teil durch 1000 und nimm mal 2.7.",
                                  volumen / 1000: "Das ist das Volumen in cm³. Es fehlt noch mal 2.7.",
                                  volumen * 2.7: "Erst durch 1000 teilen, dann mal 2.7."})
    _pruefe_szene([(quader(k, k, 10), 0, 0, 10 * i) for i, k in enumerate(kanten)], fehler, bei=bei,
                  tipp="Die Kante ist 100 - 15 * i, die Unterseite liegt bei z = 10 * i.")

def test_eine_stufe():
    """1 Stufe: eine Platte, 270 g"""
    _pruefe(1, 1)

def test_fuenf_stufen():
    """5 Stufen: 722 g"""
    _pruefe(5, 5)

def test_sieben_stufen():
    """7 Stufen: 742 g"""
    _pruefe(7, 7)

def test_zu_viele():
    """Eingabe 9: Es bleibt bei 7 Stufen"""
    _pruefe(9, 7)
