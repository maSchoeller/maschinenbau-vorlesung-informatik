zeiten = []
with open("runden.txt") as d:
    for z in d:
        zeiten.append(float(z))
beste = zeiten[0]
for t in zeiten:
    if t < beste:
        beste = t
print(len(zeiten), "Runden, die beste in", beste, "s")
