# nur die beiden Zahlen, erst die kleinste
n = int(input("Wie viele Tage? "))
werte = []
for i in range(n):
    werte.append(int(input("Temperatur: ")))
kleinste = werte[0]
groesste = werte[0]
for t in werte:
    if t < kleinste:
        kleinste = t
    if t > groesste:
        groesste = t
print(kleinste)
print(groesste)
