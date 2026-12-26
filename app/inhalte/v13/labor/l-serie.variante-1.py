# ohne Liste, gleich beim Einlesen
n = int(input("Anzahl: "))
vorher = 0
serie = 0
beste = 0
for i in range(n):
    w = int(input("Wurf: "))
    if w == vorher:
        serie = serie + 1
    else:
        serie = 1
    if serie > beste:
        beste = serie
    vorher = w
print("Die längste Serie ist", beste, "Würfe lang.")
