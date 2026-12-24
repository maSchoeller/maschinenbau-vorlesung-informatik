from roboter import *

# Jede Reihe von links nach rechts, danach zurück und eine Reihe tiefer.
for reihe in range(1, 5):
    for schritt in range(1, 6):
        if bodenfarbe() == "grau":
            male("weiss")
        else:
            male("grau")
        vor()
    if bodenfarbe() == "grau":
        male("weiss")
    else:
        male("grau")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
        links()
