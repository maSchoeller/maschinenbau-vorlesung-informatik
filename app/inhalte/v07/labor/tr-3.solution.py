# Kosten zwei Preise zusammen 0.30 Euro?
def gesamt(x, y):
    return x + y

a = float(input("Preis 1: "))
b = float(input("Preis 2: "))
if round(gesamt(a, b), 2) == 0.3:
    print("Passt")
else:
    print("Passt nicht")
