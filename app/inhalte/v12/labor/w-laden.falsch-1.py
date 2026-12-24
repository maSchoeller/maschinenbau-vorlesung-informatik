# typischer Denkfehler: die Hinweise sind vertauscht
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu groß"
    elif geraten > geheim:
        return "Zu klein"
    else:
        return "Richtig!"

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    versuche = 0
    while geraten != geheim:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    return versuche

anzahl = spiel()
print(f"Versuche: {anzahl}")
