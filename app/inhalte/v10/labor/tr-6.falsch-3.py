# Fehler: Ergebnis wird in der Schleife ausgegeben
import random

def wuerfeln():
    return random.randint(1, 6)

punkte = 0
wurf = 0
weiter = "ja"
while weiter == "ja" and wurf != 1:
    wurf = wuerfeln()
    if wurf == 1:
        punkte = 0
    else:
        punkte = punkte + wurf
    print(f"Wurf: {wurf}, Punkte: {punkte}")
    if wurf != 1:
        weiter = input("Weiter? (ja/nein) ")
    print(f"Ergebnis: {punkte} Punkte")
