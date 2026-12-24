import random

# Fehler: für die 3 kommt nichts zurück
def antwort(zahl):
    if zahl == 1:
        return "Pizza"
    elif zahl == 2:
        return "Döner"

wie_oft = int(input("Wie oft? "))
for i in range(wie_oft):
    print(antwort(random.randint(1, 3)))
