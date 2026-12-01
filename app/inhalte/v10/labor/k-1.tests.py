def _zaehle(geheim):
    if not ("computer_raet" in globals() and callable(computer_raet)):
        fehler("Funktion computer_raet(geheim) fehlt", tipp="Steht def computer_raet(geheim): im Programm?")
    tipps = []
    echt = globals()["hinweis"]
    def zaehl(geraten, g):
        tipps.append(geraten)
        if len(tipps) > 7:
            fehler("Zahl %s braucht mehr als 7 Tipps" % geheim, ausgabe="Tipps: " + ", ".join(str(t) for t in tipps))
        return echt(geraten, g)
    globals()["hinweis"] = zaehl
    try:
        n = computer_raet(geheim)
    finally:
        globals()["hinweis"] = echt
    return n, tipps

def test_hoechstens_sieben():
    """Für jede Zahl von 1 bis 100 reichen höchstens 7 Tipps"""
    for g in range(1, 101):
        n, tipps = _zaehle(g)
        if n > 7:
            fehler("Zahl %s: %s Versuche statt höchstens 7" % (g, n))

def test_rueckgabe_stimmt():
    """Die Rückgabe ist die Zahl der Tipps, der letzte Tipp ist die gesuchte Zahl"""
    for g in (1, 2, 17, 50, 73, 99, 100):
        n, tipps = _zaehle(g)
        if n != len(tipps):
            fehler("Zahl %s: Rückgabe %s statt %s" % (g, n, len(tipps)), tipp="Die Rückgabe ist die Zahl der Tipps, die der Computer gefragt hat.")
        if not (tipps and tipps[-1] == g):
            fehler("Zahl %s: letzter Tipp %s statt %s" % (g, tipps[-1] if tipps else "fehlt", g))

def test_erster_tipp_gleich():
    """Der erste Tipp hängt nicht von der gesuchten Zahl ab"""
    erste = set()
    for g in (3, 40, 77, 100):
        n, tipps = _zaehle(g)
        erste.add(tipps[0] if tipps else None)
    if len(erste) != 1:
        fehler("Erster Tipp je nach Zahl verschieden: %s" % ", ".join(sorted(str(e) for e in erste)), tipp="Der erste Tipp darf die gesuchte Zahl nicht kennen.")

def test_grenzfall_eins():
    """Grenzfall Zahl 1"""
    n, tipps = _zaehle(1)
    if not (tipps and tipps[-1] == 1):
        fehler("Letzter Tipp %s statt 1" % (tipps[-1] if tipps else "fehlt"))

def test_grenzfall_hundert():
    """Grenzfall Zahl 100"""
    n, tipps = _zaehle(100)
    if not (tipps and tipps[-1] == 100):
        fehler("Letzter Tipp %s statt 100" % (tipps[-1] if tipps else "fehlt"))
