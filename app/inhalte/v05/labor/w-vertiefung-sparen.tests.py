def _soll(start, zins):
    geld = start
    jahre = 0
    while geld < 1000:
        geld = geld * (1 + zins / 100)
        jahre = jahre + 1
    return jahre, geld

def _pruefe(start, zins):
    z = zeilen(run_program([str(start), str(zins)]))
    letzte = z[-1] if z else ""
    jahre, geld = _soll(start, zins)
    w = zahlen(letzte)
    text = "Jahre: %s, Stand: %.2f Euro" % (jahre, geld)
    assert len(w) >= 2 and w[0] == jahre and abs(w[1] - geld) < 0.011, "Bei %s Euro und %s Prozent soll zuletzt '%s' stehen. Dein Programm gibt zuletzt aus: '%s'" % (start, zins, text, letzte)

def test_beispiel():
    """800 Euro, 5 Prozent: 5 Jahre, Stand 1021.03 Euro"""
    _pruefe(800, 5)

def test_zwei_jahre():
    """900 Euro, 10 Prozent: 2 Jahre, Stand 1089.00 Euro"""
    _pruefe(900, 10)

def test_ein_jahr():
    """999 Euro, 1 Prozent: 1 Jahr, Stand 1008.99 Euro"""
    _pruefe(999, 1)

def test_schon_erreicht():
    """Grenzfall 1000 Euro: 0 Jahre, die Schleife läuft nie, Stand 1000.00 Euro"""
    _pruefe(1000, 3)

def test_hoher_zins():
    """500 Euro, 20 Prozent: 4 Jahre, Stand 1036.80 Euro"""
    _pruefe(500, 20)

def test_langsam():
    """200 Euro, 50 Prozent: 4 Jahre, Stand 1012.50 Euro"""
    _pruefe(200, 50)
