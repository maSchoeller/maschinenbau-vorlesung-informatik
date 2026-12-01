summe = int(input("Gewünschte Augensumme: "))
anzahl = 0
for a in range(0, 7):
    for b in range(a, 7):
        if a + b == summe:
            anzahl = anzahl + 1
print(f"Steine mit Augensumme {summe}: {anzahl}")
