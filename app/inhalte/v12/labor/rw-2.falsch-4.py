from roboter import *

bestellung = [0, 0, 0]

def liefere(gang, anzahl):
    for i in range(anzahl):
        while not paket_da():
            vor()
        nimm()
        links()
        links()
        gesehen = 0
        while gesehen < gang:
            vor()
            if frei_rechts():
                gesehen = gesehen + 1
        rechts()
        vor()
        while paket_da():
            vor()
        ablegen()
        links()
        links()
        while frei():
            vor()
        links()

vor()
bestellung[0] = int(lies())
vor()
vor()
bestellung[1] = int(lies())
vor()
vor()
bestellung[2] = int(lies())
links()
links()
liefere(1, bestellung[0])
liefere(2, bestellung[1])
liefere(3, bestellung[2])
# Fehler: die Liste wird nicht ausgegeben
