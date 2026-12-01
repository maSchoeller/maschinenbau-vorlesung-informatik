wuerfe = [4, 6, 2, 6, 1]
haeufigkeit = [0] * 6
for w in wuerfe:
    haeufigkeit[w - 1] += 1
for augen in range(1, 7):
    print("Die", augen, "wurde", haeufigkeit[augen - 1], "mal gewürfelt")
