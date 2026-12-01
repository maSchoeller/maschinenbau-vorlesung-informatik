# typischer Denkfehler: die Zufallszahl wird im Hauptprogramm gezogen, nicht in spiel()
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

def spiel(geheim):
    geraten = 0
    versuche = 0
    while geraten != geheim:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    return versuche

anzahl = spiel(random.randint(1, 100))
print(f"Versuche: {anzahl}")
