from roboter import *

# Diese Funktion ist fertig.
# Sie fährt den Gang über dem
# Roboter ab, kommt zurück und
# gibt die Zahl der Pakete zurück.
def zaehle_gang():
    anzahl = 0
    links()
    while frei():
        vor()
        if paket_da():
            anzahl = anzahl + 1
    links()
    links()
    while frei():
        vor()
    links()
    return anzahl

# Schreib für jeden Gang die Zahl
# der Pakete in die Liste.
anzahlen = []
