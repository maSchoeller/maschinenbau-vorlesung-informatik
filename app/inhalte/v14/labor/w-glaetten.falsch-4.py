# Fehler: nur durch 2 geteilt
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
for i in range(len(werte)):
    if i == 0 or i == len(werte) - 1:
        print(werte[i])
    else:
        print((werte[i - 1] + werte[i + 1]) / 2)
