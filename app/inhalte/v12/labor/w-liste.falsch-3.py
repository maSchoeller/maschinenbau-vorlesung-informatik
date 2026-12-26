laengen = [120, 80, 250, 95]
# Fehler: der Index wird ab 1 gezählt
print("Anzahl:", len(laengen))
nr = int(input("Index: "))
ab = int(input("Abgesägt in mm: "))
print("Vorher:", laengen[nr - 1])
laengen[nr - 1] = laengen[nr - 1] - ab
print(laengen)
