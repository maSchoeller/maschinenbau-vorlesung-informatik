# typischer Denkfehler: der Zähler beginnt bei 1 (und zählt den Treffer doppelt)
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

geheim = random.randint(1, 100)
geraten = 0
versuche = 1
while geraten != geheim:
    geraten = int(input("Dein Tipp (1 bis 100): "))
    versuche = versuche + 1
    print(hinweis(geraten, geheim))
print(f"Versuche: {versuche}")
