from roboter import *

# Fehler: gemessen, aber nicht zurückgefahren
luecke = 0
groesste = 0
for feld in range(1, 10):
    vor()
    if paket_da():
        luecke = 0
    else:
        luecke = luecke + 1
    if luecke > groesste:
        groesste = luecke
print("Größte Lücke:", groesste)
