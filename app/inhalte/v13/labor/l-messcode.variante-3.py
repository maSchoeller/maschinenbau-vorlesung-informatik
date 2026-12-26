# Einheit ausgeschrieben, dazu Liste und Summe
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(float(input("Durchmesser in mm: ")))
summe = 0
for w in messwerte:
    summe = summe + w
print(messwerte)
print(f"Summe: {summe:.2f}")
print(f"Das Mittel der {anzahl} Bolzen ist {summe / anzahl:.2f} Millimeter.")
