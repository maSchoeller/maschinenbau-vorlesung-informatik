b = int(input("Betrag: "))
m = int(input("Monate: "))
stand = 0
for monat in range(m):
    stand = stand + b
    print("Nach Monat", monat + 1, "sind es", stand, "Euro")
