# Fehler: Probe mit == ohne Runden, bei 18.4 und 1 Grad liegt zurueck minimal neben x
def fahrenheit(c):
    return c * 9 / 5 + 32

def celsius(f):
    return (f - 32) * 5 / 9

x = float(input("Grad Celsius: "))
hin = fahrenheit(x)
zurueck = celsius(hin)
print(f"Hin: {hin:.1f} Grad Fahrenheit")
print(f"Zurück: {zurueck:.1f} Grad Celsius")

if zurueck == x:
    print("Probe: stimmt")
else:
    print("Probe: stimmt nicht")
