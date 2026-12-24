from roboter import *

# Fehler: sucht ohne die Schilder und fährt Umwege
while not paket_da() and frei():
    vor()
if not paket_da():
    links()
    links()
    while not paket_da():
        vor()
nimm()
