# Fehler: die abhängige Fassung beginnt ebenfalls bei 0
n = int(input("Zahl der Augenzahlen: "))
fest = 0
abhaengig = 0
for a in range(0, n):
    for b in range(0, n):
        fest = fest + 1
        abhaengig = abhaengig + 1
print(f"fest: {fest}, abhängig: {abhaengig}")
