import random

# Fehler: das return fehlt
def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    return "Richtig!"

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    versuche = 0
    while geraten != geheim:
        geraten = int(input("Dein Tipp: "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))

anzahl = spiel()
print("Versuche:", anzahl)
