# typischer Denkfehler: a mal b statt a hoch b
def hoch(a, b):
    ergebnis = 0
    for i in range(b):
        ergebnis = ergebnis + a
    return ergebnis

a = int(input("Zahl: "))
b = int(input("Hoch: "))
print(f"{a} hoch {b} ist {hoch(a, b)}")
