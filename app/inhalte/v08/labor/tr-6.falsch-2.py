def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

kaffees = int(input("Wie viele Kaffees? "))
summe = 0
gratis = 0
kuchen = 0
# Fehler: range(1, kaffees) lässt den letzten Kaffee weg
for i in range(1, kaffees):
    if ist_teilbar(i, 10):
        gratis = gratis + 1
        kuchen = kuchen + 1
    elif ist_teilbar(i, 5):
        gratis = gratis + 1
    else:
        summe = summe + 2.5
print(f"Kosten: {summe:.2f} Euro, gratis: {gratis}, Kuchen: {kuchen}")
