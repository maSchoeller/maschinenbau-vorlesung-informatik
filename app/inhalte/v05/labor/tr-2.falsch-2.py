betrag = int(input("Betrag: "))
monate = int(input("Monate: "))
geld = 0
# Fehler: der letzte Monat fehlt
for i in range(1, monate):
    geld = geld + betrag
    print(f"Monat {i}: {geld} Euro")
