# Wie oft läuft der innere Rumpf? Die feste Fassung zählt schon.
# Ergänze die abhängige Fassung (die innere Schleife beginnt bei a) und die Ausgabe.
n = int(input("Zahl der Augenzahlen: "))
fest = 0
abhaengig = 0
for a in range(0, n):
    for b in range(0, n):
        fest = fest + 1
