# Fehler: eigene Rechnung ohne pruefziffer, Faktoren vertauscht
def ist_gueltig(a, b, c, d, p):
    summe = 3 * a + b + 3 * c + d
    if (10 - summe % 10) % 10 == p:
        return True
    else:
        return False

a = int(input("1. Ziffer: "))
b = int(input("2. Ziffer: "))
c = int(input("3. Ziffer: "))
d = int(input("4. Ziffer: "))
p = int(input("Prüfziffer: "))
if ist_gueltig(a, b, c, d, p):
    print("Die Artikelnummer ist gültig")
else:
    print("Die Artikelnummer ist ungültig")
