import random
# Fehler: die Ausgabe steht noch in der ersten Schleife

anzahl = int(input("Wie oft würfeln? "))
h = [0, 0, 0, 0, 0, 0]
for i in range(anzahl):
    w = random.randint(1, 6)
    h[w - 1] = h[w - 1] + 1
    for i in range(len(h)):
        print(f"{i + 1}: {h[i]} mal")
