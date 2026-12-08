durchmesser = float(input("Gemessener Durchmesser in mm: "))
if durchmesser >= 19.5 and durchmesser <= 20.5:
    print("Gut")
elif durchmesser > 20.5:
    print("Nacharbeit")
else:
    print("Ausschuss")
