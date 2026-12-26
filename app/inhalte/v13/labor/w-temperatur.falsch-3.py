# Fehler: feste Startwerte 100 und -100 statt des ersten Elements, dazu vertauscht
n = int(input("Wie viele Tage? "))
werte = []
for i in range(n):
    werte.append(int(input("Temperatur: ")))
kleinste = 100
groesste = -100
for t in werte:
    if t > kleinste:
        kleinste = t
    if t < groesste:
        groesste = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
