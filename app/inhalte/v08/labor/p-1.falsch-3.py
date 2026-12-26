# Fehler: Meldungen vertauscht
def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    if pruefziffer(a, b, c, d) == p:
        antwort = True
    else:
        antwort = False
    return antwort

a = int(input("1. Ziffer: "))
b = int(input("2. Ziffer: "))
c = int(input("3. Ziffer: "))
d = int(input("4. Ziffer: "))
p = int(input("Prüfziffer: "))
if ist_gueltig(a, b, c, d, p):
    print("Die Artikelnummer ist ungültig")
else:
    print("Die Artikelnummer ist gültig")
