import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Deine Zahl ist zu niedrig."
    elif geraten > geheim:
        return "Deine Zahl ist zu hoch."
    else:
        return "Treffer!"

geheim = random.randint(1, 100)
geraten = int(input("Dein Tipp (1 bis 100): "))
print(hinweis(geraten, geheim))
