# Fehler: geteilt durch 6 statt durch n, der Anteil stimmt nur zufällig
import random

def wurf():
    return random.randint(1, 6)

def anteil_sechsen(n):
    sechsen = 0
    for i in range(0, n):
        if wurf() == 6:
            sechsen = sechsen + 1
    return sechsen / 6

n = int(input("Wie viele Würfe? "))
anteil = anteil_sechsen(n)
print(f"Anteil der Sechsen: {anteil:.3f}")
