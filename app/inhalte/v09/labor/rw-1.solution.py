from roboter import *
import random

def richtung_frei(wahl):
    if wahl == 1:
        return frei_links()
    elif wahl == 2:
        return frei_rechts()
    else:
        return frei()

def waehle_richtung():
    wahl = random.randint(1, 3)
    while not richtung_frei(wahl):
        wahl = random.randint(1, 3)
    return wahl

def fahre_feld(wahl):
    if wahl == 1:
        links()
    elif wahl == 2:
        rechts()
    vor()

links_abgebogen = 0
for i in range(20):
    wahl = waehle_richtung()
    fahre_feld(wahl)
    if wahl == 1:
        links_abgebogen = links_abgebogen + 1
sage(links_abgebogen)
