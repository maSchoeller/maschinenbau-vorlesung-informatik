# schraube(d, l) gibt Kopf und Schaft als Körper zurück.
from bauteil3d import *

# Hier fehlt die Funktion schraube(d, l).

gross = schraube(10, 40)
klein = verschiebe(schraube(6, 25), 40, 0, 0)
zeige(vereinige(gross, klein))
