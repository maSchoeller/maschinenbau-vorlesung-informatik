laengen = [120, 80, 250, 95]
print(f"Anzahl: {len(laengen)}")
nr = int(input("Index: "))
ab = int(input("Abgesägt in mm: "))
print(f"Vorher: {laengen[nr]} mm")
laengen[nr] = laengen[nr] - ab
print(laengen)
