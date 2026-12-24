# Geprüft werden Würfe, Rückgabe und Anzeige, nicht die Texte: Die denkst du dir aus.
import sys

def _lauf(werte):
    zurueck = []
    def merke(rahmen, ereignis, wert):
        if ereignis == "return" and rahmen.f_code.co_name == "antwort":
            zurueck.append(wert)
    sys.setprofile(merke)
    try:
        z, aufrufe = mit_zufall(werte, [len(werte)])
    finally:
        sys.setprofile(None)
    return z, aufrufe, zurueck

def test_gibt_zurueck():
    """antwort(zahl) gibt für 1, 2 und 3 einen Text zurück"""
    z, aufrufe, zurueck = _lauf([1, 2, 3])
    if not zurueck:
        fehler("Erwartet war ein Aufruf von antwort(zahl), es kam keiner.", tipp="Die Funktion heißt antwort.")
    for nr, text in enumerate(zurueck, 1):
        if not isinstance(text, str) or not text.strip():
            fehler("Erwartet war ein Text, für die %d kam %s zurück." % (nr, text),
                   tipp="return gibt zurück, print zeigt nur an.")

def test_drei_texte():
    """Die drei Texte sind verschieden"""
    z, aufrufe, zurueck = _lauf([1, 2, 3])
    if len(set(str(t) for t in zurueck)) < 3:
        fehler("Erwartet waren 3 verschiedene Texte, es sind %d." % len(set(str(t) for t in zurueck)))

def test_wuerfelt_so_oft_wie_gewuenscht():
    """Bei der Eingabe 5 wird fünfmal mit randint(1, 3) gewürfelt"""
    z, aufrufe, zurueck = _lauf([2, 2, 1, 3, 1])
    if aufrufe != [(1, 3)] * 5:
        fehler("Erwartet waren 5 Würfe mit randint(1, 3), gewürfelt wurde %d-mal." % len(aufrufe),
               tipp="Gewürfelt wird in der Schleife, einmal je Runde.")

def test_anzeige():
    """Jede Antwort erscheint, in der Reihenfolge der Würfe"""
    z, aufrufe, zurueck = _lauf([3, 1, 2, 2])
    rest = list(z)
    if len(zurueck) != 4 or None in zurueck:
        fehler("Erwartet waren 4 Texte aus antwort(zahl), es kamen %d." % sum(1 for t in zurueck if t is not None))
    for text in zurueck:
        treffer = next((i for i, zeile in enumerate(rest) if str(text).strip() in zeile), None)
        if treffer is None:
            fehler("Erwartet war die Anzeige von „%s“, sie fehlt." % text, ausgabe=z[-1] if z else "")
        rest = rest[treffer + 1:]
