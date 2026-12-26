regen = []
with open("regen.txt") as datei:
    for zeile in datei:
        regen.append(float(zeile))

summe = sum(regen)
print(f"Regen insgesamt: {summe:.1f} mm")
print(f"Regen pro Tag: {summe / len(regen):.1f} mm")
