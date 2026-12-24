wuerfe = [2, 5, 2, 6, 1, 2, 5]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w - 1] = haeufigkeit[w - 1] + 1
for i in range(len(haeufigkeit)):
    print(f"{i + 1}: {haeufigkeit[i]} mal")
