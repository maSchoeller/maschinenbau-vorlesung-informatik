runden = []
with open("runden.txt") as datei:
    for zeile in datei:
        runden.append(float(zeile))
print(runden)
print(len(runden))
