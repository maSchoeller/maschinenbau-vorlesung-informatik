import random
# Fehler: Augenzahl als Platz, die 6 passt nicht hinein
anzahl = int(input("Wie oft würfeln? "))
haeufigkeit = [0, 0, 0, 0, 0, 0]
for i in range(anzahl):
    w = random.randint(1, 6)
    haeufigkeit[w] = haeufigkeit[w] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
