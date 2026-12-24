# Fehler: nur ein Würfel, mit sich selbst verglichen
import random

def wurf():
    return random.randint(1, 6)

def anteil_pasch(n):
    pasch = 0
    for i in range(0, n):
        a = wurf()
        b = a
        if a == b:
            pasch = pasch + 1
    return pasch / n

n = int(input("Wie viele Würfe? "))
anteil = anteil_pasch(n)
print(f"Anteil Pasch: {anteil:.3f}")
