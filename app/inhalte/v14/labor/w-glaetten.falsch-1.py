# Fehler: erster und letzter Wert fallen weg
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
for i in range(1, len(werte) - 1):
    print(f"{(werte[i - 1] + werte[i] + werte[i + 1]) / 3:.2f}")
