n = int(input("n: "))
fest = 0
abhaengig = 0
for a in range(0, n):
    for b in range(0, n):
        fest = fest + 1
        if b >= a:
            abhaengig = abhaengig + 1
print("fest:", fest)
print("abhängig:", abhaengig)
