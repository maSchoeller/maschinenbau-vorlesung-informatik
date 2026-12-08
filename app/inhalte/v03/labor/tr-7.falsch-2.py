stueck = int(input("Stückzahl: "))
preis = float(input("Preis je Schraube in Euro: "))
summe = stueck * preis
# Fehler: > statt >=, der Grenzfall bekommt keinen Rabatt
if stueck > 500:
    summe = summe * 0.90
elif stueck > 100:
    summe = summe * 0.95
print(f"Gesamt: {summe:.2f} Euro")
