import random

# Fehler: Der Pasch zählt nicht doppelt
def punkte(w1, w2):
    return w1 + w2

runden = int(input("Wie viele Runden? "))
anna = 0
ben = 0
for i in range(runden):
    a = punkte(random.randint(1, 6), random.randint(1, 6))
    b = punkte(random.randint(1, 6), random.randint(1, 6))
    if a > b:
        anna = anna + 1
    elif b > a:
        ben = ben + 1
print(f"Anna: {anna}, Ben: {ben}")
if anna > ben:
    print("Anna gewinnt")
elif ben > anna:
    print("Ben gewinnt")
else:
    print("Unentschieden")
