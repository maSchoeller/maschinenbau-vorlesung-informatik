import random

aufgaben = 0
fehler = 0
weiter = "ja"
while weiter == "ja":
    a = random.randint(1, 10)
    b = random.randint(1, 10)
    antwort = int(input(f"{a} + {b} = "))
    # Fehler: if statt while, ein zweiter falscher Versuch zählt nicht
    if antwort != a + b:
        fehler = fehler + 1
        antwort = int(input("Falsch, nochmal: "))
    aufgaben = aufgaben + 1
    weiter = input("Noch einmal? (ja/nein) ")
print(f"Aufgaben: {aufgaben}, Fehler: {fehler}")
