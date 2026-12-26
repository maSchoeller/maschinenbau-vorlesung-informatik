# Fehler: fehler = 0 steht in der äußeren Schleife, die Fehler der ersten Aufgabe gehen verloren
import random

aufgaben = 0
weiter = "ja"
while weiter == "ja":
    fehler = 0
    a = random.randint(1, 10)
    b = random.randint(1, 10)
    antwort = int(input(f"{a} + {b} = "))
    while antwort != a + b:
        fehler = fehler + 1
        antwort = int(input("Falsch, nochmal: "))
    aufgaben = aufgaben + 1
    weiter = input("Noch einmal? (ja/nein) ")
print(f"Aufgaben: {aufgaben}, Fehler: {fehler}")
