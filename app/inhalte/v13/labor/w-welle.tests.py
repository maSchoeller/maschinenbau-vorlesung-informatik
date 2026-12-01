import bauteil3d as _b

def _gleich(ist, soll):
    return abs(ist - soll) <= 0.5

def _pruefe(d):
    out, ns = mit_liste("durchmesser", d)
    assert "meine_welle" in ns, "Das Ergebnis heißt meine_welle. Diesen Namen gibt es nach dem Lauf nicht."
    k = ns["meine_welle"]
    assert isinstance(k, dict) and "vertices" in k, "meine_welle soll ein Körper sein, das Ergebnis von vereinige(teile). Es ist %r." % (type(k).__name__,)
    b = _b.abmessungen(k)
    v = _b.volumen(k)
    soll_v = sum(_b.volumen(_b.zylinder(x, 20)) for x in d)
    breit = max(d)
    hoch = 20 * len(d)
    if len(d) > 1 and abs(v - _b.volumen(_b.zylinder(d[-1], 20))) <= 0.01 * soll_v:
        raise AssertionError("Es fehlen Stufen. Hast du alle an teile angehängt?")
    if len(d) > 1 and _gleich(b[2], 20) and abs(v - soll_v) <= 0.01 * soll_v:
        raise AssertionError("Die Stufen stehen alle auf gleicher Höhe. Stufe i muss um i * laenge nach oben.")
    assert abs(v - soll_v) <= 0.01 * soll_v, "Mit durchmesser = %s soll die Welle rund %.0f mm3 haben (eine Stufe je Zahl, jede 20 mm lang). Deine Welle hat %.0f mm3." % (d, soll_v, v)
    assert _gleich(b[0], breit) and _gleich(b[1], breit) and _gleich(b[2], hoch), "Mit durchmesser = %s soll die Welle %s x %s x %s mm messen. Deine misst %.1f x %.1f x %.1f mm." % ((d, breit, breit, hoch) + tuple(b))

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
