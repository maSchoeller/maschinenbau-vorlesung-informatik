name = input("Messdatei: ")
werte = []
with open(name) as datei:
    for zeile in datei:
        werte.append(zeile)

airtime = 0
for w in werte:
    if w < "0":
        airtime = airtime + 1

print(f"Mittelwert: {1.52} g")
print(f"Höchster Wert: {max(werte)} g")
print(f"Kleinster Wert: {min(werte)} g")
print(f"Airtime: {airtime} mal")
