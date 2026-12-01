# Fehler: Klammer falsch gesetzt, die Umrechnung stimmt nicht
def fahrenheit(c):
    grad = c * 9 / (5 + 32)
    return grad

for c in range(0, 101, 50):
    f = fahrenheit(c)
    print(f"{c} Grad Celsius = {f} Grad Fahrenheit")
