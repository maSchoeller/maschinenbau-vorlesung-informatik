wuerfe = [4, 6, 2, 6, 1]
haeufigkeit = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    haeufigkeit[w] = haeufigkeit[w] + 1
for i in range(len(haeufigkeit)):
    print(f"{i}: {haeufigkeit[i]} mal")
