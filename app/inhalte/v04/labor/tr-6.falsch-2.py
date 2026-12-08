summe = 0
muenzen = 0
while summe < 2:
    summe = summe + float(input("Münze einwerfen (0.5, 1 oder 2 Euro): "))
# Fehler: Die Münzen werden nicht gezählt
rueckgeld = summe - 2
print(f"{muenzen} Münzen, Rückgeld: {rueckgeld:.2f} Euro")
