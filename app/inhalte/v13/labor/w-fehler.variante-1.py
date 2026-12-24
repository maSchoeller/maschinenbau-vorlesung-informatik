werte = [-4, -9, -2, -7]
maximum = werte[0]
for i in range(1, len(werte)):
    if werte[i] > maximum:
        maximum = werte[i]
print("Das größte Element der Liste ist", maximum)
