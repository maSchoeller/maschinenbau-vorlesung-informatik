from roboter import *

# nur der beste Gang wird gemerkt, der Rueckweg waechst mit
def zaehle():
    n = 0
    links()
    while frei():
        vor()
        if paket_da():
            n = n + 1
    links()
    links()
    while frei():
        vor()
    links()
    return n

beste = zaehle()
rueck = 0
while frei():
    vor()
    vor()
    rueck = rueck + 2
    n = zaehle()
    if n > beste:
        beste = n
        rueck = 0
rechts()
rechts()
for i in range(rueck):
    vor()
