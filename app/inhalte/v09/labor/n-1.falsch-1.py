import random

# Fehler: zeigt an, statt zurückzugeben
def antwort(zahl):
    if zahl == 1:
        print("Pizza")
    elif zahl == 2:
        print("Döner")
    else:
        print("Nudeln")

wie_oft = int(input("Wie oft? "))
for i in range(wie_oft):
    antwort(random.randint(1, 3))
