# Geprüft werden zehn Zeilen mit Minute und Temperatur (± 0.06), nicht der Wortlaut: Eine Zeile zählt, wenn zwei Zahlen darin stehen.

def _pruefe(start):
    z = zeilen(run_program([str(start)]))
    gedruckt = [l for l in z if len(zahlen(l)) >= 2][-10:]
    soll = []
    t = start
    for m in range(1, 11):
        t = t - 0.1 * (t - 20)
        soll.append((m, t))
    text = "\n".join("Minute %s: %.1f Grad" % (m, t) for m, t in soll[:2]) + "\n... bis Minute 10: %.1f Grad" % soll[-1][1]
    ok = len(gedruckt) == 10
    erste = ""
    if ok:
        for l, (m, t) in zip(gedruckt, soll):
            w = zahlen(l)
            if m not in w or not any(abs(x - t) <= 0.06 for x in w):
                ok = False
                erste = "Zeile %d soll Minute %d und %.1f Grad enthalten, dein Programm gibt aus: %s" % (m, m, t, l)
                break
    if len(gedruckt) != 10:
        erste = "Erwartet sind zehn Zeilen mit je Minute und Temperatur, dein Programm gibt %d solche Zeilen aus." % len(gedruckt)
    assert ok, "Bei %s Grad soll es zum Beispiel so aussehen:\n%s\n%s" % (start, text, erste)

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
