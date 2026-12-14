unten = int(input("Dosen in der untersten Reihe: "))
summe = 0
# Fehler: Stopp 1 lässt die oberste Reihe weg
for dosen in range(unten, 1, -1):
    print(f"Reihe mit {dosen} Dosen")
    summe = summe + dosen
print(f"Gesamt: {summe} Dosen")
