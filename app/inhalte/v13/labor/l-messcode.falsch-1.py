# Fehler: die Summe beginnt in der Schleife immer neu
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(float(input("Durchmesser in mm: ")))
for w in messwerte:
    summe = 0
    summe = summe + w
mittel = summe / len(messwerte)
print(f"Mittel: {mittel:.2f} mm")
