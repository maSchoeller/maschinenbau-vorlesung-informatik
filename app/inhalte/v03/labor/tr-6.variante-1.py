mass = float(input("Gemessener Durchmesser in mm: "))
if mass > 20.5:
    print("Zu dick: Nacharbeit")
elif mass < 19.5:
    print("Zu dünn: Ausschuss")
else:
    print("Gut")
