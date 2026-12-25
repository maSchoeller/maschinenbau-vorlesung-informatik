from roboter import *

# Erst alle Gaenge ablaufen, dann zurueck zum Start und vorwaerts bis zum ersten vollsten Gang.
pakete = []
weiter = True
while weiter:
    if frei_links():
        links()
        gefunden = 0
        while frei():
            vor()
            if paket_da():
                gefunden = gefunden + 1
        rechts()
        rechts()
        while frei():
            vor()
        links()
        pakete.append(gefunden)
    if frei():
        vor()
    else:
        weiter = False

meiste = 0
for zahl in pakete:
    if zahl > meiste:
        meiste = zahl

rechts()
rechts()
while frei():
    vor()
rechts()
rechts()

gefunden = False
for zahl in pakete:
    if not gefunden:
        if zahl == meiste:
            gefunden = True
        else:
            vor()
            vor()
