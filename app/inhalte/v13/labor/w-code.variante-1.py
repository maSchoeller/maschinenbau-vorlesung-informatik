wuerfe = [2, 5, 2, 6, 1, 2, 5]
for augen in range(1, 7):
    anzahl = 0
    for w in wuerfe:
        if w == augen:
            anzahl += 1
    print("Augenzahl", augen, "kam", anzahl, "mal vor")
