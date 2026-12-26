unten = float(input("Von: "))
oben = float(input("Bis: "))
gute = []
nummer = 0
with open("aquarium.txt") as datei:
    for zeile in datei:
        wert = float(zeile)
        nummer = nummer + 1
        if wert < unten or wert > oben:
            print("Zeile", nummer, "Ausreißer", wert, "erlaubt:", unten, "bis", oben)
        else:
            gute.append(wert)
if len(gute) > 0:
    print(f"Mittelwert ohne Ausreißer: {sum(gute) / len(gute):.2f} Grad")
else:
    print("Kein brauchbarer Wert")
