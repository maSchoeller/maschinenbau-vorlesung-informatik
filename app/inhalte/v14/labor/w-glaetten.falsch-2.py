# Fehler: in derselben Liste geglättet, mit schon geänderten Werten
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
for i in range(1, len(werte) - 1):
    werte[i] = (werte[i - 1] + werte[i] + werte[i + 1]) / 3
for wert in werte:
    print(f"{wert:.2f}")
