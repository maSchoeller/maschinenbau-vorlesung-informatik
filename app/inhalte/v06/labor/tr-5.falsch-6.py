# Fehler: Die Summe steht im Rumpf und erscheint nach jeder Reihe, ohne Wort davor
u = int(input('Dosen unten: '))
s = 0
for d in range(u, 0, -1):
    print(d)
    s = s + d
    print(s)
