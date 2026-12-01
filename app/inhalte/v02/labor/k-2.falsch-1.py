gross = float(input("Durchmesser der großen Pizza in cm: "))
klein = float(input("Durchmesser einer kleinen Pizza in cm: "))
anzahl = int(input("Anzahl der kleinen Pizzen: "))
# Fehler: Durchmesser statt Fläche
if gross >= anzahl * klein:
    print(f"Die große Pizza ist {gross / (anzahl * klein):.2f}-mal so viel wie die {anzahl} kleinen")
else:
    print(f"Die {anzahl} kleinen sind {anzahl * klein / gross:.2f}-mal so viel wie die große Pizza")
