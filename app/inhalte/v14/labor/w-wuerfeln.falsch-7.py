import random
# Fehler: die Zählliste wird bei jedem Wurf wieder auf 0 gesetzt
anzahl = int(input("? "))
for i in range(anzahl):
    h = [0, 0, 0, 0, 0, 0]
    w = random.randint(1, 6)
    h[w - 1] = h[w - 1] + 1
for i in range(len(h)):
    print(f"{i + 1}: {h[i]} mal")
