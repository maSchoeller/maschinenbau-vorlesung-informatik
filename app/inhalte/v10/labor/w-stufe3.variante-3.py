import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    return "Richtig!"

geheim = random.randint(1, 100)
geraten = 0
versuche = 0
while geraten != geheim:
    versuche = versuche + 1
    geraten = int(input(f"Versuch {versuche}: "))
    print(hinweis(geraten, geheim))
print(f"Du hast {versuche} Versuche gebraucht.")
