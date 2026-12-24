from roboter import *

# Fehler: am Anfang des Tunnels abgestellt
vor()
nimm()
while frei_links() or frei_rechts():
    vor()
ablegen()
