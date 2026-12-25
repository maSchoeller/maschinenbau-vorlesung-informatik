from bauteil3d import *
# Fehler: außen ist in der Prüfung fest eingetippt

buchse = [60, 30, 40]
buchse[1] = int(input("Bohrung in mm: "))
print(buchse)
if buchse[1] > 0 and buchse[1] < 60:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
else:
    print("Geht nicht")
