wert = 128
summe = 0
for i in range(8):
    b = int(input("Bit: "))
    summe = summe + b * wert
    wert = wert / 2
print("Das ist", int(summe))
