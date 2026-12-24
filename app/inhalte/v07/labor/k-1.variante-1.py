def zerlegungen(zahl):
    paare = 0
    for a in range(2, zahl):
        for b in range(a, zahl):
            if a * b == zahl:
                paare = paare + 1
    return paare

g = int(input())
for n in range(2, g + 1):
    if zerlegungen(n) == 0:
        print(n)
