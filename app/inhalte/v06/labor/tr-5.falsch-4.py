unten = int(input("Dosen in der untersten Reihe: "))
summe = 0
for dosen in range(unten, 0, -1):
    print(f"Reihe mit {dosen} Dosen")
    summe = summe + dosen
    # Fehler: die Summe steht im Rumpf und erscheint in jeder Reihe
    print(f"Gesamt: {summe} Dosen")
