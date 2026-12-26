import random

# Fehler: die alte Zeile vor der Schleife ist stehen geblieben, es wird einmal zu viel gewürfelt
anzahl = int(input("Wie oft würfeln? "))
wurf = random.randint(1, 6)
for i in range(anzahl):
    wurf = random.randint(1, 6)
    print(f"Wurf {i + 1}: {wurf}")
