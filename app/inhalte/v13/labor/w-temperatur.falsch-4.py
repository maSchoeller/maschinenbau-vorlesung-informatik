# Fehler: feste Startwerte statt des ersten Elements
n = int(input("Wie viele Tage? "))
werte = []
for i in range(n):
    werte.append(int(input("Temperatur: ")))
kleinste = 1000
groesste = -1000
for t in werte:
    if t < kleinste:
        kleinste = t
    if t > groesste:
        groesste = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
