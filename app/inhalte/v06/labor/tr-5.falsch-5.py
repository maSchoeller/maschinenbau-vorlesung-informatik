# Fehler: Der Startwert steht im Rumpf, gezählt wird nur die letzte Reihe
u = int(input('Dosen unten: '))
s = 0
for d in range(u, 0, -1):
    print(d)
    s = 0
    s = s + d
print('Gesamt:', s)
