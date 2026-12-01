# Ist der Würfel fair? Zwei Funktionen: wurf() und anteil_sechsen(n).
import random

# Hier stehen deine zwei Funktionen.

n = int(input("Wie viele Würfe? "))
anteil = anteil_sechsen(n)
print(f"Anteil der Sechsen: {anteil:.3f}")
