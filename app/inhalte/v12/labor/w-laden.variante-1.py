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
    while geraten != geheim:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        anzahl += 1
        print(hinweis(geraten, geheim))
    return anzahl

versuche = spiel()
print("Du hast", versuche, "Versuche gebraucht.")
