gross = float(input("Durchmesser der großen Pizza in cm: "))
klein = float(input("Durchmesser einer kleinen Pizza in cm: "))
anzahl = int(input("Anzahl der kleinen Pizzen: "))
g = gross ** 2
k = anzahl * klein ** 2
print("Fläche groß:", g, "Fläche klein:", k)
if g >= k:
    print("Mehr Pizza: die GROSSE, Faktor", round(g / k, 2))
else:
    print(f"{anzahl} kleine Pizzen sind mehr, Faktor {k / g:.3f}")
