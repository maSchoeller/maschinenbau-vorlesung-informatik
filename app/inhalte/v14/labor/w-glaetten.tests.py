# Geprüft werden die geglätteten Werte in ihrer Reihenfolge (Zahlen, nicht Wortlaut).
import json

def _soll(werte):
    neu = []
    for i in range(len(werte)):
        if i == 0 or i == len(werte) - 1:
            neu.append(werte[i])
        else:
            neu.append((werte[i - 1] + werte[i] + werte[i + 1]) / 3)
    return neu

def _pruefe(werte):
    # auf zwei Stellen, damit die Meldung kurz bleibt; erlaubt ist weiter eine Abweichung von 0.01
    soll = [round(w, 2) for w in _soll(werte)]
    schon = list(werte)
    for i in range(1, len(schon) - 1):
        schon[i] = (schon[i - 1] + schon[i] + schon[i + 1]) / 3
    tipps = {}
    for a, b in zip(schon, soll):
        if abs(a - b) > 0.02:
            tipps[a] = "Rechne immer mit den gemessenen Werten, nicht mit schon geglätteten."
        if abs(round(b, 1) - b) > 0.02:
            tipps[round(b, 1)] = "Gib zwei Nachkommastellen aus."
    bei = "Messwerte " + ", ".join("%g" % w for w in werte)
    try:
        pruefe_ausgabe([len(werte)] + list(werte), zahlen=soll, zusammen=True, tipps=tipps, bei=bei)
    except AssertionError as e:
        t = str(e)
        k = t.find("\x1fKC")
        if k < 0 or "Keine Ausgabe" in t or "Abbruch" in t:
            raise
        d = json.loads(t[k + 3:])
        problem = [z[1] for z in d if z[0] == "Fehler"][0]
        tipp = [z[1] for z in d if z[0] == "Tipp"]
        aus = [z[1] for z in d if z[0] == "Deine Ausgabe"]
        rand = ["Zahl %g fehlt" % w for w in (soll[0], soll[-1])] + ["statt %g" % w for w in (soll[0], soll[-1])]
        if problem.startswith("Reihenfolge"):
            problem = "erwartet " + ", ".join("%g" % w for w in soll)
        fehler("%s: %s" % (bei, problem), ausgabe=aus[0] if aus else None,
               tipp=tipp[0] if tipp else "Jeder Messwert bekommt genau einen neuen Wert, auch der erste und der letzte."
               if any(problem.endswith(r) for r in rand) else "Rechne einen inneren Wert von Hand nach.")
    # Unfertige Listen: print steht noch in der Schleife
    for z in zeilen(run_program([str(w) for w in [len(werte)] + list(werte)])):
        teil = zahlen(z)
        if "[" in z and 1 < len(teil) < len(soll) and all(abs(a - b) <= 0.01 for a, b in zip(teil, soll)) and abs(teil[1] - werte[1]) > 0.02:
            fehler(bei + ": Die Reihe erscheint schon, bevor sie fertig ist", ausgabe=z, tipp="Gib die Liste erst nach der Schleife aus.")

def _wie_oft(werte):
    aus = zeilen(run_program([str(w) for w in [len(werte)] + werte]))
    return len([z for z in aus if "[" not in z and zahlen(z)[-1:] == [werte[0]]])

def test_fuenf_werte():
    """Messwerte 10, 14, 10, 18, 12"""
    _pruefe([10, 14, 10, 18, 12])

def test_drei_werte():
    """Messwerte 3, 9, 6"""
    _pruefe([3, 9, 6])

def test_zwei_werte():
    """Grenzfall zwei Messwerte: beide bleiben"""
    _pruefe([4, 8])

def test_ein_wert():
    """Grenzfall ein Messwert: er bleibt und steht nur einmal da"""
    _pruefe([7])
    # bei zwei Messwerten steht der erste so oft da, wie das Programm ihn zeigen will (etwa gemessen und geglättet)
    if _wie_oft([7]) > max(1, _wie_oft([7, 8])):
        fehler("Messwert 7: Er steht zweimal in der Ausgabe", tipp="Bei einem einzigen Messwert sind der erste und der letzte derselbe.")

def test_acht_kommawerte():
    """Acht Messwerte mit Komma und Minus"""
    _pruefe([2.5, -1.5, 8, 3.5, 3.5, 20, -4, 1])
