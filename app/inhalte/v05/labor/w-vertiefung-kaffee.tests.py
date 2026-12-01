# Geprüft werden zehn Zeilen mit Minute und Temperatur (± 0.06), nicht der Wortlaut: Eine Zeile zählt, wenn zwei Zahlen darin stehen.

def _pruefe(start):
    z = zeilen(run_program([str(start)]))
    gedruckt = [l for l in z if len(zahlen(l)) >= 2][-10:]
    soll = []
    t = start
    for m in range(1, 11):
        t = t - 0.1 * (t - 20)
        soll.append((m, t))
    if len(gedruckt) != 10:
        fehler("%d Zeilen mit Minute und Temperatur statt 10" % len(gedruckt), ausgabe=gedruckt[-1] if gedruckt else (z[-1] if z else ""))
    for l, (m, t) in zip(gedruckt, soll):
        w = zahlen(l)
        if m not in w:
            fehler("Minute %d fehlt" % m, ausgabe=l)
        if not any(abs(x - t) <= 0.06 for x in w):
            rest = [x for x in w if x != m] or w
            naechste = min(rest, key=lambda x: abs(x - t))
            fehler("Minute %d: %s statt %.1f" % (m, "%.10g" % naechste, t), ausgabe=l)

def test_beispiel():
    """90 Grad: Minute 1: 83.0, Minute 2: 76.7, bis Minute 10"""
    _pruefe(90)

def test_siedend():
    """100 Grad: zehn Zeilen mit Minute und Temperatur"""
    _pruefe(100)

def test_lauwarm():
    """50 Grad: zehn Zeilen mit Minute und Temperatur, langsamer Abfall"""
    _pruefe(50)

def test_raumtemperatur():
    """Grenzfall 20 Grad: bleibt 20.0, der Kaffee ist schon auf Raumtemperatur"""
    _pruefe(20)
