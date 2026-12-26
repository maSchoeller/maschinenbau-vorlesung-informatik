# Fehler: Text statt True und False
def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    if pruefziffer(a, b, c, d) == p:
        return "gültig"
    else:
        return "ungültig"

a = int(input("1. Ziffer: "))
b = int(input("2. Ziffer: "))
c = int(input("3. Ziffer: "))
d = int(input("4. Ziffer: "))
p = int(input("Prüfziffer: "))
print(ist_gueltig(a, b, c, d, p))
