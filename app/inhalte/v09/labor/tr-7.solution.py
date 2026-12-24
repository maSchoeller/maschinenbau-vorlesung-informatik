import random

def punkte(w1, w2):
    if w1 == w2:
        return 2 * (w1 + w2)
    else:
        return w1 + w2

runden = int(input("Wie viele Runden? "))
anna = 0
ben = 0
for i in range(runden):
    anna_punkte = punkte(
        random.randint(1, 6), random.randint(1, 6))
    ben_punkte = punkte(
        random.randint(1, 6), random.randint(1, 6))
    if anna_punkte > ben_punkte:
        anna = anna + 1
    elif ben_punkte > anna_punkte:
        ben = ben + 1
print(f"Anna: {anna}, Ben: {ben}")
if anna > ben:
    print("Anna gewinnt")
elif ben > anna:
    print("Ben gewinnt")
else:
    print("Unentschieden")
