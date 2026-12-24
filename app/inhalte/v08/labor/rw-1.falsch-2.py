from roboter import *

# Fehler: das Schild auf dem Startfeld wird nie gelesen
while lies() != "halt":
    vor()
    if paket_da():
        nimm()
    if lies() == "links":
        links()
    elif lies() == "rechts":
        rechts()
ablegen()
