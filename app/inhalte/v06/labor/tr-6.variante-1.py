a = int(input("Von: "))
b = int(input("Bis: "))
zaehler = 0
for h in range(a, b + 2, 2):
    print(f"Haus {h}")
    zaehler = zaehler + 1
print("Anzahl Häuser:", zaehler)
