# Fehler: nur sieben Bits
zahl = 0
for i in range(1, 8):
    bit = int(input("Bit: "))
    zahl = zahl * 2 + bit
print("Dezimal:", zahl)
