erste = int(input("Erste Hausnummer: "))
letzte = int(input("Letzte Hausnummer: "))
anzahl = 0
# Fehler: ohne Schrittweite kommen beide Straßenseiten
for nummer in range(erste, letzte + 1):
    print(nummer)
    anzahl = anzahl + 1
print(f"Anzahl: {anzahl}")
