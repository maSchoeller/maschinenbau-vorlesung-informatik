from roboter import *

vor()
nimm()
vor()

# auf der Kreuzung zum offenen Weg drehen
if frei_links():
    links()
elif frei_rechts():
    rechts()

# 1 bis 3 Felder bis zum Ziel
vor()
if frei():
    vor()
if frei():
    vor()
ablegen()
