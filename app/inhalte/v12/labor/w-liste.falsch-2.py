laengen = [120, 80, 250, 95]
# Fehler: die Anzahl ist fest eingetippt
print("Anzahl: 4")
nr = int(input("Index: "))
ab = int(input("Abgesägt in mm: "))
print("Vorher:", laengen[nr])
laengen[nr] = laengen[nr] - ab
print(laengen)
