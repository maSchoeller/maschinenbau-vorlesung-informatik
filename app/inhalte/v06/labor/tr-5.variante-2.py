# mit Nummer der Reihe, die Summe heißt anders
u = int(input('Dosen unten: '))
s = 0
nr = 1
for d in range(u, 0, -1):
    print(f'Reihe {nr}: {d} Dosen')
    nr = nr + 1
    s = s + d
print('Summe:', s)
