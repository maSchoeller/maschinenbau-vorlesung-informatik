# Geprüft werden die Anzahl (in einer Zeile mit Händedrücke oder Anzahl) und die Paarzeilen: jedes Paar genau einmal, in beliebiger Schreibweise und Reihenfolge.
import re

def _pruefe(n):
    soll = [(a, b) for a in range(1, n + 1) for b in range(a + 1, n + 1)]
    tipps = {}
    tipps.setdefault(n * (n - 1), "Du zählst jedes Paar zweimal (1 und 2 und auch 2 und 1). Die innere Schleife fängt nach i an.")
    tipps.setdefault(n * n, "Du zählst auch Paare mit sich selbst. Die innere Schleife fängt nach i an.")
    tipps.pop(len(soll), None)
    pruefe_ausgabe([n], zahlen=[len(soll)], woerter=[("Händedrücke", "Händedruck", "Anzahl", "Paare")], tipps=tipps,
                   bei="Bei %s Personen" % n, beispiel="Händedrücke: %d" % len(soll))
    ist, zeilen_ = [], []
    # Paarzeile: genau zwei ganze Zahlen, egal in welchem Satz („1 und 2“, „Person 1 und Person 2“, „1 - 2“)
    for l in zeilen(run_program([str(n)])):
        w = re.findall(r"\d+", l)
        if len(w) == 2 and not enthaelt(l, ("Händedr", "Anzahl", "Paare", "insgesamt", "Personen")):
            ist.append(tuple(sorted((int(w[0]), int(w[1])))))
            zeilen_.append(l)
    if sorted(ist) != soll:
        fehlt = ["%d und %d" % p for p in soll if p not in ist]
        zuviel = [(p, zeilen_[ist.index(p)]) for p in sorted(set(ist)) if ist.count(p) > soll.count(p)]
        if fehlt:
            fehler("Paar „%s“ fehlt" % fehlt[0], ausgabe=zeilen_[-1] if zeilen_ else "")
        paar, zeile = zuviel[0]
        fehler("Paar „%d und %d“ %s" % (paar[0], paar[1], "zu oft" if paar in soll else "zu viel"), ausgabe=zeile,
               tipp="Jedes Paar nur einmal: „2 und 1“ ist dasselbe Paar wie „1 und 2“." if paar in soll else "Ein Paar besteht aus zwei verschiedenen Personen.")

def test_vier():
    """4 Personen: sechs Paare, von 1 und 2 bis 3 und 4"""
    _pruefe(4)

def test_sechs():
    """6 Personen: 15 Händedrücke"""
    _pruefe(6)

def test_zwei_letztes_paar_zaehlt():
    """2 Personen: 1 Händedruck, das letzte Paar zählt mit"""
    _pruefe(2)

def test_grenzfall_eine_person():
    """Grenzfall 1 Person: keine Händedrücke, keine Paarzeile"""
    _pruefe(1)

def test_grenzfall_keine_person():
    """Grenzfall 0 Personen: keine Händedrücke"""
    _pruefe(0)

def test_zehn():
    """10 Personen: 45 Händedrücke"""
    _pruefe(10)
