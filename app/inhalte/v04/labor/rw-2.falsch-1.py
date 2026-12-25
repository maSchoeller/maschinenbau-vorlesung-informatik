from roboter import *

# Fehler: nach dem Paket wird nur vor einer Wand gefragt
while not am_ziel():
    if frei():
        vor()
    elif paket_da():
        nimm()
    elif frei_links():
        links()
    else:
        rechts()
ablegen()
