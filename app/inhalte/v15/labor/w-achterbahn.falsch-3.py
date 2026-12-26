name = input("Messdatei: ")
werte = []
with open("achterbahn.txt") as datei:
    for zeile in datei:
        werte.append(float(zeile))

airtime = 0
for w in werte:
    if w < 0:
        airtime = airtime + 1

print(f"Mittelwert: {sum(werte) / len(werte):.2f} g")
print(f"Höchster Wert: {max(werte)} g")
print(f"Kleinster Wert: {min(werte)} g")
print(f"Airtime: {airtime} mal")
