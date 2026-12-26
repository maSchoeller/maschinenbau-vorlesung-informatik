laengen = [120, 80, 250, 95]
# Fehler: die alte Länge wird erst nach dem Ändern gezeigt
print("Anzahl:", len(laengen))
nr = int(input("Index: "))
ab = int(input("Abgesägt in mm: "))
laengen[nr] = laengen[nr] - ab
print("Vorher:", laengen[nr])
print(laengen)
