import random

def hinweis(geraten, geheim):
    if geraten == geheim:
        return "Treffer!"
    if geraten < geheim:
        return "Zu niedrig, rate höher."
    return "Zu hoch, rate tiefer."

geheim = random.randint(1, 100)
tipp = 0
while tipp != geheim:
    tipp = int(input("Dein Tipp (1 bis 100): "))
    print(hinweis(tipp, geheim))
