folge = [3, 3, 5, 5, 5, 2, 2]
vorher = folge[0]
serie = 0
beste = 0
for w in folge:
    if w == vorher:
        serie = serie + 1
    else:
        serie = 1
    if serie > beste:
        beste = serie
    vorher = w
print(beste)
