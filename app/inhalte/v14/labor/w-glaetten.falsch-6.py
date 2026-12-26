# Fehler: ein einziger Messwert erscheint zweimal
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
print(werte[0])
for i in range(1, len(werte) - 1):
    print((werte[i - 1] + werte[i] + werte[i + 1]) / 3)
print(werte[len(werte) - 1])
