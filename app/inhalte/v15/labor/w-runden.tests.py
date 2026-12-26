# Die Datei wird vor jedem Lauf neu geschrieben: Geprüft werden schnellste Runde und Zahl der Runden.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

def _pruefe(zeiten):
    _datei("runden.txt", zeiten)
    pruefe_ausgabe(zahlen=[min(zeiten), len(zeiten)], zusammen=True, ungeordnet=True,
                   tipps={max(zeiten): "Das ist nicht die schnellste Runde. Schnell heißt: kleine Zeit. Und stehen Zahlen in der Liste oder Texte?"} if len(zeiten) > 1 else None)
    # Eine ausgegebene Liste enthält die schnellste Runde immer: Sie zählt nicht als Antwort
    ohne = [z for z in zeilen(run_program()) if "[" not in z]
    if not any(abs(x - min(zeiten)) < 0.01 for z in ohne for x in zahlen(z)):
        fehler("Die schnellste Runde fehlt", ausgabe=ohne[-1] if ohne else "", tipp="Die ganze Liste ist noch keine Antwort. Gesucht ist die kleinste Zeit.")

def test_runden():
    """Die Datei mit 8 Runden: schnellste 51.9"""
    _pruefe([58.4, 54.9, 53.2, 52.7, 55.1, 51.9, 52.3, 53.8])

def test_regen():
    """Regenrennen mit Runden über 100 Sekunden: schnellste 95.5"""
    _pruefe([112.0, 104.3, 95.5, 98.1])

def test_eine():
    """Grenzfall eine einzige Runde"""
    _pruefe([49.7])
