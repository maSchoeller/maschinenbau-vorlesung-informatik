# Fehler: print steht im Rumpf der Schleife
anzahl = int(input("Wie viele Messungen? "))
messwerte = []
for i in range(anzahl):
    messwerte.append(float(input("Durchmesser in mm: ")))
summe = 0
for w in messwerte:
    summe = summe + w
    print(f"Mittel: {summe / anzahl:.2f} mm")
