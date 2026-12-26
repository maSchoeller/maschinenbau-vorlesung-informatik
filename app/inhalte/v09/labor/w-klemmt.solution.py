import random

anzahl = int(input("Wie oft würfeln? "))
for i in range(anzahl):
    wurf = random.randint(1, 6)
    print(f"Wurf {i + 1}: {wurf}")
