from roboter import *

# Fehler: nur links nachgesehen
vor()
nimm()
while frei_links():
    vor()
while not frei_links():
    vor()
ablegen()
