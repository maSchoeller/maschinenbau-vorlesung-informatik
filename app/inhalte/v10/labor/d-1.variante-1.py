from bauteil3d import *

traegt = float(input("Tragkraft in kg: "))
durchmesser = 200
anzahl = 0
gesamt = 0
passt = "ja"
while passt == "ja" and anzahl < 15:
    volumen = 3.1416 * (durchmesser / 2) * (durchmesser / 2) * 20
    masse = volumen / 1000 * 7.85 / 1000
    if gesamt + masse > traegt:
        passt = "nein"
    else:
        setze(zylinder(durchmesser, 20), 0, 0, anzahl * 20)
        anzahl = anzahl + 1
        gesamt = gesamt + masse
        durchmesser = durchmesser - durchmesser / 10
zeige()
print("Stapelhöhe:", anzahl * 20, "mm")
print("Last:", gesamt, "kg")
