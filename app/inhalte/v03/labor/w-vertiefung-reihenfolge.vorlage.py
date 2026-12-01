# Tageszeit: Nacht 0 bis 5, Vormittag 6 bis 11, Nachmittag 12 bis 17, Abend ab 18
stunde = int(input("Stunde (0 bis 23): "))
if stunde >= 6:
    print("Vormittag")
elif stunde >= 12:
    print("Nachmittag")
elif stunde >= 18:
    print("Abend")
else:
    print("Nacht")
