def _soll(start, n, schritt):
    t = start
    for i in range(1, n + 1):
        t = t - 0.1 * schritt * (t - 20)
    return t

def _pruefe(start, n, schritt):
    z = zeilen(run_program([str(start), str(n), str(schritt)]))
    letzte = z[-1] if z else ""
    t = _soll(start, n, schritt)
    w = zahlen(letzte)
    text = "Nach %s Minuten: %.1f Grad" % (float(n * schritt), t)
    ok = len(w) >= 2 and abs(w[0] - n * schritt) < 0.001 and abs(w[1] - t) < 0.06
    assert ok, "Bei %s Grad, %s Schritten zu %g Minuten soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (start, n, schritt, text, letzte)

def test_zehn_minutenschritte():
    """90 Grad, 10 Schritte zu 1 Minute: Nach 10.0 Minuten: 44.4 Grad"""
    _pruefe(90, 10, 1)

def test_halbe_minuten():
    """90 Grad, 20 Schritte zu 0.5 Minuten: Nach 10.0 Minuten: 45.1 Grad"""
    _pruefe(90, 20, 0.5)

def test_viertel_minuten():
    """90 Grad, 40 Schritte zu 0.25 Minuten: Nach 10.0 Minuten: 45.4 Grad"""
    _pruefe(90, 40, 0.25)

def test_anderer_start():
    """100 Grad, 10 Schritte zu 1 Minute: Nach 10.0 Minuten: 47.9 Grad"""
    _pruefe(100, 10, 1)

def test_raumtemperatur():
    """Grenzfall 20 Grad: bleibt 20.0, der Kaffee ist schon auf Raumtemperatur"""
    _pruefe(20, 10, 1)

def test_kein_schritt():
    """Grenzfall 0 Schritte: Die Schleife läuft nie, es bleiben 90.0 Grad"""
    _pruefe(90, 0, 1)
