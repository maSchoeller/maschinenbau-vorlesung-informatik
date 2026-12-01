import random

def bewerte(tipp, ziel):
    if tipp < ziel:
        return "Deine Zahl ist zu niedrig."
    if tipp > ziel:
        return "Deine Zahl ist zu hoch."
    return "Treffer!"

ziel = random.randint(1, 100)
tipp = int(input("Welche Zahl? "))
zaehler = 1
while tipp != ziel:
    print(bewerte(tipp, ziel))
    tipp = int(input("Welche Zahl? "))
    zaehler += 1
print(bewerte(tipp, ziel))
print("Du hast", zaehler, "Versuche gebraucht.")
