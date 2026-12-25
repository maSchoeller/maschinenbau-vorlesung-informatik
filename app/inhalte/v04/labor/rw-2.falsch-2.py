from roboter import *

# Fehler: Kurven nach rechts vergessen
while not am_ziel():
    if paket_da():
        nimm()
    if frei():
        vor()
    else:
        links()
ablegen()
