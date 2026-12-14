import random

def gewinn(los):
    betrag = 0
    if los >= 1 and los <= 5:
        betrag = 50
    elif los >= 6 and los <= 25:
        betrag = 2
    return betrag

n = int(input("Lose: "))
g = 0
for k in range(1, n + 1):
    zahl = random.randint(1, 100)
    g = g + gewinn(zahl)
print("Dein Gewinn:", g, "Euro")
print("Deine Bilanz:", g - n, "Euro")
