temperatur = float(input("Wie warm ist der Kaffee am Anfang? "))
raum = 20
minute = 0
while minute < 10:
    minute += 1
    temperatur -= (temperatur - raum) / 10
    print(f"nach {minute} min: {round(temperatur, 1)} °C")
