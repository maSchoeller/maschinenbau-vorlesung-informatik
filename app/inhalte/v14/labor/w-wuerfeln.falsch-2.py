import random
# Fehler: ein Wurf zu wenig
anzahl = int(input("Wie oft würfeln? "))
haeufigkeit = [0, 0, 0, 0, 0, 0]
for i in range(1, anzahl):
    w = random.randint(1, 6)
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
