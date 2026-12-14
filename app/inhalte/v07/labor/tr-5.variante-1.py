def gebuehr(minuten):
    preis = 5
    if minuten <= 120:
        preis = 2
    if minuten <= 30:
        preis = 0
    return preis

n = int(input("Autos: "))
kasse = 0
for k in range(n):
    kasse = kasse + gebuehr(int(input("Minuten: ")))
print("Die Tageseinnahme beträgt", kasse, "Euro")
