preis = float(input("Preis in Euro (0 = Ende): "))
summe = 0
teuerster = 0
while preis != 0:
    summe = summe + preis
    # Fehler: Der letzte Preis wird gemerkt statt des größten
    teuerster = preis
    preis = float(input("Preis in Euro (0 = Ende): "))
print(f"Summe: {summe:.2f} Euro, teuerster Artikel: {teuerster:.2f} Euro")
