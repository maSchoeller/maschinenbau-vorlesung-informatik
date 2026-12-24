# Geprüft werden der Betrag in der Ausgabe und der Wert, den preis() zurückgibt.
import sys

def _betrag(grund, stueck, anzahl, soll):
    pruefe_ausgabe([grund, stueck, anzahl], zahlen=[soll], toleranz=0.005,
                   bei="Bei %s, %s und %s" % (grund, stueck, anzahl),
                   beispiel="Zu zahlen: %.2f Euro" % soll)

def test_drei():
    """Grundpreis 5, je 4 Euro, 3 Stück: 17.00"""
    _betrag(5, 4, 3, 17.00)

def test_neun():
    """9 Stück: noch ohne Nachlass, 41.00"""
    _betrag(5, 4, 9, 41.00)

def test_zehn():
    """10 Stück: ein Zehntel weniger, 40.50"""
    _betrag(5, 4, 10, 40.50)

def test_ohne_grundpreis():
    """Grundpreis 0, je 2.5 Euro, 12 Stück: 27.00"""
    _betrag(0, 2.5, 12, 27.00)

def test_rueckgabe():
    """preis() gibt den Betrag mit return zurück"""
    antworten = []
    def merke(frame, event, arg):
        if event == "return" and frame.f_code.co_name == "preis":
            antworten.append(arg)
    sys.setprofile(merke)
    try:
        run_program(["5", "4", "3"])
    finally:
        sys.setprofile(None)
    if not antworten:
        fehler("preis(grund, stueck, anzahl) wird nicht aufgerufen", tipp="Schreib die Funktion und ruf sie im Programm auf.")
    if antworten[-1] is None:
        fehler("preis() gibt None zurück", tipp="print zeigt nur an. Mit return kommt der Betrag ins Programm zurück.")
    if not isinstance(antworten[-1], (int, float)) or abs(antworten[-1] - 17) > 0.005:
        fehler("preis(5, 4, 3) gibt %r statt 17.0" % antworten[-1])
