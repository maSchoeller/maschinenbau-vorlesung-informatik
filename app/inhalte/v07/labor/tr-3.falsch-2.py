# gesamt zeigt an, gibt aber nichts zurück
def gesamt(x, y):
    print(x + y)

a = float(input("Preis 1: "))
b = float(input("Preis 2: "))
if gesamt(a, b) == 0.3:
    print("Passt")
else:
    print("Passt nicht")
