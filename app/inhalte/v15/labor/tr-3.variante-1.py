regen = []
tage = 0
with open("regen.txt") as datei:
    for zeile in datei:
        regen.append(float(zeile))
        tage = tage + 1
summe = sum(regen)
print("Summe", summe, "und im Mittel", round(summe / tage, 1))
