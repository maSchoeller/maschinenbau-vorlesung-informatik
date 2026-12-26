import re

def _pruefe(liste, nr, ab, soll):
    aus, ns = mit_liste("laengen", liste, [nr, ab])
    listen = re.findall(r"\[[^\]]*\]", aus)
    rest = [z for z in zeilen(re.sub(r"\[[^\]]*\]", " ", aus)) if zahlen(z)]
    werte = [w for z in rest for w in zahlen(z)]
    if len(liste) not in werte:
        fehler("Anzahl %d fehlt" % len(liste), tipp="Lass len die Elemente zählen. Tipp die Zahl nicht selbst ein.")
    if liste[nr] not in werte:
        fehler("Alte Länge %d fehlt" % liste[nr], tipp="Zeig das Element an diesem Index, bevor du es änderst.")
    if not listen:
        fehler("Liste fehlt", tipp="Gib die Liste nach der Änderung mit print aus.")
    # wortlaut: die ausgegebene Liste selbst ist das Ergebnis
    letzte = listen[-1].replace(" ", "")
    if letzte == str(soll).replace(" ", ""):
        return
    ist = [float(w) for w in zahlen(letzte.replace(",", " "))]
    if ist == [float(w) for w in liste]:
        fehler("Die Liste ist noch unverändert", ausgabe=listen[-1], tipp="Das Ergebnis gehört zurück in das Element der Liste.")
    if len(ist) != len(soll):
        fehler("%d Elemente statt %d" % (len(ist), len(soll)), ausgabe=listen[-1])
    i = next((k for k in range(len(soll)) if ist[k] != soll[k]), None)
    if i is None:
        fehler("Schreibweise weicht ab", ausgabe=listen[-1], tipp="Es sind ganze Zahlen ohne Nachkommastellen.")
    fehler("Element %d ist %g statt %d" % (i, ist[i], soll[i]), ausgabe=listen[-1], tipp="Nur der gewählte Stab wird kürzer, um die abgesägte Länge.")

def test_index_zwei():
    """Index 2, 30 mm abgesägt: Anzahl 4, vorher 250, [120, 80, 220, 95]"""
    _pruefe([120, 80, 250, 95], 2, 30, [120, 80, 220, 95])

def test_grenzfall_erstes_element():
    """Grenzfall Index 0, 45 mm abgesägt: [75, 80, 250, 95]"""
    _pruefe([120, 80, 250, 95], 0, 45, [75, 80, 250, 95])

def test_grenzfall_letztes_element():
    """Grenzfall Index 3, 15 mm abgesägt: [120, 80, 250, 80]"""
    _pruefe([120, 80, 250, 95], 3, 15, [120, 80, 250, 80])

def test_nichts_abgesaegt():
    """Grenzfall 0 mm abgesägt: Die Liste bleibt gleich"""
    _pruefe([120, 80, 250, 95], 1, 0, [120, 80, 250, 95])

def test_andere_liste():
    """Andere Liste mit fünf Stäben, Index 4: Anzahl 5"""
    _pruefe([300, 140, 210, 60, 175], 4, 25, [300, 140, 210, 60, 150])
