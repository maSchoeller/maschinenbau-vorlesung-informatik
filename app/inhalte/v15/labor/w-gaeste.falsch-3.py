anzahl = 0
with open("gaeste.txt") as datei:
    for zeile in datei:
        anzahl = anzahl + 1
print(f"{anzahl} Gäste")
