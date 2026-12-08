wind = int(input("Windgeschwindigkeit in km/h: "))
gewitter = int(input("Gewitter (1 = ja, 0 = nein): "))
if gewitter == 1:
    print("Gesperrt wegen Gewitter")
elif wind > 60:
    print("Gesperrt wegen Wind")
elif wind > 40:
    print("Eingeschränkt, der Wind ist stark")
else:
    print("Normal, freie Fahrt")
