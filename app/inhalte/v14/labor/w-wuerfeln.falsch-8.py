import random
# Fehler: in einem Durchlauf mehrmals gewürfelt
anzahl = int(input("? "))
h = [0, 0, 0, 0, 0, 0]
for i in range(anzahl):
    if random.randint(1, 6) == 1:
        h[0] = h[0] + 1
    elif random.randint(1, 6) == 2:
        h[1] = h[1] + 1
    else:
        h[5] = h[5] + 1
for i in range(len(h)):
    print(f"{i + 1}: {h[i]} mal")
