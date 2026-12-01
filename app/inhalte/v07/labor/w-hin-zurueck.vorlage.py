# Hin und zurück: fahrenheit gibt es schon, celsius schreibst du.
def fahrenheit(c):
    return c * 9 / 5 + 32

# 1. Schreib hier die Funktion celsius(f): Sie rechnet Fahrenheit zurück in Celsius.

x = float(input("Grad Celsius: "))
hin = fahrenheit(x)
zurueck = celsius(hin)
print(f"Hin: {hin:.1f} Grad Fahrenheit")
print(f"Zurück: {zurueck:.1f} Grad Celsius")

# 2. Schreib hier die Probe: Kommt zurueck wieder bei x an?
# Gib "Probe: stimmt" oder "Probe: stimmt nicht" aus.
