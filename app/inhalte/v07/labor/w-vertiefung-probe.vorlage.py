# Umrechnungstabelle mit zwei Fehlern. Bekannt: 0 Grad Celsius sind 32 Grad Fahrenheit, 100 Grad sind 212.
def fahrenheit(c):
    grad = c * 9 / (5 + 32)
    print(grad)

# Probeaufrufe: erwartet gegen bekommen
print(fahrenheit(0), "erwartet 32.0")
print(fahrenheit(100), "erwartet 212.0")

for c in range(0, 101, 50):
    f = fahrenheit(c)
    print(f"{c} Grad Celsius = {f} Grad Fahrenheit")
