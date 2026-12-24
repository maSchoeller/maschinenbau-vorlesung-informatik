import random

wuerfe = []
for i in range(6):
    wurf = random.randint(1, 6)
    wuerfe.append(wurf)
anzahl = 0
for w in wuerfe:
    if w == 6:
        anzahl = anzahl + 1
print(f"Sechsen: {anzahl}")
