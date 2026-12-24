from roboter import *

# 1. Schreib hier ist_gerade(zahl).


# Paket eine Reihe höher ablegen (fertig):
def hochlegen():
    nimm()
    links()
    vor()
    ablegen()
    links()
    links()
    vor()
    links()

while frei():
    vor()
    # 2. Gerade Zahl? Dann hochlegen.
