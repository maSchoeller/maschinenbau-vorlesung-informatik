from bauteil3d import *

# Fehler: keine Prüfung nach unten
buchse = [60, 30, 40]
buchse[1] = int(input("Neue Bohrung in mm: "))
print(buchse)
if buchse[1] < buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
else:
    print("Diese Bohrung geht nicht")
