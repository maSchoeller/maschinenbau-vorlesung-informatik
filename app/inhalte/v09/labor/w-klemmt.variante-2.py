import random

anzahl = int(input("Wie oft würfeln? "))
wurf = random.randint(1, 6)
for i in range(1, anzahl + 1):
    if i > 1:
        wurf = random.randint(1, 6)
    print(wurf)
