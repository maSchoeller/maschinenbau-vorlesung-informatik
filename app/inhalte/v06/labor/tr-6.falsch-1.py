erste = int(input("Erste Hausnummer: "))
letzte = int(input("Letzte Hausnummer: "))
anzahl = 0
# Fehler: Die letzte Nummer fehlt, der Stoppwert gehört nicht dazu
for nummer in range(erste, letzte, 2):
    print(nummer)
    anzahl = anzahl + 1
print(f"Anzahl: {anzahl}")
