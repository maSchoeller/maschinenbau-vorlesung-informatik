# Geprüft werden Personenzahl und Betrag (in dieser Reihenfolge) und was eintritt(alter) zurückgibt, nicht der Satz.
import sys

def _pruefe(alter, betrag):
    pruefe_ausgabe([len(alter)] + alter, zahlen=[len(alter), betrag], zusammen=True,
                   bei="Bei den Altern %s" % ", ".join(str(a) for a in alter),
                   beispiel="Personen: %d, zu zahlen: %d Euro" % (len(alter), betrag))

def test_grenzfaelle_alter():
    """Alter 5, 6, 17 und 18: 14 Euro"""
    _pruefe([5, 6, 17, 18], 14)

def test_erwachsene():
    """10 Erwachsene zahlen 80 Euro"""
    _pruefe([30] * 10, 80)

def test_klasse():
    """11 Kinder von 12 Jahren zahlen 33 Euro"""
    _pruefe([12] * 11, 33)

def test_kleines_kind():
    """1 Kind von 3 Jahren zahlt nichts"""
    _pruefe([3], 0)

def test_ausgabe_am_ende():
    """Der Betrag erscheint einmal, nach der letzten Eingabe"""
    # Dreimal 8 Euro: Steht die Ausgabe in der Schleife, taucht auch die Zwischensumme 16 auf.
    mitte = [z for z in zeilen(run_program(["3", "30", "30", "30"])) if 16 in zahlen(z)]
    if mitte:
        fehler("Der Betrag steht schon da, bevor alle Alter eingelesen sind", ausgabe=mitte[0], tipp="Gehört die Ausgabe in die Schleife oder dahinter? Das entscheidet die Einrückung.")

def test_funktion():
    """eintritt(alter) gibt den Preis einer Person zurück"""
    werte = []
    def spur(frame, ereignis, wert):
        code = frame.f_code
        if code.co_name == "eintritt" and ereignis in ("call", "return"):
            if ereignis == "call":
                werte.append([[frame.f_locals[n] for n in code.co_varnames[:code.co_argcount]], None])
            elif werte:
                werte[-1][1] = wert
    alt = sys.getprofile()
    sys.setprofile(spur)
    try:
        run_program(["7", "0", "5", "6", "17", "18", "19", "70"])
    finally:
        sys.setprofile(alt)
    if not werte:
        fehler("eintritt(alter) wird nie aufgerufen", tipp="Leg die Funktion mit def an und ruf sie für jede Person auf.")
    for eingang, ergebnis in werte:
        if len(eingang) != 1:
            fehler("eintritt bekommt nur das Alter")
        a = eingang[0]
        soll = 0 if a < 6 else 3 if a < 18 else 8
        if ergebnis != soll:
            fehler("eintritt(%s) gibt %s zurück statt %s" % (a, ergebnis, soll),
                   tipp="print zeigt nur an. Die Funktion braucht return." if ergebnis is None else "Lies die Altersgrenzen im Auftrag genau.")
