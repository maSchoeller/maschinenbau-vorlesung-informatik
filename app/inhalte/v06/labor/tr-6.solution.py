erste = int(input("Erste Hausnummer: "))
letzte = int(input("Letzte Hausnummer: "))
anzahl = 0
for nummer in range(erste, letzte + 1, 2):
    print(nummer)
    anzahl = anzahl + 1
print(f"Anzahl: {anzahl}")
