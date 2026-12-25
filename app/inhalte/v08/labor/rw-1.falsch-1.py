from roboter import *

# Fehler: nach dem Abbiegen wird blind ein Feld weitergefahren
while lies() != "halt":
    if lies() == "links":
        links()
        vor()
    elif lies() == "rechts":
        rechts()
        vor()
    vor()
    if paket_da():
        nimm()
ablegen()
