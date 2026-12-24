# Fehler: if statt while, es wird nur einmal gefragt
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
if geraten != geheim:
    geraten = int(input("Dein Tipp (1 bis 100): "))
    print(hinweis(geraten, geheim))
