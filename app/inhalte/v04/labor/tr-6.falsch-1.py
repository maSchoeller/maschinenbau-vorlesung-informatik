summe = 0
muenzen = 0
# Fehler: <= statt <, bei genau 2 Euro wird weiter nach Münzen gefragt
while summe <= 2:
    summe = summe + float(input("Münze einwerfen (0.5, 1 oder 2 Euro): "))
    muenzen = muenzen + 1
rueckgeld = summe - 2
print(f"{muenzen} Münzen, Rückgeld: {rueckgeld:.2f} Euro")
