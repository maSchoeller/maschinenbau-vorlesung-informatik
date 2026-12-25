from bauteil3d import *

# Fehler: die Zahl landet an der falschen Stelle der Liste
buchse = [60, 30, 40]
buchse[2] = int(input("Neue Bohrung in mm: "))
print(buchse)
if buchse[2] > 0 and buchse[2] < buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
else:
    print("Diese Bohrung geht nicht")
