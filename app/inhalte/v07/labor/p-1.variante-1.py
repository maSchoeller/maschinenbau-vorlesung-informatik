def masse(d, l):
    flaeche = d * d * 3.1416 / 4
    gramm = flaeche * l / 1000 * 7.85
    kg = gramm / 1000
    return kg

n = int(input("Wie viele Teile? "))
durchmesser = float(input("d: "))
laenge = float(input("l: "))
summe = 0
for i in range(n):
    summe = summe + masse(durchmesser, laenge)
print("Gewicht in kg:", summe)
print("Preis in Euro:", summe * 2.4)
