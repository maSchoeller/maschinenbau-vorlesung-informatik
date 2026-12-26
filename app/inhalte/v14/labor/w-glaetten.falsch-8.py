# Fehler: erster und letzter Wert mit ihrem einen Nachbarn gemittelt
anzahl = int(input("Wie viele Messwerte? "))
werte = []
for i in range(anzahl):
    werte.append(float(input("Messwert: ")))
glatt = []
for i in range(len(werte)):
    if i == 0:
        glatt.append(werte[i])
    else:
        if i == len(werte) - 1:
            glatt.append((werte[i - 1] + werte[i]) / 2)
        else:
            glatt.append((werte[i - 1] + werte[i] + werte[i + 1]) / 3)
print(glatt)
