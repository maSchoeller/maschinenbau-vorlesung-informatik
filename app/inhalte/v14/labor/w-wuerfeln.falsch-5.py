import random
# Fehler: feste Zahl von Würfen statt der Eingabe
anzahl = int(input("Wie oft würfeln? "))
haeufigkeit = [0, 0, 0, 0, 0, 0]
for i in range(10):
    w = random.randint(1, 6)
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
