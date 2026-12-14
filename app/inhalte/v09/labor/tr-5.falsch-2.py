import random

wuerfe = int(input("Wie oft wird geworfen? "))
kopf = 0
zahl = 0
for i in range(wuerfe):
    if random.randint(1, 2) == 1:
        kopf = kopf + 1
    else:
        zahl = zahl + 1
print(f"Kopf: {kopf}, Zahl: {zahl}")
# Fehler: Unentschieden fehlt
if kopf > zahl:
    print("Kopf gewinnt")
else:
    print("Zahl gewinnt")
