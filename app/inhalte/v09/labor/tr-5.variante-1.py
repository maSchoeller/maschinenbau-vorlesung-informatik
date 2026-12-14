import random

def muenze():
    wurf = random.randint(1, 2)
    return wurf

def sieger(k, z):
    if k == z:
        return "Unentschieden"
    elif k > z:
        return "Kopf gewinnt"
    return "Zahl gewinnt"

n = int(input("Würfe: "))
k = 0
for i in range(1, n + 1):
    if muenze() == 1:
        k = k + 1
print("Ergebnis Kopf", k, "und Zahl", n - k)
print(sieger(k, n - k))
