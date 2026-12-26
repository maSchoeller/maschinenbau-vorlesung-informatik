laengen = [120, 80, 250, 95]
print(laengen)
print(len(laengen))
nr = int(input("Index: "))
print(laengen[nr])
ab = int(input("Absägen: "))
laengen[nr] = laengen[nr] - ab
print(laengen)
