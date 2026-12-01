# Umrechnungstabelle: Celsius in Fahrenheit, von -20 bis 40 Grad in 10er-Schritten
def fahrenheit(c):
    grad = c * 9 / 5 + 32
    return grad

for c in range(-20, 41, 10):
    f = fahrenheit(c)
    print(f"{c} Grad Celsius = {f:.1f} Grad Fahrenheit")
