import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

def spiel():
    geheim = random.randint(1,100)
    print("Rate, bis es stimmt. Du hast 10 Versuche.")
    geraten=0
    versuche=0
    while geraten != geheim and versuche < 10:
        geraten = int(input("Tipp: "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    return versuche

anzahl = spiel()
print("Versuche:", anzahl)
