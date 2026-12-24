from roboter import *

# sortiert die Liste durch Tauschen
hoehen = []
while frei_links():
    links()
    n = 0
    vor()
    while paket_da() and frei():
        n = n + 1
        vor()
    if paket_da():
        n = n + 1
    rechts()
    rechts()
    while frei():
        vor()
    links()
    vor()
    hoehen.append(n)
vor()
for runde in range(len(hoehen)):
    for i in range(len(hoehen) - 1):
        if hoehen[i] > hoehen[i + 1]:
            merker = hoehen[i]
            hoehen[i] = hoehen[i + 1]
            hoehen[i + 1] = merker
for h in hoehen:
    links()
    for i in range(h):
        vor()
        male("blau")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
