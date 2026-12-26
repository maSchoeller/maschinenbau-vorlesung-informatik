# Einheit steht in der Zeile davor
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(float(input("Durchmesser in mm: ")))
summe = 0
for w in messwerte:
    summe = summe + w
print("Mittlerer Durchmesser in mm")
print(f"{summe / anzahl:.2f}")
