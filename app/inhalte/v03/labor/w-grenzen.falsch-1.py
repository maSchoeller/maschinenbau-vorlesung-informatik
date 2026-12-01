# Fehler: Grenzwert falsch, ab 7 statt ab 6 Vormittag
stunde = int(input("Stunde (0 bis 23): "))
if stunde >= 18:
    print("Abend")
elif stunde >= 12:
    print("Nachmittag")
elif stunde > 6:
    print("Vormittag")
else:
    print("Nacht")
