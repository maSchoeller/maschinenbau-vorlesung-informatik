def _pruefe(start):
    z = zeilen(run_program([str(start)]))
    gedruckt = [l for l in z if l.lower().startswith("minute")]
    soll = []
    t = start
    for m in range(1, 11):
        t = t - 0.1 * (t - 20)
        soll.append((m, t))
    text = "\n".join("Minute %s: %.1f Grad" % (m, t) for m, t in soll)
    ok = len(gedruckt) == 10
    if ok:
        for l, (m, t) in zip(gedruckt, soll):
            w = zahlen(l)
            if len(w) < 2 or w[0] != m or abs(w[1] - t) > 0.06:
                ok = False
    assert ok, "Bei %s Grad sollen zehn Zeilen erscheinen:\n%s\nDein Programm gibt aus:\n%s" % (start, text, ausgabe_text(gedruckt))

def test_beispiel():
    """90 Grad: Minute 1: 83.0, Minute 2: 76.7, bis Minute 10"""
    _pruefe(90)

def test_siedend():
    """100 Grad: zehn Zeilen"""
    _pruefe(100)

def test_lauwarm():
    """50 Grad: zehn Zeilen, langsamer Abfall"""
    _pruefe(50)

def test_raumtemperatur():
    """Grenzfall 20 Grad: bleibt 20.0, der Kaffee ist schon auf Raumtemperatur"""
    _pruefe(20)
