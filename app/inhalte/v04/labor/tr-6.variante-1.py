preis = 2
bezahlt = float(input("Münze: "))
anzahl = 1
while bezahlt < preis:
    bezahlt = bezahlt + float(input("Noch eine Münze: "))
    anzahl = anzahl + 1
print("Anzahl Münzen:", anzahl, "und Rückgeld:", f"{bezahlt - preis:.2f}", "Euro")
