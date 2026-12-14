autos = int(input("Autos: "))
anzahl = 0
geld = 0
for nummer in range(autos):
    v = int(input("Tempo: "))
    if v > 50:
        anzahl = anzahl + 1
        if v > 70:
            geld = geld + 70
        else:
            geld = geld + 30
print("Anzahl Verstöße:", anzahl, "Summe in Euro:", geld)
