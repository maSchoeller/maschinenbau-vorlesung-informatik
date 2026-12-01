import random

def wurf():
    return random.randint(1, 6)

def anteil_sechsen(n):
    treffer = 0
    for i in range(n):
        if wurf() == 6:
            treffer = treffer + 1
    return treffer / n

n = int(input("Anzahl Würfe: "))
print("Sechsen bei", n, "Würfen, Anteil:", round(anteil_sechsen(n), 3))
