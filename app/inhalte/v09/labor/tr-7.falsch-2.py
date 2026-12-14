import random

def punkte(w1, w2):
    if w1 == w2:
        return 2 * (w1 + w2)
    return w1 + w2

runden = int(input("Wie viele Runden? "))
anna = 0
ben = 0
for i in range(runden):
    # Fehler: Die Würfel werden abwechselnd verteilt statt Anna zuerst
    a1 = random.randint(1, 6)
    b1 = random.randint(1, 6)
    a2 = random.randint(1, 6)
    b2 = random.randint(1, 6)
    if punkte(a1, a2) > punkte(b1, b2):
        anna = anna + 1
    elif punkte(b1, b2) > punkte(a1, a2):
        ben = ben + 1
print(f"Anna: {anna}, Ben: {ben}")
if anna > ben:
    print("Anna gewinnt")
elif ben > anna:
    print("Ben gewinnt")
else:
    print("Unentschieden")
