from bauteil3d import *

buchse = [60, 30, 40]
buchse[1] = int(input("Bohrung: "))
if buchse[1] > 0 and buchse[1] < buchse[0]:
    zeige(ring(buchse[0], buchse[1], buchse[2]))
    print("Buchse gebaut")
else:
    print("Bohrung passt nicht")
print("Liste:", buchse)
