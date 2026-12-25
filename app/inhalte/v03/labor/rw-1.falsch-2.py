from roboter import *

# Fehler: zu jeder Richtung die Länge aus dem ersten passenden Lager abgezählt
vor()
nimm()
vor()
if frei_links():
    links()
    vor()
    vor()
elif frei_rechts():
    rechts()
    vor()
else:
    vor()
    vor()
    vor()
ablegen()
