n = int(input("Wie viele Personen? "))
bestanden = 0
summe = 0
for i in range(1, n + 1):
    punkte = int(input(f"Punkte Person {i}: "))
    if punkte >= 50:
        bestanden = bestanden + 1
        summe = summe + punkte
if bestanden > 0:
    # Fehler: Geteilt durch alle Personen statt durch die Bestandenen
    mittel = summe / n
    print(f"Bestanden: {bestanden}, Durchschnitt: {mittel:.2f}")
else:
    print("Niemand hat bestanden")
