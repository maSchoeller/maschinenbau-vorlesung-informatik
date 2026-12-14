def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

kaffees = int(input("Wie viele Kaffees? "))
summe = 0
gratis = 0
kuchen = 0
for i in range(1, kaffees + 1):
    # Fehler: Die 5 wird vor der 10 gefragt, der Kuchen kommt nie
    if ist_teilbar(i, 5):
        gratis = gratis + 1
    elif ist_teilbar(i, 10):
        gratis = gratis + 1
        kuchen = kuchen + 1
    else:
        summe = summe + 2.5
print(f"Kosten: {summe:.2f} Euro, gratis: {gratis}, Kuchen: {kuchen}")
