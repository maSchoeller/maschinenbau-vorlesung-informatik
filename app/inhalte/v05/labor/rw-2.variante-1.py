from roboter import *

# Merkt sich, wo die größte Lücke beginnt, fährt ganz zurück und dann dorthin.
laenge = 0
beste = 0
anfang = 1
bester_anfang = 1
for feld in range(1, 10):
    vor()
    if paket_da():
        laenge = 0
        anfang = feld + 1
    else:
        laenge = laenge + 1
        if laenge >= beste:
            beste = laenge
            bester_anfang = anfang
rechts()
rechts()
while frei():
    vor()
rechts()
rechts()
for schritt in range(bester_anfang):
    vor()
print(f"Am meisten Platz: {beste} Felder")
