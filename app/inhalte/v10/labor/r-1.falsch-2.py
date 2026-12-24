from roboter import *

# Fehler: Vergleich verkehrt herum, dreht bei "wärmer" um
vorher = int(lies())
vor()
if int(lies()) < vorher:
    links()
    links()
while int(lies()) > 0:
    vor()
nimm()
