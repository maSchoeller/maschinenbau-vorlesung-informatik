# Fehler: Die Schrittweite fehlt in der Formel, jeder Schritt kühlt gleich stark ab
t = int(input("Starttemperatur in Grad: "))
n = int(input("Zahl der Schritte: "))
schritt = float(input("Schrittweite in Minuten: "))
for i in range(1, n + 1):
    t = t - 0.1 * (t - 20)
print(f"Nach {n * schritt} Minuten: {t:.1f} Grad")
