import random

def wurf():
    return random.randint(1, 6)

def anteil_pasch(n):
    treffer = 0
    for i in range(n):
        if wurf() == wurf():
            treffer = treffer + 1
    return treffer / n

n = int(input("Anzahl Würfe: "))
print("Pasch bei", n, "Würfen, Anteil:", round(anteil_pasch(n), 3))
