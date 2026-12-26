import random

# Fehler: die 6 kann nie fallen
anzahl = int(input("Wie oft würfeln? "))
for i in range(anzahl):
    wurf = random.randint(1, 5)
    print(f"Wurf {i + 1}: {wurf}")
