from roboter import *

# Zwei Listen: erst die Drehungen als Zahlen merken, dann eine umgedrehte Liste fuer den Rueckweg bauen.
drehungen = []
while not paket_da():
    schild = lies()
    vor()
    drehung = 0
    if schild == "links":
        links()
        drehung = 1
    if schild == "rechts":
        rechts()
        drehung = 2
    drehungen.append(drehung)
nimm()

zurueck = []
for i in range(len(drehungen) - 1, -1, -1):
    zurueck.append(drehungen[i])

rechts()
rechts()
for drehung in zurueck:
    if drehung == 1:
        rechts()
    if drehung == 2:
        links()
    vor()
