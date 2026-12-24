from roboter import *

vor()
nimm()
war_im_tunnel = False
fertig = False
while not fertig:
    vor()
    eng = not frei_links() and not frei_rechts()
    if eng:
        war_im_tunnel = True
    elif war_im_tunnel:
        fertig = True
ablegen()
