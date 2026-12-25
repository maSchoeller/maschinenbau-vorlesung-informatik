from roboter import *

# zwei if ineinander statt and, und auch auf dem letzten Feld nachgesehen
vor()
nimm()
traegt = True

vor()
if frei_links() == False:
    if frei_rechts() == False:
        ablegen()
        traegt = False

vor()
if frei_links() == False:
    if frei_rechts() == False:
        ablegen()
        traegt = False

vor()
if frei_links() == False:
    if frei_rechts() == False:
        ablegen()
        traegt = False

vor()
if frei_links() == False:
    if frei_rechts() == False:
        ablegen()
        traegt = False

if traegt:
    ablegen()
