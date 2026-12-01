def quersumme(n):
    s = 0
    for ziffer in str(n):
        s += int(ziffer)
    return s

zahl = int(input())
print("Die Quersumme von", zahl, "ist", quersumme(zahl))
