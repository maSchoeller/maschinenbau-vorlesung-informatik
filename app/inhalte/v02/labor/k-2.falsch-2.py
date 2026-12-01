gross = float(input("Durchmesser der großen Pizza in cm: "))
klein = float(input("Durchmesser einer kleinen Pizza in cm: "))
anzahl = int(input("Anzahl der kleinen Pizzen: "))
# Fehler: richtiger Faktor, aber immer die große genannt
g = gross ** 2
k = anzahl * klein ** 2
print(f"Die große Pizza ist {max(g, k) / min(g, k):.2f}-mal so viel wie die {anzahl} kleinen")
