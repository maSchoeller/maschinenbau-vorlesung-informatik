import random
# Fehler: Würfel nur von 1 bis 5
anzahl = int(input("Wie oft würfeln? "))
haeufigkeit = [0, 0, 0, 0, 0, 0]
for i in range(anzahl):
    w = random.randint(1, 5)
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
