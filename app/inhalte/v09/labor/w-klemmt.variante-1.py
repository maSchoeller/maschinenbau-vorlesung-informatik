import random

anzahl = int(input("Wie oft würfeln? "))
nummer = 0
while nummer < anzahl:
    nummer = nummer + 1
    wurf = random.randint(1, 6)
    print("Wurf", nummer, "zeigt", wurf)
