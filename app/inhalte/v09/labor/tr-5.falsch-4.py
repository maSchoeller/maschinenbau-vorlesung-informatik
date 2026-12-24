# Fehler: muenze() je Runde zweimal aufgerufen
import random

def muenze():
    return random.randint(1, 2)

wuerfe = int(input("Wie oft wird geworfen? "))
kopf = 0
zahl = 0
for i in range(wuerfe):
    if muenze() == 1:
        kopf = kopf + 1
    elif muenze() == 2:
        zahl = zahl + 1
print(f"Kopf: {kopf}, Zahl: {zahl}")
if kopf > zahl:
    print("Kopf gewinnt")
elif zahl > kopf:
    print("Zahl gewinnt")
else:
    print("Unentschieden")
