from bauteil3d import *

buchse = [60, 30, 40]
neu = int(input("Bohrung: "))
buchse[1] = neu
print("Maße:", buchse)
if neu <= 0:
    print("Die Bohrung muss größer als 0 sein.")
elif neu >= buchse[0]:
    print("Die Bohrung muss kleiner als außen sein.")
else:
    setze(ring(buchse[0], buchse[1], buchse[2]), 0, 0, 0)
    zeige()
