runden = []
with open("runden.txt") as datei:
    for zeile in datei:
        runden.append(float(zeile))
print(f"Schnellste Runde: {max(runden)} Sekunden")
print(f"Gefahrene Runden: {len(runden)}")
