import random

def hinweis(geraten, geheim):
    if geraten == geheim:
        return "Treffer!"
    if geraten < geheim:
        return "Zu niedrig, rate höher."
    return "Zu hoch, rate tiefer."

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    anzahl = 0
    while anzahl < 7 and geraten != geheim:
        geraten = int(input("Dein Tipp: "))
        anzahl += 1
        print(hinweis(geraten, geheim))
    if geraten != geheim:
        print("Leider verloren. Gesucht war die", geheim)
    else:
        print("Geschafft nach", anzahl, "Versuchen!")
    return anzahl

spiel()
