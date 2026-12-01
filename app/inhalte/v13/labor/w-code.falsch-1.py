# typischer Denkfehler: die Zeilen beginnen bei 0, die Zähler stehen um eins verschoben
wuerfe = [2, 5, 2, 6, 1, 2, 5]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i}: {haeufigkeit[i]} mal")
