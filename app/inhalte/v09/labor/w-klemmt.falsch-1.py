import random

# Fehler: zeigt erst die alte Zahl und würfelt danach neu
anzahl = int(input("Wie oft würfeln? "))
wurf = random.randint(1, 6)
for i in range(anzahl):
    print(f"Wurf {i + 1}: {wurf}")
    wurf = random.randint(1, 6)
