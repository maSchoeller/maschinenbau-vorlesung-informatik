# Das fertige Spiel aus Termin 10.
# Eigener Code: „Meinen Code laden“.
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    versuche = 0
    while geraten != geheim:
        geraten = int(input("Tipp: "))
        versuche = versuche + 1
        t = hinweis(geraten, geheim)
        print(t)
    return versuche

anzahl = spiel()
print(f"Versuche: {anzahl}")
