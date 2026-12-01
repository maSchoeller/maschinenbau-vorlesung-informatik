import bauteil3d as _b

def _gleich(ist, soll):
    return abs(ist - soll) <= 0.5

def _pruefe(d):
    out, ns = mit_liste("durchmesser", d)
    if "meine_welle" not in ns:
        fehler("meine_welle fehlt", tipp="Das Ergebnis von vereinige(teile) heißt meine_welle.")
    k = ns["meine_welle"]
    if not isinstance(k, dict) or "vertices" not in k:
        fehler("meine_welle ist %s statt ein Körper" % type(k).__name__, tipp="meine_welle = vereinige(teile)")
    b = _b.abmessungen(k)
    v = _b.volumen(k)
    soll_v = sum(_b.volumen(_b.zylinder(x, 20)) for x in d)
    breit = max(d)
    hoch = 20 * len(d)
    if len(d) > 1 and abs(v - _b.volumen(_b.zylinder(d[-1], 20))) <= 0.01 * soll_v:
        fehler("nur eine Stufe statt %d" % len(d), tipp="Hast du alle Stufen an teile angehängt?")
    if len(d) > 1 and _gleich(b[2], 20) and abs(v - soll_v) <= 0.01 * soll_v:
        fehler("Höhe 20 mm statt %d mm" % hoch, tipp="Stufe i muss um i * laenge nach oben.")
    if abs(v - soll_v) > 0.01 * soll_v:
        fehler("%.0f mm3 statt %.0f mm3" % (v, soll_v), tipp="Eine Stufe je Zahl, jede 20 mm lang.")
    if not (_gleich(b[0], breit) and _gleich(b[1], breit) and _gleich(b[2], hoch)):
        fehler("%.1f x %.1f x %.1f mm statt %s x %s x %s mm" % (tuple(b) + (breit, breit, hoch)))

def test_vier_stufen():
    """durchmesser = [30, 24, 18, 12]: 30 x 30 x 80 mm"""
    _pruefe([30, 24, 18, 12])

def test_grenzfall_eine_stufe():
    """Grenzfall durchmesser = [20]: 20 x 20 x 20 mm"""
    _pruefe([20])

def test_durchmesser_nicht_geordnet():
    """durchmesser = [40, 10, 40]: 40 x 40 x 60 mm"""
    _pruefe([40, 10, 40])

def test_fuenf_stufen():
    """durchmesser = [36, 28, 20, 16, 10]: 36 x 36 x 100 mm"""
    _pruefe([36, 28, 20, 16, 10])
