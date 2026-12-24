def selbstlaut(z):
    return z == "A" or z == "E" or z == "I" or z == "O" or z == "U"

satz = input()
ergebnis = ""
for z in satz:
    ergebnis += z
    if selbstlaut(z):
        ergebnis += "LEW" + z
print("Löffelsprache:", ergebnis)
