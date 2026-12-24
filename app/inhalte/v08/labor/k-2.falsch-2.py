def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

def teilersumme(n):
    summe = 0
    for t in range(1, int(n / 2) + 1):
        if ist_teilbar(n, t):
            summe = summe + t
    return summe

grenze = int(input("Grenze: "))
for kandidat in range(2, grenze):
    if teilersumme(kandidat) == kandidat:
        print(kandidat)
