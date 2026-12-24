# Fehler: nicht sortiert
from roboter import *

def zaehle_stapel():
    links()
    anzahl = 0
    while frei():
        vor()
        if paket_da():
            anzahl = anzahl + 1
    links()
    links()
    while frei():
        vor()
    links()
    return anzahl

def male_balken(hoehe):
    links()
    for schritt in range(hoehe):
        vor()
        male("blau")
    links()
    links()
    for schritt in range(hoehe):
        vor()
    links()

hoehen = []
while frei_links():
    hoehen.append(zaehle_stapel())
    vor()
vor()

for hoehe in hoehen:
    male_balken(hoehe)
    if frei():
        vor()
