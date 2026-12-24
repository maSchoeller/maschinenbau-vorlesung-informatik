def quersumme(n):
    summe = 0
    while n > 0:
        summe = summe + 1
        n = int(n / 10)
    return summe

zahl = int(input("Zahl: "))
print("Quersumme:", quersumme(zahl))
