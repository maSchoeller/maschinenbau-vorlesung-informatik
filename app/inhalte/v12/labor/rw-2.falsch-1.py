from roboter import *

# Fehler: die Zahlen aus dem ersten Lager sind fest eingetragen
bestellung = [2, 0, 3]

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

for i in range(5):
    vor()
links()
links()
liefere(1, bestellung[0])
liefere(2, bestellung[1])
liefere(3, bestellung[2])
print(bestellung)
