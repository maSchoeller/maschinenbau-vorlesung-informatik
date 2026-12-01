tempo = int(input("Tempo in km/h: "))
print("Gemessen:", tempo, "km/h")
if tempo <= 50:
    print("Du bist nicht zu schnell, alles in Ordnung!")
elif tempo <= 70:
    print("VERWARNUNG, bitte langsamer fahren.")
else:
    print("Das gibt ein Bußgeld.")
