def fahrenheit(c):
    return c * 1.8 + 32

print("Probe 1: bekommen", fahrenheit(0), "- erwartet 32.0")
print("Probe 2: bekommen", fahrenheit(100), "- erwartet 212.0")

for celsius in [0, 50, 100]:
    print(celsius, "°C ->", fahrenheit(celsius), "°F")
