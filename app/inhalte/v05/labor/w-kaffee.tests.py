# Geprüft werden die Minuten (Schritte mal Schrittweite) und die Endtemperatur in einer Zeile, nicht der Wortlaut.

def _soll(start, n, schritt):
    t = start
    for i in range(1, n + 1):
        t = t - 0.1 * schritt * (t - 20)
    return t

def _pruefe(start, n, schritt):
    t = _soll(start, n, schritt)
    tipps = {}
    if schritt != 1 and n:
        tipps[_soll(start, n, 1)] = "Die Schrittweite gehört in die Formel: t - 0.1 * schritt * (t - 20)."
    pruefe_ausgabe([start, n, schritt], zahlen=[n * schritt, t], toleranz=0.06, tipps=tipps,
                   bei="Bei %s Grad und %s Schritten zu %g Minuten" % (start, n, schritt),
                   beispiel="Nach %.1f Minuten: %.1f Grad" % (n * schritt, t))

def test_zehn_minutenschritte():
    """90 Grad, 10 Schritte zu 1 Minute: nach 10.0 Minuten 44.4 Grad"""
    _pruefe(90, 10, 1)

def test_halbe_minuten():
    """90 Grad, 20 Schritte zu 0.5 Minuten: nach 10.0 Minuten 45.1 Grad"""
    _pruefe(90, 20, 0.5)

def test_viertel_minuten():
    """90 Grad, 40 Schritte zu 0.25 Minuten: nach 10.0 Minuten 45.4 Grad"""
    _pruefe(90, 40, 0.25)

def test_anderer_start():
    """100 Grad, 10 Schritte zu 1 Minute: nach 10.0 Minuten 47.9 Grad"""
    _pruefe(100, 10, 1)

def test_raumtemperatur():
    """Grenzfall 20 Grad: bleibt 20.0, der Kaffee ist schon auf Raumtemperatur"""
    _pruefe(20, 10, 1)

def test_kein_schritt():
    """Grenzfall 0 Schritte: Die Schleife läuft nie, es bleiben 90.0 Grad nach 0.0 Minuten"""
    _pruefe(90, 0, 1)
