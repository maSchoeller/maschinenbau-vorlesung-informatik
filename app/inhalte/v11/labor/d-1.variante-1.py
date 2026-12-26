from bauteil3d import *

wort = input()
stelle = 0
for buchstabe in wort:
    if buchstabe >= "A" and buchstabe <= "Z":
        platz = ord(buchstabe) - ord("A") + 1
        hoehe = platz * 4
        turm = quader(16, 16, hoehe)
        setze(turm, stelle * 20, 0, 0)
        print(f"{buchstabe} hat die Nummer {platz}")
    stelle = stelle + 1
zeige()
