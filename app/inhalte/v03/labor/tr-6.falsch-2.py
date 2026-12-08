durchmesser = float(input("Gemessener Durchmesser in mm: "))
# Fehler: or statt and, jeder Wert erfüllt eine der beiden Hälften
if durchmesser >= 19.5 or durchmesser <= 20.5:
    print("Gut")
elif durchmesser > 20.5:
    print("Nacharbeit")
else:
    print("Ausschuss")
