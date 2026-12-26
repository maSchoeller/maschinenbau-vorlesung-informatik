# Fehler: int statt float, Kommazahlen brechen ab
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(int(input("Durchmesser in mm: ")))
summe = 0
for w in messwerte:
    summe = summe + w
print(f"Mittel: {summe / len(messwerte):.2f} mm")
