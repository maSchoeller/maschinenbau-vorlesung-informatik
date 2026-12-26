# Fehler: if statt elif, Kinder unter 6 zahlen auch 3 Euro
def eintritt(alter):
    preis = 8
    if alter < 6:
        preis = 0
    if alter < 18:
        preis = 3
    return preis

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(personen):
    summe = summe + eintritt(int(input("Alter: ")))
print(f"Personen: {personen}, zu zahlen: {summe} Euro")
