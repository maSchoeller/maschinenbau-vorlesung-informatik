# Fehler: feste Zahl 4 statt der Zahl der Werte
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(float(input("Durchmesser in mm: ")))
summe = 0
for w in messwerte:
    summe = summe + w
print(f"Mittel: {summe / 4:.2f} mm")
