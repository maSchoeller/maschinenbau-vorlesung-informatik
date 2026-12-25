from roboter import *
# Fehler: die Zahlen stehen in drei Variablen, nicht in der Liste

def liefere(gang, anzahl):
    for p in range(0, anzahl):
        # vom Gang-Flur nach links zum nächsten Paket
        while not paket_da():
            vor()
        nimm()
        links()
        links()
        offen = 0
        while offen < gang:
            vor()
            if frei_rechts():
                offen = offen + 1
        rechts()
        vor()
        while frei() and not paket_da():
            vor()
        if paket_da():
            links()
            links()
            vor()
            links()
            links()
        ablegen()
        links()
        links()
        while frei():
            vor()
        links()

bestellung = [0, 0, 0]

vor()
a = int(lies())
vor()
vor()
b = int(lies())
vor()
vor()
c = int(lies())
links()
links()
liefere(1, a)
liefere(2, b)
liefere(3, c)
print([a, b, c])
