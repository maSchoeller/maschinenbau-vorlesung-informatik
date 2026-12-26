# gleich beim Einlesen summiert, ohne zweite Schleife
n = int(input("Anzahl: "))
summe = 0
for i in range(n):
    summe = summe + float(input("Messung: "))
print(f"Der Durchmesser ist im Schnitt {summe / n:.2f} mm groß.")
