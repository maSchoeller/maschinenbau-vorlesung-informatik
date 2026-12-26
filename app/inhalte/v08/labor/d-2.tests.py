# Geprüft werden die Steine in 3D, bei verschiedenen Zahlen von Reihen.
from bauteil3d import _pruefe_szene, quader

def _mauer(reihen):
    run_program([str(reihen)])
    soll = []
    for r in range(reihen):
        for i in range(6):
            soll.append((quader(38, 18, 13), 40 * i + (20 if r % 2 else 0), 0, 15 * r))
    _pruefe_szene(soll, fehler, bei="Bei der Eingabe %d" % reihen,
                  tipp="Zähl die Steine je Reihe und sieh nach, welche Reihen versetzt sind.")

def test_eine_reihe():
    """1 Reihe: sechs Steine nebeneinander, nicht versetzt"""
    _mauer(1)

def test_zwei_reihen():
    """2 Reihen: Die obere ist nach rechts versetzt"""
    _mauer(2)

def test_fuenf_reihen():
    """5 Reihen: versetzt und nicht versetzt im Wechsel"""
    _mauer(5)

def test_acht_reihen():
    """8 Reihen: der Wechsel geht weiter"""
    _mauer(8)
