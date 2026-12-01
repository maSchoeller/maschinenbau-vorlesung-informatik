werte = [4, 9, 2, 7]
spitze = max(werte[0], werte[1])
dahinter = min(werte[0], werte[1])
for i in range(2, len(werte)):
    x = werte[i]
    if x > spitze:
        dahinter = spitze
        spitze = x
    elif x > dahinter:
        dahinter = x
print("Der zweitgrößte Wert ist", dahinter)
