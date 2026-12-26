# Fehler: zweistellig zeigt nur an und gibt nichts zurück
def zweistellig(zahl):
    if zahl < 10:
        print("0" + str(zahl))
    else:
        print(zahl)

stunde = int(input("Startstunde: "))
minute = int(input("Startminute: "))
dauer = int(input("Dauer in Minuten: "))
gesamt = stunde * 60 + minute + dauer
zweistellig(int(gesamt / 60) % 24)
zweistellig(gesamt % 60)
print(f"Wecker: {int(gesamt / 60) % 24:02d}:{gesamt % 60:02d}")
