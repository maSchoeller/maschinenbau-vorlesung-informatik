import random

punkte = 0
wurf = 0
weiter = "ja"
while weiter == "ja" and wurf != 1:
    wurf = random.randint(1, 6)
    if wurf == 1:
        punkte = 0
    else:
        punkte = punkte + wurf
    # Fehler: Gefragt wird auch nach einer 1
    weiter = input("Weiter? (ja/nein) ")
print(f"Ergebnis: {punkte} Punkte")
