def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    return pruefziffer(a, b, c, d) == p

a = int(input("1. Ziffer: "))
b = int(input("2. Ziffer: "))
c = int(input("3. Ziffer: "))
d = int(input("4. Ziffer: "))
p = int(input("Prüfziffer: "))
ok = ist_gueltig(a, b, c, d, p)
if ok:
    print("Kein Tippfehler, die Nummer ist gültig.")
else:
    print("Das ist keine gültige Nummer.")
