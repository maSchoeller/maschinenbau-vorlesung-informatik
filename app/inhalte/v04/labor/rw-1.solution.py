from roboter import *

vor()
nimm()

# bis in den Tunnel
while frei_links() or frei_rechts():
    vor()

# bis aus dem Tunnel heraus
while not frei_links() and not frei_rechts():
    vor()

ablegen()
