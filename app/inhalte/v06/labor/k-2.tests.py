# Geprüft werden die Anzahl (in einer Zeile mit Tripel oder Anzahl) und die Tripelzeilen: jedes Tripel genau einmal, in beliebiger Schreibweise.
import re

def _pruefe(g):
    soll = [(a, b, c) for a in range(1, g + 1) for b in range(a + 1, g + 1) for c in range(b + 1, g + 1) if a * a + b * b == c * c]
    pruefe_ausgabe([g], zahlen=[len(soll)], woerter=[("Tripel", "Anzahl", "Lösungen")],
                   bei="Bei der Grenze %s" % g, beispiel="Tripel: %d" % len(soll))
    ist = []
    for l in zeilen(run_program([str(g)])):
        # Tripelzeile: genau drei ganze Zahlen, egal in welchem Satz; Hochzahlen wie ² oder **2 zählen nicht mit
        ohne_hoch = re.sub(r"(²|\*\*\s*2|\^\s*2)", " ", l)
        w = re.findall(r"\d+", ohne_hoch)
        if len(w) == 3 and not enthaelt(l, ("Anzahl", "Lösungen", "insgesamt", "Grenze")):
            ist.append(tuple(sorted(int(x) for x in w)))
    if sorted(ist) != soll:
        fehlt = ["%d %d %d" % t for t in soll if t not in ist]
        zuviel = ["%d %d %d" % t for t in sorted(set(ist)) if ist.count(t) > soll.count(t)]
        meldung = ["Bei der Grenze %s soll jedes Tripel genau einmal erscheinen, zum Beispiel „3 4 5“ (nicht noch einmal „4 3 5“)." % g,
                   "Erwartet sind %d Tripelzeilen, dein Programm gibt %d aus." % (len(soll), len(ist))]
        if fehlt:
            meldung.append("Es fehlt zum Beispiel: %s" % fehlt[0])
        elif zuviel:
            meldung.append("Zu oft oder zu viel: %s" % zuviel[0])
        raise AssertionError("\n".join(meldung))

def test_zwanzig():
    """Grenze 20: sechs Tripel, von 3 4 5 bis 12 16 20"""
    _pruefe(20)

def test_fuenf_auf_der_grenze():
    """Grenze 5: ein Tripel, c = 5 liegt genau auf der Grenze"""
    _pruefe(5)

def test_grenzfall_vier():
    """Grenzfall Grenze 4: kein Tripel"""
    _pruefe(4)

def test_dreizehn():
    """Grenze 13: drei Tripel"""
    _pruefe(13)

def test_fuenfundzwanzig():
    """Grenze 25: acht Tripel"""
    _pruefe(25)

def test_dreissig():
    """Grenze 30: elf Tripel"""
    _pruefe(30)
