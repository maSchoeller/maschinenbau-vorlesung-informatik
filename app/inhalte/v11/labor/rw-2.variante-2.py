from roboter import *

# ohne Entschluesseln: Abstand zum ersten Zeichen
start = 0
for z in lies():
    if start == 0:
        start = ord(z)
    abstand = (ord(z) - start) % 26
    if abstand == 0:
        vor()
    if abstand == (ord("L") - ord("V")) % 26:
        links()
    if abstand == (ord("R") - ord("V")) % 26:
        rechts()
    if abstand == (ord("N") - ord("V")) % 26:
        nimm()
    if abstand == (ord("A") - ord("V")) % 26:
        ablegen()
