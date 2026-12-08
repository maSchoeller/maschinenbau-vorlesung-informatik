wind = int(input("Windgeschwindigkeit in km/h: "))
gewitter = int(input("Gewitter (1 = ja, 0 = nein): "))
# Fehler: and statt or, ein Gewitter allein sperrt nicht
if wind > 60 and gewitter == 1:
    print("Gesperrt")
elif wind > 40:
    print("Eingeschränkt")
else:
    print("Normal")
