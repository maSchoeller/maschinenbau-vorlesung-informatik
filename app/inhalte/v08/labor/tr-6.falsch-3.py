# Fehler: print steht in der Schleife
def ist_teilbar(zahl, teiler):
    if zahl % teiler == 0:
        return True
    else:
        return False

kaffees = int(input("Wie viele Kaffees? "))
summe = 0
gratis = 0
kuchen = 0
for i in range(1, kaffees + 1):
    if ist_teilbar(i, 10):
        gratis = gratis + 1
        kuchen = kuchen + 1
    elif ist_teilbar(i, 5):
        gratis = gratis + 1
    else:
        summe = summe + 2.5
    print(f"Kosten: {summe:.2f} Euro, gratis: {gratis}, Kuchen: {kuchen}")
