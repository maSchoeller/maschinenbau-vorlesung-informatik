from roboter import *

# Fehler: nur bei einem Paket verglichen, die Lücke am Ende fehlt
luecke = 0
groesste = 0
feld_dort = 0
for feld in range(1, 10):
    vor()
    if paket_da():
        if luecke > groesste:
            groesste = luecke
            feld_dort = feld - 1
        luecke = 0
    else:
        luecke = luecke + 1

links()
links()
for schritt in range(9 - feld_dort):
    vor()
print("Größte Lücke:", groesste)
