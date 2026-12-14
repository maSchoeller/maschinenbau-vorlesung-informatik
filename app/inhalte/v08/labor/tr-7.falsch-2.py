def zweistellig(zahl):
    if zahl < 10:
        return "0" + str(zahl)
    else:
        return str(zahl)

stunde = int(input("Startstunde: "))
minute = int(input("Startminute: "))
dauer = int(input("Dauer in Minuten: "))
gesamt = stunde * 60 + minute + dauer
# Fehler: Die Stunde läuft über 24 hinaus
print("Wecker: " + zweistellig(int(gesamt / 60)) + ":" + zweistellig(gesamt % 60))
