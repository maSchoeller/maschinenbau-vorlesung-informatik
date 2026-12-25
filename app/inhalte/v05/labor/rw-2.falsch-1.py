from roboter import *

# Fehler: die Zählung beginnt nach einem Paket nicht neu
luecke = 0
groesste = 0
feld_dort = 0
for feld in range(1, 10):
    vor()
    if paket_da() == False:
        luecke = luecke + 1
    if luecke > groesste:
        groesste = luecke
        feld_dort = feld

links()
links()
for schritt in range(9 - feld_dort):
    vor()
print("Größte Lücke:", groesste)
