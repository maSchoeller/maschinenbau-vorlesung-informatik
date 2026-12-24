# Fehler: Zahlen nur einmal vor der Schleife gezogen
import random

aufgaben = 0
fehler = 0
weiter = "ja"
a = random.randint(1, 10)
b = random.randint(1, 10)
while weiter == "ja":
    antwort = int(input(f"{a} + {b} = "))
    while antwort != a + b:
        fehler = fehler + 1
        antwort = int(input("Falsch, nochmal: "))
    aufgaben = aufgaben + 1
    weiter = input("Noch einmal? (ja/nein) ")
print(f"Aufgaben: {aufgaben}, Fehler: {fehler}")
