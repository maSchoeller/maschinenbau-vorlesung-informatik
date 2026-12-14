n = int(input("Wie viele Personen? "))
bestanden = 0
summe = 0
for i in range(1, n + 1):
    punkte = int(input(f"Punkte Person {i}: "))
    if punkte >= 50:
        bestanden = bestanden + 1
        summe = summe + punkte
# Fehler: Ohne Schutz wird durch 0 geteilt, wenn niemand besteht
mittel = summe / bestanden
print(f"Bestanden: {bestanden}, Durchschnitt: {mittel:.2f}")
