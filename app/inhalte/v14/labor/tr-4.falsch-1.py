# typischer Denkfehler: die Zeilen beginnen bei 0
wuerfe = [4, 6, 2, 6, 1]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i}: {haeufigkeit[i]} mal")
