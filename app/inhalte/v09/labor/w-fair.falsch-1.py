# Fehler: geteilt durch 6 statt durch n
import random

def wurf():
    return random.randint(1, 6)

def anteil_pasch(n):
    pasch = 0
    for i in range(0, n):
        a = wurf()
        b = wurf()
        if a == b:
            pasch = pasch + 1
    return pasch / 6

n = int(input("Wie viele Würfe? "))
anteil = anteil_pasch(n)
print(f"Anteil Pasch: {anteil:.3f}")
