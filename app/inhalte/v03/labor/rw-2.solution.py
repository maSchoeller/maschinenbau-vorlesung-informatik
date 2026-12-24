from roboter import *

vor()
nimm()
abgestellt = False

vor()
if frei_links() == False and frei_rechts() == False:
    ablegen()
    abgestellt = True

vor()
if frei_links() == False and frei_rechts() == False:
    ablegen()
    abgestellt = True

vor()
if frei_links() == False and frei_rechts() == False:
    ablegen()
    abgestellt = True

# letztes Feld: Hier kommt das Paket hin, wenn es noch nirgends steht.
vor()
if abgestellt == False:
    ablegen()
