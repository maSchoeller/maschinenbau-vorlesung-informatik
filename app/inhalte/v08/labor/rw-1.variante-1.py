from roboter import *

angekommen = False
while not angekommen:
    if paket_da():
        nimm()
    text = lies()
    if text == "halt":
        ablegen()
        angekommen = True
    else:
        if text == "links":
            links()
        if text == "rechts":
            rechts()
        vor()
