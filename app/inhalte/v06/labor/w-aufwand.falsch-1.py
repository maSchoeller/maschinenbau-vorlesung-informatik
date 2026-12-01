# Fehler: Die innere Schleife der abhängigen Fassung beginnt bei a + 1, ein Paar fehlt je Zeile
n = int(input("Zahl der Augenzahlen: "))
fest = 0
abhaengig = 0
for a in range(0, n):
    for b in range(0, n):
        fest = fest + 1
for a in range(0, n):
    for b in range(a + 1, n):
        abhaengig = abhaengig + 1
print(f"fest: {fest}, abhängig: {abhaengig}")
