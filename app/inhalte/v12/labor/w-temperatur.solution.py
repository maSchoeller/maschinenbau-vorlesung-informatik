n = int(input("Wie viele Tage? "))
temperaturen = []
for i in range(n):
    t = int(input("Temperatur: "))
    temperaturen.append(t)
kleinste = temperaturen[0]
groesste = temperaturen[0]
for t in temperaturen:
    if t < kleinste:
        kleinste = t
    if t > groesste:
        groesste = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
