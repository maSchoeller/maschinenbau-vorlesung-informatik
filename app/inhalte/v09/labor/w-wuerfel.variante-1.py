import random

def bewerte(tipp, wurf):
    if tipp != wurf:
        return f"Daneben! Gewürfelt wurde {wurf}."
    return "Treffer! Gut geraten."

wurf = random.randint(1, 6)
tipp = int(input("Dein Tipp: "))
print(bewerte(tipp, wurf))
