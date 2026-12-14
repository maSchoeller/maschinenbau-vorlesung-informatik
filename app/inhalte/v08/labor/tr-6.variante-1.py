def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

anzahl = int(input("Kaffees: "))
bezahlt = 0
frei = 0
torte = 0
for k in range(anzahl):
    nummer = k + 1
    if ist_teilbar(nummer, 5):
        frei = frei + 1
        if ist_teilbar(nummer, 10):
            torte = torte + 1
    else:
        bezahlt = bezahlt + 1
print(f"Zu zahlen {bezahlt * 2.5:.2f} Euro, {frei} gratis und {torte} Stück Kuchen")
