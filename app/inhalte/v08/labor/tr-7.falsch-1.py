stunde = int(input("Startstunde: "))
minute = int(input("Startminute: "))
dauer = int(input("Dauer in Minuten: "))
gesamt = stunde * 60 + minute + dauer
neue_minute = gesamt % 60
neue_stunde = int(gesamt / 60) % 24
# Fehler: keine führende Null
print("Wecker: " + str(neue_stunde) + ":" + str(neue_minute))
