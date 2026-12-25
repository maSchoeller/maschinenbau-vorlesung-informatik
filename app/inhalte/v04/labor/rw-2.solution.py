from roboter import *

while not am_ziel():
    if paket_da():
        nimm()
    if frei():
        vor()
    elif frei_links():
        links()
    else:
        rechts()
ablegen()
