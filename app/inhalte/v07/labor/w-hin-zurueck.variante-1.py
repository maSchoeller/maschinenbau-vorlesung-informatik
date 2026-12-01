def fahrenheit(c):
    return c * 1.8 + 32

def celsius(f):
    return (f - 32) / 1.8

x = float(input("Grad Celsius: "))
hin = fahrenheit(x)
zurueck = celsius(hin)
print("Hin:", round(hin, 1), "Grad Fahrenheit")
print("Zurück:", round(zurueck, 1), "Grad Celsius")
if round(x, 2) != round(zurueck, 2):
    print("Probe: stimmt nicht")
else:
    print("Probe: stimmt")
