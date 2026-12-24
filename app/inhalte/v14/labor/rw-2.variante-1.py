from roboter import *

# Stapel ueber die Zahl der Regale finden, dann immer wieder den kleinsten Wert suchen und streichen.
hoehen = []
while frei_links():
    links()
    pakete = 0
    for i in range(5):
        vor()
        if paket_da():
            pakete = pakete + 1
    links()
    links()
    for i in range(5):
        vor()
    links()
    hoehen.append(pakete)
    vor()

for runde in range(len(hoehen)):
    kleinste = min(hoehen)
    vor()
    links()
    for i in range(kleinste):
        vor()
        male("blau")
    rechts()
    rechts()
    for i in range(kleinste):
        vor()
    links()
    gestrichen = False
    for i in range(len(hoehen)):
        if hoehen[i] == kleinste and not gestrichen:
            hoehen[i] = 100
            gestrichen = True
