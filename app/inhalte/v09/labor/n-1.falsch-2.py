import random

# Fehler: nur einmal gewürfelt
def antwort(zahl):
    if zahl == 1:
        return "Pizza"
    elif zahl == 2:
        return "Döner"
    else:
        return "Nudeln"

wie_oft = int(input("Wie oft? "))
wurf = random.randint(1, 3)
for i in range(wie_oft):
    print(antwort(wurf))
