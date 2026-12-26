# Fehler: feste Schritte, passt nur zu Lager 1
from roboter import *

def ist_gerade(zahl):
    return zahl % 2 == 0

# Paket eine Reihe höher ablegen:
def hochlegen():
    nimm()
    links()
    vor()
    ablegen()
    links()
    links()
    vor()
    links()

vor()
vor()
hochlegen()
for i in range(5):
    vor()
hochlegen()
vor()
vor()
