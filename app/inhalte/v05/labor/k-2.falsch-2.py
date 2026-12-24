grenze = int(input("Grenze: "))
feld = 1
koerner = 1
# Fehler: das erste Korn fehlt in der Summe
summe = 0
while koerner <= grenze:
    feld = feld + 1
    koerner = koerner * 2
    summe = summe + koerner
print(f"Feld {feld}: {koerner} Körner, zusammen {summe}")
