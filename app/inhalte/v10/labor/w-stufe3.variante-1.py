import random

def hinweis(geraten, geheim):
    if geraten == geheim:
        return "Treffer!"
    if geraten < geheim:
        return "Zu niedrig, rate höher."
    return "Zu hoch, rate tiefer."

geheim = random.randint(1, 100)
geraten = 0
zaehler = 0
while geraten != geheim:
    geraten = int(input("Dein Tipp (1 bis 100): "))
    zaehler += 1
    print(hinweis(geraten, geheim))
print("Du hast", zaehler, "Versuche gebraucht.")
