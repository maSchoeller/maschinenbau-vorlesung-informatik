def schluesselbit(schluessel, stelle):
    n = 0
    for s in schluessel:
        if n == stelle:
            return s
        n += 1

t = input()
k = input()
aus = ""
i = 0
for b in t:
    if b != schluesselbit(k, i):
        aus += "1"
    else:
        aus += "0"
    i += 1
print("Ergebnis", aus)
