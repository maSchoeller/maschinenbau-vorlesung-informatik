betrag = int(input("Betrag: "))
monate = int(input("Monate: "))
geld = 0
for i in range(1, monate + 1):
    geld = geld + betrag
# Fehler: Ausgabe nach der Schleife
print(f"Monat {i}: {geld} Euro")
