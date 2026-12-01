# typischer Denkfehler: die Zahl wird in jeder Runde neu gezogen
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

geraten = 0
geheim = 0
while geraten != geheim or geheim == 0:
    geheim = random.randint(1, 100)
    geraten = int(input("Dein Tipp (1 bis 100): "))
    print(hinweis(geraten, geheim))
