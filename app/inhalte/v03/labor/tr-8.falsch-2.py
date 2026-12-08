wind = int(input("Windgeschwindigkeit in km/h: "))
gewitter = int(input("Gewitter (1 = ja, 0 = nein): "))
# Fehler: Die Frage nach 40 km/h steht oben und fängt alles ab
if wind > 40:
    print("Eingeschränkt")
elif wind > 60 or gewitter == 1:
    print("Gesperrt")
else:
    print("Normal")
