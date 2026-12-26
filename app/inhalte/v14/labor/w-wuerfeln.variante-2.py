import random

anzahl = int(input("Wie oft? "))
wuerfe = []
for i in range(anzahl):
    wuerfe.append(random.randint(1, 6))
print(f"{anzahl} Würfe")
for augen in range(1, 7):
    treffer = 0
    for w in wuerfe:
        if w == augen:
            treffer = treffer + 1
    print(f"Die {augen} fiel {treffer} mal.")
