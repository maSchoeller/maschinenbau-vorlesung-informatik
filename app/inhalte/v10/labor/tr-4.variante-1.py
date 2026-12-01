import random

def hinweis(geraten, geheim):
    if geraten == geheim:
        return "Treffer!"
    if geraten < geheim:
        return "Zu niedrig"
    return "Zu hoch"

geheim = random.randint(1, 100)
tipp = None
n = 0
while tipp != geheim:
    tipp = int(input("Dein Tipp (1 bis 100): "))
    n += 1
    print(hinweis(tipp, geheim))
print("Anzahl der Versuche:", n)
