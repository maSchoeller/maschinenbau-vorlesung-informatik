unten = float(input("Kleinster glaubwürdiger Wert: "))
oben = float(input("Größter glaubwürdiger Wert: "))
gute = []
nummer = 0

with open("aquarium.txt") as datei:
    for zeile in datei:
        wert = float(zeile)
        if wert < unten or wert > oben:
            print(f"Zeile {nummer}: Ausreißer {wert}")
        else:
            gute.append(wert)
            nummer = nummer + 1

if len(gute) > 0:
    print(f"Mittelwert: {sum(gute) / len(gute):.2f} Grad")
else:
    print("Kein brauchbarer Wert")
