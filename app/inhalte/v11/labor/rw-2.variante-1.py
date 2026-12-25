from roboter import *

geheim = lies()

# Das erste Zeichen ist ein verschlüsseltes V.
erstes = ""
for zeichen in geheim:
    if erstes == "":
        erstes = zeichen

schluessel = 0
for versuch in range(26):
    if chr((ord("V") - 65 + versuch) % 26 + 65) == erstes:
        schluessel = versuch

klar = ""
for zeichen in geheim:
    klar = klar + chr((ord(zeichen) - 65 + 26 - schluessel) % 26 + 65)

for befehl in klar:
    if befehl == "V":
        vor()
    if befehl == "L":
        links()
    if befehl == "R":
        rechts()
    if befehl == "N":
        nimm()
    if befehl == "A":
        ablegen()
