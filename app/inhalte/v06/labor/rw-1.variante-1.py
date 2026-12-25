from roboter import *

# im Schlängelkurs: Reihe 2 rückwärts
for reihe in range(1, 4):
    male("blau")
    while frei():
        vor()
        male("blau")
    if reihe == 1:
        rechts()
        vor()
        rechts()
    elif reihe == 2:
        links()
        vor()
        links()
