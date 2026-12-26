from bauteil3d import *

# Fehler: die Bohrung darf auch so groß wie außen sein oder 0
buchse = [60, 30, 40]
buchse[1] = int(input("Neue Bohrung in mm: "))
print(buchse)
if buchse[1] >= 0 and buchse[1] <= buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
else:
    print("Diese Bohrung geht nicht")
