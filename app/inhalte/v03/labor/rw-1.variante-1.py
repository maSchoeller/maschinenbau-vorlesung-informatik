from roboter import *

# erst geradeaus versuchen, die Länge verschachtelt fragen
vor()
nimm()
vor()
if frei() == False:
    if frei_links():
        links()
    else:
        rechts()
vor()
if frei():
    vor()
    if frei():
        vor()
ablegen()
