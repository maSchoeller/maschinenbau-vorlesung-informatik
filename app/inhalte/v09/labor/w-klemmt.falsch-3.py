import random

# Fehler: die Ausgabe steht nach der Schleife
anzahl = int(input("Wie oft würfeln? "))
wurf = 0
for i in range(anzahl):
    wurf = random.randint(1, 6)
print(f"Wurf: {wurf}")
