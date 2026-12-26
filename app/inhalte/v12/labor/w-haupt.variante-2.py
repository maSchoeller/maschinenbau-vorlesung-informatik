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
    while geraten != geheim and versuche < 7:
        geraten = int(input("Dein Tipp: "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    if geraten == geheim:
        print("Gewonnen! Versuche:", versuche)
    else:
        print("Verloren, die Zahl war", geheim)
    return versuche

beste = spiel()
print("Bestwert:", beste)
weiter = input("Noch einmal? (ja/nein) ")
while weiter != "nein":
    neu = spiel()
    if neu < beste:
        beste = neu
    print("Bestwert:", beste)
    weiter = input("Noch einmal? (ja/nein) ")
