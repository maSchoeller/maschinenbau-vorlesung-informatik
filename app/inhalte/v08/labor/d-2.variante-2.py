from bauteil3d import *

def gerade_reihe(z):
    for i in range(6):
        setze(quader(38, 18, 13), 40 * i, 0, z)

def versetzte_reihe(z):
    for i in range(6):
        setze(quader(38, 18, 13), 40 * i + 20, 0, z)

n = int(input("Wie viele Reihen? "))
r = 0
while r < n:
    if r % 2 == 0:
        gerade_reihe(r * 15)
    else:
        versetzte_reihe(r * 15)
    r = r + 1
zeige()
