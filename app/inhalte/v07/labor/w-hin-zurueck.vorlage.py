# fahrenheit gibt es schon, celsius schreibst du.
def fahrenheit(c):
    return c * 9 / 5 + 32

# 1. Hier kommt celsius(f) hin.

x = float(input("Grad Celsius: "))
hin = fahrenheit(x)
zurueck = celsius(hin)
print(f"Hin: {hin:.1f} Grad Fahrenheit")
print(f"Zurück: {zurueck:.1f} Grad Celsius")

# 2. Hier die Probe: Kommt zurueck bei x an?
# Gib "Probe: stimmt" oder "Probe: stimmt nicht" aus.
