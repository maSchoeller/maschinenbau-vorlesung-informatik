from roboter import *

def umdrehen():
    links()
    links()

# Aufruf ohne Klammern: nichts passiert
while not paket_da():
    vor()
nimm()
umdrehen
while not am_ziel():
    vor()
ablegen()
