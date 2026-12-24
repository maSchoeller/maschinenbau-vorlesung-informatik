# schraube(d, l) gibt Kopf und
# Schaft als Körper zurück.
from bauteil3d import *

# Hier fehlt schraube(d, l).

gross = schraube(10, 40)
klein = schraube(6, 25)
klein = verschiebe(klein, 40, 0, 0)
zeige(vereinige(gross, klein))
