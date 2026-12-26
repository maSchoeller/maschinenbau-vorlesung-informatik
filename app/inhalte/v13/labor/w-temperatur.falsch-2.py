# Fehler: mit dem Wert davor verglichen statt mit dem Merker
n = int(input("Wie viele Tage? "))
werte = []
for i in range(n):
    werte.append(int(input("Temperatur: ")))
kleinste = werte[0]
groesste = werte[0]
vorher = werte[0]
for t in werte:
    if t < vorher:
        kleinste = t
    if t > vorher:
        groesste = t
    vorher = t
print(f"Kleinste: {kleinste}")
print(f"Größte: {groesste}")
