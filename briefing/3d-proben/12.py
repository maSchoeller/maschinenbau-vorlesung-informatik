from bauteil3d import *
buchse = [60, 30, 40]
print("Außen, innen, Länge:", buchse)
buchse[1] = int(input("Neue Bohrung in mm: "))
if buchse[1] > 0 and buchse[1] < buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
else:
    print("Diese Bohrung geht nicht")
