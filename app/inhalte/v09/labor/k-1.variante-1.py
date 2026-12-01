def hoch(a, b):
    potenz = 1
    zaehler = 0
    while zaehler < b:
        produkt = 0
        for _ in range(a):
            produkt += potenz
        potenz = produkt
        zaehler += 1
    return potenz

basis = int(input("Zahl: "))
exponent = int(input("Hoch: "))
print("Ergebnis:", hoch(basis, exponent), "(" + str(basis) + "^" + str(exponent) + ")")
