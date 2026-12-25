from roboter import *

# Im geraden Gang sind beide Seiten zu. Ist eine Seite offen, kommt eine Kurve.
while not am_ziel():
    if frei_links():
        links()
    elif frei_rechts():
        rechts()
    vor()
    if paket_da():
        nimm()
ablegen()
