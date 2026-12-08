durchmesser = float(input("Gemessener Durchmesser in mm: "))
# Fehler: > und < statt >= und <=, die Grenzen selbst fallen heraus
if durchmesser > 19.5 and durchmesser < 20.5:
    print("Gut")
elif durchmesser > 20.5:
    print("Nacharbeit")
else:
    print("Ausschuss")
