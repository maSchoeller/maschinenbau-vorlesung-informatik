import random
# Fehler: die Zeilen beginnen bei 0
anzahl = int(input("Wie oft würfeln? "))
haeufigkeit = [0, 0, 0, 0, 0, 0]
for i in range(anzahl):
    w = random.randint(1, 6)
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i}: {haeufigkeit[i]} mal")
