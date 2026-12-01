# Fehler: innere Schleife beginnt bei 0, jeder Stein zählt doppelt (0-6 und 6-0)
summe = int(input("Gewünschte Augensumme: "))
anzahl = 0
for a in range(0, 7):
    for b in range(0, 7):
        if a + b == summe:
            anzahl = anzahl + 1
print(f"Steine mit Augensumme {summe}: {anzahl}")
