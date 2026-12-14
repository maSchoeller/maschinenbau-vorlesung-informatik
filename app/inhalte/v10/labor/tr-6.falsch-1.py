import random

punkte = 0
wurf = 0
weiter = "ja"
while weiter == "ja" and wurf != 1:
    wurf = random.randint(1, 6)
    # Fehler: Die 1 wird wie ein normaler Wurf gezählt
    punkte = punkte + wurf
    print(f"Wurf: {wurf}, Punkte: {punkte}")
    if wurf != 1:
        weiter = input("Weiter? (ja/nein) ")
print(f"Ergebnis: {punkte} Punkte")
