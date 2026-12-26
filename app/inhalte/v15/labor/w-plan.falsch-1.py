anzahl = int(input("anzahl: "))
gute = []
for i in range(anzahl):
    wert = float(input("wert: "))
    if wert > 20:
        print("Ausreißer:", wert)
    else:
        gute.append(wert)
        print("Mittelwert:", sum(gute) / len(gute))
