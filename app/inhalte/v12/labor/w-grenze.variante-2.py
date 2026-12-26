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
    while versuche < 7 and geraten != geheim:
        geraten = int(input("Tipp: "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
        if geraten == geheim:
            print("Gewonnen nach", versuche, "Versuchen")
        elif versuche == 7:
            print("Verloren. Die Zahl war", geheim)
    return versuche

spiel()
