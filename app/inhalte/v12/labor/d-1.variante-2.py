from bauteil3d import *

buchse = [60, 30, 40]
buchse[1] = int(input("Neue Bohrung in mm: "))
aussen = buchse[0]
innen = buchse[1]
laenge = buchse[2]
if innen >= aussen or innen < 1:
    print("Geht nicht")
else:
    teil = ring(aussen, innen, laenge)
    zeige(teil)
print(buchse)
