from roboter import *

def abbiegen(schild):
    if schild == "links":
        links()
    elif schild == "rechts":
        rechts()

while lies() != "halt":
    abbiegen(lies())
    vor()
    if paket_da():
        nimm()
ablegen()
