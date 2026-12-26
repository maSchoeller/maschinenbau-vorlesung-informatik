from bauteil3d import *

# Fehler: die Liste wird geändert, gebaut wird mit festen Zahlen
buchse = [60, 30, 40]
buchse[1] = int(input("Neue Bohrung in mm: "))
print(buchse)
if buchse[1] > 0 and buchse[1] < 60:
    zeige(ring(60, buchse[1], 40))
else:
    print("Diese Bohrung geht nicht")
