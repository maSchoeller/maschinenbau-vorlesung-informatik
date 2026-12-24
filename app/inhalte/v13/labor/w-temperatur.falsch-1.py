# typischer Denkfehler: die Merker beginnen mit 0 statt mit dem ersten Element
n = int(input("Wie viele Tage? "))
temperaturen = []
for i in range(n):
    t = int(input("Temperatur: "))
    temperaturen.append(t)
kleinste = 0
groesste = 0
for t in temperaturen:
    if t < kleinste:
        kleinste = t
    if t > groesste:
        groesste = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
