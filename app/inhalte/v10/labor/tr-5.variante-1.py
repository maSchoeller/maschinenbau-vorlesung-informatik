import random

def neue_zahl():
    return random.randint(1, 10)

n = 0
f = 0
nochmal = "ja"
while nochmal != "nein":
    x = neue_zahl()
    y = neue_zahl()
    s = int(input("Summe? "))
    while s != x + y:
        f = f + 1
        s = int(input("Nochmal: "))
    n = n + 1
    nochmal = input("Weiter? ")
print("Gelöste Aufgaben:", n, "falsche Antworten:", f)
