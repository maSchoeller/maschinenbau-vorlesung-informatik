# Geprüft werden je Ausreißer Zeilennummer und Wert, dann der Mittelwert der guten Werte. Die Datei schreibt der Test selbst.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

def _pruefe(werte, unten=20, oben=30):
    _datei("aquarium.txt", werte)
    gute = [w for w in werte if unten <= w <= oben]
    bei = "Bei den Werten %s" % werte
    for i, w in enumerate(werte):
        if w not in gute:
            pruefe_ausgabe([unten, oben], zahlen=[i + 1, w], ungeordnet=True, zeile_mit="Ausreißer", bei=bei,
                           tipps={i: "Die erste Zeile hat die Nummer 1. Jede Zeile zählt mit, auch die Ausreißer."})
    # Zu viel gemeldet: Zeilennummer und Wert einer guten Messung. Genannte Grenzen und „Mittelwert ohne Ausreißer“ sind erlaubt.
    for z in zeilen(run_program([str(unten), str(oben)])):
        if not enthaelt(z, "Ausreißer") or "mittel" in z.lower():
            continue
        genannt = [w for i, w in enumerate(werte) if all(any(abs(x - y) < 0.001 for x in zahlen(z)) for y in (i + 1, w))]
        if genannt and all(w in gute for w in genannt):
            fehler("%s ist kein Ausreißer" % genannt[0], ausgabe=z, tipp="Ein Wert genau auf der Grenze ist noch glaubwürdig.")
    if gute:
        tipps = {sum(werte) / len(werte): "Darin stecken noch die Ausreißer.", sum(gute) / len(werte): "Geteilt wird durch die Anzahl der guten Werte."}
        pruefe_ausgabe([unten, oben], zahlen=[sum(gute) / len(gute)], toleranz=0.006, tipps=tipps if len(gute) < len(werte) else None, bei=bei)
    else:
        pruefe_ausgabe([unten, oben], woerter=[("kein", "keine")], bei=bei)

def test_aquarium():
    """aquarium.txt, Grenzen 20 und 30: Zeile 3 und Zeile 6 melden, Mittelwert 24.95"""
    _pruefe([24.8, 24.9, 85.0, 25.1, 25.0, -127.0, 24.7, 25.2])

def test_ohne():
    """Kein Ausreißer: nur der Mittelwert 23.6"""
    _pruefe([23.0, 24.0, 23.8])

def test_grenze():
    """Grenzfall Werte genau auf der Grenze: 20 und 30 sind noch glaubwürdig"""
    _pruefe([20.0, 30.0, 40.5])

def test_nur():
    """Grenzfall nur Ausreißer: „Kein brauchbarer Wert“, kein Abbruch"""
    _pruefe([85.0, 85.0, -127.0])

def test_andere_grenzen():
    """Andere Grenzen: Gefriertruhe von -30 bis -10"""
    _pruefe([-18.5, 4.0, -19.5, -40.0], -30, -10)
