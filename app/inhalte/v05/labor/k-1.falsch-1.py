# Fehler: die Stellenwerte in der falschen Richtung
wert = 1
zahl = 0
for i in range(8):
    bit = int(input("Bit: "))
    zahl = zahl + bit * wert
    wert = wert * 2
print("Dezimal:", zahl)
