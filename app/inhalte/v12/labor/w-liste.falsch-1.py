laengen = [120, 80, 250, 95]
# Fehler: die neue Länge landet nicht in der Liste
print("Anzahl:", len(laengen))
nr = int(input("Index: "))
ab = int(input("Abgesägt in mm: "))
print("Vorher:", laengen[nr])
neu = laengen[nr] - ab
print(laengen)
