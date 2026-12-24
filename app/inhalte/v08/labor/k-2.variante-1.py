def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

def teilersumme(n):
    s = 0
    for t in range(1, n):
        if ist_teilbar(n, t):
            s = s + t
    return s

g = int(input())
for z in range(2, g + 1):
    if z == teilersumme(z):
        print(z)
