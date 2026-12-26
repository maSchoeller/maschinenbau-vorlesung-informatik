from bauteil3d import *
# Fehler: die Meldung erscheint auch, wenn die Bohrung passt

buchse = [60, 30, 40]
buchse[1] = int(input("Bohrung in mm: "))
print(buchse)
if buchse[1] > 0 and buchse[1] < buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
print("Geht nicht")
