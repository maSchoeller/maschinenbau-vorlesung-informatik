import random

def wurf():
    return random.randint(1, 6)

def punkte(x, y):
    summe = x + y
    if x == y:
        summe = summe * 2
    return summe

n = int(input("Runden: "))
a = 0
b = 0
for r in range(1, n + 1):
    a1 = wurf()
    a2 = wurf()
    b1 = wurf()
    b2 = wurf()
    if punkte(a1, a2) > punkte(b1, b2):
        a = a + 1
    if punkte(b1, b2) > punkte(a1, a2):
        b = b + 1
print("Runden: Anna", a, "und Ben", b)
if a == b:
    print("Unentschieden")
elif a > b:
    print("Anna gewinnt das Duell")
else:
    print("Ben gewinnt das Duell")
