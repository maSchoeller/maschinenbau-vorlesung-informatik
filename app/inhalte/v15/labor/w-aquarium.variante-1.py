unten = float(input())
oben = float(input())
werte = []
with open("aquarium.txt") as datei:
    for zeile in datei:
        werte.append(float(zeile))
summe = 0
anzahl = 0
for i in range(len(werte)):
    if werte[i] >= unten and werte[i] <= oben:
        summe = summe + werte[i]
        anzahl = anzahl + 1
    else:
        print("Ausreißer in Zeile", i + 1, "mit", werte[i])
if anzahl == 0:
    print("Es gibt keinen brauchbaren Wert.")
else:
    print("Im Mittel", round(summe / anzahl, 2))
