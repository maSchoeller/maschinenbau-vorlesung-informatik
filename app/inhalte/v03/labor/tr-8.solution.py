wind = int(input("Windgeschwindigkeit in km/h: "))
gewitter = int(input("Gewitter (1 = ja, 0 = nein): "))
if wind > 60 or gewitter == 1:
    print("Gesperrt")
elif wind > 40:
    print("Eingeschränkt")
else:
    print("Normal")
