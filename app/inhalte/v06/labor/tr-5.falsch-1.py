unten = int(input("Dosen in der untersten Reihe: "))
summe = 0
# Fehler: von oben nach unten statt von unten nach oben
for dosen in range(1, unten + 1):
    print(f"Reihe mit {dosen} Dosen")
    summe = summe + dosen
print(f"Gesamt: {summe} Dosen")
