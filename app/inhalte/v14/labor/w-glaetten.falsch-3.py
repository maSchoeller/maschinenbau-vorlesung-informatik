# Fehler: Fenster beginnt beim Wert selbst statt beim Vorgänger
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
for i in range(len(werte)):
    if i < len(werte) - 2:
        print((werte[i] + werte[i + 1] + werte[i + 2]) / 3)
    else:
        print(werte[i])
