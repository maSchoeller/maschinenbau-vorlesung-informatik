from roboter import *

# nur jedes zweite Feld färben
for reihe in range(4):
    if reihe == 0 or reihe == 2:
        dran = 1
        male("grau")
    else:
        dran = 0
    while frei():
        vor()
        if dran == 1:
            dran = 0
        else:
            dran = 1
            male("grau")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
