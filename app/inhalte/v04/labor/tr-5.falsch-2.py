preis = float(input("Preis in Euro (0 = Ende): "))
summe = 0
teuerster = 0
while preis != 0:
    # Fehler: Die Summe wird in jeder Runde neu gesetzt statt erhöht
    summe = preis
    if preis > teuerster:
        teuerster = preis
    preis = float(input("Preis in Euro (0 = Ende): "))
print(f"Summe: {summe:.2f} Euro, teuerster Artikel: {teuerster:.2f} Euro")
