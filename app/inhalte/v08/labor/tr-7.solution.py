def zweistellig(zahl):
    if zahl < 10:
        return "0" + str(zahl)
    else:
        return str(zahl)

stunde = int(input("Startstunde: "))
minute = int(input("Startminute: "))
dauer = int(input("Dauer in Minuten: "))
gesamt = stunde * 60 + minute + dauer
neue_minute = gesamt % 60
neue_stunde = int(gesamt / 60) % 24
print("Wecker: " + zweistellig(neue_stunde) + ":" + zweistellig(neue_minute))
