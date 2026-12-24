from roboter import *

# gedreht, aber ohne eigenen Befehl
while not paket_da():
    vor()
nimm()
links()
links()
while not am_ziel():
    vor()
ablegen()
