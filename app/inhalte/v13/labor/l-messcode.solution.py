anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    wert = float(input("Durchmesser in mm: "))
    messwerte.append(wert)
summe = 0
for w in messwerte:
    summe = summe + w
mittel = summe / len(messwerte)
print(f"Mittel: {mittel:.2f} mm")
