stueck = int(input("Stückzahl: "))
preis = float(input("Preis je Schraube in Euro: "))
summe = stueck * preis
# Fehler: Die kleinere Grenze steht oben, 500 Stück bekommen nur 5 %
if stueck >= 100:
    summe = summe * 0.95
elif stueck >= 500:
    summe = summe * 0.90
print(f"Gesamt: {summe:.2f} Euro")
