def _pruefe(x, hin, zurueck):
    z = zeilen(run_program([str(x)]))
    h = [l for l in z if "Hin:" in l]
    r = [l for l in z if "Zurück:" in l]
    p = [l for l in z if "Probe" in l]
    assert len(h) == 1 and len(r) == 1, "Erwartet werden je eine Zeile 'Hin: …' und 'Zurück: …'. Dein Programm gibt aus: %s" % z
    wh, wr = zahlen(h[0]), zahlen(r[0])
    assert wh and abs(wh[-1] - hin) < 0.05, "Bei %s Grad Celsius soll 'Hin: %.1f Grad Fahrenheit' stehen. Dein Programm gibt aus: '%s'" % (x, hin, h[0])
    assert wr and abs(wr[-1] - zurueck) < 0.05, "Zurück soll wieder %.1f Grad Celsius ergeben. Dein Programm gibt aus: '%s'. Prüf die Formel von celsius: erst 32 abziehen, dann mal 5 durch 9." % (zurueck, r[0])
    assert len(p) == 1 and "Probe: stimmt" in p[0] and "nicht" not in p[0], "Bei %s Grad Celsius soll genau die Zeile 'Probe: stimmt' erscheinen. Dein Programm gibt aus: %s. Vergleich nach round(…, 2), nicht direkt mit ==." % (x, p)

def test_zwanzig_grad():
    """20 Grad: hin 68.0, zurück 20.0, Probe stimmt"""
    _pruefe(20, 68.0, 20.0)

def test_krumme_zahl():
    """18.4 Grad: hin 65.1, zurück 18.4, Probe stimmt (ohne round fiele sie durch)"""
    _pruefe(18.4, 65.1, 18.4)

def test_ein_grad():
    """1 Grad: hin 33.8, zurück 1.0, Probe stimmt (ohne round fiele sie durch)"""
    _pruefe(1, 33.8, 1.0)

def test_negativ():
    """-40 Grad: hin -40.0, zurück -40.0"""
    _pruefe(-40, -40.0, -40.0)

def test_null():
    """Grenzfall 0 Grad: hin 32.0, zurück 0.0"""
    _pruefe(0, 32.0, 0.0)
