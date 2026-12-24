from roboter import *

def umdrehen():
    rechts()
    rechts()

start = int(lies())
vor()
jetzt = int(lies())
if jetzt > start:
    umdrehen()
while jetzt != 0:
    vor()
    jetzt = int(lies())
nimm()
